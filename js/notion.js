// All Notion access goes through the Cloudflare Worker proxy — the app never
// calls api.notion.com directly and never sees the integration token.
import { WORKER_URL, NOTION_VERSION } from './config.js';

// Nov 2026 — Notion rate limits (per connection: 180 req/min on non-Business
// plans, 60s fixed window; plus a shared per-workspace limit). A 429 means
// Notion did NOT process the request, so retrying is safe for reads and
// writes alike. Wait what Notion asks — `additional_data.retry_after` in the
// body or the Retry-After header (if the Worker exposes it) — else back off
// 1s/2s/4s; a little jitter keeps parallel loads from retrying in lockstep.
// Up to 3 retries, then the original error surfaces as before.
const NOTION_MAX_RETRIES = 3;
async function notionRetryDelayMs(res, attempt) {
  let seconds = null;
  try {
    const data = await res.clone().json();
    if (data && data.additional_data && Number.isFinite(Number(data.additional_data.retry_after))) seconds = Number(data.additional_data.retry_after);
  } catch (err) { /* non-JSON body — fall through */ }
  if (seconds == null) {
    const header = Number(res.headers.get('Retry-After'));
    if (Number.isFinite(header) && header > 0) seconds = header;
  }
  if (seconds == null) seconds = 2 ** attempt; // 1s, 2s, 4s
  return Math.min(seconds, 60) * 1000 + Math.floor(Math.random() * 400);
}
async function request(path, { method = 'GET', body } = {}) {
  let res;
  for (let attempt = 0; ; attempt++) {
    res = await fetch(`${WORKER_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Notion-Version': NOTION_VERSION,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status !== 429 || attempt >= NOTION_MAX_RETRIES) break;
    // eslint-disable-next-line no-await-in-loop
    const delayMs = await notionRetryDelayMs(res, attempt);
    await new Promise((r) => setTimeout(r, delayMs));
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Notion request failed (${res.status}): ${detail || res.statusText}`);
  }
  return res.json();
}

// Pages through every result in a database (or a filtered query), used to
// build the in-memory title caches for Tags/People/Projects/Domains.
export async function queryAllPages(databaseId, filter) {
  const results = [];
  let cursor;
  do {
    const body = { page_size: 100 };
    if (filter) body.filter = filter;
    if (cursor) body.start_cursor = cursor;
    const page = await request(`/v1/databases/${databaseId}/query`, { method: 'POST', body });
    results.push(...page.results);
    cursor = page.has_more ? page.next_cursor : undefined;
  } while (cursor);
  return results;
}

export function getDatabase(databaseId) {
  return request(`/v1/databases/${databaseId}`);
}

// Long-paste fix (Dec 2026) — Notion refuses a children array over 100
// blocks and a rich_text piece over 2000 characters. Same rules as the
// main app's shared helpers (index.html splitTextForNotion /
// appendBlocksInBatches / createPageWithBody).
const NOTION_TEXT_MAX = 2000;
const NOTION_CHILDREN_MAX = 100;

// Pieces of at most 2000 characters, each broken after the last space
// in its window (hard cut only when there is no space at all). Joining
// the pieces gives back the original text exactly.
export function splitTextForNotion(text, max = NOTION_TEXT_MAX) {
  const s = String(text || '');
  if (s.length <= max) return [s];
  const out = [];
  let i = 0;
  while (s.length - i > max) {
    const window = s.slice(i, i + max);
    const ws = Math.max(window.lastIndexOf(' '), window.lastIndexOf('\n'), window.lastIndexOf('\t'));
    const cut = ws > 0 ? ws + 1 : max;
    out.push(s.slice(i, i + cut));
    i += cut;
  }
  if (i < s.length) out.push(s.slice(i));
  return out;
}

// A new page with its body: the first 100 blocks go with the create, the
// rest are appended in batches. If a later batch fails, the new page is
// archived again (nothing half-saved) and the error is thrown.
export async function createPage(databaseId, properties, children) {
  const all = children || [];
  const body = { parent: { database_id: databaseId }, properties };
  if (all.length) body.children = all.slice(0, NOTION_CHILDREN_MAX);
  const page = await request('/v1/pages', { method: 'POST', body });
  const rest = all.slice(NOTION_CHILDREN_MAX);
  if (rest.length) {
    try {
      await appendBlockChildren(page.id, rest);
    } catch (err) {
      try { await request(`/v1/pages/${page.id}`, { method: 'PATCH', body: { archived: true } }); } catch (e2) { console.error('Could not archive half-saved page', e2); }
      throw err;
    }
  }
  return page;
}

export function updatePageProperties(pageId, properties) {
  return request(`/v1/pages/${pageId}`, { method: 'PATCH', body: { properties } });
}

// Appends in batches of up to 100, one after another so they land in
// order. Returns the created blocks; a failure's error carries .created
// (what did land) so a caller can take it back off.
export async function appendBlockChildren(pageId, children) {
  const created = [];
  for (let i = 0; i < children.length; i += NOTION_CHILDREN_MAX) {
    const batch = children.slice(i, i + NOTION_CHILDREN_MAX);
    let res;
    try {
      // eslint-disable-next-line no-await-in-loop
      res = await request(`/v1/blocks/${pageId}/children`, { method: 'PATCH', body: { children: batch } });
    } catch (err) {
      err.created = created;
      throw err;
    }
    created.push(...(res.results || []).slice(-batch.length));
  }
  return created;
}

export function archiveBlock(blockId) {
  return request(`/v1/blocks/${blockId}`, { method: 'PATCH', body: { archived: true } });
}

// One paragraph per line; a line over 2000 characters becomes several
// rich_text pieces (split at a space) in the same paragraph.
export function paragraphBlocks(text) {
  return String(text || '').replace(/\r\n?/g, '\n').split('\n').map((line) => ({
    object: 'block',
    type: 'paragraph',
    paragraph: { rich_text: line ? splitTextForNotion(line).map((piece) => ({ type: 'text', text: { content: piece } })) : [] },
  }));
}

// B4 (Cycle 3) — a native Notion divider block, used to separate same-day
// dream entries (Backend §12) instead of a bare line break.
export function dividerBlock() {
  return { object: 'block', type: 'divider', divider: {} };
}
