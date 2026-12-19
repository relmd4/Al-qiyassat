(function () {
  'use strict';

  const P = window.QParser;
  const STORAGE_KEY = 'al_qiyassat_v1_state';
  const SCHEMA_VERSION = 1;

  const DEFAULT_SECTION_PRESETS = [
    'الحمامات',
    'البلكونة',
    'السطح',
    'منطقة المغسلة',
    'الستور',
    'المطبخ',
    'الصالة',
    'الغرف',
    'الممر',
    'الدرج',
    'الحوش',
    'الخزان'
  ];

  const DEFAULT_NOTE_PRESETS = [
    'بيسكو ريبير',
    'طبقة ثانية',
    'مع الوزرة',
    'بدون وزرة',
    'خصم فتحة'
  ];

  function createSeedNotes() {
    return [
      {
        id: 'note_seed_waqqas_20261213',
        title: 'وقاص الهنائي',
        date: '2026-12-13',
        createdAt: '2026-12-15T06:38:00.000Z',
        updatedAt: '2026-12-15T06:38:00.000Z',
        favorite: false,
        folder: 'غير مصنف',
        generalNote: '',
        showCost: false,
        pricePerMeter: '',
        sections: [
          {
            id: 'sec_seed_w1',
            name: 'البلكونة',
            collapsed: false,
            items: [
              { id: 'itm_w1', expr: '5.9*4.4', length: '5.9', width: '4.4', qty: 1, isDeduction: false, note: 'بيسكو ريبير' },
              { id: 'itm_w2', expr: '6.5*21', length: '6.5', width: '21', qty: 1, isDeduction: false, note: '' },
              { id: 'itm_w3', expr: '7*6.5', length: '7', width: '6.5', qty: 1, isDeduction: false, note: '' },
              { id: 'itm_w4', expr: '5.9*5.8', length: '5.9', width: '5.8', qty: 1, isDeduction: false, note: '' }
            ]
          },
          {
            id: 'sec_seed_w2',
            name: 'السطح',
            collapsed: false,
            items: [
              { id: 'itm_w5', expr: '13.2*5.9', length: '13.2', width: '5.9', qty: 1, isDeduction: false, note: '' },
              { id: 'itm_w6', expr: '9.5*5.8', length: '9.5', width: '5.8', qty: 1, isDeduction: false, note: '' }
            ]
          },
          {
            id: 'sec_seed_w3',
            name: 'الستور',
            collapsed: false,
            items: [
              { id: 'itm_w7', expr: '4*4.50', length: '4', width: '4.50', qty: 1, isDeduction: false, note: '' }
            ]
          }
        ]
      },
      {
        id: 'note_seed_basim_20261104',
        title: 'باسم عبد السلام الشكيلي جبرين٣',
        date: '2026-11-04',
        createdAt: '2026-12-01T04:34:00.000Z',
        updatedAt: '2026-12-01T04:34:00.000Z',
        favorite: false,
        folder: 'غير مصنف',
        generalNote: '',
        showCost: false,
        pricePerMeter: '',
        sections: [
          {
            id: 'sec_seed_b1',
            name: 'الحمامات',
            collapsed: false,
            items: [
              { id: 'itm_b1', expr: '4*2.50', length: '4', width: '2.50', qty: 1, isDeduction: false, note: '' },
              { id: 'itm_b2', expr: '2.30*2.20', length: '2.30', width: '2.20', qty: 1, isDeduction: false, note: '' },
              { id: 'itm_b3', expr: '4.10*2.70', length: '4.10', width: '2.70', qty: 1, isDeduction: false, note: '' },
              { id: 'itm_b4', expr: '3.10*2.20', length: '3.10', width: '2.20', qty: 1, isDeduction: false, note: '' }
            ]
          },
          {
            id: 'sec_seed_b2',
            name: 'البلكونة',
            collapsed: false,
            items: [
              { id: 'itm_b5', expr: '5.30*5.30', length: '5.30', width: '5.30', qty: 1, isDeduction: false, note: '' }
            ]
          },
          {
            id: 'sec_seed_b3',
            name: 'السطح',
            collapsed: false,
            items: [
              { id: 'itm_b6', expr: '15.80*9.70', length: '15.80', width: '9.70', qty: 1, isDeduction: false, note: '' },
              { id: 'itm_b7', expr: '13.50*5.60', length: '13.50', width: '5.60', qty: 1, isDeduction: false, note: '' }
            ]
          },
          {
            id: 'sec_seed_b4',
            name: 'منطقة المغسلة',
            collapsed: false,
            items: [
              { id: 'itm_b8', expr: '3.40*2.30', length: '3.40', width: '2.30', qty: 1, isDeduction: false, note: '' }
            ]
          }
        ]
      }
    ];
  }

  function defaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      settings: {
        theme: 'dark',
        unit: 'm²',
        decimals: 'auto',
        sectionPresets: DEFAULT_SECTION_PRESETS.slice(),
        notePresets: DEFAULT_NOTE_PRESETS.slice()
      },
      notes: createSeedNotes()
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        const fresh = defaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.notes)) {
        return defaultState();
      }
      parsed.schemaVersion = SCHEMA_VERSION;
      parsed.settings = Object.assign(
        {
          theme: 'dark',
          unit: 'm²',
          decimals: 'auto',
          sectionPresets: DEFAULT_SECTION_PRESETS.slice(),
          notePresets: DEFAULT_NOTE_PRESETS.slice()
        },
        parsed.settings || {}
      );
      if (!Array.isArray(parsed.settings.sectionPresets)) {
        parsed.settings.sectionPresets = DEFAULT_SECTION_PRESETS.slice();
      }
      if (!Array.isArray(parsed.settings.notePresets)) {
        parsed.settings.notePresets = DEFAULT_NOTE_PRESETS.slice();
      }
      return parsed;
    } catch (err) {
      console.error('Failed to load state:', err);
      return defaultState();
    }
  }

  let state = loadState();
  let currentView = 'home';
  let activeNoteId = null;
  let homeFilter = 'all';
  let searchQuery = '';
  let freeformMode = 'edit'; // 'edit' | 'new'
  let editingTarget = null;  // { secId, itemId }
  let editUseFormula = false;
  let editIsDeduct = false;
  let undoTimer = null;
  let undoCallback = null;
  let toastTimer = null;
  let sectionDrafts = {};    // { [secId]: { len, wid, expr, formulaMode, qty, deduct, note, extrasOpen } }
  let promptCallback = null;
  let pendingHistoryPop = false;

  const $ = function (id) {
    return document.getElementById(id);
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function fmtArea(val) {
    return P.formatNumber(val, state.settings.decimals) + ' ' + state.settings.unit;
  }

  function fmtAreaNoSpace(val) {
    return P.formatNumber(val, state.settings.decimals) + state.settings.unit;
  }

  function saveState(statusMsg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (statusMsg && $('noteSavedStatus')) {
        $('noteSavedStatus').textContent = statusMsg;
      }
    } catch (err) {
      showToast('تعذّر الحفظ في ذاكرة الهاتف (المساحة ممتلئة)');
    }
  }

  function getActiveNote() {
    if (!activeNoteId) return null;
    for (let i = 0; i < state.notes.length; i++) {
      if (state.notes[i].id === activeNoteId) return state.notes[i];
    }
    return null;
  }

  function touchNote(note) {
    if (note) {
      note.updatedAt = new Date().toISOString();
    }
    saveState('محفوظ تلقائياً');
  }

  function applyTheme() {
    const isLight = state.settings.theme === 'light';
    document.body.classList.toggle('theme-light', isLight);
    const meta = $('metaThemeColor');
    if (meta) meta.setAttribute('content', isLight ? '#f4f5f7' : '#000000');
    if ($('iconThemeSun') && $('iconThemeMoon')) {
      $('iconThemeSun').classList.toggle('hidden', isLight);
      $('iconThemeMoon').classList.toggle('hidden', !isLight);
    }
    updateSegmented($('segTheme'), state.settings.theme);
    updateSegmented($('segUnit'), state.settings.unit);
    updateSegmented($('segDecimals'), state.settings.decimals);
  }

  function updateSegmented(container, val) {
    if (!container) return;
    const btns = container.querySelectorAll('.seg-btn');
    for (let i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-val') === val);
    }
  }

  // ==================== TOAST & UNDO ====================
  function showToast(msg, onUndo) {
    const toast = $('toast');
    const txt = $('toastText');
    const undoBtn = $('toastUndoBtn');
    if (toastTimer) clearTimeout(toastTimer);
    if (undoTimer) clearTimeout(undoTimer);
    undoCallback = null;

    txt.textContent = msg;
    if (typeof onUndo === 'function') {
      undoCallback = onUndo;
      undoBtn.classList.remove('hidden');
      undoTimer = setTimeout(function () {
        undoCallback = null;
        undoBtn.classList.add('hidden');
        toast.classList.add('hidden');
      }, 5000);
    } else {
      undoBtn.classList.add('hidden');
      toastTimer = setTimeout(function () {
        toast.classList.add('hidden');
      }, 2400);
    }
    toast.classList.remove('hidden');
  }

  $('toastUndoBtn').addEventListener('click', function () {
    const cb = undoCallback;
    undoCallback = null;
    if (undoTimer) clearTimeout(undoTimer);
    $('toast').classList.add('hidden');
    if (typeof cb === 'function') cb();
  });

  // ==================== CLIPBOARD & SHARE ====================
  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(successMsg || 'تم النسخ');
        },
        function () {
          if (fallbackCopy(text)) {
            showToast(successMsg || 'تم النسخ');
          } else {
            showToast('لم يتم النسخ — انسخ يدوياً من المربع');
          }
        }
      );
    } else {
      if (fallbackCopy(text)) {
        showToast(successMsg || 'تم النسخ');
      } else {
        showToast('لم يتم النسخ — انسخ يدوياً من المربع');
      }
    }
  }

  function nativeShare(title, text) {
    if (navigator.share && typeof navigator.share === 'function') {
      navigator.share({ title: title || 'القياسات', text: text }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyText(text, 'تم النسخ — جاهز للإرسال في واتساب');
      });
    } else {
      copyText(text, 'تم النسخ — جاهز للإرسال في واتساب');
    }
  }

  // ==================== NAVIGATION & HARDWARE BACK ====================
  function setVisibleView(viewName) {
    currentView = viewName;
    $('view-home').classList.toggle('hidden', viewName !== 'home');
    $('view-note').classList.toggle('hidden', viewName !== 'note');
    $('view-freeform').classList.toggle('hidden', viewName !== 'freeform');
    $('view-settings').classList.toggle('hidden', viewName !== 'settings');
    window.scrollTo(0, 0);
  }

  function pushNav(tag) {
    try {
      window.history.pushState({ view: tag, ts: Date.now() }, '');
    } catch (e) {}
  }

  function getOpenModalId() {
    const ids = [
      'modal-confirm',
      'modal-prompt',
      'modal-backup-text',
      'modal-menu',
      'modal-share',
      'modal-edit-item'
    ];
    for (let i = 0; i < ids.length; i++) {
      const el = $(ids[i]);
      if (el && !el.classList.contains('hidden')) return ids[i];
    }
    return null;
  }

  function openModal(id) {
    const el = $(id);
    if (!el) return;
    el.classList.remove('hidden');
    pushNav('modal:' + id);
  }

  function closeModal(id, fromPop) {
    const el = $(id);
    if (!el || el.classList.contains('hidden')) return;
    el.classList.add('hidden');
    if (!fromPop && window.history.state && window.history.state.view === 'modal:' + id) {
      pendingHistoryPop = true;
      try {
        window.history.back();
      } catch (e) {
        pendingHistoryPop = false;
      }
    }
  }

  window.addEventListener('popstate', function () {
    if (pendingHistoryPop) {
      pendingHistoryPop = false;
      return;
    }
    const openModalId = getOpenModalId();
    if (openModalId) {
      closeModal(openModalId, true);
      return;
    }
    if (currentView === 'freeform') {
      if (freeformMode === 'edit' && getActiveNote()) {
        setVisibleView('note');
        renderNoteEditor();
      } else {
        setVisibleView('home');
        renderHome();
      }
      return;
    }
    if (currentView === 'note' || currentView === 'settings') {
      activeNoteId = null;
      setVisibleView('home');
      renderHome();
    }
  });

  // Close modal when tapping backdrop or X button
  document.addEventListener('click', function (ev) {
    const closeTarget = ev.target.closest('[data-close-modal]');
    if (closeTarget) {
      closeModal(closeTarget.getAttribute('data-close-modal'));
      return;
    }
    if (ev.target.classList && ev.target.classList.contains('modal-backdrop')) {
      closeModal(ev.target.id);
    }
  });

  // ==================== CUSTOM PROMPT & CONFIRM ====================
  function showPrompt(title, defaultVal, placeholder, cb) {
    $('promptModalTitle').textContent = title;
    const inp = $('promptModalInput');
    inp.value = defaultVal || '';
    inp.placeholder = placeholder || '';
    promptCallback = cb;
    openModal('modal-prompt');
    setTimeout(function () {
      inp.focus();
      inp.select();
    }, 60);
  }

  $('btnPromptCancel').addEventListener('click', function () {
    promptCallback = null;
    closeModal('modal-prompt');
  });

  $('btnPromptOk').addEventListener('click', function () {
    const cb = promptCallback;
    const val = $('promptModalInput').value.trim();
    promptCallback = null;
    closeModal('modal-prompt');
    if (typeof cb === 'function') cb(val);
  });

  $('promptModalInput').addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      $('btnPromptOk').click();
    }
  });

  function showConfirm(title, message, buttons) {
    $('confirmModalTitle').textContent = title;
    $('confirmModalMessage').textContent = message;
    const row = $('confirmActionsRow');
    row.innerHTML = '';
    buttons.forEach(function (b) {
      const btn = document.createElement('button');
      btn.className = b.className || 'btn-secondary';
      btn.style.flex = b.flex || '1';
      btn.textContent = b.label;
      btn.addEventListener('click', function () {
        closeModal('modal-confirm');
        if (typeof b.onClick === 'function') b.onClick();
      });
      row.appendChild(btn);
    });
    openModal('modal-confirm');
  }

  function showMenuModal(title, items) {
    $('menuModalTitle').textContent = title;
    const list = $('menuModalList');
    list.innerHTML = '';
    items.forEach(function (item) {
      const btn = document.createElement('button');
      btn.className = 'menu-item-btn' + (item.danger ? ' danger' : '');
      btn.innerHTML = '<span>' + esc(item.label) + '</span>' + (item.badge ? '<span style="font-size:0.78rem; color:var(--text-3);">' + esc(item.badge) + '</span>' : '');
      btn.addEventListener('click', function () {
        closeModal('modal-menu');
        if (typeof item.onClick === 'function') {
          setTimeout(item.onClick, 30);
        }
      });
      list.appendChild(btn);
    });
    openModal('modal-menu');
  }

  // ==================== VIEW 1: HOME ====================
  function noteMatchesSearch(note, q) {
    if (!q) return true;
    const nq = P.normalizeDigits(q).toLowerCase().trim();
    if (!nq) return true;
    const haystack = [];
    haystack.push(note.title || '');
    haystack.push(note.date || '');
    haystack.push(P.formatDisplayDate(note.date));
    haystack.push(note.folder || '');
    haystack.push(note.generalNote || '');
    if (Array.isArray(note.sections)) {
      note.sections.forEach(function (sec) {
        haystack.push(sec.name || '');
        if (Array.isArray(sec.items)) {
          sec.items.forEach(function (it) {
            haystack.push(it.note || '');
            haystack.push(it.expr || '');
          });
        }
      });
    }
    return P.normalizeDigits(haystack.join(' ')).toLowerCase().indexOf(nq) !== -1;
  }

  function renderHome() {
    applyTheme();

    let totalNotes = state.notes.length;
    let totalAllArea = 0;
    state.notes.forEach(function (n) {
      totalAllArea += P.computeNoteStats(n).totalArea;
    });

    $('homeNotesCount').textContent = String(totalNotes);
    $('homeTotalArea').textContent = fmtArea(totalAllArea);

    const filterBtns = $('homeFilterChips').querySelectorAll('.chip');
    for (let i = 0; i < filterBtns.length; i++) {
      filterBtns[i].classList.toggle('active', filterBtns[i].getAttribute('data-filter') === homeFilter);
    }

    $('btnClearSearch').classList.toggle('hidden', !searchQuery);

    const filtered = state.notes
      .filter(function (n) {
        if (homeFilter === 'fav' && !n.favorite) return false;
        if (homeFilter !== 'all' && homeFilter !== 'fav' && (n.folder || 'غير مصنف') !== homeFilter) {
          return false;
        }
        return noteMatchesSearch(n, searchQuery);
      })
      .sort(function (a, b) {
        if (!!a.favorite !== !!b.favorite) return a.favorite ? -1 : 1;
        return String(b.updatedAt || b.date || '').localeCompare(String(a.updatedAt || a.date || ''));
      });

    const listEl = $('notesList');
    listEl.innerHTML = '';

    if (filtered.length === 0) {
      $('homeEmptyState').classList.remove('hidden');
      $('emptyTitle').textContent = state.notes.length === 0 ? 'لا توجد نوتات بعد' : 'لا توجد نتائج مطابقة';
      $('emptySub').textContent =
        state.notes.length === 0
          ? 'اضغط «قياس جديد» أو الصق نوتة قديمة لبدء الحساب التلقائي'
          : 'جرّب مسح البحث أو تغيير الفلتر';
      return;
    }

    $('homeEmptyState').classList.add('hidden');

    filtered.forEach(function (note) {
      const stats = P.computeNoteStats(note);
      const card = document.createElement('div');
      card.className = 'note-card';
      card.setAttribute('data-note-id', note.id);

      const folderVal = note.folder || 'غير مصنف';
      const folderClass =
        folderVal === 'منجز' ? 'done' : folderVal === 'جاري' ? 'active-work' : '';

      const secPills = (note.sections || [])
        .filter(function (s) { return (s.items || []).length > 0 || s.name; })
        .slice(0, 5)
        .map(function (s) {
          const sub = P.computeSectionTotal(s);
          return '<span class="sec-preview-pill">' + esc(s.name) + ' <span class="ltr" style="color:var(--green); font-weight:700;">' + P.formatNumber(sub, state.settings.decimals) + '</span></span>';
        })
        .join('');

      const starSvg = note.favorite
        ? '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';

      card.innerHTML =
        '<div class="note-card-top">' +
          '<div class="note-card-title-wrap">' +
            '<h3 class="note-card-title">' + esc(note.title || 'قياس بدون عنوان') + '</h3>' +
            '<div class="note-card-meta">' +
              '<span class="ltr">' + esc(P.formatDisplayDate(note.date)) + '</span>' +
              '<span class="folder-tag ' + folderClass + '">' + esc(folderVal === 'جاري' ? 'جاري العمل' : folderVal) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="note-card-actions">' +
            '<button class="mini-icon-btn ' + (note.favorite ? 'fav' : '') + '" data-card-action="fav" aria-label="مفضلة">' + starSvg + '</button>' +
            '<button class="mini-icon-btn" data-card-action="menu" aria-label="خيارات">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="5" r="1.2"></circle><circle cx="12" cy="12" r="1.2"></circle><circle cx="12" cy="19" r="1.2"></circle></svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
        (secPills ? '<div class="note-card-sections">' + secPills + '</div>' : '') +
        '<div class="note-card-bottom">' +
          '<span class="note-card-count">' + stats.sectionCount + ' أقسام • ' + stats.itemCount + ' قياس</span>' +
          '<span class="note-card-total ltr">' + fmtArea(stats.totalArea) + '</span>' +
        '</div>';

      card.addEventListener('click', function (ev) {
        const actBtn = ev.target.closest('[data-card-action]');
        if (actBtn) {
          ev.stopPropagation();
          const act = actBtn.getAttribute('data-card-action');
          if (act === 'fav') {
            note.favorite = !note.favorite;
            touchNote(note);
            renderHome();
          } else if (act === 'menu') {
            openCardMenu(note);
          }
          return;
        }
        openNote(note.id);
      });

      listEl.appendChild(card);
    });
  }

  function openCardMenu(note) {
    showMenuModal(note.title || 'خيارات النوتة', [
      {
        label: 'مشاركة / نسخ النص المنسّق',
        onClick: function () { openShareModal(note); }
      },
      {
        label: note.favorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة ⭐',
        onClick: function () {
          note.favorite = !note.favorite;
          touchNote(note);
          renderHome();
        }
      },
      {
        label: 'تكرار النوتة',
        onClick: function () { duplicateNote(note); }
      },
      {
        label: 'حذف النوتة',
        danger: true,
        onClick: function () { deleteNoteWithUndo(note.id); }
      }
    ]);
  }

  function duplicateNote(src) {
    const clone = JSON.parse(JSON.stringify(src));
    clone.id = P.genId('note');
    clone.title = (src.title || 'قياس') + ' (نسخة)';
    clone.createdAt = new Date().toISOString();
    clone.updatedAt = clone.createdAt;
    clone.sections.forEach(function (sec) {
      sec.id = P.genId('sec');
      sec.items.forEach(function (it) {
        it.id = P.genId('itm');
      });
    });
    state.notes.unshift(clone);
    saveState();
    renderHome();
    showToast('تم تكرار النوتة');
  }

  function deleteNoteWithUndo(noteId) {
    const idx = state.notes.findIndex(function (n) { return n.id === noteId; });
    if (idx === -1) return;
    const removed = state.notes[idx];
    state.notes.splice(idx, 1);
    saveState();
    if (activeNoteId === noteId) {
      activeNoteId = null;
      setVisibleView('home');
    }
    renderHome();
    showToast('تم حذف النوتة', function () {
      state.notes.splice(idx, 0, removed);
      saveState();
      renderHome();
      showToast('تمت استعادة النوتة');
    });
  }

  // Home Event Listeners
  $('searchInput').addEventListener('input', function (ev) {
    searchQuery = ev.target.value;
    renderHome();
  });

  $('btnClearSearch').addEventListener('click', function () {
    searchQuery = '';
    $('searchInput').value = '';
    renderHome();
  });

  $('homeFilterChips').addEventListener('click', function (ev) {
    const btn = ev.target.closest('.chip');
    if (!btn) return;
    homeFilter = btn.getAttribute('data-filter');
    renderHome();
  });

  $('btnHomeTheme').addEventListener('click', function () {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  });

  $('btnOpenSettings').addEventListener('click', function () {
    pushNav('settings');
    setVisibleView('settings');
    renderSettings();
  });

  $('btnNewNote').addEventListener('click', function () {
    const note = {
      id: P.genId('note'),
      title: '',
      date: todayIso(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      favorite: false,
      folder: 'غير مصنف',
      generalNote: '',
      showCost: false,
      pricePerMeter: '',
      sections: [
        {
          id: P.genId('sec'),
          name: 'الحمامات',
          collapsed: false,
          items: []
        }
      ]
    };
    state.notes.unshift(note);
    saveState();
    openNote(note.id, true);
  });

  $('btnHomePasteImport').addEventListener('click', function () {
    openFreeform('new');
  });

  // ==================== VIEW 2: NOTE EDITOR ====================
  function openNote(noteId, focusTitle) {
    activeNoteId = noteId;
    sectionDrafts = {};
    pushNav('note');
    setVisibleView('note');
    renderNoteEditor();
    if (focusTitle) {
      setTimeout(function () {
        $('noteTitleInput').focus();
      }, 80);
    }
  }

  function getDraft(secId) {
    if (!sectionDrafts[secId]) {
      sectionDrafts[secId] = {
        len: '',
        wid: '',
        expr: '',
        formulaMode: false,
        qty: '1',
        deduct: false,
        note: '',
        extrasOpen: false
      };
    }
    return sectionDrafts[secId];
  }

  function computeDraftPreview(draft) {
    let rawExpr = '';
    if (draft.formulaMode) {
      rawExpr = draft.expr.trim();
    } else {
      const l = P.normalizeDigits(draft.len).trim();
      const w = P.normalizeDigits(draft.wid).trim();
      if (l && w) {
        rawExpr = l + '*' + w;
      } else if (l) {
        rawExpr = l;
      } else if (w) {
        rawExpr = w;
      }
    }
    if (!rawExpr) return { valid: false, expr: '', result: 0 };
    const base = P.evalExpression(rawExpr);
    if (base === null) return { valid: false, expr: rawExpr, result: 0, error: true };
    const qty = Math.max(1, parseInt(P.normalizeDigits(draft.qty), 10) || 1);
    const val = Math.abs(base * qty);
    const signed = draft.deduct || base < 0 ? -P.roundClean(val, 4) : P.roundClean(val, 4);
    return { valid: true, expr: rawExpr, qty: qty, result: signed, isDeduct: draft.deduct || base < 0 };
  }

  function updateTotalsOnly(note) {
    const stats = P.computeNoteStats(note);
    $('btnCopyGrandTotal').textContent = fmtArea(stats.totalArea);

    const hasCost = !!note.showCost;
    $('noteCostBar').classList.toggle('hidden', !hasCost);
    const rate = parseFloat(P.normalizeDigits(note.pricePerMeter));
    if (hasCost && Number.isFinite(rate) && rate > 0) {
      const cost = P.roundClean(stats.totalArea * rate, 3);
      $('noteCostTotal').textContent = P.formatMoney(cost) + ' ر.ع';
      $('bottomCostBadge').textContent = '(' + P.formatMoney(cost) + ' ر.ع)';
      $('bottomCostBadge').classList.remove('hidden');
    } else {
      $('noteCostTotal').textContent = '0.000 ر.ع';
      $('bottomCostBadge').classList.add('hidden');
    }

    $('btnBottomFav').classList.toggle('active', !!note.favorite);
    $('noteFavIcon').setAttribute('fill', note.favorite ? 'currentColor' : 'none');
    $('noteTopTitle').textContent = note.title ? note.title : 'نوتة قياس جديدة';
  }

  function renderNoteEditor(focusSpec) {
    const note = getActiveNote();
    if (!note) {
      setVisibleView('home');
      renderHome();
      return;
    }

    $('noteTitleInput').value = note.title || '';
    $('noteDateInput').value = note.date || todayIso();
    $('noteFolderSelect').value = note.folder || 'غير مصنف';
    $('noteGeneralInput').value = note.generalNote || '';
    $('notePriceInput').value = note.pricePerMeter || '';
    $('noteSavedStatus').textContent = 'محفوظ تلقائياً';

    updateTotalsOnly(note);

    // Quick section preset chips
    const presetsEl = $('quickSectionPresets');
    presetsEl.innerHTML = '';
    (state.settings.sectionPresets || []).forEach(function (name) {
      const btn = document.createElement('button');
      btn.className = 'chip subtle';
      btn.textContent = '+ ' + name;
      btn.addEventListener('click', function () {
        addSectionToNote(name);
      });
      presetsEl.appendChild(btn);
    });

    // Sections container
    const container = $('sectionsContainer');
    container.innerHTML = '';

    (note.sections || []).forEach(function (sec, sIdx) {
      const draft = getDraft(sec.id);
      const sub = P.computeSectionTotal(sec);
      const card = document.createElement('div');
      card.className = 'section-card' + (sec.collapsed ? ' collapsed' : '');
      card.setAttribute('data-sec-id', sec.id);

      // Header
      const header = document.createElement('div');
      header.className = 'section-header';
      header.innerHTML =
        '<div class="section-header-right">' +
          '<button class="collapse-btn" data-sec-act="toggle" aria-label="طي أو فتح">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
          '</button>' +
          '<h3 class="section-title">' + esc(sec.name) + '</h3>' +
          '<span class="section-count">' + (sec.items || []).length + '</span>' +
        '</div>' +
        '<div class="section-header-left">' +
          '<span class="section-subtotal ltr ' + (sub < 0 ? 'neg' : '') + '">= ' + fmtArea(sub) + '</span>' +
          '<button class="mini-icon-btn" data-sec-act="menu" aria-label="خيارات القسم">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="5" r="1.2"></circle><circle cx="12" cy="12" r="1.2"></circle><circle cx="12" cy="19" r="1.2"></circle></svg>' +
          '</button>' +
        '</div>';

      header.addEventListener('click', function (ev) {
        const menuBtn = ev.target.closest('[data-sec-act="menu"]');
        if (menuBtn) {
          ev.stopPropagation();
          openSectionMenu(note, sec, sIdx);
          return;
        }
        sec.collapsed = !sec.collapsed;
        touchNote(note);
        card.classList.toggle('collapsed', sec.collapsed);
      });

      const body = document.createElement('div');
      body.className = 'section-body';

      // Items list
      const itemsList = document.createElement('div');
      itemsList.className = 'items-list';

      if (!sec.items || sec.items.length === 0) {
        itemsList.innerHTML = '<div class="section-empty-hint">أدخل الطول × العرض بالأسفل وسيتم الحساب تلقائياً</div>';
      } else {
        sec.items.forEach(function (it) {
          const val = P.computeItemResult(it);
          const row = document.createElement('div');
          row.className = 'item-row';
          row.innerHTML =
            '<div class="item-main">' +
              '<div class="item-expr-line">' +
                '<span class="item-expr">' + esc(P.cleanExprForDisplay(it.expr)) + '</span>' +
                (Number(it.qty) > 1 ? '<span class="item-qty-badge">×' + esc(it.qty) + '</span>' : '') +
                (it.isDeduction ? '<span class="item-deduct-badge">خصم −</span>' : '') +
              '</div>' +
              (it.note ? '<div class="item-note-text">(' + esc(it.note) + ')</div>' : '') +
            '</div>' +
            '<div class="item-right-side">' +
              '<span class="item-result ltr ' + (val < 0 ? 'neg' : '') + '">= ' + fmtArea(val) + '</span>' +
              '<button class="item-del-btn" data-act="del" aria-label="حذف القياس">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                  '<polyline points="3 6 5 6 21 6"></polyline>' +
                  '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
                  '<path d="M10 11v6M14 11v6"></path>' +
                '</svg>' +
              '</button>' +
            '</div>';

          row.addEventListener('click', function (ev) {
            if (ev.target.closest('[data-act="del"]')) {
              ev.stopPropagation();
              deleteItemWithUndo(note, sec, it.id);
              return;
            }
            openEditItemModal(sec.id, it.id);
          });

          itemsList.appendChild(row);
        });
      }

      // Fast Inline Add Box
      const addBox = buildAddItemBox(note, sec, draft);

      body.appendChild(itemsList);
      body.appendChild(addBox);
      card.appendChild(header);
      card.appendChild(body);
      container.appendChild(card);
    });

    if (focusSpec && focusSpec.secId) {
      const targetCard = container.querySelector('[data-sec-id="' + focusSpec.secId + '"]');
      if (targetCard) {
        const inp = targetCard.querySelector(
          focusSpec.field === 'expr' ? '.formula-input' : '.len-input'
        );
        if (inp) {
          setTimeout(function () {
            inp.focus();
          }, 30);
        }
      }
    }
  }

  function buildAddItemBox(note, sec, draft) {
    const box = document.createElement('div');
    box.className = 'add-item-box';

    const topRow = document.createElement('div');
    topRow.className = 'add-dims-row';

    let lenInput = null;
    let widInput = null;
    let exprInput = null;

    const addBtn = document.createElement('button');
    addBtn.className = 'add-go-btn';
    addBtn.textContent = '+ حفظ';

    const previewPill = document.createElement('span');
    previewPill.className = 'live-preview-pill muted ltr';

    function refreshPreview() {
      const p = computeDraftPreview(draft);
      if (!p.valid) {
        addBtn.disabled = true;
        if (p.error) {
          previewPill.className = 'live-preview-pill neg';
          previewPill.textContent = 'معادلة غير مكتملة';
        } else {
          previewPill.className = 'live-preview-pill muted';
          previewPill.textContent = draft.formulaMode ? 'مثال: (4+2)*2.5' : 'أدخل الطول × العرض';
        }
      } else {
        addBtn.disabled = false;
        previewPill.className = 'live-preview-pill ltr' + (p.isDeduct ? ' neg' : '');
        previewPill.textContent = '= ' + fmtArea(p.result);
      }
    }

    function commitAdd() {
      const p = computeDraftPreview(draft);
      if (!p.valid) return;

      let cleanExpr = P.normalizeOperators(p.expr).replace(/\s+/g, '');
      let isDeduct = !!draft.deduct;
      if (cleanExpr.startsWith('-')) {
        const absExpr = cleanExpr.slice(1);
        if (P.evalExpression(absExpr) !== null) {
          isDeduct = true;
          cleanExpr = absExpr;
        }
      }
      const dims = P.extractDims(cleanExpr);
      const newItem = {
        id: P.genId('itm'),
        expr: dims.isSimple ? dims.length + '*' + dims.width : cleanExpr,
        length: dims.isSimple ? dims.length : '',
        width: dims.isSimple ? dims.width : '',
        qty: p.qty || 1,
        isDeduction: isDeduct,
        note: (draft.note || '').trim()
      };

      sec.items.push(newItem);
      // Remember custom note tag if user typed something new? Keep presets clean in Settings.
      // Reset inputs keeping formulaMode / extrasOpen smooth
      draft.len = '';
      draft.wid = '';
      draft.expr = '';
      draft.qty = '1';
      draft.deduct = false;
      draft.note = '';

      touchNote(note);
      renderNoteEditor({ secId: sec.id, field: draft.formulaMode ? 'expr' : 'len' });
    }

    addBtn.addEventListener('click', commitAdd);

    if (!draft.formulaMode) {
      lenInput = document.createElement('input');
      lenInput.type = 'text';
      lenInput.setAttribute('inputmode', 'decimal');
      lenInput.className = 'dim-input len-input';
      lenInput.placeholder = 'الطول';
      lenInput.value = draft.len;

      const timesSpan = document.createElement('span');
      timesSpan.className = 'dim-times';
      timesSpan.textContent = '×';

      widInput = document.createElement('input');
      widInput.type = 'text';
      widInput.setAttribute('inputmode', 'decimal');
      widInput.className = 'dim-input wid-input';
      widInput.placeholder = 'العرض';
      widInput.value = draft.wid;

      lenInput.addEventListener('input', function () {
        draft.len = lenInput.value;
        refreshPreview();
      });
      lenInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          widInput.focus();
        }
      });

      widInput.addEventListener('input', function () {
        draft.wid = widInput.value;
        refreshPreview();
      });
      widInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          commitAdd();
        }
      });

      topRow.appendChild(lenInput);
      topRow.appendChild(timesSpan);
      topRow.appendChild(widInput);
      topRow.appendChild(addBtn);
    } else {
      exprInput = document.createElement('input');
      exprInput.type = 'text';
      exprInput.className = 'formula-input';
      exprInput.placeholder = 'مثال: 4*2.5 + 1.2';
      exprInput.value = draft.expr;
      exprInput.addEventListener('input', function () {
        draft.expr = exprInput.value;
        refreshPreview();
      });
      exprInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          commitAdd();
        }
      });
      topRow.appendChild(exprInput);
      topRow.appendChild(addBtn);
    }

    // Extras toggle row + live preview
    const toggleRow = document.createElement('div');
    toggleRow.className = 'add-extras-toggle-row';

    const leftBtns = document.createElement('div');
    leftBtns.style.display = 'flex';
    leftBtns.style.gap = '6px';

    const modeBtn = document.createElement('button');
    modeBtn.className = 'extras-toggle-btn' + (draft.formulaMode ? ' active' : '');
    modeBtn.textContent = draft.formulaMode ? 'طول × عرض' : 'معادلة';
    modeBtn.addEventListener('click', function () {
      draft.formulaMode = !draft.formulaMode;
      renderNoteEditor({ secId: sec.id, field: draft.formulaMode ? 'expr' : 'len' });
    });

    const moreBtn = document.createElement('button');
    const hasActiveExtra = draft.extrasOpen || draft.deduct || draft.note || (parseInt(draft.qty, 10) || 1) > 1;
    moreBtn.className = 'extras-toggle-btn' + (hasActiveExtra ? ' active' : '');
    moreBtn.textContent = draft.extrasOpen ? 'إخفاء التفاصيل' : 'عدد / خصم / ملاحظة';
    moreBtn.addEventListener('click', function () {
      draft.extrasOpen = !draft.extrasOpen;
      renderNoteEditor();
    });

    leftBtns.appendChild(moreBtn);
    leftBtns.appendChild(modeBtn);
    toggleRow.appendChild(leftBtns);
    toggleRow.appendChild(previewPill);

    box.appendChild(topRow);

    if (draft.formulaMode) {
      const opsBar = document.createElement('div');
      opsBar.className = 'math-ops-bar';
      ['×', '+', '−', '÷', '(', ')', '.'].forEach(function (sym) {
        const k = document.createElement('button');
        k.className = 'op-key';
        k.textContent = sym;
        k.addEventListener('click', function () {
          const map = { '×': '*', '−': '-', '÷': '/' };
          const ch = map[sym] || sym;
          const pos = exprInput.selectionStart != null ? exprInput.selectionStart : exprInput.value.length;
          exprInput.value = exprInput.value.slice(0, pos) + ch + exprInput.value.slice(pos);
          draft.expr = exprInput.value;
          exprInput.focus();
          try { exprInput.setSelectionRange(pos + 1, pos + 1); } catch (e) {}
          refreshPreview();
        });
        opsBar.appendChild(k);
      });
      box.appendChild(opsBar);
    }

    box.appendChild(toggleRow);

    // Optional Extras Panel (qty, deduct, note, quick note chips)
    if (draft.extrasOpen) {
      const panel = document.createElement('div');
      panel.className = 'add-extras-panel';

      const r1 = document.createElement('div');
      r1.className = 'extras-row';

      const qtyWrap = document.createElement('div');
      qtyWrap.className = 'qty-wrap';
      qtyWrap.innerHTML = '<span>العدد:</span>';
      const qtyInp = document.createElement('input');
      qtyInp.type = 'number';
      qtyInp.min = '1';
      qtyInp.max = '9999';
      qtyInp.setAttribute('inputmode', 'numeric');
      qtyInp.className = 'qty-input';
      qtyInp.value = draft.qty;
      qtyInp.addEventListener('input', function () {
        draft.qty = qtyInp.value;
        refreshPreview();
      });
      qtyWrap.appendChild(qtyInp);

      const dedBtn = document.createElement('button');
      dedBtn.className = 'deduct-toggle' + (draft.deduct ? ' on' : '');
      dedBtn.textContent = draft.deduct ? '✓ خصم مفعّل (−)' : '− خصم مساحة';
      dedBtn.addEventListener('click', function () {
        draft.deduct = !draft.deduct;
        dedBtn.classList.toggle('on', draft.deduct);
        dedBtn.textContent = draft.deduct ? '✓ خصم مفعّل (−)' : '− خصم مساحة';
        refreshPreview();
      });

      const noteInp = document.createElement('input');
      noteInp.type = 'text';
      noteInp.className = 'note-inline-input';
      noteInp.placeholder = 'ملاحظة (مثل: بيسكو ريبير)';
      noteInp.value = draft.note;
      noteInp.addEventListener('input', function () {
        draft.note = noteInp.value;
      });

      r1.appendChild(qtyWrap);
      r1.appendChild(dedBtn);
      r1.appendChild(noteInp);
      panel.appendChild(r1);

      if (state.settings.notePresets && state.settings.notePresets.length > 0) {
        const chips = document.createElement('div');
        chips.className = 'chips-row';
        chips.style.marginBottom = '0';
        state.settings.notePresets.forEach(function (tag) {
          const c = document.createElement('button');
          c.className = 'chip subtle';
          c.textContent = tag;
          c.addEventListener('click', function () {
            noteInp.value = tag;
            draft.note = tag;
          });
          chips.appendChild(c);
        });
        panel.appendChild(chips);
      }

      box.appendChild(panel);
    }

    refreshPreview();
    return box;
  }

  function addSectionToNote(name) {
    const note = getActiveNote();
    if (!note) return;
    const cleanName = (name || '').trim();
    if (!cleanName) return;
    const newSec = {
      id: P.genId('sec'),
      name: cleanName,
      collapsed: false,
      items: []
    };
    note.sections.push(newSec);
    touchNote(note);
    renderNoteEditor({ secId: newSec.id, field: 'len' });
    setTimeout(function () {
      const el = $('sectionsContainer').querySelector('[data-sec-id="' + newSec.id + '"]');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }

  function openSectionMenu(note, sec, sIdx) {
    const items = [
      {
        label: 'تغيير اسم القسم',
        onClick: function () {
          showPrompt('تغيير اسم القسم', sec.name, 'اسم القسم', function (newName) {
            if (newName) {
              sec.name = newName;
              touchNote(note);
              renderNoteEditor();
            }
          });
        }
      }
    ];
    if (sIdx > 0) {
      items.push({
        label: 'تحريك القسم لأعلى ↑',
        onClick: function () {
          const tmp = note.sections[sIdx - 1];
          note.sections[sIdx - 1] = note.sections[sIdx];
          note.sections[sIdx] = tmp;
          touchNote(note);
          renderNoteEditor();
        }
      });
    }
    if (sIdx < note.sections.length - 1) {
      items.push({
        label: 'تحريك القسم لأسفل ↓',
        onClick: function () {
          const tmp = note.sections[sIdx + 1];
          note.sections[sIdx + 1] = note.sections[sIdx];
          note.sections[sIdx] = tmp;
          touchNote(note);
          renderNoteEditor();
        }
      });
    }
    items.push({
      label: 'حذف القسم بالكامل',
      danger: true,
      onClick: function () {
        const idx = note.sections.findIndex(function (s) { return s.id === sec.id; });
        if (idx === -1) return;
        const removed = note.sections[idx];
        note.sections.splice(idx, 1);
        touchNote(note);
        renderNoteEditor();
        showToast('تم حذف قسم «' + removed.name + '»', function () {
          note.sections.splice(idx, 0, removed);
          touchNote(note);
          renderNoteEditor();
        });
      }
    });
    showMenuModal('قسم: ' + sec.name, items);
  }

  function deleteItemWithUndo(note, sec, itemId) {
    const idx = sec.items.findIndex(function (x) { return x.id === itemId; });
    if (idx === -1) return;
    const removed = sec.items[idx];
    sec.items.splice(idx, 1);
    touchNote(note);
    renderNoteEditor();
    showToast('تم حذف القياس', function () {
      sec.items.splice(idx, 0, removed);
      touchNote(note);
      renderNoteEditor();
    });
  }

  // Note Metadata Bindings
  $('noteTitleInput').addEventListener('input', function (ev) {
    const note = getActiveNote();
    if (!note) return;
    note.title = ev.target.value;
    touchNote(note);
    $('noteTopTitle').textContent = note.title ? note.title : 'نوتة قياس جديدة';
  });

  $('noteDateInput').addEventListener('change', function (ev) {
    const note = getActiveNote();
    if (!note) return;
    note.date = ev.target.value;
    touchNote(note);
  });

  $('noteFolderSelect').addEventListener('change', function (ev) {
    const note = getActiveNote();
    if (!note) return;
    note.folder = ev.target.value;
    touchNote(note);
  });

  $('noteGeneralInput').addEventListener('input', function (ev) {
    const note = getActiveNote();
    if (!note) return;
    note.generalNote = ev.target.value;
    touchNote(note);
  });

  $('notePriceInput').addEventListener('input', function (ev) {
    const note = getActiveNote();
    if (!note) return;
    note.pricePerMeter = ev.target.value;
    touchNote(note);
    updateTotalsOnly(note);
  });

  $('btnAddCustomSection').addEventListener('click', function () {
    const inp = $('customSectionInput');
    const val = inp.value.trim();
    if (!val) return;
    inp.value = '';
    addSectionToNote(val);
  });

  $('customSectionInput').addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      $('btnAddCustomSection').click();
    }
  });

  $('btnNoteBack').addEventListener('click', function () {
    activeNoteId = null;
    setVisibleView('home');
    renderHome();
  });

  $('btnCopyGrandTotal').addEventListener('click', function () {
    const note = getActiveNote();
    if (!note) return;
    const total = P.computeNoteStats(note).totalArea;
    copyText(P.formatNumber(total, state.settings.decimals), 'تم نسخ المجموع: ' + fmtArea(total));
  });

  $('btnBottomShare').addEventListener('click', function () {
    const note = getActiveNote();
    if (note) openShareModal(note);
  });
  $('btnNoteTopShare').addEventListener('click', function () {
    const note = getActiveNote();
    if (note) openShareModal(note);
  });

  $('btnBottomFav').addEventListener('click', function () {
    const note = getActiveNote();
    if (!note) return;
    note.favorite = !note.favorite;
    touchNote(note);
    updateTotalsOnly(note);
    showToast(note.favorite ? 'أضيفت للمفضلة ⭐' : 'أزيلت من المفضلة');
  });

  $('btnBottomFreeform').addEventListener('click', function () {
    openFreeform('edit');
  });
  $('btnNoteTopFreeform').addEventListener('click', function () {
    openFreeform('edit');
  });

  $('btnBottomMore').addEventListener('click', function () {
    const note = getActiveNote();
    if (!note) return;
    showMenuModal('خيارات النوتة', [
      {
        label: note.showCost ? 'إخفاء حساب التكلفة للمتر' : 'تفعيل حساب السعر للمتر (ر.ع)',
        onClick: function () {
          note.showCost = !note.showCost;
          touchNote(note);
          updateTotalsOnly(note);
        }
      },
      {
        label: 'وضع النوتة الحرة / لصق قياسات',
        onClick: function () { openFreeform('edit'); }
      },
      {
        label: 'طي جميع الأقسام',
        onClick: function () {
          note.sections.forEach(function (s) { s.collapsed = true; });
          touchNote(note);
          renderNoteEditor();
        }
      },
      {
        label: 'فتح جميع الأقسام',
        onClick: function () {
          note.sections.forEach(function (s) { s.collapsed = false; });
          touchNote(note);
          renderNoteEditor();
        }
      },
      {
        label: 'تكرار النوتة',
        onClick: function () {
          duplicateNote(note);
          setVisibleView('home');
        }
      },
      {
        label: 'حذف النوتة',
        danger: true,
        onClick: function () {
          showConfirm('حذف النوتة', 'هل تريد حذف «' + (note.title || 'هذه النوتة') + '»؟ يمكنك التراجع خلال 5 ثوانٍ.', [
            { label: 'إلغاء', className: 'btn-secondary' },
            { label: 'حذف', className: 'btn-danger', onClick: function () { deleteNoteWithUndo(note.id); } }
          ]);
        }
      }
    ]);
  });

  // ==================== EDIT ITEM MODAL ====================
  function openEditItemModal(secId, itemId) {
    const note = getActiveNote();
    if (!note) return;
    const sec = note.sections.find(function (s) { return s.id === secId; });
    if (!sec) return;
    const item = sec.items.find(function (x) { return x.id === itemId; });
    if (!item) return;

    editingTarget = { secId: secId, itemId: itemId };
    const dims = P.extractDims(item.expr);
    editUseFormula = !dims.isSimple;
    editIsDeduct = !!item.isDeduction;

    $('editLenInput').value = dims.isSimple ? dims.length : '';
    $('editWidInput').value = dims.isSimple ? dims.width : '';
    $('editExprInput').value = item.expr || '';
    $('editQtyInput').value = String(item.qty || 1);
    $('editNoteInput').value = item.note || '';

    const chipsEl = $('editNoteChips');
    chipsEl.innerHTML = '';
    (state.settings.notePresets || []).forEach(function (tag) {
      const c = document.createElement('button');
      c.className = 'chip subtle';
      c.textContent = tag;
      c.addEventListener('click', function () {
        $('editNoteInput').value = tag;
      });
      chipsEl.appendChild(c);
    });

    syncEditModalUI();
    openModal('modal-edit-item');
  }

  function syncEditModalUI() {
    $('editDimsFields').classList.toggle('hidden', editUseFormula);
    $('editFormulaField').classList.toggle('hidden', !editUseFormula);
    $('btnEditToggleMode').textContent = editUseFormula ? 'التبديل إلى طول × عرض' : 'التبديل لمعادلة حرة';
    $('btnEditDeductToggle').classList.toggle('on', editIsDeduct);
    $('btnEditDeductToggle').textContent = editIsDeduct ? '✓ خصم مفعّل (−)' : '− خصم مساحة';

    let rawExpr = '';
    if (editUseFormula) {
      rawExpr = $('editExprInput').value.trim();
    } else {
      const l = P.normalizeDigits($('editLenInput').value).trim();
      const w = P.normalizeDigits($('editWidInput').value).trim();
      rawExpr = l && w ? l + '*' + w : (l || w);
    }
    const base = P.evalExpression(rawExpr);
    const qty = Math.max(1, parseInt(P.normalizeDigits($('editQtyInput').value), 10) || 1);
    if (base === null) {
      $('editLiveResult').className = 'live-preview-pill neg';
      $('editLiveResult').textContent = 'أدخل قياساً صحيحاً';
    } else {
      const val = editIsDeduct || base < 0 ? -Math.abs(base * qty) : Math.abs(base * qty);
      $('editLiveResult').className = 'live-preview-pill ltr' + (val < 0 ? ' neg' : '');
      $('editLiveResult').textContent = '= ' + fmtArea(val);
    }
  }

  ['editLenInput', 'editWidInput', 'editExprInput', 'editQtyInput'].forEach(function (id) {
    $(id).addEventListener('input', syncEditModalUI);
  });

  $('btnEditToggleMode').addEventListener('click', function () {
    if (!editUseFormula) {
      const l = P.normalizeDigits($('editLenInput').value).trim();
      const w = P.normalizeDigits($('editWidInput').value).trim();
      if (l || w) {
        $('editExprInput').value = l && w ? l + '*' + w : (l || w);
      }
    } else {
      const d = P.extractDims($('editExprInput').value);
      if (d.isSimple) {
        $('editLenInput').value = d.length;
        $('editWidInput').value = d.width;
      }
    }
    editUseFormula = !editUseFormula;
    syncEditModalUI();
  });

  $('btnEditDeductToggle').addEventListener('click', function () {
    editIsDeduct = !editIsDeduct;
    syncEditModalUI();
  });

  $('btnEditSaveItem').addEventListener('click', function () {
    if (!editingTarget) return;
    const note = getActiveNote();
    if (!note) return;
    const sec = note.sections.find(function (s) { return s.id === editingTarget.secId; });
    if (!sec) return;
    const item = sec.items.find(function (x) { return x.id === editingTarget.itemId; });
    if (!item) return;

    let rawExpr = '';
    if (editUseFormula) {
      rawExpr = $('editExprInput').value.trim();
    } else {
      const l = P.normalizeDigits($('editLenInput').value).trim();
      const w = P.normalizeDigits($('editWidInput').value).trim();
      rawExpr = l && w ? l + '*' + w : (l || w);
    }
    const base = P.evalExpression(rawExpr);
    if (base === null) {
      showToast('تحقق من صحة الأرقام المدخلة');
      return;
    }

    let cleanExpr = P.normalizeOperators(rawExpr).replace(/\s+/g, '');
    let isDeduct = editIsDeduct;
    if (cleanExpr.startsWith('-')) {
      const absExpr = cleanExpr.slice(1);
      if (P.evalExpression(absExpr) !== null) {
        isDeduct = true;
        cleanExpr = absExpr;
      }
    }
    const dims = P.extractDims(cleanExpr);
    item.expr = dims.isSimple ? dims.length + '*' + dims.width : cleanExpr;
    item.length = dims.isSimple ? dims.length : '';
    item.width = dims.isSimple ? dims.width : '';
    item.qty = Math.max(1, parseInt(P.normalizeDigits($('editQtyInput').value), 10) || 1);
    item.isDeduction = isDeduct;
    item.note = $('editNoteInput').value.trim();

    touchNote(note);
    closeModal('modal-edit-item');
    renderNoteEditor();
    showToast('تم تحديث القياس');
  });

  $('btnEditDeleteItem').addEventListener('click', function () {
    if (!editingTarget) return;
    const note = getActiveNote();
    if (!note) return;
    const sec = note.sections.find(function (s) { return s.id === editingTarget.secId; });
    if (!sec) return;
    const targetItemId = editingTarget.itemId;
    closeModal('modal-edit-item');
    deleteItemWithUndo(note, sec, targetItemId);
  });

  // ==================== SHARE MODAL ====================
  function openShareModal(note) {
    const text = P.buildShareText(note, state.settings);
    $('sharePreviewTextarea').value = text;
    openModal('modal-share');
  }

  $('btnShareCopyAll').addEventListener('click', function () {
    copyText($('sharePreviewTextarea').value, 'تم نسخ القياسات جاهزة لواتساب');
  });

  $('btnShareNative').addEventListener('click', function () {
    const note = getActiveNote();
    nativeShare(note ? note.title : 'القياسات', $('sharePreviewTextarea').value);
  });

  $('btnShareCopyTotalOnly').addEventListener('click', function () {
    const note = getActiveNote();
    if (!note) return;
    const tot = P.computeNoteStats(note).totalArea;
    copyText(P.formatNumber(tot, state.settings.decimals), 'تم نسخ المجموع فقط: ' + fmtArea(tot));
  });

  // ==================== VIEW 3: FREEFORM NOTEPAD & PASTE IMPORT ====================
  function openFreeform(mode) {
    freeformMode = mode; // 'edit' | 'new'
    const isNew = mode === 'new';
    $('freeformTitle').textContent = isNew ? 'استيراد / لصق نوتة جديدة' : 'وضع النوتة الحرة';
    $('freeformNewTitleWrap').classList.toggle('hidden', !isNew);
    $('freeformNewTitleInput').value = '';

    if (isNew) {
      $('freeformTextarea').value = '';
    } else {
      const note = getActiveNote();
      $('freeformTextarea').value = note ? P.serializeSectionsToText(note.sections) : '';
    }

    pushNav('freeform');
    setVisibleView('freeform');
    renderFreeformPreview();
  }

  function renderFreeformPreview() {
    const text = $('freeformTextarea').value;
    const parsed = P.parseFreeformNote(text);
    $('freeformPreviewTotal').textContent = fmtArea(parsed.grandTotal);

    const statsParts = [];
    if (parsed.sections.length > 0) statsParts.push(parsed.sections.length + ' أقسام');
    const itemsCount = parsed.linesMeta.filter(function (l) { return l.type === 'item'; }).length;
    if (itemsCount > 0) statsParts.push(itemsCount + ' قياس');
    if (parsed.ignoredSummaries > 0) statsParts.push('تجاهل ' + parsed.ignoredSummaries + ' سطر مجموع قديم');
    if (parsed.mismatchesCount > 0) statsParts.push('⚠ ' + parsed.mismatchesCount + ' فرق عن الحساب القديم');
    if (parsed.errorsCount > 0) statsParts.push(parsed.errorsCount + ' سطر غير مفهوم');
    $('freeformPreviewStats').textContent = statsParts.join(' • ');

    const linesEl = $('freeformPreviewLines');
    linesEl.innerHTML = '';

    let pfSecCursor = -1;
    const firstSecLine = parsed.linesMeta.find(function (l) { return l.type === 'section' || l.type === 'item'; });
    if (firstSecLine && firstSecLine.type === 'item') pfSecCursor = 0;
    parsed.linesMeta.forEach(function (lm) {
      if (lm.type === 'empty') return;
      if (lm.type === 'date' || lm.type === 'header') {
        const div = document.createElement('div');
        div.style.cssText = 'font-size:0.78rem; color:var(--text-2); padding:2px 4px;';
        div.textContent = lm.type === 'date'
          ? 'تاريخ مُكتشف: ' + P.formatDisplayDate(lm.date)
          : 'عنوان مُكتشف: ' + lm.title + (lm.date ? ' (' + P.formatDisplayDate(lm.date) + ')' : '');
        linesEl.appendChild(div);
      } else if (lm.type === 'section') {
        const div = document.createElement('div');
        div.className = 'pf-sec';
        const secObj = parsed.sections[++pfSecCursor];
        const sub = secObj ? P.computeSectionTotal(secObj) : 0;
        div.innerHTML = esc(lm.name) + ': <span class="ltr" style="color:var(--green); font-size:0.84rem;">(' + fmtArea(sub) + ')</span>';
        linesEl.appendChild(div);
      } else if (lm.type === 'item') {
        const div = document.createElement('div');
        div.className = 'pf-item' + (lm.mismatch ? ' mismatch' : '');
        const left =
          '<div>' +
            '<span class="ltr" style="font-weight:700;">' + esc(P.cleanExprForDisplay(lm.item.expr)) + (lm.item.qty > 1 ? ' ×' + lm.item.qty : '') + '</span>' +
            (lm.item.note ? ' <span style="font-size:0.78rem; color:var(--text-2);">(' + esc(lm.item.note) + ')</span>' : '') +
            (lm.mismatch ? '<div class="pf-warn">الحساب القديم كان ' + esc(lm.oldResult) + ' — الصحيح ' + P.formatNumber(Math.abs(lm.computed), state.settings.decimals) + '</div>' : '') +
          '</div>';
        const right =
          '<span class="ltr" style="font-weight:800; color:' + (lm.computed < 0 ? 'var(--red)' : 'var(--green)') + ';">= ' + fmtArea(lm.computed) + '</span>';
        div.innerHTML = left + right;
        linesEl.appendChild(div);
      } else if (lm.type === 'summary') {
        const div = document.createElement('div');
        div.className = 'pf-ignored';
        div.textContent = 'تم تجاهل سطر مجموع: ' + lm.raw;
        linesEl.appendChild(div);
      } else if (lm.type === 'error') {
        const div = document.createElement('div');
        div.className = 'pf-err';
        div.textContent = 'سطر غير مفهوم: ' + lm.raw;
        linesEl.appendChild(div);
      }
    });
  }

  function applyFreeform() {
    const text = $('freeformTextarea').value;
    const parsed = P.parseFreeformNote(text);
    const itemsCount = parsed.linesMeta.filter(function (l) { return l.type === 'item'; }).length;

    if (parsed.sections.length === 0 && itemsCount === 0) {
      showToast('اكتب أو الصق قياساً واحداً على الأقل');
      return;
    }

    if (freeformMode === 'new') {
      const hdrMeta = parsed.linesMeta.find(function (l) { return l.type === 'header'; });
      const dateMeta = parsed.linesMeta.find(function (l) { return l.type === 'date'; });
      const titleInput = $('freeformNewTitleInput').value.trim();
      const newNote = {
        id: P.genId('note'),
        title: titleInput || (hdrMeta && hdrMeta.title) || 'نوتة مستوردة',
        date: (hdrMeta && hdrMeta.date) || (dateMeta && dateMeta.date) || todayIso(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        favorite: false,
        folder: 'غير مصنف',
        generalNote: '',
        showCost: false,
        pricePerMeter: '',
        sections: parsed.sections
      };
      state.notes.unshift(newNote);
      activeNoteId = newNote.id;
      saveState();
      setVisibleView('note');
      renderNoteEditor();
      showToast('تم حفظ النوتة وحساب ' + fmtArea(parsed.grandTotal));
    } else {
      const note = getActiveNote();
      if (!note) return;
      note.sections = parsed.sections;
      touchNote(note);
      setVisibleView('note');
      renderNoteEditor();
      showToast('تم التحديث — المجموع ' + fmtArea(parsed.grandTotal));
    }
  }

  $('freeformTextarea').addEventListener('input', renderFreeformPreview);
  $('btnFreeformApply').addEventListener('click', applyFreeform);
  $('btnFreeformSaveTop').addEventListener('click', applyFreeform);

  $('btnFreeformClear').addEventListener('click', function () {
    $('freeformTextarea').value = '';
    renderFreeformPreview();
  });

  $('btnFreeformBack').addEventListener('click', function () {
    if (freeformMode === 'edit' && getActiveNote()) {
      setVisibleView('note');
      renderNoteEditor();
    } else {
      setVisibleView('home');
      renderHome();
    }
  });

  // ==================== VIEW 4: SETTINGS & BACKUP ====================
  function renderSettings() {
    applyTheme();
    renderPresetTags('settingsSectionPresets', state.settings.sectionPresets, function (idx) {
      state.settings.sectionPresets.splice(idx, 1);
      saveState();
      renderSettings();
    });
    renderPresetTags('settingsNotePresets', state.settings.notePresets, function (idx) {
      state.settings.notePresets.splice(idx, 1);
      saveState();
      renderSettings();
    });
  }

  function renderPresetTags(elId, arr, onRemove) {
    const el = $(elId);
    el.innerHTML = '';
    arr.forEach(function (label, idx) {
      const span = document.createElement('span');
      span.className = 'preset-tag';
      span.innerHTML = esc(label) + ' <button type="button" aria-label="حذف">×</button>';
      span.querySelector('button').addEventListener('click', function () {
        onRemove(idx);
      });
      el.appendChild(span);
    });
  }

  $('btnSettingsBack').addEventListener('click', function () {
    setVisibleView('home');
    renderHome();
  });

  $('segTheme').addEventListener('click', function (ev) {
    const b = ev.target.closest('.seg-btn');
    if (!b) return;
    state.settings.theme = b.getAttribute('data-val');
    saveState();
    applyTheme();
  });

  $('segUnit').addEventListener('click', function (ev) {
    const b = ev.target.closest('.seg-btn');
    if (!b) return;
    state.settings.unit = b.getAttribute('data-val');
    saveState();
    applyTheme();
  });

  $('segDecimals').addEventListener('click', function (ev) {
    const b = ev.target.closest('.seg-btn');
    if (!b) return;
    state.settings.decimals = b.getAttribute('data-val');
    saveState();
    applyTheme();
  });

  $('btnAddPresetSection').addEventListener('click', function () {
    const inp = $('newPresetSectionInput');
    const v = inp.value.trim();
    if (!v) return;
    if (state.settings.sectionPresets.indexOf(v) === -1) {
      state.settings.sectionPresets.push(v);
      saveState();
    }
    inp.value = '';
    renderSettings();
  });

  $('btnAddPresetNote').addEventListener('click', function () {
    const inp = $('newPresetNoteInput');
    const v = inp.value.trim();
    if (!v) return;
    if (state.settings.notePresets.indexOf(v) === -1) {
      state.settings.notePresets.push(v);
      saveState();
    }
    inp.value = '';
    renderSettings();
  });

  function buildBackupJson() {
    return JSON.stringify(
      {
        app: 'al-qiyassat',
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        settings: state.settings,
        notes: state.notes
      },
      null,
      2
    );
  }

  function applyImportedJson(rawJson, mode) {
    let data;
    try {
      data = JSON.parse(rawJson);
    } catch (e) {
      showToast('ملف أو كود JSON غير صالح');
      return false;
    }
    if (!data || !Array.isArray(data.notes)) {
      showToast('تنسيق النسخة الاحتياطية غير صحيح');
      return false;
    }
    if (mode === 'replace') {
      state.notes = data.notes;
      if (data.settings && typeof data.settings === 'object') {
        state.settings = Object.assign(state.settings, data.settings);
      }
      saveState();
      renderSettings();
      showToast('تم استبدال البيانات بـ ' + state.notes.length + ' نوتة');
    } else {
      const existingIds = {};
      state.notes.forEach(function (n) { existingIds[n.id] = true; });
      let added = 0;
      data.notes.forEach(function (n) {
        if (!n || typeof n !== 'object') return;
        if (!existingIds[n.id]) {
          state.notes.push(n);
          existingIds[n.id] = true;
          added++;
        }
      });
      saveState();
      showToast('تم دمج ' + added + ' نوتة جديدة');
    }
    return true;
  }

  $('btnExportJsonFile').addEventListener('click', function () {
    const json = buildBackupJson();
    const fname = 'al-qiyassat-backup-' + todayIso() + '.json';
    try {
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      showToast('تم تجهيز ملف النسخة الاحتياطية');
    } catch (e) {
      copyText(json, 'تم نسخ كود النسخة الاحتياطية بدلاً من التنزيل');
    }
  });

  $('btnCopyBackupText').addEventListener('click', function () {
    copyText(buildBackupJson(), 'تم نسخ كود النسخة الاحتياطية');
  });

  $('importJsonFileInput').addEventListener('change', function (ev) {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      const content = String(reader.result || '');
      showConfirm('استعادة نسخة احتياطية', 'اختر طريقة الاستعادة من ملف «' + file.name + '»:', [
        { label: 'إلغاء', className: 'btn-secondary' },
        { label: 'دمج مع الحالي', className: 'btn-primary', onClick: function () { applyImportedJson(content, 'merge'); } },
        { label: 'استبدال الكل', className: 'btn-danger', onClick: function () { applyImportedJson(content, 'replace'); } }
      ]);
      ev.target.value = '';
    };
    reader.readAsText(file, 'utf-8');
  });

  $('btnOpenPasteBackup').addEventListener('click', function () {
    $('backupPasteTextarea').value = '';
    openModal('modal-backup-text');
  });

  $('btnBackupMerge').addEventListener('click', function () {
    if (applyImportedJson($('backupPasteTextarea').value, 'merge')) {
      closeModal('modal-backup-text');
    }
  });

  $('btnBackupReplace').addEventListener('click', function () {
    if (applyImportedJson($('backupPasteTextarea').value, 'replace')) {
      closeModal('modal-backup-text');
    }
  });

  $('btnResetDemoData').addEventListener('click', function () {
    showConfirm('مسح جميع النوتات', 'سيتم حذف كل النوتات المحفوظة نهائياً. يُفضّل أخذ نسخة احتياطية أولاً.', [
      { label: 'إلغاء', className: 'btn-secondary' },
      {
        label: 'مسح الكل',
        className: 'btn-danger',
        onClick: function () {
          state.notes = [];
          saveState();
          renderSettings();
          showToast('تم مسح جميع النوتات');
        }
      }
    ]);
  });

  // ==================== BOOT ====================
  try {
    window.history.replaceState({ view: 'home' }, '');
  } catch (e) {}
  applyTheme();
  renderHome();
})();
