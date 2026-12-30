/* === Козлов — Мичуринск: Пакет функций v112 ===
 * 1. Справочник улиц «Раньше → Сейчас»
 * 2. «Старый альбом города» (загрузка фото + модерация + мини-игра «Угадай год»)
 * 3. Коллекционный «Паспорт краеведа» с печатями и экспортом в PNG
 * 4. Инициативы горожан («Идея → Голоса → Статус»)
 * 5. Ежедневный «Вопрос дня» (+15 XP)
 * 6. Умный центр уведомлений (ответы на отзывы, альбом, события)
 * 7. Офлайн-черновики и очередь отправки при восстановлении сети
 * 8. Публичный блок статистики проекта + антиспам-проверка (стоп-слова и лимит частоты)
 */
(function () {
  'use strict';
  if (window.__KM_V112_LOADED__) return;
  window.__KM_V112_LOADED__ = true;

  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const LS_CACHE = 'km_v112_cache_v1';
  const LS_DRAFTS = 'km_drafts_v112';
  const LS_QUEUE = 'km_offline_queue_v112';
  const LS_INIT_VOTES = 'km_init_votes_v1';
  const LS_DAILY_Q = 'km_daily_q_v1';
  const LS_STAMPS = 'km_stamps_v112';
  const LS_SPAM_LAST = 'km_antispam_last_v112';

  const DEFAULT_STREETS = [
    { id: 'st1', oldName: 'Московская', newName: 'Советская', year: '1918', note: 'Главная торговая и парадная улица города Козлова и современного Мичуринска.' },
    { id: 'st2', oldName: 'Астраханская', newName: 'Интернациональная', year: '1918', note: 'Старинная купеческая артерия с доходными домами и скверами.' },
    { id: 'st3', oldName: 'Монастырская', newName: 'Революционная', year: '1918', note: 'Вела от Троицкого монастыря к центральной площади.' },
    { id: 'st4', oldName: 'Боголюбская', newName: 'Красноармейская', year: '1920-е', note: 'Проходит рядом с величественным Боголюбским собором.' },
    { id: 'st5', oldName: 'Покровская', newName: 'Коммунистическая', year: '1920-е', note: 'Исторический квартал старой застройки в центре города.' },
    { id: 'st6', oldName: 'Саратовская', newName: 'Гоголевская', year: '1909', note: 'Названа в память о Н. В. Гоголе; сохранила колорит XIX века.' }
  ];

  const DEFAULT_DAILY_QS = [
    { id: 'dq1', q: 'В каком году был основан город-крепость Козлов?', options: ['1635', '1652', '1701', '1779'], answer: 0 },
    { id: 'dq2', q: 'В каком году Козлов был переименован в Мичуринск?', options: ['1918', '1924', '1932', '1945'], answer: 2 },
    { id: 'dq3', q: 'Как раньше называлась улица Советская?', options: ['Астраханская', 'Московская', 'Саратовская', 'Покровская'], answer: 1 },
    { id: 'dq4', q: 'Как раньше называлась улица Интернациональная?', options: ['Монастырская', 'Боголюбская', 'Астраханская', 'Дворянская'], answer: 2 },
    { id: 'dq5', q: 'К какой оборонительной линии относилась Козловская крепость?', options: ['Белгородская черта', 'Волжская линия', 'Оренбургская линия', 'Засечная Сибирская'], answer: 0 }
  ];

  const DEFAULT_ANTISPAM = {
    enabled: true,
    cooldownSec: 20,
    stopWords: ['спам', 'казино', 'крипта', 'заработок в сети', 'http://spam']
  };

  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = (p) => (p || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);

  function getJson(k, fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (_) { return fb; } }
  function setJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }

  function currentUser() {
    try {
      const raw = localStorage.getItem('kozlov_michurinsk_archive_v4');
      const st = raw ? JSON.parse(raw) : null;
      const cid = localStorage.getItem('km_current_user_id_v1');
      if (st && Array.isArray(st.users)) {
        const u = st.users.find(x => x && (x.id === cid || x.userId === cid));
        if (u) return u;
      }
      const n = localStorage.getItem('km_session_user_v1');
      if (n) return { name: n };
    } catch (_) {}
    return null;
  }
  function currentUserName() {
    const u = currentUser();
    return (u && (u.fullName || u.name || u.displayName)) || 'Гость';
  }

  function earnStamp(id) {
    const s = getJson(LS_STAMPS, {});
    if (!s[id]) {
      s[id] = new Date().toISOString();
      setJson(LS_STAMPS, s);
    }
  }
  function addXP(pts) {
    try {
      const k = 'km_xp_bonus_v112';
      localStorage.setItem(k, String((parseInt(localStorage.getItem(k) || '0', 10) || 0) + pts));
    } catch (_) {}
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'km112-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('show'), 10);
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 260); }, 2800);
  }

  // === Cloud helpers ===
  async function fetchCloudData() {
    const r = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY },
      cache: 'no-store'
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const arr = await r.json();
    const d = (arr && arr[0] && arr[0].data && typeof arr[0].data === 'object') ? arr[0].data : {};
    if (!d.siteContent || typeof d.siteContent !== 'object') d.siteContent = {};
    return d;
  }
  async function saveCloudData(d) {
    const r = await fetch(`${SB_URL}/rest/v1/archive_store?on_conflict=id`, {
      method: 'POST',
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ id: 'main', data: d, updated_at: new Date().toISOString() })
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
  }

  let cache = getJson(LS_CACHE, null) || {
    usersCount: 0,
    reviewsCount: 0,
    reviewsAvg: 0,
    recentReplies: [],
    streets: DEFAULT_STREETS,
    oldAlbum: [],
    initiatives: [],
    dailyQuestions: DEFAULT_DAILY_QS,
    pinnedDailyId: '',
    antispam: DEFAULT_ANTISPAM
  };

  function hydrateFromData(d) {
    const sc = d.siteContent || {};
    const users = Array.isArray(d.users) ? d.users : [];
    const revs = Array.isArray(sc.projectReviews) ? sc.projectReviews : [];
    const pubRevs = revs.filter(r => r && r.status === 'approved');
    const avg = pubRevs.length ? (pubRevs.reduce((a, b) => a + (Number(b.rating) || 0), 0) / pubRevs.length) : 0;

    cache = {
      usersCount: users.length,
      reviewsCount: pubRevs.length,
      reviewsAvg: avg,
      recentReplies: revs.filter(r => r && r.adminReply).slice(-5).reverse().map(r => ({
        author: r.author || 'Участник',
        reply: r.adminReply,
        rating: r.rating || 5,
        ts: r.repliedAt || r.createdAt || ''
      })),
      streets: Array.isArray(sc.streets) && sc.streets.length ? sc.streets : DEFAULT_STREETS,
      oldAlbum: Array.isArray(sc.oldAlbum) ? sc.oldAlbum : [],
      initiatives: Array.isArray(sc.initiatives) ? sc.initiatives : [],
      dailyQuestions: Array.isArray(sc.dailyQuestions) && sc.dailyQuestions.length ? sc.dailyQuestions : DEFAULT_DAILY_QS,
      pinnedDailyId: sc.pinnedDailyId || '',
      antispam: Object.assign({}, DEFAULT_ANTISPAM, sc.antispam && typeof sc.antispam === 'object' ? sc.antispam : {})
    };
    setJson(LS_CACHE, cache);
  }

  // === Anti-spam check (global) ===
  window.KM_ANTISPAM_CHECK = function (text, kind) {
    const cfg = cache.antispam || DEFAULT_ANTISPAM;
    if (!cfg.enabled) return { ok: true };
    const low = String(text || '').toLowerCase();
    const words = Array.isArray(cfg.stopWords) ? cfg.stopWords : [];
    for (const w of words) {
      const tw = String(w || '').trim().toLowerCase();
      if (tw && low.includes(tw)) {
        return { ok: false, reason: 'Сообщение содержит запрещённое слово («' + tw + '»).' };
      }
    }
    const cd = Math.max(0, Number(cfg.cooldownSec) || 0);
    if (cd > 0) {
      const lastMap = getJson(LS_SPAM_LAST, {});
      const key = kind || 'default';
      const elapsed = (Date.now() - (lastMap[key] || 0)) / 1000;
      if (elapsed < cd) {
        return { ok: false, reason: 'Подождите ещё ' + Math.ceil(cd - elapsed) + ' сек. перед повторной отправкой.' };
      }
      lastMap[key] = Date.now();
      setJson(LS_SPAM_LAST, lastMap);
    }
    return { ok: true };
  };

  // === Offline drafts & queue ===
  function saveDraft(key, val) {
    const d = getJson(LS_DRAFTS, {});
    d[key] = val;
    setJson(LS_DRAFTS, d);
  }
  function getDraft(key) {
    const d = getJson(LS_DRAFTS, {});
    return d[key] || '';
  }
  function clearDraft(key) {
    const d = getJson(LS_DRAFTS, {});
    delete d[key];
    setJson(LS_DRAFTS, d);
  }
  function enqueue(item) {
    const q = getJson(LS_QUEUE, []);
    q.push(item);
    setJson(LS_QUEUE, q);
    updateNetBanner();
  }
  async function flushQueue() {
    if (!navigator.onLine) return;
    const q = getJson(LS_QUEUE, []);
    if (!q.length) return;
    try {
      const d = await fetchCloudData();
      const sc = d.siteContent;
      if (!Array.isArray(sc.initiatives)) sc.initiatives = [];
      if (!Array.isArray(sc.oldAlbum)) sc.oldAlbum = [];
      for (const it of q) {
        if (it.type === 'initiative') sc.initiatives.unshift(it.payload);
        else if (it.type === 'album') sc.oldAlbum.unshift(it.payload);
      }
      await saveCloudData(d);
      hydrateFromData(d);
      setJson(LS_QUEUE, []);
      updateNetBanner();
      toast('Офлайн-черновики отправлены (' + q.length + ')!');
      renderAll();
    } catch (_) {}
  }

  function updateNetBanner() {
    let b = document.getElementById('km112NetBanner');
    const qLen = getJson(LS_QUEUE, []).length;
    if (navigator.onLine && !qLen) {
      if (b) b.remove();
      return;
    }
    if (!b) {
      b = document.createElement('div');
      b.id = 'km112NetBanner';
      document.body.appendChild(b);
    }
    b.textContent = !navigator.onLine
      ? 'Нет сети — черновики сохраняются автоматически' + (qLen ? ' (в очереди: ' + qLen + ')' : '')
      : 'В очереди отправки: ' + qLen + ' — нажми для повтора';
    b.onclick = () => { if (navigator.onLine) flushQueue(); };
  }

  // === Styles ===
  function injectStyles() {
    if (document.getElementById('km112Style')) return;
    const s = document.createElement('style');
    s.id = 'km112Style';
    s.textContent = `
      .km112-wrap { max-width: 100%; width: 100%; margin: 22px 0; padding: 0 18px; box-sizing: border-box; }
      .km112-card {
        background: var(--surface, #fff); border: 1.5px solid var(--border, rgba(44,94,59,.24));
        border-radius: 16px; padding: 18px; margin-bottom: 18px; color: var(--ink, #1e2420);
        box-shadow: 0 8px 24px rgba(0,0,0,.06);
      }
      html[data-theme="dark"] .km112-card, body.dark .km112-card, body.dark-theme .km112-card {
        background: #17221c; border-color: #2a3b31; color: #eaf2ec;
      }
      .km112-head { display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
      .km112-head h2, .km112-head h3 { margin:0; font-size:1.18rem; }
      .km112-muted { font-size:.86rem; opacity:.75; }
      .km112-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:10px; }
      .km112-stat { background:rgba(44,94,59,.08); border-radius:12px; padding:12px; text-align:center; }
      html[data-theme="dark"] .km112-stat { background:rgba(76,154,99,.14); }
      .km112-stat b { display:block; font-size:1.45rem; color:var(--accent,#2c5e3b); }
      html[data-theme="dark"] .km112-stat b { color:#7cd4aa; }
      .km112-inp, .km112-sel, .km112-ta {
        width:100%; box-sizing:border-box; padding:9px 12px; border-radius:10px;
        border:1px solid var(--border, rgba(44,94,59,.35)); background:rgba(255,255,255,.9); color:#1e2420;
        font:inherit; font-size:.93rem;
      }
      html[data-theme="dark"] .km112-inp, html[data-theme="dark"] .km112-sel, html[data-theme="dark"] .km112-ta {
        background:#121c17; border-color:#2f4338; color:#eaf2ec;
      }
      .km112-btn {
        border:0; border-radius:10px; padding:9px 14px; font:inherit; font-weight:600; font-size:.9rem;
        cursor:pointer; background:var(--accent,#2c5e3b); color:#fff; transition:.15s;
      }
      .km112-btn:hover { opacity:.92; }
      .km112-btn.sec { background:transparent; color:inherit; border:1px solid var(--border, rgba(44,94,59,.4)); }
      .km112-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:12px; }
      .km112-item {
        border:1px solid var(--border, rgba(44,94,59,.22)); border-radius:12px; padding:12px;
        background:rgba(255,255,255,.55);
      }
      html[data-theme="dark"] .km112-item { background:#1e2c24; border-color:#2f4338; }
      .km112-badge { display:inline-block; padding:2px 8px; border-radius:999px; font-size:.75rem; font-weight:700; }
      .km112-badge.new { background:#e0f2fe; color:#0369a1; }
      .km112-badge.work { background:#fef3c7; color:#92400e; }
      .km112-badge.done { background:#dcfce7; color:#166534; }
      .km112-opts { display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:8px; margin-top:10px; }
      .km112-opt {
        text-align:left; padding:10px 12px; border-radius:10px; cursor:pointer; font:inherit;
        border:1px solid var(--border,rgba(44,94,59,.35)); background:rgba(255,255,255,.8); color:inherit;
      }
      html[data-theme="dark"] .km112-opt { background:#121c17; }
      .km112-opt.ok { background:#dcfce7 !important; color:#166534 !important; border-color:#16a34a !important; }
      .km112-opt.bad { background:#fee2e2 !important; color:#991b1b !important; border-color:#dc2626 !important; }
      .km112-photo { width:100%; height:160px; object-fit:cover; border-radius:10px; margin-bottom:8px; }
      .km112-stamps { display:grid; grid-template-columns:repeat(auto-fill,minmax(145px,1fr)); gap:10px; }
      .km112-stamp {
        border:2px dashed rgba(44,94,59,.35); border-radius:12px; padding:12px; text-align:center; opacity:.55;
      }
      .km112-stamp.earned { border-style:solid; border-color:#16a34a; opacity:1; background:rgba(22,163,74,.10); }
      .km112-toast {
        position:fixed; bottom:22px; left:50%; transform:translateX(-50%) translateY(16px); opacity:0;
        background:#1e2420; color:#fff; padding:10px 16px; border-radius:10px; z-index:99999;
        font-size:.9rem; transition:.22s; pointer-events:none; box-shadow:0 8px 24px rgba(0,0,0,.3);
      }
      .km112-toast.show { opacity:1; transform:translateX(-50%) translateY(0); }
      #km112NetBanner {
        position:fixed; left:14px; bottom:14px; z-index:9998; background:#92400e; color:#fef3c7;
        padding:8px 12px; border-radius:10px; font-size:.82rem; font-weight:600; cursor:pointer;
        box-shadow:0 6px 18px rgba(0,0,0,.25);
      }
      .km112-notif-box { border-top:1px solid rgba(128,128,128,.25); margin-top:8px; padding-top:8px; font-size:.83rem; text-align:center; }
      .km112-notif-row { padding:6px 4px; border-bottom:1px solid rgba(128,128,128,.12); text-align:center; }
    `;
    document.head.appendChild(s);
  }

  function getHost(id) {
    let wrap = document.getElementById('km112Root');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'km112Root';
      wrap.className = 'km112-wrap';
      const anchor = document.getElementById('km109Root') || document.querySelector('footer');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(wrap, anchor.nextSibling && anchor.id === 'km109Root' ? anchor.nextSibling : anchor);
      else document.body.appendChild(wrap);
    }
    let card = document.getElementById(id);
    if (!card) {
      card = document.createElement('section');
      card.id = id;
      card.className = 'km112-card';
      wrap.appendChild(card);
    }
    return card;
  }

  // === 1. Публичная статистика (index.html) ===
  function renderStats() {
    if (page !== 'index.html' && page !== '') return;
    const c = getHost('km112StatsCard');
    const approvedPhotos = cache.oldAlbum.filter(x => x && x.status === 'approved').length;
    const doneInit = cache.initiatives.filter(x => x && x.status === 'done').length;
    const avgTxt = cache.reviewsCount ? cache.reviewsAvg.toFixed(1) + ' ★' : '—';
    c.innerHTML = `
      <div class="km112-head"><h3>📊 Статистика проекта в реальном времени</h3><span class="km112-muted">Синхронизация с базой</span></div>
      <div class="km112-stats">
        <div class="km112-stat"><b>${cache.usersCount}</b><span>Участников</span></div>
        <div class="km112-stat"><b>${cache.streets.length}</b><span>Улиц в справочнике</span></div>
        <div class="km112-stat"><b>${approvedPhotos}</b><span>Фото в альбоме</span></div>
        <div class="km112-stat"><b>${cache.initiatives.length} (${doneInit})</b><span>Инициатив (реализ.)</span></div>
        <div class="km112-stat"><b>${avgTxt}</b><span>Оценка (${cache.reviewsCount} отз.)</span></div>
      </div>
    `;
  }

  // === 2. Вопрос дня (index.html) ===
  function renderDailyQuestion() {
    if (page !== 'index.html' && page !== '') return;
    const list = cache.dailyQuestions;
    if (!list.length) return;
    const today = new Date().toISOString().slice(0, 10);
    const dayIdx = Math.floor(Date.now() / 86400000) % list.length;
    const q = (cache.pinnedDailyId && list.find(x => x.id === cache.pinnedDailyId)) || list[dayIdx];
    const done = getJson(LS_DAILY_Q, {});
    const myAns = done[today + '_' + q.id];

    const c = getHost('km112DailyQCard');
    c.innerHTML = `
      <div class="km112-head"><h3>❓ Вопрос дня</h3><span class="km112-muted">${today} · +15 XP</span></div>
      <div style="font-size:1.02rem;font-weight:600;margin-bottom:6px;">${esc(q.q)}</div>
      <div class="km112-opts">
        ${(q.options || []).map((opt, idx) => {
          let cls = 'km112-opt';
          if (myAns !== undefined) {
            if (idx === Number(q.answer)) cls += ' ok';
            else if (idx === Number(myAns)) cls += ' bad';
          }
          return `<button type="button" class="${cls}" data-i="${idx}" ${myAns !== undefined ? 'disabled' : ''}>${esc(opt)}</button>`;
        }).join('')}
      </div>
      <div class="km112-muted" style="margin-top:8px;">${
        myAns === undefined ? 'Выбери один ответ, чтобы получить штамп и опыт.'
        : Number(myAns) === Number(q.answer) ? '✅ Верно! +15 XP и печать «Вопрос дня».'
        : '❌ Не совсем — правильный ответ: ' + esc((q.options || [])[Number(q.answer)] || '')
      }</div>
    `;
    c.querySelectorAll('.km112-opt').forEach(btn => {
      btn.onclick = () => {
        const i = Number(btn.dataset.i);
        const map = getJson(LS_DAILY_Q, {});
        map[today + '_' + q.id] = i;
        setJson(LS_DAILY_Q, map);
        earnStamp('daily_q');
        if (i === Number(q.answer)) { addXP(15); toast('Верно! +15 XP'); }
        else toast('Ответ засчитан!');
        renderDailyQuestion();
      };
    });
  }

  // === 3. Справочник улиц «Раньше → Сейчас» (index.html, memory.html) ===
  function renderStreets() {
    if (page !== 'index.html' && page !== '' && page !== 'memory.html') return;
    const c = getHost('km112StreetsCard');
    c.innerHTML = `
      <div class="km112-head"><h3>🛣 Справочник улиц «Раньше → Сейчас»</h3><span class="km112-muted">Козлов ↔ Мичуринск</span></div>
      <input class="km112-inp" id="km112StSearch" placeholder="Поиск по старому или новому названию..." style="margin-bottom:12px;" />
      <div class="km112-grid" id="km112StGrid"></div>
    `;
    const grid = c.querySelector('#km112StGrid');
    const inp = c.querySelector('#km112StSearch');
    const draw = () => {
      const q = (inp.value || '').trim().toLowerCase();
      if (q) earnStamp('streets');
      const items = cache.streets.filter(s => !q || (s.oldName + ' ' + s.newName + ' ' + (s.note || '')).toLowerCase().includes(q));
      grid.innerHTML = items.length ? items.map(s => `
        <div class="km112-item">
          <div style="font-weight:700;font-size:1rem;">${esc(s.oldName)} <span style="opacity:.6;">→</span> ${esc(s.newName)}</div>
          <div class="km112-muted" style="margin:3px 0 6px;">Переименование: ${esc(s.year || '—')}</div>
          <div style="font-size:.88rem;">${esc(s.note || '')}</div>
        </div>
      `).join('') : '<div class="km112-muted">Улицы не найдены.</div>';
    };
    inp.oninput = draw;
    draw();
  }

  // === 4. Старый альбом города + Угадай год (memory.html, index.html) ===
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 820;
          const k = Math.min(1, max / Math.max(img.width, img.height));
          const cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(img.width * k));
          cv.height = Math.max(1, Math.round(img.height * k));
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          resolve(cv.toDataURL('image/webp', 0.78));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderAlbum() {
    if (page !== 'memory.html' && page !== 'index.html' && page !== '') return;
    const c = getHost('km112AlbumCard');
    const approved = cache.oldAlbum.filter(p => p && p.status === 'approved');
    c.innerHTML = `
      <div class="km112-head">
        <h3>🖼 «Старый альбом города»</h3>
        <span class="km112-muted">${approved.length} опубл. фото</span>
      </div>
      <form id="km112AlbumForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-bottom:14px;">
        <input class="km112-inp" id="km112AlbTitle" placeholder="Название снимка" required />
        <input class="km112-inp" id="km112AlbYear" placeholder="Год (напр. 1965)" required />
        <input class="km112-inp" id="km112AlbStreet" placeholder="Улица / место" />
        <input class="km112-inp" id="km112AlbFile" type="file" accept="image/*" required />
        <button class="km112-btn" type="submit">Отправить на модерацию</button>
      </form>
      <div class="km112-grid" id="km112AlbGrid">
        ${approved.length ? approved.map(p => `
          <div class="km112-item">
            <img class="km112-photo" src="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy" />
            <div style="font-weight:700;">${esc(p.title)}</div>
            <div class="km112-muted">${esc(p.year)}${p.street ? ' · ' + esc(p.street) : ''} · ${esc(p.author || 'Житель')}</div>
          </div>
        `).join('') : '<div class="km112-muted">Пока нет одобренных снимков — стань первым хранителем истории!</div>'}
      </div>
      ${approved.length ? '<div style="margin-top:12px;"><button type="button" class="km112-btn sec" id="km112GuessBtn">🎮 Мини-игра «Угадай год»</button><div id="km112GuessBox" style="margin-top:10px;"></div></div>' : ''}
    `;

    // Restore drafts
    const tInp = c.querySelector('#km112AlbTitle');
    const yInp = c.querySelector('#km112AlbYear');
    const sInp = c.querySelector('#km112AlbStreet');
    tInp.value = getDraft('alb_title'); yInp.value = getDraft('alb_year'); sInp.value = getDraft('alb_street');
    tInp.oninput = () => saveDraft('alb_title', tInp.value);
    yInp.oninput = () => saveDraft('alb_year', yInp.value);
    sInp.oninput = () => saveDraft('alb_street', sInp.value);

    c.querySelector('#km112AlbumForm').onsubmit = async (e) => {
      e.preventDefault();
      const title = tInp.value.trim();
      const year = yInp.value.trim();
      const street = sInp.value.trim();
      const file = c.querySelector('#km112AlbFile').files[0];
      if (!file) return;
      const chk = window.KM_ANTISPAM_CHECK(title + ' ' + street, 'album');
      if (!chk.ok) { toast(chk.reason); return; }
      try {
        const img = await compressImage(file);
        const item = { id: uid('alb'), title, year, street, img, author: currentUserName(), status: 'pending', createdAt: new Date().toISOString() };
        if (!navigator.onLine) {
          enqueue({ type: 'album', payload: item });
          toast('Нет сети — фото сохранено в очередь отправки!');
        } else {
          const d = await fetchCloudData();
          if (!Array.isArray(d.siteContent.oldAlbum)) d.siteContent.oldAlbum = [];
          d.siteContent.oldAlbum.unshift(item);
          await saveCloudData(d);
          hydrateFromData(d);
          toast('Фото отправлено на модерацию в панель управления!');
        }
        earnStamp('album');
        clearDraft('alb_title'); clearDraft('alb_year'); clearDraft('alb_street');
        e.target.reset();
        renderAlbum();
      } catch (err) { toast('Ошибка загрузки: ' + (err.message || err)); }
    };

    const gBtn = c.querySelector('#km112GuessBtn');
    if (gBtn) {
      gBtn.onclick = () => {
        const box = c.querySelector('#km112GuessBox');
        const target = approved[Math.floor(Math.random() * approved.length)];
        const ry = parseInt(target.year, 10) || 1965;
        const choices = Array.from(new Set([ry, ry - 12, ry + 15, ry - 25])).slice(0, 4).sort(() => Math.random() - 0.5);
        box.innerHTML = `
          <div class="km112-item">
            <img class="km112-photo" src="${esc(target.img)}" alt="Угадай год" />
            <div style="font-weight:600;">В каком году сделан снимок «${esc(target.title)}»?</div>
            <div class="km112-opts">${choices.map(y => `<button type="button" class="km112-opt" data-y="${y}">${y}</button>`).join('')}</div>
          </div>`;
        box.querySelectorAll('.km112-opt').forEach(b => {
          b.onclick = () => {
            const pick = Number(b.dataset.y);
            box.querySelectorAll('.km112-opt').forEach(x => {
              x.disabled = true;
              if (Number(x.dataset.y) === ry) x.classList.add('ok');
              else if (Number(x.dataset.y) === pick) x.classList.add('bad');
            });
            if (pick === ry) { addXP(10); toast('Точно! ' + ry + ' год (+10 XP)'); }
            else toast('Это ' + ry + ' год!');
          };
        });
      };
    }
  }

  // === 5. Инициативы горожан (future.html, index.html) ===
  function statusBadge(st) {
    if (st === 'work') return '<span class="km112-badge work">В работе</span>';
    if (st === 'done') return '<span class="km112-badge done">Реализовано</span>';
    return '<span class="km112-badge new">На рассмотрении</span>';
  }

  function renderInitiatives() {
    if (page !== 'future.html' && page !== 'index.html' && page !== '') return;
    const c = getHost('km112InitCard');
    const votes = getJson(LS_INIT_VOTES, {});
    const list = cache.initiatives;
    c.innerHTML = `
      <div class="km112-head"><h3>💡 Инициативы горожан</h3><span class="km112-muted">Идея → Голоса → Статус</span></div>
      <form id="km112InitForm" style="display:grid;gap:8px;margin-bottom:14px;">
        <div style="display:grid;grid-template-columns:2fr 1fr;gap:8px;">
          <input class="km112-inp" id="km112InitTitle" placeholder="Название инициативы" required />
          <select class="km112-sel" id="km112InitCat">
            <option>Благоустройство</option>
            <option>История и культура</option>
            <option>Молодёжь и спорт</option>
            <option>Транспорт и улицы</option>
          </select>
        </div>
        <textarea class="km112-ta" id="km112InitDesc" rows="2" placeholder="Коротко опишите предложение..." required></textarea>
        <div><button class="km112-btn" type="submit">Предложить инициативу</button></div>
      </form>
      <div class="km112-grid">
        ${list.length ? list.map(it => `
          <div class="km112-item">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
              <b>${esc(it.title)}</b>${statusBadge(it.status)}
            </div>
            <div class="km112-muted" style="margin:4px 0;">${esc(it.category || '')} · ${esc(it.author || 'Житель')}</div>
            <div style="font-size:.88rem;margin-bottom:8px;">${esc(it.desc || '')}</div>
            <button type="button" class="km112-btn sec km112-vote" data-id="${esc(it.id)}" ${votes[it.id] ? 'disabled' : ''}>
              👍 ${Number(it.votes) || 0} ${votes[it.id] ? '(учтено)' : 'Поддержать'}
            </button>
          </div>
        `).join('') : '<div class="km112-muted">Инициатив пока нет — предложите первую идею для Мичуринска!</div>'}
      </div>
    `;

    const ti = c.querySelector('#km112InitTitle');
    const di = c.querySelector('#km112InitDesc');
    ti.value = getDraft('init_title'); di.value = getDraft('init_desc');
    ti.oninput = () => saveDraft('init_title', ti.value);
    di.oninput = () => saveDraft('init_desc', di.value);

    c.querySelector('#km112InitForm').onsubmit = async (e) => {
      e.preventDefault();
      const title = ti.value.trim();
      const desc = di.value.trim();
      const category = c.querySelector('#km112InitCat').value;
      const chk = window.KM_ANTISPAM_CHECK(title + ' ' + desc, 'initiative');
      if (!chk.ok) { toast(chk.reason); return; }
      const item = { id: uid('init'), title, desc, category, author: currentUserName(), status: 'new', votes: 1, createdAt: new Date().toISOString() };
      const vMap = getJson(LS_INIT_VOTES, {}); vMap[item.id] = 1; setJson(LS_INIT_VOTES, vMap);
      if (!navigator.onLine) {
        enqueue({ type: 'initiative', payload: item });
        toast('Нет сети — инициатива сохранена в очередь!');
      } else {
        try {
          const d = await fetchCloudData();
          if (!Array.isArray(d.siteContent.initiatives)) d.siteContent.initiatives = [];
          d.siteContent.initiatives.unshift(item);
          await saveCloudData(d);
          hydrateFromData(d);
          toast('Инициатива опубликована!');
        } catch (err) { toast('Ошибка: ' + err.message); return; }
      }
      earnStamp('initiative');
      clearDraft('init_title'); clearDraft('init_desc');
      e.target.reset();
      renderInitiatives();
      renderStats();
    };

    c.querySelectorAll('.km112-vote').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.id;
        const vMap = getJson(LS_INIT_VOTES, {});
        if (vMap[id]) return;
        vMap[id] = 1; setJson(LS_INIT_VOTES, vMap);
        try {
          const d = await fetchCloudData();
          const it = (d.siteContent.initiatives || []).find(x => x && x.id === id);
          if (it) { it.votes = (Number(it.votes) || 0) + 1; await saveCloudData(d); hydrateFromData(d); }
          earnStamp('initiative');
          toast('Голос учтён!');
          renderInitiatives();
        } catch (err) { toast('Ошибка сети'); }
      };
    });
  }

  // === 6. Паспорт краеведа (книжка-разворот с печатями и экспортом в PNG, v114) ===
  function injectPassportStyles() {
    if (document.getElementById('km114PassStyle')) return;
    const st = document.createElement('style');
    st.id = 'km114PassStyle';
    st.textContent = `
      .km-pass-desk {
        background: linear-gradient(145deg, #b89166 0%, #9b7349 52%, #86603b 100%);
        padding: 18px; border-radius: 16px; box-shadow: inset 0 2px 14px rgba(0,0,0,.22);
      }
      html[data-theme="dark"] .km-pass-desk {
        background: linear-gradient(145deg, #3c2f23 0%, #2a2018 55%, #1e1711 100%);
      }
      .km-pass-book {
        display: grid; grid-template-columns: 1fr 1fr; gap: 0; max-width: 960px; margin: 0 auto;
        border-radius: 10px; overflow: hidden;
        box-shadow: 0 18px 38px rgba(0,0,0,.38), 0 0 0 2px rgba(92,66,42,.45);
        font-family: Georgia, "Times New Roman", serif;
      }
      @media (max-width: 760px) {
        .km-pass-book { grid-template-columns: 1fr; }
        .km-pass-page.left { border-right: 0 !important; border-bottom: 2px solid rgba(110,82,52,.35); }
      }
      .km-pass-page {
        position: relative; padding: 22px 24px 20px; color: #2b2218;
        background:
          repeating-radial-gradient(circle at 0 0, transparent 0, transparent 14px, rgba(139,109,72,.045) 14.5px, transparent 15px),
          repeating-radial-gradient(circle at 100% 100%, transparent 0, transparent 16px, rgba(139,109,72,.04) 16.5px, transparent 17px),
          linear-gradient(180deg, #f8f2e4 0%, #f1e6cf 50%, #f6efe0 100%);
        border: 3px double rgba(124,96,60,.45);
      }
      .km-pass-page.left {
        border-right: 1px solid rgba(90,65,40,.35);
        box-shadow: inset -18px 0 28px -14px rgba(60,42,22,.28);
      }
      .km-pass-page.right {
        box-shadow: inset 18px 0 28px -14px rgba(60,42,22,.24);
        display: flex; flex-direction: column;
      }
      .km-pass-emblem {
        width: 44px; height: 44px; margin: 0 auto 6px; border-radius: 50%;
        border: 2px solid #8c6d45; display: flex; align-items: center; justify-content: center;
        font-size: 20px; color: #6e4e2a; background: rgba(255,250,240,.65);
      }
      .km-pass-org { text-align:center; font-size:11px; letter-spacing:1.4px; font-weight:700; color:#4f3c26; text-transform:uppercase; }
      .km-pass-title { text-align:center; font-size:21px; letter-spacing:1.2px; font-weight:700; color:#2b2014; margin-top:4px; line-height:1.1; }
      .km-pass-sub { text-align:center; font-size:10px; letter-spacing:1.6px; color:#6c563a; text-transform:uppercase; margin-top:2px; }
      .km-pass-num { text-align:center; font-size:15px; font-weight:700; color:#8f2420; letter-spacing:1px; margin:7px 0 12px; font-family: "Courier New", monospace; }
      .km-pass-body { display: grid; grid-template-columns: 126px 1fr; gap: 16px; align-items: start; }
      @media (max-width: 480px) { .km-pass-body { grid-template-columns: 1fr; } }
      .km-pass-photo-wrap { position: relative; text-align: center; }
      .km-pass-photo {
        width: 118px; height: 152px; margin: 0 auto; border: 3px solid #fff;
        box-shadow: 0 3px 10px rgba(0,0,0,.22); background: #dfd4bd;
        overflow: hidden; display: flex; align-items: center; justify-content: center;
        font-size: 40px; font-weight: 700; color: #5b462d;
      }
      .km-pass-photo img { width:100%; height:100%; object-fit:cover; filter: sepia(.28) contrast(1.06); }
      .km-pass-corner-seal {
        position: absolute; right: -8px; bottom: 26px; width: 64px; height: 64px; border-radius: 50%;
        border: 2.5px solid rgba(46,64,142,.72); color: rgba(46,64,142,.82);
        display: flex; align-items: center; justify-content: center; text-align: center;
        font-size: 8px; font-weight: 700; line-height: 1.1; transform: rotate(-14deg);
        background: rgba(248,242,228,.22); pointer-events: none; letter-spacing: .4px;
        box-shadow: inset 0 0 0 2px rgba(46,64,142,.38);
      }
      .km-pass-sig-lbl { font-size: 10px; color:#5a4630; margin-top: 12px; line-height:1.25; }
      .km-pass-sig {
        font-family: "Brush Script MT", "Segoe Script", Georgia, cursive;
        font-style: italic; font-size: 19px; color: #1e2d5a; margin-top: 2px;
        border-bottom: 1px dashed rgba(90,70,48,.4); padding-bottom: 2px;
      }
      .km-pass-fields { display: grid; gap: 6px; font-size: 13px; }
      .km-pass-field { border-bottom: 1px solid rgba(110,85,55,.22); padding-bottom: 3px; }
      .km-pass-field small { display:block; font-size:9.5px; color:#6d583e; font-family: -apple-system, sans-serif; }
      .km-pass-field b { font-size: 13.5px; color: #1f1710; letter-spacing: .25px; }
      .km-pass-stamps-grid {
        position: relative; flex: 1; display: grid; grid-template-columns: repeat(2, 1fr);
        gap: 14px 12px; align-content: start; padding: 8px 4px 16px;
      }
      .km-ink-stamp {
        min-height: 78px; padding: 8px 10px; display: flex; flex-direction: column;
        align-items: center; justify-content: center; text-align: center;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        text-transform: uppercase; letter-spacing: .6px; user-select: none;
        transition: transform .18s ease;
      }
      .km-ink-stamp:hover { transform: scale(1.04) rotate(0deg) !important; }
      .km-ink-stamp.round { border-radius: 50%; width: 108px; height: 108px; margin: 0 auto; border-width: 3px; border-style: solid; box-shadow: inset 0 0 0 2px currentColor; }
      .km-ink-stamp.rect { border-radius: 5px; border-width: 3px; border-style: solid; box-shadow: inset 0 0 0 1.5px currentColor; }
      .km-ink-stamp.oval { border-radius: 50%; border-width: 3px; border-style: solid; box-shadow: inset 0 0 0 1.5px currentColor; padding: 12px 14px; }
      .km-ink-stamp.c-indigo { color: rgba(54,58,136,.84); border-color: rgba(54,58,136,.84); }
      .km-ink-stamp.c-navy   { color: rgba(29,59,112,.86); border-color: rgba(29,59,112,.86); }
      .km-ink-stamp.c-green  { color: rgba(24,112,62,.86); border-color: rgba(24,112,62,.86); }
      .km-ink-stamp.c-burg   { color: rgba(140,42,40,.85); border-color: rgba(140,42,40,.85); }
      .km-ink-stamp.c-brown  { color: rgba(94,74,52,.84); border-color: rgba(94,74,52,.84); }
      .km-ink-stamp.c-teal   { color: rgba(24,104,108,.85); border-color: rgba(24,104,108,.85); }
      .km-ink-stamp.locked {
        color: rgba(110,92,68,.36) !important; border-color: rgba(110,92,68,.3) !important;
        border-style: dashed !important; box-shadow: none !important;
      }
      .km-ink-stamp .s-top { font-size: 8.5px; font-weight: 700; opacity: .9; }
      .km-ink-stamp .s-mid { font-size: 11px; font-weight: 800; margin: 2px 0; line-height: 1.1; }
      .km-ink-stamp .s-dt  { font-size: 8.5px; font-family: "Courier New", monospace; font-weight: 700; opacity: .88; }
      .km-pass-foot {
        display:flex; justify-content:space-between; align-items:flex-end;
        font-size:10px; color:#6c563a; border-top:1px dashed rgba(110,85,55,.28); padding-top:8px; margin-top:auto;
      }
      .km-pass-compass { font-size:28px; opacity:.35; line-height:1; }
    `;
    document.head.appendChild(st);
  }

  function renderPassport() {
    if (page !== 'profile.html') return;
    injectPassportStyles();
    earnStamp('visit');
    const stamps = getJson(LS_STAMPS, {});
    if (getJson('km_reviews_cache_v1', []).length) stamps.review = stamps.review || new Date().toISOString();

    const u = currentUser() || {};
    const fullFio = (u.fio || u.fullName || u.name || localStorage.getItem('km_session_user_v1') || 'Участник').trim();
    const parts = fullFio.split(/\s+/);
    const surname = parts[0] || '—';
    const givenName = parts[1] || '—';
    const patronymic = parts.slice(2).join(' ') || '—';
    const rawId = document.getElementById('userIdPill')?.textContent?.replace(/^ID:\s*/i, '').trim() || (u.userId || u.id || 'US-10000');
    const roleMap = {
      admin: 'Администратор',
      city_admin: 'Администратор города',
      teacher: 'Преподаватель',
      user: 'Действительный участник'
    };
    const statusLabel = roleMap[u.verifyType || u.role] || 'Исследователь проекта';
    const issueDate = u.createdAt ? new Date(u.createdAt).toLocaleDateString('ru-RU') : new Date().toLocaleDateString('ru-RU');
    const sigText = (givenName !== '—' ? givenName[0] + '. ' : '') + surname;

    const srcAva = document.getElementById('profAvatarImg');
    const avaUrl = (srcAva && srcAva.src && !srcAva.classList.contains('hidden')) ? srcAva.src : (u.avatar || '');

    const defs = [
      { id: 'visit',      shape: 'round', color: 'c-indigo', rot: '-8deg',  top: 'ГОРОДА-АРХИВЫ', mid: 'ПЕРВЫЙ\nВИЗИТ' },
      { id: 'streets',    shape: 'rect',  color: 'c-navy',   rot: '5deg',   top: 'КОЗЛОВ ↔ МИЧУРИНСК', mid: 'ЗНАТОК УЛИЦ' },
      { id: 'daily_q',    shape: 'round', color: 'c-green',  rot: '-5deg',  top: 'ИСТОРИЯ ГОРОДА', mid: 'ВОПРОС\nДНЯ' },
      { id: 'initiative', shape: 'oval',  color: 'c-burg',   rot: '4deg',   top: 'ГОРОДСКАЯ СРЕДА', mid: 'ИНИЦИАТИВА' },
      { id: 'album',      shape: 'rect',  color: 'c-brown',  rot: '-4deg',  top: 'СТАРЫЙ АЛЬБОМ', mid: 'ФОТОХРАНИТЕЛЬ' },
      { id: 'review',     shape: 'round', color: 'c-teal',   rot: '7deg',   top: 'ОТЗЫВ 1–5★', mid: 'ОЦЕНКА\nПРОЕКТА' }
    ];
    const earned = defs.filter(x => !!stamps[x.id]).length;
    const fmtDate = (iso) => {
      if (!iso) return '—';
      const d = new Date(iso);
      return isNaN(d.getTime()) ? new Date().toLocaleDateString('ru-RU') : d.toLocaleDateString('ru-RU');
    };

    const c = getHost('km112PassportCard');
    c.innerHTML = `
      <div class="km112-head">
        <h3>📕 Паспорт краеведа</h3>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="km112-muted">Печатей: ${earned}/${defs.length}</span>
          <button type="button" class="km112-btn" id="km112PassPng">⬇ Скачать разворот (PNG)</button>
        </div>
      </div>
      <div class="km-pass-desk">
        <div class="km-pass-book">
          <div class="km-pass-page left">
            <div class="km-pass-emblem">🏛</div>
            <div class="km-pass-org">Города-архивы: Козлов — Мичуринск</div>
            <div class="km-pass-title">ПАСПОРТ КРАЕВЕДА</div>
            <div class="km-pass-sub">Local Historian Passport</div>
            <div class="km-pass-num">№ ${esc(rawId)}-КР</div>
            <div class="km-pass-body">
              <div class="km-pass-photo-wrap">
                <div class="km-pass-photo">
                  ${avaUrl ? `<img src="${esc(avaUrl)}" alt="Фото" />` : esc((surname[0] || 'К').toUpperCase())}
                </div>
                <div class="km-pass-corner-seal">ГОРОДА-<br>АРХИВЫ<br>• ПЕЧАТЬ •</div>
                <div class="km-pass-sig-lbl">Подпись владельца<br><span style="opacity:.75;">Holder's signature</span></div>
                <div class="km-pass-sig">${esc(sigText)}</div>
              </div>
              <div class="km-pass-fields">
                <div class="km-pass-field"><small>Фамилия / Surname</small><b>${esc(surname.toUpperCase())}</b></div>
                <div class="km-pass-field"><small>Имя / Given name</small><b>${esc(givenName.toUpperCase())}</b></div>
                <div class="km-pass-field"><small>Отчество / Patronymic</small><b>${esc(patronymic.toUpperCase())}</b></div>
                <div class="km-pass-field"><small>Статус / Status</small><b>${esc(statusLabel)}</b></div>
                <div class="km-pass-field"><small>Регион исследований / Research Region</small><b>Козлов — Мичуринск</b></div>
                <div class="km-pass-field"><small>Дата выдачи / Date of issue</small><b>${esc(issueDate)}</b></div>
                <div class="km-pass-field" style="border-bottom:0;"><small>Действителен до / Valid until</small><b>Бессрочно</b></div>
              </div>
            </div>
          </div>
          <div class="km-pass-page right">
            <div class="km-pass-org" style="margin-bottom:2px;">Отметки о посещениях и экспедициях</div>
            <div class="km-pass-sub" style="margin-bottom:12px;">Expedition &amp; Visit Stamps</div>
            <div class="km-pass-stamps-grid">
              ${defs.map(st => {
                const ok = !!stamps[st.id];
                return `<div class="km-ink-stamp ${st.shape} ${st.color} ${ok ? '' : 'locked'}" style="transform:rotate(${st.rot});">
                  <span class="s-top">${esc(st.top)}</span>
                  <span class="s-mid">${esc(st.mid).replace(/\n/g, '<br>')}</span>
                  <span class="s-dt">${ok ? esc(fmtDate(stamps[st.id])) : 'НЕ ОТКРЫТО'}</span>
                </div>`;
              }).join('')}
            </div>
            <div class="km-pass-foot">
              <div class="km-pass-compass">🧭</div>
              <div>Страница / Page 3</div>
            </div>
          </div>
        </div>
      </div>
    `;

    c.querySelector('#km112PassPng').onclick = () => {
      const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 680;
      const ctx = cv.getContext('2d');
      const dg = ctx.createLinearGradient(0, 0, 1200, 680);
      dg.addColorStop(0, '#b89166'); dg.addColorStop(1, '#86603b');
      ctx.fillStyle = dg; ctx.fillRect(0, 0, 1200, 680);
      ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(66, 48, 1080, 594);
      const pg = ctx.createLinearGradient(58, 40, 1142, 624);
      pg.addColorStop(0, '#f8f2e4'); pg.addColorStop(0.5, '#efe4cc'); pg.addColorStop(1, '#f7f0e1');
      ctx.fillStyle = pg; ctx.fillRect(58, 40, 1084, 584);
      const sg = ctx.createLinearGradient(575, 0, 625, 0);
      sg.addColorStop(0, 'rgba(60,42,22,0)'); sg.addColorStop(0.5, 'rgba(60,42,22,0.28)'); sg.addColorStop(1, 'rgba(60,42,22,0)');
      ctx.fillStyle = sg; ctx.fillRect(575, 40, 50, 584);
      ctx.strokeStyle = 'rgba(124,96,60,0.55)'; ctx.lineWidth = 3;
      ctx.strokeRect(72, 54, 514, 556); ctx.strokeRect(614, 54, 514, 556);
      ctx.fillStyle = '#4f3c26'; ctx.textAlign = 'center'; ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText('ГОРОДА-АРХИВЫ: КОЗЛОВ — МИЧУРИНСК', 329, 106);
      ctx.fillStyle = '#2b2014'; ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText('ПАСПОРТ КРАЕВЕДА', 329, 146);
      ctx.fillStyle = '#6c563a'; ctx.font = '13px Georgia, serif';
      ctx.fillText('LOCAL HISTORIAN PASSPORT', 329, 168);
      ctx.fillStyle = '#8f2420'; ctx.font = 'bold 20px "Courier New", monospace';
      ctx.fillText('№ ' + rawId + '-КР', 329, 202);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(98, 224, 148, 190);
      ctx.fillStyle = '#dfd4bd'; ctx.fillRect(104, 230, 136, 178);
      ctx.fillStyle = '#5b462d'; ctx.font = 'bold 54px Georgia, serif';
      ctx.fillText((surname[0] || 'К').toUpperCase(), 172, 336);
      ctx.textAlign = 'left'; ctx.fillStyle = '#5a4630'; ctx.font = '12px sans-serif';
      ctx.fillText('Подпись владельца', 102, 466);
      ctx.fillStyle = '#1e2d5a'; ctx.font = 'italic 26px Georgia, serif';
      ctx.fillText(sigText, 102, 502);
      const fields = [
        ['Фамилия / Surname', surname.toUpperCase()],
        ['Имя / Given name', givenName.toUpperCase()],
        ['Отчество / Patronymic', patronymic.toUpperCase()],
        ['Статус / Status', statusLabel],
        ['Регион исследований', 'Козлов — Мичуринск'],
        ['Дата выдачи', issueDate],
        ['Действителен до', 'Бессрочно']
      ];
      fields.forEach(([k, v], idx) => {
        const y = 242 + idx * 50;
        ctx.fillStyle = '#6d583e'; ctx.font = '11px sans-serif'; ctx.fillText(k, 272, y);
        ctx.fillStyle = '#1f1710'; ctx.font = 'bold 17px Georgia, serif'; ctx.fillText(v, 272, y + 20);
        ctx.strokeStyle = 'rgba(110,85,55,0.25)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(272, y + 28); ctx.lineTo(560, y + 28); ctx.stroke();
      });
      ctx.textAlign = 'center'; ctx.fillStyle = '#4f3c26'; ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText('ОТМЕТКИ О ПОСЕЩЕНИЯХ И ЭКСПЕДИЦИЯХ', 871, 106);
      ctx.fillStyle = '#6c563a'; ctx.font = '12px Georgia, serif';
      ctx.fillText('EXPEDITION & VISIT STAMPS', 871, 126);
      const colorHex = { 'c-indigo':'#363a88', 'c-navy':'#1d3b70', 'c-green':'#18703e', 'c-burg':'#8c2a28', 'c-brown':'#5e4a34', 'c-teal':'#18686c' };
      defs.forEach((st, i) => {
        const ok = !!stamps[st.id];
        const cx = 746 + (i % 2) * 246, cy = 228 + Math.floor(i / 2) * 140;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate((parseFloat(st.rot) || 0) * Math.PI / 180);
        ctx.globalAlpha = ok ? 0.88 : 0.28;
        ctx.strokeStyle = ok ? (colorHex[st.color] || '#363a88') : '#6e5c44';
        ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3;
        if (!ok) ctx.setLineDash([6, 4]);
        if (st.shape === 'round') {
          ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.stroke();
          ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
        } else if (st.shape === 'oval') {
          ctx.beginPath(); ctx.ellipse(0, 0, 82, 46, 0, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.strokeRect(-86, -42, 172, 84);
        }
        ctx.setLineDash([]);
        ctx.font = 'bold 10px sans-serif'; ctx.fillText(st.top, 0, -18);
        ctx.font = 'bold 14px sans-serif'; ctx.fillText(st.mid.replace(/\n/g, ' '), 0, 4);
        ctx.font = 'bold 11px "Courier New", monospace'; ctx.fillText(ok ? fmtDate(stamps[st.id]) : 'НЕ ОТКРЫТО', 0, 24);
        ctx.restore();
      });
      ctx.fillStyle = '#6c563a'; ctx.font = '12px Georgia, serif'; ctx.textAlign = 'right';
      ctx.fillText('Страница / Page 3  ·  Печатей: ' + earned + '/' + defs.length, 1106, 594);

      const drawAndSave = () => {
        const a = document.createElement('a');
        a.download = 'pasport-kraeveda.png';
        a.href = cv.toDataURL('image/png');
        a.click();
      };
      if (avaUrl) {
        const im = new Image(); im.crossOrigin = 'anonymous';
        im.onload = () => { ctx.drawImage(im, 104, 230, 136, 178); drawAndSave(); };
        im.onerror = drawAndSave;
        im.src = avaUrl;
      } else drawAndSave();
    };
  }

  // === 7. Умный центр уведомлений (обогащение #kmNotifPanel) ===
  function enhanceNotifications() {
    const pan = document.getElementById('kmNotifPanel');
    if (!pan) return;
    let box = document.getElementById('km112NotifExtra');
    if (!box) {
      box = document.createElement('div');
      box.id = 'km112NotifExtra';
      box.className = 'km112-notif-box';
      pan.appendChild(box);
    }
    const items = [];
    (cache.recentReplies || []).slice(0, 3).forEach(r => {
      items.push('💬 Ответ на отзыв (' + r.rating + '★): «' + esc(r.reply.slice(0, 70)) + '»');
    });
    const pend = cache.oldAlbum.filter(x => x && x.status === 'approved').slice(0, 2);
    pend.forEach(p => items.push('🖼 Новое фото в альбоме: «' + esc(p.title) + '»'));
    const rsvps = getJson('km_event_rsvp_v1', {});
    const rc = Object.keys(rsvps).filter(k => rsvps[k]).length;
    if (rc) items.push('📅 Вы идёте на событий: ' + rc);
    box.innerHTML = `<div style="font-weight:700;margin-bottom:4px;">Сводка событий и ответов</div>` +
      (items.length ? items.map(t => `<div class="km112-notif-row">${t}</div>`).join('') : '<div class="km112-muted">Новых уведомлений пока нет.</div>');
  }

  function renderAll() {
    renderStats();
    renderDailyQuestion();
    renderStreets();
    renderAlbum();
    renderInitiatives();
    renderPassport();
    enhanceNotifications();
    updateNetBanner();
  }

  async function init() {
    injectStyles();
    earnStamp('visit');
    renderAll();
    window.addEventListener('online', () => { updateNetBanner(); flushQueue(); });
    window.addEventListener('offline', updateNetBanner);
    try {
      const d = await fetchCloudData();
      hydrateFromData(d);
      renderAll();
      flushQueue();
    } catch (_) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
