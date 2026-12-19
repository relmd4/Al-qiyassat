(function (global) {
  'use strict';

  const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const EXT_ARABIC_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

  function normalizeDigits(str) {
    if (str == null) return '';
    return String(str).replace(/[٠-٩۰-۹]/g, function (ch) {
      const i1 = ARABIC_DIGITS.indexOf(ch);
      if (i1 !== -1) return String(i1);
      const i2 = EXT_ARABIC_DIGITS.indexOf(ch);
      if (i2 !== -1) return String(i2);
      return ch;
    });
  }

  function normalizeOperators(str) {
    return normalizeDigits(str)
      .replace(/٫/g, '.')
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/،/g, ',')
      .replace(/[×✕✖·•xX]/g, '*')
      .replace(/[÷]/g, '/')
      .replace(/[−–—]/g, '-');
  }

  function stripUnits(str) {
    return str
      .replace(/\s*(?:m²|m2|م²|م2|متر\s*مربع|متر)\s*/gi, ' ')
      .replace(/(\d)\s*[mم](?=\s|$|[+\-*/)=])/gi, '$1')
      .trim();
  }

  // Safe recursive-descent arithmetic evaluator (NO eval / NO Function)
  function evalExpression(rawExpr) {
    if (rawExpr == null) return null;
    let s = stripUnits(normalizeOperators(String(rawExpr)));
    s = s.replace(/\s+/g, '');
    if (!s) return null;
    // Allow only digits, decimal point, and arithmetic operators/parens
    if (!/^[0-9+\-*/().]+$/.test(s)) return null;

    let pos = 0;

    function peek() {
      return s[pos];
    }

    function parseExpression() {
      let left = parseTerm();
      if (left === null) return null;
      while (pos < s.length && (peek() === '+' || peek() === '-')) {
        const op = s[pos++];
        const right = parseTerm();
        if (right === null) return null;
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parseFactor();
      if (left === null) return null;
      while (pos < s.length && (peek() === '*' || peek() === '/')) {
        const op = s[pos++];
        const right = parseFactor();
        if (right === null) return null;
        if (op === '/') {
          if (right === 0) return null;
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parseFactor() {
      if (pos >= s.length) return null;
      const ch = peek();
      if (ch === '+') {
        pos++;
        return parseFactor();
      }
      if (ch === '-') {
        pos++;
        const v = parseFactor();
        return v === null ? null : -v;
      }
      if (ch === '(') {
        pos++;
        const v = parseExpression();
        if (v === null || peek() !== ')') return null;
        pos++;
        return v;
      }
      // Number token
      const start = pos;
      let dotCount = 0;
      while (pos < s.length && (/[0-9]/.test(s[pos]) || s[pos] === '.')) {
        if (s[pos] === '.') dotCount++;
        pos++;
      }
      if (pos === start || dotCount > 1) return null;
      const rawNum = s.slice(start, pos);
      if (rawNum === '.') return null;
      const num = parseFloat(rawNum);
      return Number.isFinite(num) ? num : null;
    }

    const result = parseExpression();
    if (result === null || pos !== s.length || !Number.isFinite(result)) {
      return null;
    }
    return Math.round((result + Number.EPSILON) * 1000000) / 1000000;
  }

  function cleanExprForDisplay(expr) {
    if (!expr) return '';
    return stripUnits(normalizeOperators(expr))
      .replace(/\s*\*\s*/g, ' × ')
      .replace(/\s*\/\s*/g, ' ÷ ')
      .replace(/\s*\+\s*/g, ' + ')
      .replace(/(^|\d|\))\s*-\s*/g, '$1 − ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanExprForShare(expr) {
    if (!expr) return '';
    return stripUnits(normalizeOperators(expr)).replace(/\s+/g, '');
  }

  function extractDims(rawExpr) {
    const clean = stripUnits(normalizeOperators(String(rawExpr || ''))).replace(/\s+/g, '');
    const m2 = clean.match(/^(\d+(?:\.\d+)?|\.\d+)\*(\d+(?:\.\d+)?|\.\d+)$/);
    if (m2) {
      return { length: m2[1], width: m2[2], qty: 1, isSimple: true };
    }
    const m3 = clean.match(/^(\d+(?:\.\d+)?|\.\d+)\*(\d+(?:\.\d+)?|\.\d+)\*(\d+)$/);
    if (m3) {
      const q = parseInt(m3[3], 10);
      if (q >= 1 && q <= 9999) {
        return { length: m3[1], width: m3[2], qty: q, isSimple: true };
      }
    }
    return { length: '', width: '', qty: 1, isSimple: false };
  }

  function roundClean(num, places) {
    const p = Math.pow(10, places == null ? 4 : places);
    const val = Math.round((Number(num) + Number.EPSILON) * p) / p;
    return Object.is(val, -0) ? 0 : val;
  }

  function formatNumber(val, mode) {
    if (val == null || !Number.isFinite(Number(val))) return '0';
    let n = Number(val);
    if (Math.abs(n) < 1e-9) n = 0;
    const m = mode || 'auto';
    if (m === 'fixed2') {
      return n.toFixed(2);
    }
    if (m === 'auto3') {
      return n.toFixed(3).replace(/\.?0+$/, '');
    }
    // default 'auto': up to 2 decimals without trailing zeros (10, 75.6, 5.06)
    return n.toFixed(2).replace(/\.?0+$/, '');
  }

  function formatMoney(val) {
    if (val == null || !Number.isFinite(Number(val))) return '0.000';
    let n = Number(val);
    if (Math.abs(n) < 1e-9) n = 0;
    return n.toFixed(3);
  }

  function computeItemResult(item) {
    if (!item) return 0;
    const base = evalExpression(item.expr);
    if (base === null) return 0;
    const qty = Number(item.qty) > 0 ? Number(item.qty) : 1;
    const total = Math.abs(base * qty);
    if (item.isDeduction || base < 0) {
      return -roundClean(total, 4);
    }
    return roundClean(total, 4);
  }

  function computeSectionTotal(section) {
    if (!section || !Array.isArray(section.items)) return 0;
    let sum = 0;
    for (let i = 0; i < section.items.length; i++) {
      sum += computeItemResult(section.items[i]);
    }
    return roundClean(sum, 4);
  }

  function computeNoteStats(note) {
    if (!note || !Array.isArray(note.sections)) {
      return { totalArea: 0, sectionCount: 0, itemCount: 0 };
    }
    let total = 0;
    let items = 0;
    for (let i = 0; i < note.sections.length; i++) {
      const sec = note.sections[i];
      const secItems = Array.isArray(sec.items) ? sec.items : [];
      items += secItems.length;
      total += computeSectionTotal(sec);
    }
    return {
      totalArea: roundClean(total, 4),
      sectionCount: note.sections.length,
      itemCount: items
    };
  }

  function isSummaryLine(line) {
    const t = normalizeDigits(line).trim();
    if (/^=+\s*[\d.,]+(?:\s*(?:m²|m2|m|م²|م2|م|متر))?\s*$/i.test(t)) return true;
    if (/^(?:المجموع|المجموع\s*الكلي|الاجمالي|الإجمالي|إجمالي|مجموع|total|sum)\s*[:=]?\s*[\d.,]*\s*(?:m²|m2|m|م²|م2|م|متر)?\s*$/i.test(t)) {
      return true;
    }
    return false;
  }

  function hasNonUnitLetters(text) {
    const cleaned = text.replace(/(?:m²|m2|م²|م2|متر|m|م)/gi, '').replace(/[\d\s+\-*/().,×÷−]/g, '');
    return cleaned.length > 0;
  }

  function extractNotesFromLine(line) {
    const notes = [];
    // Only extract parentheses that contain letters (not pure math like (4+2)*3)
    const stripped = line.replace(/\(([^()]*)\)/g, function (full, inner) {
      if (hasNonUnitLetters(inner)) {
        notes.push(inner.trim());
        return ' ';
      }
      return full;
    });
    return { text: stripped.replace(/\s+/g, ' ').trim(), note: notes.join(' - ') };
  }

  function genId(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function parseFreeformNote(rawText) {
    const lines = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    const sections = [];
    const linesMeta = [];
    let currentSection = null;
    let ignoredSummaries = 0;
    let mismatchesCount = 0;
    let errorsCount = 0;

    function ensureSection(name) {
      const sec = {
        id: genId('sec'),
        name: (name || 'قياسات عامة').trim() || 'قياسات عامة',
        collapsed: false,
        items: []
      };
      sections.push(sec);
      currentSection = sec;
      return sec;
    }

    for (let i = 0; i < lines.length; i++) {
      const original = lines[i];
      const trimmed = original.trim();
      if (!trimmed) {
        linesMeta.push({ lineNo: i + 1, type: 'empty', raw: original });
        continue;
      }

      if (isSummaryLine(trimmed)) {
        ignoredSummaries++;
        linesMeta.push({ lineNo: i + 1, type: 'summary', raw: original });
        continue;
      }

      // Skip standalone date lines like 4/11/2026 or 13/12/2026 so they aren't parsed as division
      const normTrimmedDate = normalizeDigits(trimmed);
      const dm1 = normTrimmedDate.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      const dm2 = normTrimmedDate.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
      if (dm1) {
        const dNum = parseInt(dm1[1], 10);
        const mNum = parseInt(dm1[2], 10);
        if (dNum >= 1 && dNum <= 31 && mNum >= 1 && mNum <= 12) {
          const iso = dm1[3] + '-' + String(mNum).padStart(2, '0') + '-' + String(dNum).padStart(2, '0');
          linesMeta.push({ lineNo: i + 1, type: 'date', date: iso, raw: original });
          continue;
        }
      }
      if (dm2) {
        const mNum = parseInt(dm2[2], 10);
        const dNum = parseInt(dm2[3], 10);
        if (dNum >= 1 && dNum <= 31 && mNum >= 1 && mNum <= 12) {
          const iso = dm2[1] + '-' + String(mNum).padStart(2, '0') + '-' + String(dNum).padStart(2, '0');
          linesMeta.push({ lineNo: i + 1, type: 'date', date: iso, raw: original });
          continue;
        }
      }

      // Extract parenthetical notes FIRST (handles "5.9*4.4=25.96m (بيسكو ريبير)")
      const parenInfo = extractNotesFromLine(trimmed);
      let working = parenInfo.text;
      let noteText = parenInfo.note;

      // Check for "Label: math" vs "Section:"
      let colonLabel = '';
      const colonIdx = working.indexOf(':');
      const fullColonIdx = working.indexOf('：');
      const cIdx = colonIdx !== -1 ? colonIdx : fullColonIdx;

      if (cIdx !== -1) {
        const beforeColon = working.slice(0, cIdx).trim();
        const afterColon = working.slice(cIdx + 1).trim();
        if (!afterColon) {
          // Pure section header like "الحمامات:"
          if (isSummaryLine(beforeColon)) {
            ignoredSummaries++;
            linesMeta.push({ lineNo: i + 1, type: 'summary', raw: original });
          } else {
            ensureSection(beforeColon);
            linesMeta.push({ lineNo: i + 1, type: 'section', name: beforeColon, raw: original });
          }
          continue;
        }
        // Check if afterColon contains math; if not, treat entire line as section
        if (evalExpression(afterColon.split('=')[0]) !== null) {
          colonLabel = beforeColon;
          working = afterColon;
        } else if (!/\d/.test(working)) {
          ensureSection(working.replace(/[:：]+$/, '').trim());
          linesMeta.push({ lineNo: i + 1, type: 'section', name: working, raw: original });
          continue;
        }
      }

      // Handle leading deduction keyword
      let isDeduction = false;
      const deductMatch = working.match(/^(?:خصم|ناقص|طرح)\s+(.+)$/);
      if (deductMatch) {
        isDeduction = true;
        working = deductMatch[1].trim();
      }

      // Split on '=' to separate expression from old calculated value
      let oldResult = null;
      let exprPart = working;
      const eqIdx = working.indexOf('=');
      if (eqIdx !== -1) {
        exprPart = working.slice(0, eqIdx).trim();
        const rightRaw = stripUnits(normalizeOperators(working.slice(eqIdx + 1).trim()));
        // If there is trailing non-numeric text after old result, save it as note
        const rMatch = rightRaw.match(/^([+-]?\d+(?:\.\d+)?)\s*(.*)$/);
        if (rMatch) {
          oldResult = parseFloat(rMatch[1]);
          if (rMatch[2] && rMatch[2].trim()) {
            noteText = [noteText, rMatch[2].trim()].filter(Boolean).join(' - ');
          }
        }
      }

      // If exprPart has trailing Arabic/text note without parentheses, e.g. "5.9*4.4 بيسكو ريبير"
      let normExprPart = normalizeOperators(exprPart);
      let directVal = evalExpression(normExprPart);

      if (directVal === null) {
        const prefixMatch = normExprPart.match(/^([+\-]?\s*[0-9.()+\-*/\s]+?)\s+([^\d+\-*/().\s].*)$/);
        if (prefixMatch) {
          const maybeExpr = prefixMatch[1].trim();
          const maybeNote = prefixMatch[2].trim();
          const maybeVal = evalExpression(maybeExpr);
          if (maybeVal !== null) {
            normExprPart = maybeExpr;
            directVal = maybeVal;
            noteText = [maybeNote, noteText].filter(Boolean).join(' - ');
          }
        }
      }

      if (directVal !== null) {
        if (colonLabel) {
          noteText = [colonLabel, noteText].filter(Boolean).join(' - ');
        }
        let cleanExpr = stripUnits(normExprPart).replace(/\s+/g, '');
        if (directVal < 0 || cleanExpr.startsWith('-')) {
          // If it's a pure leading negative expression like -1.5*2, turn into deduction flag
          if (cleanExpr.startsWith('-')) {
            const withoutMinus = cleanExpr.slice(1);
            const absCheck = evalExpression(withoutMinus);
            if (absCheck !== null && absCheck >= 0) {
              isDeduction = true;
              cleanExpr = withoutMinus;
            }
          }
        }
        const dims = extractDims(cleanExpr);
        const itemExpr = dims.isSimple ? (dims.length + '*' + dims.width) : cleanExpr;
        const itemObj = {
          id: genId('itm'),
          expr: itemExpr,
          length: dims.isSimple ? dims.length : '',
          width: dims.isSimple ? dims.width : '',
          qty: dims.isSimple ? dims.qty : 1,
          isDeduction: isDeduction,
          note: noteText.trim()
        };
        const computed = computeItemResult(itemObj);
        if (!currentSection) {
          ensureSection('قياسات عامة');
        }
        currentSection.items.push(itemObj);

        const mismatch = oldResult !== null && Math.abs(Math.abs(oldResult) - Math.abs(computed)) > 0.015;
        if (mismatch) mismatchesCount++;

        linesMeta.push({
          lineNo: i + 1,
          type: 'item',
          raw: original,
          item: itemObj,
          computed: computed,
          oldResult: oldResult,
          mismatch: mismatch,
          sectionName: currentSection.name
        });
      } else {
        // Pure text line with no digits -> treat as a section header (like "البلكونة")
        const cleanDigitsCheck = normalizeDigits(trimmed);
        const hdrDateMatch = cleanDigitsCheck.match(/^(.+?)\s+(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
        if (hdrDateMatch && !/[*=×]/.test(cleanDigitsCheck)) {
          const dN = parseInt(hdrDateMatch[2], 10);
          const mN = parseInt(hdrDateMatch[3], 10);
          const iso = (dN >= 1 && dN <= 31 && mN >= 1 && mN <= 12)
            ? hdrDateMatch[4] + '-' + String(mN).padStart(2, '0') + '-' + String(dN).padStart(2, '0')
            : '';
          linesMeta.push({ lineNo: i + 1, type: 'header', title: hdrDateMatch[1].trim(), date: iso, raw: original });
        } else if (!/\d/.test(cleanDigitsCheck) && trimmed.length <= 60) {
          const secName = trimmed.replace(/[:：]+$/, '').trim();
          ensureSection(secName);
          linesMeta.push({ lineNo: i + 1, type: 'section', name: secName, raw: original });
        } else {
          errorsCount++;
          linesMeta.push({ lineNo: i + 1, type: 'error', raw: original });
        }
      }
    }

    // Remove empty sections created accidentally ONLY if they have zero items?
    // Keep sections user explicitly typed if in preview; compute grand total.
    let grandTotal = 0;
    for (let s = 0; s < sections.length; s++) {
      grandTotal += computeSectionTotal(sections[s]);
    }
    grandTotal = roundClean(grandTotal, 4);

    return {
      sections: sections,
      linesMeta: linesMeta,
      grandTotal: grandTotal,
      ignoredSummaries: ignoredSummaries,
      mismatchesCount: mismatchesCount,
      errorsCount: errorsCount
    };
  }

  function serializeSectionsToText(sections) {
    if (!Array.isArray(sections) || sections.length === 0) return '';
    const blocks = [];
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      const lines = [];
      if (sec.name) {
        lines.push(sec.name + ':');
      }
      const items = Array.isArray(sec.items) ? sec.items : [];
      for (let j = 0; j < items.length; j++) {
        const it = items[j];
        let line = it.isDeduction ? '-' : '';
        line += cleanExprForShare(it.expr);
        if (Number(it.qty) > 1) {
          line += '*' + it.qty;
        }
        if (it.note && it.note.trim()) {
          line += ' (' + it.note.trim() + ')';
        }
        lines.push(line);
      }
      blocks.push(lines.join('\n'));
    }
    return blocks.join('\n\n');
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '';
    const m = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return String(isoDate);
    return parseInt(m[3], 10) + '/' + parseInt(m[2], 10) + '/' + m[1];
  }

  function buildShareText(note, settings) {
    const unit = (settings && settings.unit) || 'm²';
    const decMode = (settings && settings.decimals) || 'auto';
    const lines = [];

    lines.push((note.title || 'قياس بدون عنوان').trim());
    if (note.date) {
      lines.push(formatDisplayDate(note.date));
    }
    if (note.generalNote && note.generalNote.trim()) {
      lines.push(note.generalNote.trim());
    }
    lines.push('');

    const sections = Array.isArray(note.sections) ? note.sections : [];
    for (let i = 0; i < sections.length; i++) {
      const sec = sections[i];
      const items = Array.isArray(sec.items) ? sec.items : [];
      if (items.length === 0) continue;

      lines.push((sec.name || 'قياسات') + ':');
      for (let j = 0; j < items.length; j++) {
        const it = items[j];
        const res = computeItemResult(it);
        let exprStr = cleanExprForShare(it.expr);
        if (Number(it.qty) > 1) {
          exprStr += '*' + it.qty;
        }
        const prefix = it.isDeduction ? '-' : '';
        const resStr = formatNumber(Math.abs(res), decMode);
        const noteSuffix = it.note && it.note.trim() ? ' (' + it.note.trim() + ')' : '';
        lines.push(prefix + exprStr + '=' + prefix + resStr + unit + noteSuffix);
      }

      if (items.length > 1) {
        const sub = computeSectionTotal(sec);
        lines.push('=' + formatNumber(sub, decMode) + unit);
      }
      lines.push('');
    }

    const stats = computeNoteStats(note);
    lines.push('المجموع= ' + formatNumber(stats.totalArea, decMode) + unit);

    if (note.showCost && Number(note.pricePerMeter) > 0) {
      const cost = roundClean(stats.totalArea * Number(note.pricePerMeter), 3);
      lines.push(
        'التكلفة (' + formatMoney(note.pricePerMeter) + ' ر.ع/' + unit + ') = ' + formatMoney(cost) + ' ر.ع'
      );
    }

    return lines.join('\n').trim();
  }

  global.QParser = {
    normalizeDigits: normalizeDigits,
    normalizeOperators: normalizeOperators,
    evalExpression: evalExpression,
    cleanExprForDisplay: cleanExprForDisplay,
    cleanExprForShare: cleanExprForShare,
    extractDims: extractDims,
    roundClean: roundClean,
    formatNumber: formatNumber,
    formatMoney: formatMoney,
    formatDisplayDate: formatDisplayDate,
    computeItemResult: computeItemResult,
    computeSectionTotal: computeSectionTotal,
    computeNoteStats: computeNoteStats,
    parseFreeformNote: parseFreeformNote,
    serializeSectionsToText: serializeSectionsToText,
    buildShareText: buildShareText,
    genId: genId
  };
})(window);
