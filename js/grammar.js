/* RenitaOS app-side capture grammar.

   One module for the inline shortcuts the app's own forms understand,
   currently used by the New Note panel. Each rule reimplements the
   matching rule Capture uses in js/parse.js (Capture itself — capture.html,
   js/app.js, js/parse.js, js/similarity.js — is sealed, does not load
   this file and is not changed by it). Loaded as a plain classic
   <script src> (like js/navRail.js) and exposed as window.RenitaGrammar.

     /type     a Notes Type           never created; unknown = plain text
     #tag      a Tag                  near-match first, create on confirm
     @person   a Person               near-match first, create on confirm;
                                      only the "@" leaves the text, the
                                      name stays in the prose (as Capture)
     %domain   one of the six codes   never created; unknown = amber
     (!project is planned as a later rule.)

   How a token works, as in Capture:
     - It starts with the rule's symbol at the start of the text or after
       whitespace, followed by a word character.
     - Its value is the longest exact, case-insensitive known name (multi-
       word names included) that ends at a boundary: whitespace,
       . , ; : ! ? or the end. While a name is being typed, a run that is
       still the start of a known name ("Becky Fu") is kept whole. Failing
       both, a new value runs to the next symbol or line break, keeping
       further words only while they start with a capital letter or digit.
     - States:
         ok        exact match; green
         pending   still being typed, no match yet; not colored
         near      unknown but close to a known name; amber, "Did you
                   mean…?"
         create    unknown; amber, "Create …" waits for a tap
         new       a confirmed create; amber
         invalid   a %domain that isn't one of the six; amber
   A token is "live" while the caret sits in it. Once the caret leaves it
   (a space, punctuation, a line break, a tap elsewhere, or Save), an ok
   or confirmed-new token is committed: it becomes a chip in its field and
   leaves the text. Near/create/invalid tokens stay amber in the text with
   their choices under the field; on Save they are left as plain text.
*/
(function (global) {
  'use strict';

  const WORD_RE = /^[A-Za-z0-9][A-Za-z0-9'-]*/;

  function isBoundaryChar(ch) {
    return ch === undefined || /[\s.,;:!?]/.test(ch);
  }

  // Capture's matchKnownExact: longest candidate first, ending at a boundary.
  function matchKnownExact(text, pos, candidates) {
    const remainder = text.slice(pos);
    const sorted = candidates.slice().sort((a, b) => b.length - a.length);
    for (let i = 0; i < sorted.length; i += 1) {
      const cand = sorted[i];
      if (remainder.length < cand.length) continue;
      if (remainder.slice(0, cand.length).toLowerCase() !== cand.toLowerCase()) continue;
      if (isBoundaryChar(remainder[cand.length])) return { value: cand, end: pos + cand.length };
    }
    return null;
  }

  // Capture's captureUntilBoundary: a new value never runs past the next
  // symbol or a line break; after its first word it keeps only words that
  // start with a capital or digit ("!Third Test Project team" stops at
  // "team").
  function captureUntilBoundary(raw, pos) {
    const nl = raw.indexOf('\n', pos);
    const hardEnd = nl === -1 ? raw.length : nl;
    const symRe = /(^|\s)[#@!%/]/g;
    symRe.lastIndex = pos;
    const m = symRe.exec(raw);
    const limit = (m && m.index < hardEnd) ? m.index : hardEnd;
    const slice = raw.slice(pos, limit);
    const tokenRe = /\S+/g;
    let end = pos;
    let first = true;
    let tm;
    while ((tm = tokenRe.exec(slice))) {
      if (!first && !/^[A-Z0-9]/.test(tm[0])) break;
      // Trailing sentence punctuation ends the value, as a boundary does.
      const word = tm[0].replace(/[.,;:!?]+$/, '');
      end = pos + tm.index + (word.length || tm[0].length);
      if (word.length < tm[0].length) break;
      first = false;
    }
    return end;
  }

  // Capture's resolveToken, plus the caret: a run typed up to the caret
  // that is still the start of a known name stays one (pending) token.
  function resolveValue(text, pos, names, caret) {
    const exact = matchKnownExact(text, pos, names);
    if (exact) return exact;
    const nl = text.indexOf('\n', pos);
    const lineEnd = nl === -1 ? text.length : nl;
    const startsSome = (run) => run.trim() && names.some((n) => n.toLowerCase().startsWith(run.toLowerCase()));
    if (caret != null && caret > pos && caret <= lineEnd) {
      const run = text.slice(pos, caret);
      if (startsSome(run)) return { value: run, end: caret, prefix: true };
    }
    const rem = text.slice(pos, lineEnd);
    if (startsSome(rem)) return { value: rem, end: lineEnd, prefix: true };
    const boundaryEnd = captureUntilBoundary(text, pos);
    if (boundaryEnd > pos) return { value: text.slice(pos, boundaryEnd), end: boundaryEnd };
    const m = text.slice(pos).match(WORD_RE);
    const word = m ? m[0] : '';
    return { value: word, end: pos + word.length };
  }

  // Capture's findNearMatch (js/similarity.js): an edit-distance threshold
  // scaled to length, so short names don't over-suggest.
  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    let prev = new Array(n + 1);
    let curr = new Array(n + 1);
    for (let j = 0; j <= n; j += 1) prev[j] = j;
    for (let i = 1; i <= m; i += 1) {
      curr[0] = i;
      for (let j = 1; j <= n; j += 1) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      [prev, curr] = [curr, prev];
    }
    return prev[n];
  }
  function thresholdFor(len) {
    if (len <= 3) return 0;
    if (len <= 6) return 1;
    return 2;
  }
  function findNearMatch(value, candidates) {
    const query = value.toLowerCase();
    let best = null;
    let bestDist = Infinity;
    candidates.forEach((candidate) => {
      const c = candidate.toLowerCase();
      if (c === query) return;
      const threshold = thresholdFor(Math.max(query.length, c.length));
      if (threshold === 0) return;
      if (Math.abs(c.length - query.length) > threshold) return;
      const dist = levenshtein(query, c);
      if (dist <= threshold && dist < bestDist) { best = candidate; bestDist = dist; }
    });
    return best;
  }

  // --- Rules ------------------------------------------------------------
  // `names` is an array or a function returning one (a pool that loads
  // later). kind: 'closed' (unknown = plain text), 'lookup' (near-match /
  // create), 'fixed' (unknown = invalid, never created).
  function makeRule(def) {
    const names = typeof def.names === 'function' ? def.names : () => def.names;
    return { ...def, names };
  }
  const rules = {
    type: (names) => makeRule({ symbol: '/', field: 'type', noun: 'type', kind: 'closed', names }),
    tag: (names) => makeRule({ symbol: '#', field: 'tag', noun: 'tag', kind: 'lookup', names }),
    person: (names) => makeRule({ symbol: '@', field: 'person', noun: 'person', kind: 'lookup', keepValue: true, names }),
    domain: (names) => makeRule({ symbol: '%', field: 'domain', noun: 'domain', kind: 'fixed', names }),
    project: (names) => makeRule({ symbol: '!', field: 'project', noun: 'project', kind: 'lookup', names }),
  };

  // Classifies one token. ctx: { caret, final, confirmed:Set, declined:Set }
  function resolveToken(rule, text, start, ctx) {
    const valueStart = start + 1;
    if (!WORD_RE.test(text.slice(valueStart))) return null;
    const names = rule.names() || [];
    const caret = ctx.final ? null : ctx.caret;
    let r;
    if (rule.kind === 'closed') {
      // A Type only ever matches exactly; while typing, a run that starts
      // a Type is kept for the suggestion strip.
      r = matchKnownExact(text, valueStart, names);
      if (!r && caret != null && caret > valueStart) {
        const run = text.slice(valueStart, caret);
        if (!/\n/.test(run) && names.some((n) => n.toLowerCase().startsWith(run.toLowerCase()))) r = { value: run, end: caret, prefix: true };
      }
    } else {
      r = resolveValue(text, valueStart, names, caret);
    }
    if (!r || !r.value || !r.value.trim()) return null;
    const tok = { rule, field: rule.field, symbol: rule.symbol, start, end: r.end, value: r.value.trim() };
    const exact = names.find((n) => n.toLowerCase() === tok.value.toLowerCase());
    let live = caret != null && caret > start && caret <= tok.end;
    if (exact) {
      tok.state = 'ok';
      tok.canonical = exact;
      // "#Prayer" + space when "Prayer Team" also exists: wait, the
      // longer name may still be coming.
      if (!live && caret === tok.end + 1 && text[tok.end] === ' '
        && names.some((n) => n.length > exact.length && n.toLowerCase().startsWith(`${exact.toLowerCase()} `))) live = true;
    } else if (live || r.prefix) {
      if (rule.kind === 'closed' && !live) return null;
      tok.state = 'pending';
    } else if (rule.kind === 'closed') {
      return null;
    } else {
      const key = `${rule.symbol}:${tok.value.toLowerCase()}`;
      tok.key = key;
      if (rule.kind === 'fixed') tok.state = 'invalid';
      else if (ctx.confirmed && ctx.confirmed.has(key)) tok.state = 'new';
      else {
        const near = ctx.declined && ctx.declined.has(key) ? null : findNearMatch(tok.value, names);
        if (near) { tok.state = 'near'; tok.suggestion = near; } else tok.state = 'create';
      }
    }
    tok.live = live;
    return tok;
  }

  // Finds every token for `rules` in `text`. opts: { caret, final,
  // confirmed, declined }.
  function scan(text, ruleList, opts) {
    const ctx = opts || {};
    const symbols = ruleList.map((r) => r.symbol.replace(/[\\^\]-]/g, '\\$&')).join('');
    if (!symbols) return [];
    const re = new RegExp(`(^|\\s)([${symbols}])`, 'g');
    const tokens = [];
    let m;
    while ((m = re.exec(text))) {
      const start = m.index + m[1].length;
      const rule = ruleList.find((r) => r.symbol === m[2]);
      const tok = rule && resolveToken(rule, text, start, ctx);
      if (!tok) continue;
      tokens.push(tok);
      if (tok.end > re.lastIndex) re.lastIndex = tok.end;
    }
    return tokens;
  }

  // Takes committed tokens out of `text` and moves the caret to match. A
  // whole token leaves with the one space after it (or its line, when it
  // stood alone on one); an @person leaves only its "@".
  function removeTokens(text, tokens, caret) {
    const sorted = tokens.slice().sort((a, b) => b.start - a.start);
    let out = text;
    let c = caret;
    sorted.forEach((t) => {
      const start = t.start;
      let end;
      if (t.rule && t.rule.keepValue) end = start + 1;
      else {
        end = t.end;
        if (out[end] === ' ') end += 1;
        else if (out[end] === '\n' && (start === 0 || out[start - 1] === '\n')) end += 1;
      }
      out = out.slice(0, start) + out.slice(end);
      if (c != null && c > start) c = Math.max(start, c - (end - start));
    });
    return { text: out, caret: c };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  // --- Capture's instruction coloring for any <textarea> or <input> -----
  // A backdrop behind the field mirrors its text exactly and wraps each
  // colored token in a <mark>; the field's own glyphs go transparent, so
  // the caret, selection and typing stay native. Only tokens are colored.
  const HL_PROPS = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'wordSpacing',
    'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'textIndent', 'textTransform', 'tabSize'];
  const MARK_CLASS = { ok: 'ok', near: 'new', create: 'new', new: 'new', invalid: 'new' };
  function attachHighlight(field) {
    try {
      const isInput = field.tagName === 'INPUT';
      const wrap = document.createElement('div');
      wrap.className = 'gm-wrap';
      field.parentNode.insertBefore(wrap, field);
      wrap.appendChild(field);
      const hl = document.createElement('div');
      hl.className = `gm-hl${isInput ? ' gm-hl--line' : ''}`;
      hl.setAttribute('aria-hidden', 'true');
      wrap.insertBefore(hl, field);
      // The field turns transparent, so the backdrop takes its fill.
      hl.style.backgroundColor = getComputedStyle(field).backgroundColor;
      field.classList.add('gm-field');
      let marks = [];
      const sync = () => {
        const cs = getComputedStyle(field);
        HL_PROPS.forEach((p) => { hl.style[p] = cs[p]; });
        if (isInput) {
          // An <input>'s clientLeft/clientWidth already leave out its
          // padding (Chromium), so the box is taken from its borders.
          const bl = parseFloat(cs.borderLeftWidth) || 0;
          const br = parseFloat(cs.borderRightWidth) || 0;
          const bt = parseFloat(cs.borderTopWidth) || 0;
          const bb = parseFloat(cs.borderBottomWidth) || 0;
          const innerH = field.offsetHeight - bt - bb;
          hl.style.top = `${field.offsetTop + bt}px`;
          hl.style.left = `${field.offsetLeft + bl}px`;
          hl.style.width = `${field.offsetWidth - bl - br}px`;
          hl.style.height = `${innerH}px`;
          hl.style.lineHeight = `${innerH - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)}px`;
        } else {
          hl.style.top = `${field.offsetTop + field.clientTop}px`;
          hl.style.left = `${field.offsetLeft + field.clientLeft}px`;
          hl.style.width = `${field.clientWidth}px`;
          hl.style.height = `${field.clientHeight}px`;
        }
        hl.scrollTop = field.scrollTop;
        hl.scrollLeft = field.scrollLeft;
      };
      const paint = () => {
        const text = field.value;
        let html = '';
        let cursor = 0;
        marks.filter((t) => MARK_CLASS[t.state] && t.end > t.start && t.end <= text.length)
          .sort((a, b) => a.start - b.start)
          .forEach((t) => {
            if (t.start < cursor) return;
            html += escapeHtml(text.slice(cursor, t.start));
            html += `<mark class="gm-mark gm-mark--${MARK_CLASS[t.state]}">${escapeHtml(text.slice(t.start, t.end))}</mark>`;
            cursor = t.end;
          });
        html += escapeHtml(text.slice(cursor));
        hl.innerHTML = `${html}${text.endsWith('\n') ? ' ' : ''}`;
        sync();
      };
      field.addEventListener('scroll', () => { hl.scrollTop = field.scrollTop; hl.scrollLeft = field.scrollLeft; });
      if (isInput) ['keyup', 'click', 'select'].forEach((ev) => field.addEventListener(ev, () => { hl.scrollLeft = field.scrollLeft; }));
      let ro = null;
      if (global.ResizeObserver) { ro = new ResizeObserver(sync); ro.observe(field); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
      return {
        wrap,
        setTokens(tokens) { marks = tokens || []; paint(); },
        refresh: paint,
        destroy() { if (ro) ro.disconnect(); },
      };
    } catch (err) {
      console.error('Grammar highlight unavailable', err);
      field.classList.remove('gm-field');
      return { wrap: field, setTokens() {}, refresh() {}, destroy() {} };
    }
  }

  // --- bind: wires rules to a form's fields ------------------------------
  // onCommit(token) receives { field, symbol, value, isNew } for each token
  // that becomes a chip. Under each field sits an assist area: the
  // suggestion strip for the token being typed (arrow keys + Enter, or a
  // tap, pick; picking sets the full name) and a row per amber token with
  // its choices ("Did you mean…?" first, then "Create …"; a %domain lists
  // the six). Returns { commitAll, consumeEscape, refresh, destroy }.
  function bind(fields, ruleList, onCommit) {
    const confirmed = new Set();
    const declined = new Set();
    const entries = fields.filter(Boolean).map((field) => {
      const hl = attachHighlight(field);
      const assist = document.createElement('div');
      assist.className = 'gm-assist';
      assist.hidden = true;
      hl.wrap.insertAdjacentElement('afterend', assist);
      return { field, hl, assist, tokens: [], issues: [], strip: null, stripIdx: 0, dismissedAt: null };
    });

    function caretOf(field) {
      return document.activeElement === field ? field.selectionStart : null;
    }
    function scanEntry(entry, final) {
      return scan(entry.field.value, ruleList, { caret: final ? null : caretOf(entry.field), final, confirmed, declined });
    }
    function commitTokens(entry, toks) {
      if (!toks.length) return;
      toks.forEach((t) => onCommit({ field: t.field, symbol: t.symbol, value: t.canonical || t.value, isNew: t.state === 'new' }));
      const { field } = entry;
      const hadFocus = document.activeElement === field;
      const res = removeTokens(field.value, toks, field.selectionStart);
      field.value = res.text;
      if (hadFocus && res.caret != null) field.setSelectionRange(res.caret, res.caret);
      field.dispatchEvent(new Event('gm-change'));
    }
    function run(entry, final) {
      let tokens = scanEntry(entry, final);
      const commit = tokens.filter((t) => !t.live && (t.state === 'ok' || t.state === 'new'));
      if (commit.length) {
        commitTokens(entry, commit);
        tokens = scanEntry(entry, final);
      }
      entry.tokens = tokens;
      entry.hl.setTokens(tokens);
      paintAssist(entry);
    }
    function stripItems(entry, tok) {
      const names = tok.rule.names() || [];
      const q = entry.field.value.slice(tok.start + 1, entry.field.selectionStart).replace(/^\s+/, '').toLowerCase();
      const starts = names.filter((n) => n.toLowerCase().startsWith(q));
      const contains = q ? names.filter((n) => !n.toLowerCase().startsWith(q) && n.toLowerCase().includes(q)) : [];
      return starts.concat(contains).slice(0, 6);
    }
    function paintAssist(entry) {
      const focused = document.activeElement === entry.field;
      const liveTok = focused ? entry.tokens.find((t) => t.live) : null;
      let strip = null;
      if (liveTok && entry.dismissedAt !== liveTok.start) {
        const items = stripItems(entry, liveTok);
        if (items.length) strip = { tok: liveTok, items };
      }
      if (!strip || !entry.strip || entry.strip.tok.start !== strip.tok.start || entry.strip.items.join('|') !== strip.items.join('|')) entry.stripIdx = 0;
      entry.strip = strip;
      const issues = entry.tokens.filter((t) => !t.live && (t.state === 'near' || t.state === 'create' || t.state === 'invalid'));
      let html = '';
      if (strip) {
        html += `<div class="gm-strip" role="listbox" aria-label="Suggestions"><span class="gm-strip-sym">${escapeHtml(strip.tok.symbol)}</span>${
          strip.items.map((n, i) => `<button type="button" class="gm-sug${i === entry.stripIdx ? ' on' : ''}" role="option" aria-selected="${i === entry.stripIdx}" data-gm-pick="${i}">${escapeHtml(n)}</button>`).join('')}</div>`;
      }
      issues.forEach((t, i) => {
        const shown = `${escapeHtml(t.symbol)}${escapeHtml(t.value)}`;
        let body;
        if (t.state === 'near') {
          body = `<span class="gm-issue-text">Did you mean <b>${escapeHtml(t.symbol)}${escapeHtml(t.suggestion)}</b>?</span>
            <button type="button" class="gm-act gm-act--main" data-gm-issue="${i}" data-gm-do="accept">Use ${escapeHtml(t.symbol)}${escapeHtml(t.suggestion)}</button>
            <button type="button" class="gm-act" data-gm-issue="${i}" data-gm-do="decline">New instead</button>`;
        } else if (t.state === 'create') {
          body = `<span class="gm-issue-text">No ${escapeHtml(t.rule.noun)} called “${escapeHtml(t.value)}”.</span>
            <button type="button" class="gm-act gm-act--main" data-gm-issue="${i}" data-gm-do="create">Create ${shown}</button>`;
        } else {
          const opts = (t.rule.names() || []).map((n) => `<button type="button" class="gm-act" data-gm-issue="${i}" data-gm-do="replace" data-gm-value="${escapeHtml(n)}">${escapeHtml(n)}</button>`).join('');
          body = `<span class="gm-issue-text">Not a domain. Pick one:</span>${opts}`;
        }
        html += `<div class="gm-issue"><mark class="gm-mark gm-mark--new">${shown}</mark>${body}</div>`;
      });
      const changed = entry.assist.innerHTML !== html;
      entry.assist.innerHTML = html;
      entry.assist.hidden = !html;
      entry.issues = issues;
      // In a scrolling panel, bring the strip / choices into view.
      if (html && changed && entry.assist.scrollIntoView) entry.assist.scrollIntoView({ block: 'nearest' });
    }
    // Puts a full name in place of the token (or the run being typed) and
    // commits it.
    function replaceAndCommit(entry, tok, name) {
      const { field } = entry;
      const text = field.value;
      const ins = `${tok.symbol}${name}`;
      let after = text.slice(tok.end);
      // An @person's name stays in the prose: keep a space after it.
      if (tok.rule.keepValue && !/^\s/.test(after)) after = ` ${after}`;
      field.value = text.slice(0, tok.start) + ins + after;
      const end = tok.start + ins.length;
      const caret = end + (tok.rule.keepValue ? 1 : 0);
      field.setSelectionRange(caret, caret);
      commitTokens(entry, [{ ...tok, value: name, canonical: name, state: 'ok', end }]);
      run(entry, false);
    }
    function pick(entry, i) {
      if (!entry.strip) return;
      const name = entry.strip.items[i];
      if (name == null) return;
      replaceAndCommit(entry, entry.strip.tok, name);
      entry.field.focus({ preventScroll: true });
    }

    entries.forEach((entry) => {
      const { field, assist } = entry;
      const rerun = () => run(entry, false);
      field.addEventListener('input', () => { entry.dismissedAt = null; rerun(); });
      field.addEventListener('focus', rerun);
      field.addEventListener('blur', rerun);
      field.addEventListener('click', rerun);
      field.addEventListener('keyup', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) rerun();
        else if (!entry.strip && ['ArrowUp', 'ArrowDown'].includes(e.key)) rerun();
      });
      field.addEventListener('keydown', (e) => {
        if (!entry.strip) return;
        const n = entry.strip.items.length;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          entry.stripIdx = (entry.stripIdx + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
          paintAssist(entry);
        } else if (e.key === 'Enter' && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
          e.preventDefault();
          e.stopPropagation();
          pick(entry, entry.stripIdx);
        }
      });
      // Taps in the assist area must not blur the field (that would commit
      // the token being typed, and close a phone's keyboard).
      assist.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
      assist.addEventListener('click', (e) => {
        e.stopPropagation();
        const sug = e.target.closest('[data-gm-pick]');
        if (sug) { pick(entry, Number(sug.dataset.gmPick)); return; }
        const act = e.target.closest('[data-gm-do]');
        if (!act) return;
        const tok = entry.issues[Number(act.dataset.gmIssue)];
        if (!tok) return;
        const what = act.dataset.gmDo;
        if (what === 'accept') replaceAndCommit(entry, tok, tok.suggestion);
        else if (what === 'replace') replaceAndCommit(entry, tok, act.dataset.gmValue);
        else if (what === 'decline') { declined.add(tok.key); run(entry, false); }
        else if (what === 'create') { confirmed.add(tok.key); run(entry, false); }
      });
      run(entry, false);
    });
    return {
      commitAll() { entries.forEach((entry) => run(entry, true)); },
      // The host's Esc closes an open suggestion strip first.
      consumeEscape() {
        const entry = entries.find((x) => x.strip);
        if (!entry) return false;
        entry.dismissedAt = entry.strip.tok.start;
        paintAssist(entry);
        return true;
      },
      refresh() { entries.forEach((entry) => run(entry, false)); },
      destroy() { entries.forEach((entry) => entry.hl.destroy()); },
    };
  }

  global.RenitaGrammar = {
    rules,
    scan,
    removeTokens,
    attachHighlight,
    bind,
    findNearMatch,
    isBoundaryChar,
  };
})(window);
