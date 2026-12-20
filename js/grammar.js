/* RenitaOS app-side capture grammar (D4 follow-up).

   One module for the inline shortcuts the app's own forms understand,
   starting with the New Note panel's /type. It is written so the rest of
   Capture's grammar (@person, #tag, %domain, !project) can be added later
   as more rules, matching Capture's own rules in js/parse.js.

   Capture itself (capture.html, js/app.js, js/parse.js) is sealed and does
   not load this file. The rules here reimplement Capture's behavior
   instead of importing it, so that Capture's ES modules stay untouched.
   Loaded as a plain classic <script src> (like js/navRail.js) and exposed
   as window.RenitaGrammar.

   How a rule works:
     - A token starts with the rule's symbol at a word boundary: the start
       of the text or after whitespace.
     - The rule resolves the value that follows. For /type, this is the
       longest exact, case-insensitive match against the known names,
       multi-word ones included, that ends at a boundary: whitespace,
       . , ; : ! ? or the end of the text.
     - Each token gets one of Capture's states:
         'ok'      recognized; colored green
         'new'     will be created or doesn't match (a later rule's case);
                   colored amber
         'pending' still being typed; not colored
     - A recognized token that is finished (a boundary character typed
       after it, or the form being saved) is committed: it becomes a chip
       in its field and is taken out of the text.
     - An unrecognized "/word" is left as plain text, as in Capture.
*/
(function (global) {
  'use strict';

  function isBoundaryChar(ch) {
    return ch === undefined || /[\s.,;:!?]/.test(ch);
  }

  // Same rule as Capture's matchKnownExact: the longest candidate first, so
  // "Prophetic Word" wins over a shorter name that starts it.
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

  // /type. `names` are the bare Type names ("Dream", "Prophetic Word");
  // the caller maps a match back to its real option ("Dream 💤").
  function typeRule(names) {
    return {
      symbol: '/',
      field: 'type',
      resolve(text, valueStart) {
        const exact = matchKnownExact(text, valueStart, names);
        if (exact) return { state: 'ok', value: exact.value, end: exact.end };
        return null; // not a Type: plain text, as in Capture
      },
    };
  }

  // Finds every token for `rules` in `text`. A token is "finished" when
  // its next character is a boundary (not the end of the text), or
  // whenever `opts.final` is set.
  function scan(text, rules, opts) {
    const final = !!(opts && opts.final);
    const symbols = rules.map((r) => r.symbol.replace(/[\\^\]-]/g, '\\$&')).join('');
    if (!symbols) return [];
    const re = new RegExp(`(^|\\s)([${symbols}])`, 'g');
    const tokens = [];
    let m;
    while ((m = re.exec(text))) {
      const start = m.index + m[1].length;
      const rule = rules.find((r) => r.symbol === m[2]);
      const hit = rule && rule.resolve(text, start + 1);
      if (!hit) continue;
      tokens.push({
        rule, field: rule.field, symbol: rule.symbol, value: hit.value, state: hit.state,
        start, end: hit.end, finished: final || (hit.end < text.length),
      });
      re.lastIndex = hit.end;
    }
    return tokens;
  }

  // Removes `tokens` from `text`, plus the one space that followed (or the
  // whole line when a token stood alone on it), and moves the caret to
  // match. Returns { text, caret }.
  function removeTokens(text, tokens, caret) {
    const sorted = tokens.slice().sort((a, b) => b.start - a.start);
    let out = text;
    let c = caret;
    sorted.forEach((t) => {
      const start = t.start;
      let end = t.end;
      if (out[end] === ' ') end += 1;
      else if (out[end] === '\n' && (start === 0 || out[start - 1] === '\n')) end += 1;
      out = out.slice(0, start) + out.slice(end);
      if (c != null && c > start) c = Math.max(start, c - (end - start));
    });
    return { text: out, caret: c };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  // Capture's instruction coloring, for any <textarea> or <input>. A
  // backdrop behind the field mirrors its text exactly (same font, padding,
  // wrapping, scroll) and wraps each colored token in a <mark>. The field's
  // own glyphs go transparent so only the backdrop's show, while the
  // caret, selection and typing stay native. Only tokens are colored, never
  // the note's own words. If anything fails, the field stays plain.
  const HL_PROPS = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'wordSpacing',
    'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'textIndent', 'textTransform', 'tabSize'];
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
          // padding (Chromium), so the box is taken from its borders here.
          const bl = parseFloat(cs.borderLeftWidth) || 0;
          const br = parseFloat(cs.borderRightWidth) || 0;
          const bt = parseFloat(cs.borderTopWidth) || 0;
          const bb = parseFloat(cs.borderBottomWidth) || 0;
          const innerH = field.offsetHeight - bt - bb;
          hl.style.top = `${field.offsetTop + bt}px`;
          hl.style.left = `${field.offsetLeft + bl}px`;
          hl.style.width = `${field.offsetWidth - bl - br}px`;
          hl.style.height = `${innerH}px`;
          // An input centers its one line vertically; match that.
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
        marks.filter((t) => t.state !== 'pending' && t.end > t.start && t.end <= text.length)
          .sort((a, b) => a.start - b.start)
          .forEach((t) => {
            if (t.start < cursor) return;
            html += escapeHtml(text.slice(cursor, t.start));
            html += `<mark class="gm-mark gm-mark--${t.state}">${escapeHtml(text.slice(t.start, t.end))}</mark>`;
            cursor = t.end;
          });
        html += escapeHtml(text.slice(cursor));
        hl.innerHTML = `${html}${text.endsWith('\n') ? ' ' : ''}`;
        sync();
      };
      field.addEventListener('scroll', () => { hl.scrollTop = field.scrollTop; hl.scrollLeft = field.scrollLeft; });
      // An input scrolls sideways as the caret moves, without a scroll event.
      if (isInput) ['keyup', 'click', 'select'].forEach((ev) => field.addEventListener(ev, () => { hl.scrollLeft = field.scrollLeft; }));
      let ro = null;
      if (global.ResizeObserver) { ro = new ResizeObserver(sync); ro.observe(field); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
      return {
        setTokens(tokens) { marks = tokens || []; paint(); },
        refresh: paint,
        destroy() { if (ro) ro.disconnect(); },
      };
    } catch (err) {
      console.error('Grammar highlight unavailable', err);
      field.classList.remove('gm-field');
      return { setTokens() {}, refresh() {}, destroy() {} };
    }
  }

  // Wires the grammar to a set of fields. On each input, finished
  // recognized tokens are handed to `onCommit(token)` (which turns on the
  // matching chip) and removed from the text; the rest are colored. Call
  // `commitAll()` before saving to take in a token still at the end.
  function bind(fields, rules, onCommit) {
    const bound = fields.filter(Boolean).map((field) => ({ field, hl: attachHighlight(field) }));
    function run(entry, final) {
      const { field, hl } = entry;
      const tokens = scan(field.value, rules, { final });
      const commit = tokens.filter((t) => t.state === 'ok' && t.finished);
      if (commit.length) {
        commit.forEach((t) => onCommit(t));
        const hadFocus = document.activeElement === field;
        const res = removeTokens(field.value, commit, field.selectionStart);
        field.value = res.text;
        if (hadFocus && res.caret != null) field.setSelectionRange(res.caret, res.caret);
        field.dispatchEvent(new Event('gm-change'));
      }
      hl.setTokens(commit.length ? scan(field.value, rules, { final }) : tokens);
    }
    bound.forEach((entry) => {
      entry.field.addEventListener('input', () => run(entry, false));
      entry.hl.setTokens([]);
    });
    return {
      commitAll() { bound.forEach((entry) => run(entry, true)); },
      destroy() { bound.forEach((entry) => entry.hl.destroy()); },
    };
  }

  global.RenitaGrammar = {
    rules: { type: typeRule },
    scan,
    removeTokens,
    attachHighlight,
    bind,
    isBoundaryChar,
  };
})(window);
