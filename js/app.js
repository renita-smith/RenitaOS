import {
  DB, NOTES_PROP, TASKS_PROP, NOTE_STATUS_INBOX, TASK_STATUS_INBOX,
  TYPE_SET, DOMAIN_CODES, DOMAINS, DAY_MERGE_TYPE, TYPE_EDGE, TYPE_EDGE_DEFAULT,
} from './config.js';
import { queryAllPages, createPage, updatePageProperties, appendBlockChildren, archiveBlock, paragraphBlocks, dividerBlock } from './notion.js';
import { todayISO } from './dateParse.js';
import { titlePropertyName, relationPropertyName, resolveMultiSelectOption } from './schema.js';
import { LookupCache } from './cache.js';
import { computeThoughts } from './parse.js';

const TRIGGER_SOURCE = {
  '#': (caches) => caches.names(caches.tags),
  '@': (caches) => caches.names(caches.people),
  '!': (caches) => caches.names(caches.projects),
  '%': () => DOMAIN_CODES,
  '/': () => TYPE_SET,
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function titleProperty(value) {
  return { title: [{ text: { content: value } }] };
}

function unionIds(a, b) {
  return Array.from(new Set([...a, ...b]));
}

// Display only — Notion still gets the full ISO date (see saveThought).
function formatDueDisplay(iso) {
  const [, month, day] = iso.split('-');
  return `${month}-${day}`;
}

const state = {
  text: '',
  titleText: '',
  mode: 'type',
  taskManual: false,
  confirmedNew: new Set(),
  autocomplete: null,
  recent: [],
  toast: '',
  toastAction: null,
  saving: false,
};

const caches = new LookupCache();

const el = {
  titleInput: document.getElementById('titleInput'),
  textarea: document.getElementById('captureText'),
  autocomplete: document.getElementById('autocomplete'),
  taskPill: document.getElementById('taskPill'),
  voicePanel: document.getElementById('voicePanel'),
  photoPanel: document.getElementById('photoPanel'),
  manualTaskToggles: Array.from(document.querySelectorAll('.manual-task-toggle')),
  modeBtns: Array.from(document.querySelectorAll('.mode-btn')),
  recognizedSection: document.getElementById('recognizedSection'),
  thoughtsList: document.getElementById('thoughtsList'),
  saveBtn: document.getElementById('saveBtn'),
  recentSection: document.getElementById('recentSection'),
  recentList: document.getElementById('recentList'),
  toast: document.getElementById('toast'),
  closeBtn: document.getElementById('closeBtn'),
  composeBtn: document.getElementById('composeBtn'),
  highlight: document.getElementById('captureHighlight'),
};

// --- Instruction coloring (Nov 2026) --------------------------------------
// A backdrop under the textarea mirrors its text exactly (same font, size,
// padding, wrap width, scroll) and wraps each instruction span in a colored
// <mark>; the textarea's own glyphs go transparent so only the backdrop's
// show, while the caret, selection and typing stay native. Only the
// instructions are ever colored (Nita's rule) — never the note's words.
// If anything here fails, the overlay class is never added and Capture
// simply shows plain text as before.
const HL_PROPS = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'wordSpacing',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'textIndent', 'textTransform', 'tabSize'];
function syncHighlightBox() {
  const ta = el.textarea;
  const hl = el.highlight;
  const cs = getComputedStyle(ta);
  HL_PROPS.forEach((p) => { hl.style[p] = cs[p]; });
  hl.style.top = `${ta.offsetTop + ta.clientTop}px`;
  hl.style.left = `${ta.offsetLeft + ta.clientLeft}px`;
  hl.style.width = `${ta.clientWidth}px`;
  hl.style.height = `${ta.clientHeight}px`;
  hl.scrollTop = ta.scrollTop;
}
function paintHighlight(thoughts) {
  if (!el.highlight) return;
  const text = state.text;
  const marks = thoughts.flatMap((t) => t.marks || [])
    .filter((m) => m.end > m.start && m.start >= 0 && m.end <= text.length)
    .sort((a, b) => a.start - b.start);
  let html = '';
  let cursor = 0;
  marks.forEach((m) => {
    if (m.start < cursor) return;
    html += escapeHtml(text.slice(cursor, m.start));
    html += `<mark class="hl hl--${m.state}">${escapeHtml(text.slice(m.start, m.end))}</mark>`;
    cursor = m.end;
  });
  html += escapeHtml(text.slice(cursor));
  // A trailing newline needs a glyph after it, or the mirror is one line short.
  el.highlight.innerHTML = `${html}${text.endsWith('\n') ? ' ' : ''}`;
  syncHighlightBox();
}
try {
  if (el.highlight) {
    el.textarea.classList.add('capture-textarea--overlay');
    el.textarea.addEventListener('scroll', () => { el.highlight.scrollTop = el.textarea.scrollTop; });
    if (window.ResizeObserver) new ResizeObserver(() => syncHighlightBox()).observe(el.textarea);
    window.addEventListener('resize', syncHighlightBox);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHighlightBox);
  }
} catch (err) {
  el.textarea.classList.remove('capture-textarea--overlay');
}

let toastTimer = null;

function computeIsTask() {
  if (state.mode === 'type') return /^\s*\+/.test(state.text);
  return state.taskManual;
}

function chipClasses(chip) {
  const base = {
    confirmed: 'chip chip--confirmed',
    nearMatch: 'chip chip--near',
    willCreate: 'chip chip--create',
    pending: 'chip chip--pending',
    invalid: 'chip chip--invalid',
  }[chip.state];
  return chip.state === 'willCreate' && chip.confirmed ? `${base} chip--confirmed-new` : base;
}

function chipAttrs(chip) {
  return `data-symbol="${chip.symbol}" data-key="${escapeHtml(chip.key || '')}" data-start="${chip.absStart}" data-end="${chip.absEnd}" data-suggestion="${escapeHtml(chip.suggestion || '')}"`;
}

function chipAction(chip) {
  if (chip.state === 'nearMatch') return 'accept-suggestion';
  if (chip.state === 'willCreate') return 'toggle-create';
  return '';
}

function chipExtra(chip, symbolPrefix) {
  if (chip.state === 'nearMatch') {
    return `<span class="chip-hint">did you mean ${symbolPrefix}${escapeHtml(chip.suggestion)}? <button class="chip-force-new" ${chipAttrs(chip)} data-action="force-new">new instead</button></span>`;
  }
  if (chip.state === 'willCreate') {
    return chip.confirmed
      ? `<span class="chip-confirm chip-confirm--yes">✓ Will create</span>`
      : `<span class="chip-confirm chip-confirm--no">Create?</span>`;
  }
  return '';
}

function renderPersonChip(chip) {
  const label = chip.state === 'pending' ? `${chip.value}…` : chip.value;
  const action = chipAction(chip);
  return `<div class="${chipClasses(chip)}" ${action ? `data-action="${action}" ${chipAttrs(chip)}` : ''}>
    <span class="chip-avatar">${escapeHtml(chip.initial)}</span>
    <span class="chip-label">${escapeHtml(label)}</span>
    ${chipExtra(chip, '')}
  </div>`;
}

function renderTagChip(chip) {
  const label = chip.state === 'pending' ? `${chip.value}…` : chip.value;
  const action = chipAction(chip);
  return `<div class="${chipClasses(chip)}" ${action ? `data-action="${action}" ${chipAttrs(chip)}` : ''}>
    <span class="chip-label">#${escapeHtml(label)}</span>
    ${chipExtra(chip, '#')}
  </div>`;
}

// Projects are intentionally not surfaced as their own chip when confirmed
// (design brief: "recognized + stripped from body, but NOT displayed as its
// own card element") — only shown when it needs your attention to confirm.
function renderProjectChip(chip) {
  if (chip.state === 'confirmed' || chip.state === 'pending') return '';
  return `<div class="${chipClasses(chip)} chip--project" data-action="${chipAction(chip)}" ${chipAttrs(chip)}>
    <span class="chip-label">!${escapeHtml(chip.value)}</span>
    ${chipExtra(chip, '!')}
  </div>`;
}

function renderDomainBadge(domain) {
  if (!domain) return '';
  if (domain.state === 'confirmed') {
    const cfg = DOMAINS[domain.canonical];
    return `<span class="domain-badge" style="background:${cfg.fill};color:${cfg.text}">${escapeHtml(domain.canonical)}</span>`;
  }
  if (domain.state === 'pending') return `<span class="domain-badge domain-badge--pending">${escapeHtml(domain.value)}…</span>`;
  return `<span class="domain-badge domain-badge--invalid" title="Domains can't be created — must match RCBS/RWS/SM/MTS/EPLC/PEEPS">${escapeHtml(domain.value)}?</span>`;
}

function renderThoughtCard(thought) {
  const chips = [
    ...thought.people.map(renderPersonChip),
    ...thought.tags.map(renderTagChip),
    ...thought.projects.map(renderProjectChip),
  ].filter(Boolean).join('');
  // B5 (Cycle 3) — retint the card's left border/dot/label to the app's
  // one canonical Type palette (index.html's Triage TYPE_EDGE) instead of
  // Capture's pre-palette flat olive for every type.
  const edgeColor = TYPE_EDGE[thought.typeLabel] || TYPE_EDGE_DEFAULT;
  // Nov 2026 — the card's left edge takes the domain's color once a
  // domain is recognized (matching every profile's domain-edged cards);
  // the Type dot/label keep the Type palette.
  const domainCfg = thought.domain && thought.domain.state === 'confirmed' ? DOMAINS[thought.domain.canonical] : null;
  const cardEdge = domainCfg ? domainCfg.text : edgeColor;

  return `<div class="thought-card" data-type="${escapeHtml(thought.typeLabel)}" style="--type-color:${edgeColor};--card-edge:${cardEdge}">
    <div class="thought-head">
      <span class="thought-dot"></span>
      <span class="thought-type">${escapeHtml(thought.typeLabel)}</span>
      ${renderDomainBadge(thought.domain)}
      <div class="spacer"></div>
      ${thought.isTask ? `<span class="due-chip">${thought.dueDateISO ? `Due ${escapeHtml(formatDueDisplay(thought.dueDateISO))}` : '+ Due date'}</span>` : ''}
    </div>
    ${thought.body ? `<div class="thought-body">${escapeHtml(thought.body)}</div>` : ''}
    ${chips ? `<div class="chip-row">${chips}</div>` : ''}
  </div>`;
}

// Fix 24 (Cycle 4) — the title field only ever applies to a capture that
// resolves to exactly one plain Note: a Task titles from its own text, a
// bare !project names from its token, a Dream's title names the day it
// merges into (§9), and a multi-entry braindump has no single target for
// one title. Parsed once with no override to check eligibility by SHAPE
// (title text never affects segmentation/isTask/isBareRelation/noteType),
// then — only if eligible — re-parsed with the override applied. This
// keeps the field not just hidden but functionally inert the moment the
// capture stops qualifying, instead of a stale typed title silently
// reattaching itself if the shape flickers back and forth while typing.
function computeVisibleThoughts() {
  const bare = computeThoughts(state.text, caches, state.confirmedNew, '');
  const eligible = bare.length === 1 && !bare[0].isTask && !bare[0].isBareRelation && bare[0].noteType !== DAY_MERGE_TYPE;
  const thoughts = eligible && state.titleText
    ? computeThoughts(state.text, caches, state.confirmedNew, state.titleText)
    : bare;
  return { thoughts, eligible };
}

function render() {
  // Programmatic edits (autocomplete pick, accept-suggestion, clear, save)
  // mutate state.text directly — sync it back to the DOM here. Typing itself
  // already keeps el.textarea.value === state.text, so this is a no-op then.
  if (el.textarea.value !== state.text) el.textarea.value = state.text;
  if (el.titleInput.value !== state.titleText) el.titleInput.value = state.titleText;

  const isTask = computeIsTask();
  el.taskPill.textContent = isTask ? 'Task' : 'Note';
  el.taskPill.classList.toggle('task-pill--task', isTask);

  el.modeBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === state.mode));
  el.voicePanel.classList.toggle('hidden', state.mode !== 'voice');
  el.photoPanel.classList.toggle('hidden', state.mode !== 'photo');
  el.manualTaskToggles.forEach((btn) => { btn.textContent = state.taskManual ? '✓ Task' : 'Mark as Task'; });

  el.saveBtn.disabled = state.saving || state.mode !== 'type';
  el.saveBtn.textContent = state.saving ? 'Saving…' : 'Save to Inbox';

  const { thoughts, eligible } = computeVisibleThoughts();
  try { paintHighlight(thoughts); } catch (err) { el.textarea.classList.remove('capture-textarea--overlay'); }
  el.recognizedSection.classList.toggle('hidden', thoughts.length === 0);
  el.thoughtsList.innerHTML = thoughts.map(renderThoughtCard).join('');

  el.titleInput.classList.toggle('hidden', !eligible);

  // Capture → Compose: offered only for a capture that will become exactly
  // one plain Note (the same shape the title field keys off — not a Task,
  // a Dream day-merge, a bare relation, or a multi-entry braindump) with
  // something actually written, and only in Type mode.
  if (el.composeBtn) {
    const canCompose = eligible && state.mode === 'type'
      && (thoughts[0].bodyLines.length > 0 || !!state.titleText.trim());
    el.composeBtn.classList.toggle('hidden', !canCompose);
    el.composeBtn.disabled = state.saving;
  }

  if (state.autocomplete) {
    const names = TRIGGER_SOURCE[state.autocomplete.trigger](caches);
    const matches = names.filter((n) => n.toLowerCase().startsWith(state.autocomplete.query.toLowerCase())).slice(0, 6);
    if (matches.length) {
      el.autocomplete.classList.remove('hidden');
      el.autocomplete.innerHTML = `<span class="ac-trigger">${escapeHtml(state.autocomplete.trigger)}</span>`
        + matches.map((name, i) => `<button type="button" class="ac-item${i === 0 ? ' ac-item--first' : ''}" data-index="${i}">${escapeHtml(name)}</button>`).join('');
      state.autocomplete.list = matches;
    } else {
      el.autocomplete.classList.add('hidden');
      el.autocomplete.innerHTML = '';
    }
  } else {
    el.autocomplete.classList.add('hidden');
    el.autocomplete.innerHTML = '';
  }

  el.recentSection.classList.toggle('hidden', state.recent.length === 0);
  el.recentList.innerHTML = state.recent.map((r) => `<div class="recent-row">
    <span class="recent-dot" style="background:${r.isTask ? '#2A3408' : 'oklch(0.8 0.01 75)'}"></span>
    <span class="recent-text">${escapeHtml(r.text)}</span>
    <span class="recent-when">${escapeHtml(r.when)}</span>
  </div>`).join('');

  el.toast.classList.toggle('hidden', !state.toast);
  el.toast.classList.toggle('toast--link', !!state.toastAction);
  el.toast.textContent = state.toast;
}

// `action`, when given, makes the toast clickable (Fix 23) — e.g. the
// post-save confirmation links to the Inbox. Guardrail: if the user starts
// a new capture before the toast clears on its own, the textarea's input
// handler below dismisses it early, so a stray tap can't yank them away
// from a draft they've already started typing.
function showToast(message, ms = 2200, action = null) {
  clearTimeout(toastTimer);
  state.toast = message;
  state.toastAction = action;
  render();
  // ms = null: stays up until the next toast (the "Couldn't save" one).
  if (ms != null) toastTimer = setTimeout(() => { state.toast = ''; state.toastAction = null; render(); }, ms);
}

el.toast.addEventListener('click', () => {
  if (state.toastAction) state.toastAction();
});

function updateAutocomplete() {
  const pos = el.textarea.selectionStart;
  const before = state.text.slice(0, pos);
  const m = before.match(/(^|\s)([#@!%/])([a-zA-Z0-9]*)$/);
  if (m) {
    state.autocomplete = { trigger: m[2], query: m[3], tokenStart: pos - m[3].length - 1, tokenEnd: pos };
  } else {
    state.autocomplete = null;
  }
}

function pickAutocomplete(name) {
  const { trigger, tokenStart, tokenEnd } = state.autocomplete;
  state.text = state.text.slice(0, tokenStart) + trigger + name + ' ' + state.text.slice(tokenEnd);
  state.autocomplete = null;
  render();
  el.textarea.focus();
  const caret = tokenStart + trigger.length + name.length + 1;
  el.textarea.setSelectionRange(caret, caret);
}

el.textarea.addEventListener('input', () => {
  state.text = el.textarea.value;
  // Fix 23 guardrail — a fresh keystroke means a new capture is under way;
  // drop any still-showing "Saved to Inbox" link early so it can't be
  // mistapped mid-typing and yank the user away from this draft.
  if (state.toastAction) { clearTimeout(toastTimer); state.toast = ''; state.toastAction = null; }
  updateAutocomplete();
  render();
});
el.textarea.addEventListener('keyup', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
    updateAutocomplete();
    render();
  }
});
el.textarea.addEventListener('click', () => { updateAutocomplete(); render(); });

el.titleInput.addEventListener('input', () => {
  state.titleText = el.titleInput.value;
  render();
});

// Tapping a suggestion chip must not blur the textarea (that would close
// the phone keyboard mid-thought) — pick on mousedown/touch, keep focus.
el.autocomplete.addEventListener('mousedown', (e) => { if (e.target.closest('.ac-item')) e.preventDefault(); });

// Shorthand keys (Nov 2026) — insert the symbol at the caret, with a space
// before it when it would otherwise glue onto a word. "+" marks a task, which
// the grammar reads at the START of a line, so it's prefixed to the current
// line (once) instead of inserted mid-sentence.
const symKeys = document.querySelectorAll('.sym-key');
symKeys.forEach((btn) => {
  btn.addEventListener('mousedown', (e) => e.preventDefault());
  btn.addEventListener('click', () => {
    const sym = btn.dataset.sym;
    const ta = el.textarea;
    const pos = ta.selectionStart ?? state.text.length;
    const end = ta.selectionEnd ?? pos;
    let text = state.text;
    let caret;
    if (sym === '+') {
      const lineStart = text.lastIndexOf('\n', pos - 1) + 1;
      if (/^\s*\+/.test(text.slice(lineStart))) { caret = pos; } else {
        text = `${text.slice(0, lineStart)}+ ${text.slice(lineStart)}`;
        caret = pos + 2;
      }
    } else {
      const prev = pos > 0 ? text[pos - 1] : '';
      const pad = prev && !/\s/.test(prev) ? ' ' : '';
      text = text.slice(0, pos) + pad + sym + text.slice(end);
      caret = pos + pad.length + sym.length;
    }
    state.text = text;
    if (state.toastAction) { clearTimeout(toastTimer); state.toast = ''; state.toastAction = null; }
    render();
    ta.focus();
    ta.setSelectionRange(caret, caret);
    updateAutocomplete();
    render();
  });
});

el.autocomplete.addEventListener('click', (e) => {
  const item = e.target.closest('.ac-item');
  if (!item) return;
  pickAutocomplete(state.autocomplete.list[Number(item.dataset.index)]);
});

el.modeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.mode = btn.dataset.mode;
    state.autocomplete = null;
    render();
  });
});

el.manualTaskToggles.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.taskManual = !state.taskManual;
    render();
  });
});

el.thoughtsList.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'toggle-create') {
    const key = target.dataset.key;
    if (state.confirmedNew.has(key)) state.confirmedNew.delete(key);
    else state.confirmedNew.add(key);
    render();
  } else if (action === 'accept-suggestion') {
    const start = Number(target.dataset.start);
    const end = Number(target.dataset.end);
    const symbol = target.dataset.symbol;
    const suggestion = target.dataset.suggestion;
    state.text = state.text.slice(0, start) + symbol + suggestion + state.text.slice(end);
    render();
    el.textarea.focus();
    const caret = start + symbol.length + suggestion.length;
    el.textarea.setSelectionRange(caret, caret);
  } else if (action === 'force-new') {
    e.stopPropagation();
    const key = target.dataset.key;
    state.confirmedNew.add(key);
    render();
  }
});

// Fix 20 (Cycle 4) — Capture is a persistent affordance invoked from
// anywhere (the topbar "+"), not a nav destination, so "close" means
// dismiss back to wherever it was opened from — history.back() — not a
// fixed destination. Falls back to Home only when there's nothing to go
// back to (e.g. capture.html opened directly/deep-linked).
// Dec 2026 — history.length alone isn't enough: it also counts browser-
// internal entries (Safari's Start Page/Favorites in a fresh tab), and
// history.back() to one of those throws "address is invalid". Only go back
// when the previous page was part of the app (same-origin referrer).
function dismissCapture() {
  let cameFromApp = false;
  try {
    cameFromApp = !!document.referrer &&
      new URL(document.referrer).origin === window.location.origin;
  } catch (_) { cameFromApp = false; }
  if (cameFromApp && window.history.length > 1) window.history.back();
  else window.location.href = './index.html#/home';
}

if (el.closeBtn) {
  el.closeBtn.addEventListener('click', () => {
    state.text = '';
    state.titleText = '';
    state.confirmedNew.clear();
    state.autocomplete = null;
    dismissCapture();
  });
}

async function resolveRelation(chip, list, dbId) {
  if (chip.state === 'confirmed') {
    const entry = caches.findExact(list, chip.canonical);
    return entry ? entry.id : null;
  }
  if (chip.state === 'willCreate' && chip.confirmed) {
    const titleProp = await titlePropertyName(dbId);
    const page = await createPage(dbId, { [titleProp]: titleProperty(chip.value) });
    const entry = { id: page.id, name: chip.value };
    caches.addEntry(list, entry);
    state.confirmedNew.delete(chip.key);
    return page.id;
  }
  return null;
}

async function resolveAll(chips, list, dbId) {
  const ids = [];
  for (const chip of chips) {
    const id = await resolveRelation(chip, list, dbId);
    if (id) ids.push(id);
  }
  return ids;
}

async function saveThought(thought) {
  // B1 (Cycle 3) — a capture whose entire body is a single relation token
  // (!project / #tag / %domain, nothing else) creates just that entity —
  // resolving/creating it if new — and never a stray Note/Task with an
  // empty body. A bare %domain has nothing to create (Domains are the
  // fixed §3 set); recognizing it is enough to suppress the stray note.
  if (thought.isBareRelation) {
    if (thought.tags.length) await resolveAll(thought.tags, caches.tags, DB.TAGS);
    if (thought.projects.length) await resolveAll(thought.projects, caches.projects, DB.PROJECTS);
    return;
  }
  const tagIds = await resolveAll(thought.tags, caches.tags, DB.TAGS);
  const peopleIds = await resolveAll(thought.people, caches.people, DB.PEOPLE);
  const projectIds = await resolveAll(thought.projects, caches.projects, DB.PROJECTS);
  const domainCfg = thought.domain && thought.domain.state === 'confirmed' ? DOMAINS[thought.domain.canonical] : null;

  if (thought.isTask) {
    const finalProjectIds = projectIds.length ? projectIds : (domainCfg ? [domainCfg.catchAllProjectId] : []);
    const [tasksTitleProp, tasksProjectsProp, tasksPeopleProp] = await Promise.all([
      titlePropertyName(DB.TASKS),
      finalProjectIds.length ? relationPropertyName(DB.TASKS, DB.PROJECTS) : null,
      peopleIds.length ? relationPropertyName(DB.TASKS, DB.PEOPLE) : null,
    ]);
    const properties = {
      [tasksTitleProp]: titleProperty(thought.title),
      [TASKS_PROP.STATUS]: { status: { name: TASK_STATUS_INBOX } },
    };
    if (tasksProjectsProp) properties[tasksProjectsProp] = { relation: finalProjectIds.map((id) => ({ id })) };
    if (thought.dueDateISO) properties[TASKS_PROP.DUE_DATE] = { date: { start: thought.dueDateISO } };
    if (tasksPeopleProp) properties[tasksPeopleProp] = { relation: peopleIds.map((id) => ({ id })) };
    await createPage(DB.TASKS, properties);
    return;
  }

  // Type must be written back as the option's exact, live string (e.g.
  // "💤 Dream" for the matched "Dream" keyword) — never the bare parsed
  // token, or Notion creates a new duplicate option instead of tagging the
  // real one. Resolved once here and reused below for the Dream day-merge
  // lookup, which has to match on that same real string to find it.
  const [notesTitleProp, notesDomainsProp, notesProjectsProp, notesPeopleProp, notesTagsProp, resolvedNoteType] = await Promise.all([
    titlePropertyName(DB.NOTES),
    domainCfg ? relationPropertyName(DB.NOTES, DB.DOMAINS) : null,
    projectIds.length ? relationPropertyName(DB.NOTES, DB.PROJECTS) : null,
    relationPropertyName(DB.NOTES, DB.PEOPLE),
    relationPropertyName(DB.NOTES, DB.TAGS),
    thought.noteType ? resolveMultiSelectOption(DB.NOTES, NOTES_PROP.TYPE, thought.noteType) : null,
  ]);
  const properties = {
    [notesTitleProp]: titleProperty(thought.title),
    [NOTES_PROP.TYPE]: { multi_select: resolvedNoteType ? [{ name: resolvedNoteType }] : [] },
    [NOTES_PROP.DATE]: { date: { start: todayISO() } },
    [NOTES_PROP.STATUS]: { status: { name: NOTE_STATUS_INBOX } },
  };
  if (notesDomainsProp) properties[notesDomainsProp] = { relation: [{ id: domainCfg.pageId }] };
  if (notesProjectsProp) properties[notesProjectsProp] = { relation: projectIds.map((id) => ({ id })) };
  if (peopleIds.length) properties[notesPeopleProp] = { relation: peopleIds.map((id) => ({ id })) };
  if (tagIds.length) properties[notesTagsProp] = { relation: tagIds.map((id) => ({ id })) };

  if (thought.noteType === DAY_MERGE_TYPE) {
    // Match on the resolved real option string, not the bare "Dream"
    // keyword — the property actually stores the emoji-prefixed one, and a
    // bare-string filter would silently never find today's existing record.
    const existing = await queryAllPages(DB.NOTES, {
      and: [
        { property: NOTES_PROP.TYPE, multi_select: { contains: resolvedNoteType } },
        { property: NOTES_PROP.DATE, date: { equals: todayISO() } },
      ],
    });
    if (existing.length) {
      const page = existing[0];
      // B4 (Cycle 3) — a subtle native divider between same-day dream
      // entries (Backend §12), reusing the existing append call rather
      // than a bare line break or a second append path.
      // Long-paste fix: appended in batches; if one fails, take back what
      // did land so a Retry doesn't add it twice.
      try {
        await appendBlockChildren(page.id, [dividerBlock(), ...paragraphBlocks(thought.bodyParagraphs.join('\n'))]);
      } catch (err) {
        for (const b of (err.created || [])) {
          // eslint-disable-next-line no-await-in-loop
          try { await archiveBlock(b.id); } catch (e2) { console.error('Could not take back a half-saved block', e2); }
        }
        throw err;
      }
      const existingPeople = (page.properties[notesPeopleProp]?.relation || []).map((r) => r.id);
      const existingTags = (page.properties[notesTagsProp]?.relation || []).map((r) => r.id);
      await updatePageProperties(page.id, {
        [notesPeopleProp]: { relation: unionIds(existingPeople, peopleIds).map((id) => ({ id })) },
        [notesTagsProp]: { relation: unionIds(existingTags, tagIds).map((id) => ({ id })) },
      });
      return;
    }
  }

  await createPage(DB.NOTES, properties, paragraphBlocks(thought.bodyParagraphs.join('\n')));
}

async function handleSave() {
  if (state.mode !== 'type') {
    showToast("Voice/Photo capture isn't wired up yet — switch to Type to save.");
    return;
  }
  const { thoughts } = computeVisibleThoughts();
  if (!thoughts.length) return;

  state.saving = true;
  clearTimeout(toastTimer);
  state.toast = '';
  state.toastAction = null;
  render();
  try {
    for (const thought of thoughts) {
      // Long-paste fix: on a Retry, a thought that already saved the first
      // time is skipped, so it isn't saved twice.
      const key = savedThoughtKey(thought);
      if (savedThoughtKeys.has(key)) continue;
      // eslint-disable-next-line no-await-in-loop
      await saveThought(thought);
      savedThoughtKeys.add(key);
    }
    savedThoughtKeys.clear();
    const newRecent = thoughts.map((t) => ({
      // A bare-relation capture (B1) has no title/body worth showing —
      // "Untitled" would be actively misleading — so name what actually
      // got created/linked instead.
      text: t.isBareRelation
        ? `${t.typeLabel}: ${(t.projects[0] || t.tags[0] || t.domain || {}).value || ''}`
        : (t.title || t.body),
      isTask: t.isTask,
      when: 'Just now',
    }));
    state.recent = [...newRecent, ...state.recent].slice(0, 3);
    state.text = '';
    state.titleText = '';
    state.taskManual = false;
    state.confirmedNew.clear();
    state.autocomplete = null;
    state.saving = false;
    render();
    el.textarea.focus();
    showToast('Saved to Inbox — tap to view', 2200, () => { window.location.href = './index.html#/inbox'; });
  } catch (err) {
    // The text stays in the box (state.text is only cleared on success).
    console.error('Capture save failed', err);
    state.saving = false;
    render();
    showToast("Couldn't save. Your text is still here · Retry", null, () => { if (!state.saving) handleSave(); });
  }
}

const savedThoughtKeys = new Set();
function savedThoughtKey(t) {
  return JSON.stringify([t.isTask, t.title || '', (t.bodyParagraphs || []).join('\n'), t.noteType || '']);
}

el.saveBtn.addEventListener('click', handleSave);

// --- Capture → Compose escalation ------------------------------------------
// Hands the in-progress single note to Compose WITHOUT saving it to the
// Inbox: relations are resolved here (confirmed tokens only — the same
// rule Save uses; a tapped-to-create new #tag/@person/!project is created
// now, exactly as Save would), then everything rides to index.html via
// sessionStorage (same origin) and Compose's own first autosave creates
// the Note at Status = Active. Nothing is written to Notes from here.
const COMPOSE_HANDOFF_KEY = 'renitaos.composeHandoff';

async function resolveAllNamed(chips, list, dbId) {
  const out = [];
  for (const chip of chips) {
    // eslint-disable-next-line no-await-in-loop
    const id = await resolveRelation(chip, list, dbId);
    if (id) out.push({ id, name: chip.canonical || chip.value });
  }
  return out;
}

async function handleCompose() {
  const { thoughts, eligible } = computeVisibleThoughts();
  if (!eligible || !thoughts.length || state.saving) return;
  const thought = thoughts[0];
  state.saving = true;
  render();
  try {
    const [tags, people, projects] = [
      await resolveAllNamed(thought.tags, caches.tags, DB.TAGS),
      await resolveAllNamed(thought.people, caches.people, DB.PEOPLE),
      await resolveAllNamed(thought.projects, caches.projects, DB.PROJECTS),
    ];
    const domainCfg = thought.domain && thought.domain.state === 'confirmed' ? DOMAINS[thought.domain.canonical] : null;
    const payload = {
      v: 1,
      at: Date.now(),
      title: thought.explicitTitle || '',
      lines: thought.bodyLines,
      typeName: thought.noteType || null,
      domainPageId: domainCfg ? domainCfg.pageId : null,
      tags,
      people,
      projectIds: projects.map((p) => p.id),
    };
    window.sessionStorage.setItem(COMPOSE_HANDOFF_KEY, JSON.stringify(payload));
    // Clear before leaving, so Back (or a bfcache restore) can't bring the
    // draft back and invite a duplicate "Save to Inbox".
    state.text = '';
    state.titleText = '';
    state.confirmedNew.clear();
    state.autocomplete = null;
    state.saving = false;
    render();
    window.location.href = './index.html#/compose';
  } catch (err) {
    state.saving = false;
    render();
    showToast(err.message || 'Could not open Compose — try again.', 3500);
  }
}

if (el.composeBtn) el.composeBtn.addEventListener('click', handleCompose);

async function init() {
  render();
  try {
    await caches.load();
  } catch (err) {
    showToast('Could not load Notion data — check the Worker.', 4000);
  }
  render();
}

init();
