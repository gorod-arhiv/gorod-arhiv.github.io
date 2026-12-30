/* =====================================================================
   «Города-архивы» — Pack v109 (9 new features)
   1. Календарь событий и встреч («Я пойду»)
   2. «Голос города» — опросы в стиле Telegram
   3. Ползунок эпох 1635→2045 на «Карте памяти»
   4. Личная «Капсула времени 2045» в профиле
   5. «Уровень исследователя» (XP) и доска лидеров
   6. Интерактивная шторка «Было — Стало» (слайдер)
   7. Глобальный поиск по сайту (Ctrl+K)
   8. Отзывы о проекте (1–5 звёзд) → в admin.html
   (Закреплённые сообщения и @упоминания встроены в tg-channels.js)
   ===================================================================== */
(function () {
  'use strict';

  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const STORE_KEY = 'kozlov_michurinsk_archive_v4';
  const RSVP_KEY = 'km_event_rsvp_v1';
  const POLL_VOTE_KEY = 'km_poll_votes_v1';
  const CAPSULE_KEY = 'km_time_capsules_v1';
  const REVIEWS_CACHE_KEY = 'km_reviews_cache_v1';

  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function getLocalState() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (_) { return {}; }
  }
  function getMe() {
    const st = getLocalState();
    const uid = localStorage.getItem('km_current_user_id_v1') || '';
    const phone = localStorage.getItem('km_session_phone_v1') || st.currentUserPhone || '';
    const users = Array.isArray(st.users) ? st.users : [];
    const u = users.find(x => (uid && String(x.userId || x.id || '') === uid) || (phone && String(x.phone || '') === phone)) || null;
    const isAdmin = !!(u && (String(u.userId || '').toUpperCase().startsWith('GA-') || ['admin', 'city_admin', 'teacher'].includes(u.role) || ['admin', 'city_admin', 'teacher'].includes(u.verifyType)));
    return { u, name: u ? (u.fio || u.name || u.email || 'Участник') : 'Гость', id: u ? (u.userId || u.phone || u.email || '') : '', isAdmin };
  }

  async function fetchStoreData() {
    try {
      const r = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }
      });
      if (!r.ok) return null;
      const arr = await r.json();
      const d = arr && arr[0] && arr[0].data;
      if (d && typeof d === 'object') {
        if (!d.siteContent || typeof d.siteContent !== 'object') d.siteContent = {};
        return d;
      }
      return null;
    } catch (_) { return null; }
  }
  async function saveStoreData(d) {
    try {
      const r = await fetch(`${SB_URL}/rest/v1/archive_store?on_conflict=id`, {
        method: 'POST',
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ id: 'main', data: d, updated_at: new Date().toISOString() })
      });
      return r.ok;
    } catch (_) { return false; }
  }

  function injectCss() {
    if (document.getElementById('kmV109Css')) return;
    const st = document.createElement('style');
    st.id = 'kmV109Css';
    st.textContent = `
      .km109-wrap { max-width:100%; width:100%; margin:20px 0; padding:0 18px; box-sizing:border-box; }
      .km109-card { background:var(--surface-solid,#fff); border:1px solid var(--border,#d7e0d7); border-radius:18px; padding:18px 20px; margin-bottom:16px; color:var(--ink,#1e2420); box-shadow:0 4px 18px rgba(0,0,0,.05); }
      body.dark .km109-card, body.dark-theme .km109-card { background:#17221c; border-color:#2a3b31; color:#eaf2ec; }
      .km109-h { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px; }
      .km109-h h3 { margin:0; font-family:var(--font-serif,Georgia,serif); font-size:1.28rem; }
      .km109-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:12px; }
      .km109-sub { background:var(--surface-alt,rgba(47,93,80,.06)); border:1px solid var(--border,#d7e0d7); border-radius:14px; padding:13px 14px; }
      body.dark .km109-sub, body.dark-theme .km109-sub { background:#1e2c24; border-color:#2f4338; }
      .km109-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; padding:7px 13px; border-radius:10px; border:1px solid var(--border,#cbd5e1); background:transparent; color:inherit; font-weight:700; font-size:13px; cursor:pointer; font-family:inherit; }
      .km109-btn.pri { background:var(--accent,#2c5e3b); border-color:var(--accent,#2c5e3b); color:#fff; }
      .km109-inp { width:100%; padding:8px 11px; border-radius:10px; border:1px solid var(--border,#cbd5e1); background:var(--surface-solid,#fff); color:inherit; font-size:13.5px; font-family:inherit; }
      body.dark .km109-inp, body.dark-theme .km109-inp { background:#121c17; border-color:#2f4338; color:#eaf2ec; }
      /* Before-After Slider */
      .km109-ba-box { position:relative; width:100%; max-width:100%; margin:10px 0 0; height:clamp(360px, 68vh, 760px); border-radius:14px; overflow:hidden; border:1px solid var(--border,#cbd5e1); background:#141c17; user-select:none; }
      .km109-ba-box img { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; pointer-events:none; }
      .km109-ba-top { position:absolute; inset:0; overflow:hidden; width:100%; clip-path:inset(0 50% 0 0); }
      .km109-ba-line { position:absolute; top:0; bottom:0; left:50%; width:3px; background:#fff; box-shadow:0 0 8px rgba(0,0,0,.6); pointer-events:none; }
      .km109-ba-range { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:ew-resize; margin:0; z-index:4; }
      .km109-ba-lbl { position:absolute; top:10px; padding:3px 9px; border-radius:999px; background:rgba(0,0,0,.62); color:#fff; font-size:11.5px; font-weight:700; z-index:3; pointer-events:none; }
      /* Poll bar */
      .km109-poll-opt { position:relative; width:100%; text-align:left; border:1px solid var(--border,#cbd5e1); border-radius:10px; padding:8px 11px; margin-bottom:6px; background:transparent; color:inherit; cursor:pointer; overflow:hidden; font-family:inherit; font-size:13px; display:flex; justify-content:space-between; gap:8px; }
      .km109-poll-bar { position:absolute; left:0; top:0; bottom:0; background:rgba(44,94,59,.2); z-index:0; transition:width .3s; }
      body.dark .km109-poll-bar, body.dark-theme .km109-poll-bar { background:rgba(76,154,99,.28); }
      .km109-poll-opt span { position:relative; z-index:1; }
      /* Stars */
      .km109-stars { display:inline-flex; gap:4px; }
      .km109-star { font-size:26px; background:none; border:0; cursor:pointer; color:#cbd5e1; padding:0 2px; line-height:1; transition:transform .12s, color .12s; }
      .km109-star.on { color:#f59e0b; }
      .km109-star:hover { transform:scale(1.12); }
      /* Ctrl+K Search Modal */
      .km109-srch-bd { position:fixed; inset:0; z-index:99998; background:rgba(10,16,13,.62); backdrop-filter:blur(3px); display:none; align-items:flex-start; justify-content:center; padding:8vh 14px 14px; }
      .km109-srch-bd.open { display:flex; }
      .km109-srch-box { width:100%; max-width:560px; max-height:76vh; background:var(--surface-solid,#fff); color:var(--ink,#1e2420); border:1px solid var(--border,#cbd5e1); border-radius:18px; box-shadow:0 24px 60px rgba(0,0,0,.35); display:flex; flex-direction:column; overflow:hidden; }
      body.dark .km109-srch-box, body.dark-theme .km109-srch-box { background:#17221c; border-color:#2a3b31; color:#eaf2ec; }
      .km109-srch-item { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 14px; text-decoration:none; color:inherit; border-bottom:1px solid var(--border,rgba(0,0,0,.06)); font-size:13.5px; }
      .km109-srch-item:hover { background:rgba(44,94,59,.1); }
      /* Era slider */
      .km109-era-bar { display:flex; flex-wrap:wrap; align-items:center; gap:12px; }
      .km109-era-bar input[type="range"] { flex:1; min-width:180px; accent-color:var(--accent,#2c5e3b); }
      /* Leaderboard */
      .km109-lb-row { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 10px; border-radius:10px; border-bottom:1px solid var(--border,rgba(0,0,0,.06)); font-size:13.5px; }
    `;
    document.head.appendChild(st);
  }

  function getHomeAnchor() {
    let w = document.getElementById('kmV109HomeWrap');
    if (!w) {
      w = document.createElement('div');
      w.id = 'kmV109HomeWrap';
      w.className = 'km109-wrap';
      const foot = document.querySelector('footer');
      if (foot && foot.parentNode) foot.parentNode.insertBefore(w, foot);
      else document.body.appendChild(w);
    }
    return w;
  }

  /* ================== 1. КАЛЕНДАРЬ СОБЫТИЙ ================== */
  function initEventsCalendar() {
    if (page !== 'index.html' && page !== 'dialogue.html' && page !== '') return;
    const defEvents = [
      { id: 'ev1', title: 'Пешая экскурсия «Купеческий Козлов»', date: '2027-01-12', time: '14:00', place: 'Боголюбский собор — ул. Советская', desc: 'Маршрут по сохранившимся фасадам XIX века и архивным точкам.' },
      { id: 'ev2', title: 'Открытый вечер памяти и фотоархива', date: '2027-01-24', time: '16:30', place: 'Городской музей / онлайн', desc: 'Участники показывают семейные фотографии и делятся историями.' },
      { id: 'ev3', title: 'Воркшоп «Город будущего 2045»', date: '2027-02-07', time: '15:00', place: 'Центр инициатив', desc: 'Обсуждаем лучшие предложения по благоустройству и озеленению.' }
    ];
    const rsvpMap = (() => { try { return JSON.parse(localStorage.getItem(RSVP_KEY) || '{}'); } catch (_) { return {}; } })();
    const card = document.createElement('section');
    card.className = 'km109-card';
    card.id = 'kmEventsCard';
    const render = (events) => {
      card.innerHTML = `<div class="km109-h"><h3>Календарь городских событий</h3><span style="font-size:12px;opacity:.7;">Отмечайте «Я пойду»</span></div>
        <div class="km109-grid">${events.map(ev => {
          const going = !!rsvpMap[ev.id];
          const cnt = Number(ev.goingCount || 0) + (going ? 1 : 0);
          return `<div class="km109-sub">
            <div style="font-size:11.5px;font-weight:800;color:var(--accent,#2c5e3b);margin-bottom:3px;">${esc(ev.date)} • ${esc(ev.time || '')}</div>
            <div style="font-weight:800;font-size:14.5px;margin-bottom:4px;">${esc(ev.title)}</div>
            <div style="font-size:12.5px;opacity:.8;margin-bottom:6px;">${esc(ev.place || '')}</div>
            <div style="font-size:12.5px;opacity:.75;margin-bottom:10px;">${esc(ev.desc || '')}</div>
            <button type="button" class="km109-btn${going ? ' pri' : ''}" data-rsvp="${esc(ev.id)}">${going ? 'Вы идёте' : 'Я пойду'} (${cnt})</button>
          </div>`;
        }).join('')}</div>`;
      card.querySelectorAll('[data-rsvp]').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.rsvp;
          if (rsvpMap[id]) delete rsvpMap[id]; else rsvpMap[id] = true;
          try { localStorage.setItem(RSVP_KEY, JSON.stringify(rsvpMap)); } catch (_) {}
          render(events);
        };
      });
    };
    render(defEvents);
    getHomeAnchor().appendChild(card);
    fetchStoreData().then(d => {
      if (d && d.siteContent && Array.isArray(d.siteContent.events) && d.siteContent.events.length) render(d.siteContent.events);
    });
  }

  /* ================== 2. ОПРОСЫ «ГОЛОС ГОРОДА» ================== */
  function initPolls() {
    if (page !== 'index.html' && page !== 'future.html' && page !== '') return;
    const defPolls = [
      { id: 'p1', q: 'Какое пространство Мичуринска нужно обновить в первую очередь?', opts: ['Набережная и смотровые зоны', 'Исторический центр и вывески', 'Школьные и молодёжные скверы', 'Велодорожки и навигация'], votes: [18, 12, 9, 7] },
      { id: 'p2', q: 'Какой новый формат мероприятий вам интереснее всего?', opts: ['Ночные пешие экскурсии', 'Онлайн-викторины с призами', 'Совместная оцифровка старых фото'], votes: [14, 16, 11] }
    ];
    const voted = (() => { try { return JSON.parse(localStorage.getItem(POLL_VOTE_KEY) || '{}'); } catch (_) { return {}; } })();
    const card = document.createElement('section');
    card.className = 'km109-card';
    card.id = 'kmPollsCard';
    const render = (polls) => {
      card.innerHTML = `<div class="km109-h"><h3>Голос города — опросы</h3><span style="font-size:12px;opacity:.7;">Выберите вариант ответа</span></div>
        <div class="km109-grid">${polls.map(p => {
          const myChoice = voted[p.id];
          const baseVotes = Array.isArray(p.votes) ? p.votes.slice() : p.opts.map(() => 0);
          if (myChoice !== undefined && baseVotes[myChoice] !== undefined) baseVotes[myChoice] += 1;
          const total = Math.max(1, baseVotes.reduce((a, b) => a + b, 0));
          return `<div class="km109-sub">
            <div style="font-weight:800;font-size:14px;margin-bottom:9px;">${esc(p.q)}</div>
            ${p.opts.map((opt, idx) => {
              const pct = myChoice !== undefined ? Math.round((baseVotes[idx] || 0) * 100 / total) : 0;
              return `<button type="button" class="km109-poll-opt" data-poll="${esc(p.id)}" data-idx="${idx}">
                <div class="km109-poll-bar" style="width:${pct}%;"></div>
                <span>${myChoice === idx ? '✓ ' : ''}${esc(opt)}</span>
                <span>${myChoice !== undefined ? pct + '%' : ''}</span>
              </button>`;
            }).join('')}
            <div style="font-size:11.5px;opacity:.65;margin-top:4px;">Всего голосов: ${baseVotes.reduce((a, b) => a + b, 0)}</div>
          </div>`;
        }).join('')}</div>`;
      card.querySelectorAll('[data-poll]').forEach(b => {
        b.onclick = () => {
          voted[b.dataset.poll] = Number(b.dataset.idx);
          try { localStorage.setItem(POLL_VOTE_KEY, JSON.stringify(voted)); } catch (_) {}
          render(polls);
        };
      });
    };
    render(defPolls);
    getHomeAnchor().appendChild(card);
    fetchStoreData().then(d => {
      if (d && d.siteContent && Array.isArray(d.siteContent.polls) && d.siteContent.polls.length) render(d.siteContent.polls);
    });
  }

  /* ================== 3. ПОЛЗУНОК ЭПОХ НА КАРТЕ ПАМЯТИ ================== */
  function initMemoryEraSlider() {
    if (page !== 'memory.html') return;
    if (document.getElementById('kmEraSliderCard')) return;
    const host = document.querySelector('#map, .map-wrap, main') || document.body;
    const card = document.createElement('div');
    card.id = 'kmEraSliderCard';
    card.className = 'km109-card';
    card.style.margin = '14px auto';
    card.style.maxWidth = '1180px';
    const eraName = (y) => {
      if (y < 1750) return 'Крепость Козлов (1635–1750)';
      if (y < 1918) return 'Купеческий и имперский Козлов (1750–1917)';
      if (y < 1992) return 'Советский Мичуринск (1918–1991)';
      if (y < 2027) return 'Современный Мичуринск (1992–2026)';
      return 'Город будущего (2027–2045)';
    };
    card.innerHTML = `<div class="km109-era-bar">
      <strong style="font-size:13.5px;">Машина времени:</strong>
      <input type="range" id="kmEraRange" min="1635" max="2045" step="5" value="2045" />
      <span id="kmEraYear" style="font-weight:800;font-size:15px;color:var(--accent,#2c5e3b);min-width:52px;text-align:right;">2045</span>
      <span id="kmEraLbl" style="font-size:12.5px;opacity:.8;">Все эпохи</span>
      <button type="button" id="kmEraReset" class="km109-btn" style="padding:4px 9px;font-size:12px;">Сбросить</button>
    </div>`;
    host.parentNode && host.parentNode.insertBefore(card, host.nextSibling);

    const applyFilter = (yr) => {
      const yEl = card.querySelector('#kmEraYear');
      const lEl = card.querySelector('#kmEraLbl');
      if (yEl) yEl.textContent = yr;
      if (lEl) lEl.textContent = yr >= 2045 ? 'Все эпохи (1635–2045)' : 'До ' + yr + ' г. • ' + eraName(yr);
      document.querySelectorAll('.memory-card, .card, .post-card').forEach(el => {
        if (el.id === 'kmEraSliderCard' || el.closest('#kmEraSliderCard')) return;
        const m = (el.textContent || '').match(/\b(1[6-9]\d{2}|20[0-4]\d)\b/);
        if (m) {
          const itemYear = Number(m[1]);
          el.style.display = (yr >= 2045 || itemYear <= yr) ? '' : 'none';
        }
      });
    };
    card.querySelector('#kmEraRange').oninput = (e) => applyFilter(Number(e.target.value));
    card.querySelector('#kmEraReset').onclick = () => { card.querySelector('#kmEraRange').value = 2045; applyFilter(2045); };
  }

  /* ================== 4. КАПСУЛА ВРЕМЕНИ 2045 (profile.html) ================== */
  function initTimeCapsule() {
    if (page !== 'profile.html') return;
    if (document.getElementById('kmCapsuleCard')) return;
    const host = document.querySelector('main') || document.body;
    const card = document.createElement('section');
    card.id = 'kmCapsuleCard';
    card.className = 'km109-card';
    card.style.maxWidth = '1040px';
    card.style.margin = '18px auto';
    const loadCaps = () => { try { return JSON.parse(localStorage.getItem(CAPSULE_KEY) || '[]'); } catch (_) { return []; } };
    const saveCaps = (a) => { try { localStorage.setItem(CAPSULE_KEY, JSON.stringify(a)); } catch (_) {} };
    const render = () => {
      const caps = loadCaps();
      card.innerHTML = `<div class="km109-h"><h3>Капсула времени 2045</h3><span style="font-size:12px;opacity:.7;">Личные письма в будущее</span></div>
        <div style="display:grid;gap:8px;margin-bottom:12px;">
          <input type="text" id="kmCapTitle" class="km109-inp" placeholder="Кому / тема письма (например: Себе в 2045 год)" />
          <textarea id="kmCapBody" class="km109-inp" rows="2" placeholder="Напишите послание будущему городу или себе…"></textarea>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <label style="font-size:12.5px;">Открыть: <input type="date" id="kmCapDate" value="2045-01-01" class="km109-inp" style="width:auto;display:inline-block;padding:5px 8px;" /></label>
            <button type="button" id="kmCapSave" class="km109-btn pri">Запечатать капсулу</button>
          </div>
        </div>
        ${caps.length ? `<div class="km109-grid">${caps.map((c, i) => {
          const days = Math.max(0, Math.ceil((Date.parse(c.openDate) - Date.now()) / 86400000));
          const unlocked = days <= 0;
          return `<div class="km109-sub">
            <div style="font-weight:800;font-size:14px;">${esc(c.title)}</div>
            <div style="font-size:11.5px;color:var(--accent,#2c5e3b);margin:3px 0;">${unlocked ? 'Можно открыть!' : `Запечатана • осталось ${days} дн. (до ${esc(c.openDate)})`}</div>
            <div style="font-size:12.5px;opacity:.85;margin-top:4px;">${unlocked ? esc(c.body) : 'Текст скрыт до даты открытия капсулы.'}</div>
            <button type="button" class="km109-btn" data-cap-del="${i}" style="margin-top:8px;padding:4px 8px;font-size:11.5px;">Удалить</button>
          </div>`;
        }).join('')}</div>` : '<div style="font-size:13px;opacity:.7;">Капсул пока нет — оставьте первое послание в будущее.</div>'}`;
      card.querySelector('#kmCapSave').onclick = () => {
        const title = (card.querySelector('#kmCapTitle').value || '').trim() || 'Письмо в будущее';
        const body = (card.querySelector('#kmCapBody').value || '').trim();
        const openDate = card.querySelector('#kmCapDate').value || '2045-01-01';
        if (!body) return;
        const arr = loadCaps();
        arr.unshift({ id: 'cap_' + Date.now(), title, body, openDate, createdAt: Date.now() });
        saveCaps(arr);
        render();
      };
      card.querySelectorAll('[data-cap-del]').forEach(b => {
        b.onclick = () => {
          const arr = loadCaps();
          arr.splice(Number(b.dataset.capDel), 1);
          saveCaps(arr);
          render();
        };
      });
    };
    render();
    host.appendChild(card);
  }

  /* ================== 5. УРОВЕНЬ ИССЛЕДОВАТЕЛЯ (XP) И ЛИДЕРЫ ================== */
  function initLeaderboard() {
    if (page !== 'index.html' && page !== '') return;
    const card = document.createElement('section');
    card.className = 'km109-card';
    card.id = 'kmLeaderboardCard';
    const lvlOf = (xp) => {
      if (xp >= 500) return 'Летописец';
      if (xp >= 250) return 'Хранитель';
      if (xp >= 120) return 'Краевед';
      if (xp >= 40) return 'Искатель';
      return 'Новичок';
    };
    const render = (users) => {
      const scored = (users || []).map(u => {
        const posts = Number(u.postsCount || u.memoriesCount || 0) + (Array.isArray(u.posts) ? u.posts.length : 0);
        const votes = Number(u.votesCount || 0);
        const quiz = Number(u.quizzesPassed || 0) + (u.quizScores ? Object.keys(u.quizScores).length : 0);
        const xp = posts * 25 + votes * 5 + quiz * 30 + (u.verifyType ? 20 : 0);
        return { name: u.fio || u.name || 'Участник', xp, lvl: lvlOf(xp), id: u.userId || '' };
      }).sort((a, b) => b.xp - a.xp).slice(0, 10);
      card.innerHTML = `<div class="km109-h"><h3>Лидеры исследователей</h3><span style="font-size:12px;opacity:.7;">XP за публикации, голоса и викторины</span></div>
        ${scored.length ? scored.map((u, i) => `<div class="km109-lb-row">
          <div><strong>#${i + 1}</strong> ${esc(u.name)} <span style="font-size:11.5px;opacity:.68;">• ${esc(u.lvl)}</span></div>
          <strong style="color:var(--accent,#2c5e3b);">${u.xp} XP</strong>
        </div>`).join('') : '<div style="font-size:13px;opacity:.7;">Статистика обновится после активности участников.</div>'}`;
    };
    render((getLocalState().users) || []);
    getHomeAnchor().appendChild(card);
    fetchStoreData().then(d => { if (d && Array.isArray(d.users)) render(d.users); });
  }

  /* ================== 6. ИНТЕРАКТИВНАЯ ШТОРКА «БЫЛО — СТАЛО» ================== */
  function initBeforeAfterCurtain() {
    if (page !== 'index.html' && page !== '') return;
    if (document.getElementById('kmBaCurtainCard')) return;
    const bImg = document.getElementById('ovBaBeforeImg');
    const aImg = document.getElementById('ovBaAfterImg');
    const beforeSrc = (bImg && bImg.getAttribute('src')) || './m1.jpg';
    const afterSrc = (aImg && aImg.getAttribute('src')) || './m2.jpg';

    const card = document.createElement('section');
    card.id = 'kmBaCurtainCard';
    card.className = 'km109-card';
    card.innerHTML = `<div class="km109-h"><h3>Интерактивное сравнение «Было — Стало»</h3><span style="font-size:12px;opacity:.7;">Потяните шторку влево или вправо</span></div>
      <div class="km109-ba-box">
        <img src="${esc(afterSrc)}" alt="Стало" />
        <div class="km109-ba-top" id="kmBaTop"><img src="${esc(beforeSrc)}" alt="Было" style="width:100%;height:100%;object-fit:contain;" /></div>
        <div class="km109-ba-line" id="kmBaLine"></div>
        <span class="km109-ba-lbl" style="left:10px;">Было</span>
        <span class="km109-ba-lbl" style="right:10px;">Стало</span>
        <input type="range" min="0" max="100" value="50" class="km109-ba-range" id="kmBaRange" aria-label="Сравнение Было и Стало" />
      </div>`;
    getHomeAnchor().appendChild(card);

    const rng = card.querySelector('#kmBaRange');
    const top = card.querySelector('#kmBaTop');
    const line = card.querySelector('#kmBaLine');
    rng.oninput = () => {
      const pct = Number(rng.value);
      top.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
      line.style.left = pct + '%';
    };
  }

  /* ================== 7. ГЛОБАЛЬНЫЙ ПОИСК (Ctrl+K) ================== */
  function initGlobalSearch() {
    if (page === 'admin.html') return;
    const navItems = [
      { title: 'Главная страница', url: './index.html', tag: 'Раздел' },
      { title: 'Карта памяти Козлов — Мичуринск', url: './memory.html', tag: 'Раздел' },
      { title: 'Каталог ремёсел и смыслов', url: './crafts.html', tag: 'Раздел' },
      { title: 'Конструктор будущего (2026–2045)', url: './future.html', tag: 'Раздел' },
      { title: 'Диалог поколений', url: './dialogue.html', tag: 'Раздел' },
      { title: 'Чат, группы и каналы', url: './chat.html', tag: 'Раздел' },
      { title: 'Личный профиль и капсула времени', url: './profile.html', tag: 'Раздел' },
      { title: 'Обучение и ученикам', url: './students.html', tag: 'Раздел' },
      { title: 'Учителям и методистам', url: './teachers.html', tag: 'Раздел' },
      { title: 'Страницы подвига', url: './podvig.html', tag: 'Раздел' }
    ];

    const open = () => {
      let bd = document.getElementById('kmSrchBd');
      if (!bd) {
        bd = document.createElement('div');
        bd.id = 'kmSrchBd';
        bd.className = 'km109-srch-bd';
        bd.innerHTML = `<div class="km109-srch-box">
          <div style="padding:12px 14px;border-bottom:1px solid var(--border,#cbd5e1);display:flex;gap:8px;align-items:center;">
            <input type="search" id="kmSrchInp" class="km109-inp" placeholder="Поиск по разделам, каналам, людям и идеям…" autofocus />
            <button type="button" id="kmSrchClose" class="km109-btn" style="padding:7px 10px;">Esc</button>
          </div>
          <div id="kmSrchRes" style="overflow-y:auto;flex:1;"></div>
        </div>`;
        document.body.appendChild(bd);
        bd.addEventListener('click', e => { if (e.target === bd) bd.classList.remove('open'); });
        bd.querySelector('#kmSrchClose').onclick = () => bd.classList.remove('open');
      }
      const inp = bd.querySelector('#kmSrchInp');
      const res = bd.querySelector('#kmSrchRes');
      const draw = () => {
        const q = (inp.value || '').trim().toLowerCase();
        const st = getLocalState();
        const pool = navItems.slice();
        (st.users || []).slice(0, 60).forEach(u => pool.push({ title: u.fio || u.name || u.email || 'Пользователь', url: './profile.html', tag: 'Участник' }));
        (st.ideas || []).slice(0, 40).forEach(x => pool.push({ title: x.title || x.name || 'Идея', url: './future.html', tag: 'Идея' }));
        (st.crafts || []).slice(0, 40).forEach(x => pool.push({ title: x.title || x.name || 'Ремесло', url: './crafts.html', tag: 'Ремесло' }));
        const hit = pool.filter(x => !q || (`${x.title} ${x.tag}`).toLowerCase().includes(q)).slice(0, 20);
        res.innerHTML = hit.length
          ? hit.map(h => `<a class="km109-srch-item" href="${esc(h.url)}"><span>${esc(h.title)}</span><span style="font-size:11px;opacity:.65;">${esc(h.tag)}</span></a>`).join('')
          : '<div style="text-align:center;padding:24px;opacity:.68;">Ничего не найдено</div>';
      };
      inp.oninput = draw;
      bd.classList.add('open');
      draw();
      setTimeout(() => inp.focus(), 40);
    };

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open();
      } else if (e.key === 'Escape') {
        const bd = document.getElementById('kmSrchBd');
        if (bd) bd.classList.remove('open');
      }
    });
    window.KM_OPEN_SEARCH = open;
  }

  /* ================== 8. ОТЗЫВЫ О ПРОЕКТЕ (1–5 ЗВЁЗД) → В АДМИНКУ ================== */
  function initProjectReviews() {
    if (page !== 'index.html' && page !== '') return;
    const card = document.createElement('section');
    card.id = 'kmReviewsCard';
    card.className = 'km109-card';
    let rating = 5;

    const loadCached = () => { try { return JSON.parse(localStorage.getItem(REVIEWS_CACHE_KEY) || '[]'); } catch (_) { return []; } };
    const saveCached = (a) => { try { localStorage.setItem(REVIEWS_CACHE_KEY, JSON.stringify(a)); } catch (_) {} };

    const render = (reviews) => {
      const pub = (reviews || []).filter(r => r.status === 'approved');
      const avg = pub.length ? (pub.reduce((s, r) => s + Number(r.rating || 5), 0) / pub.length).toFixed(1) : '—';
      const me = getMe();
      card.innerHTML = `
        <div class="km109-h">
          <h3>Отзывы о проекте</h3>
          <div style="font-weight:800;font-size:14px;color:#f59e0b;">★ ${avg} <span style="color:var(--ink,#1e2420);font-weight:600;opacity:.75;font-size:12.5px;">(${pub.length} опубл.)</span></div>
        </div>
        <div class="km109-sub" style="margin-bottom:14px;">
          <div style="font-weight:700;font-size:13.5px;margin-bottom:6px;">Оцените работу платформы (от 1 до 5 звёзд):</div>
          <div class="km109-stars" id="kmRevStars">${[1,2,3,4,5].map(n => `<button type="button" class="km109-star${n <= rating ? ' on' : ''}" data-star="${n}" aria-label="${n} звёзд">★</button>`).join('')}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
            <input type="text" id="kmRevName" class="km109-inp" value="${esc(me.name !== 'Гость' ? me.name : '')}" placeholder="Ваше имя" />
            <select id="kmRevTopic" class="km109-inp">
              <option>Общее впечатление</option>
              <option>Удобство и дизайн</option>
              <option>Карта памяти</option>
              <option>Чат, группы и каналы</option>
              <option>Викторины и обучение</option>
              <option>Предложение по улучшению</option>
            </select>
          </div>
          <textarea id="kmRevText" class="km109-inp" rows="2" placeholder="Напишите ваш отзыв, пожелание или замечание…" style="margin-top:8px;"></textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px;">
            <span id="kmRevStatus" style="font-size:12px;opacity:.72;">Отзыв попадёт прямо в панель управления</span>
            <button type="button" id="kmRevSend" class="km109-btn pri">Отправить отзыв</button>
          </div>
        </div>
        ${pub.length ? `<div class="km109-grid">${pub.slice(0, 6).map(r => `<div class="km109-sub">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:13.5px;">${esc(r.name || 'Участник')}</strong>
            <span style="color:#f59e0b;font-size:13px;">${'★'.repeat(Number(r.rating || 5))}</span>
          </div>
          <div style="font-size:11px;opacity:.65;margin:2px 0 6px;">${esc(r.topic || 'Отзыв')} • ${new Date(r.createdAt || Date.now()).toLocaleDateString('ru-RU')}</div>
          <div style="font-size:13px;line-height:1.42;">${esc(r.text || '')}</div>
          ${r.adminReply ? `<div style="margin-top:7px;padding:6px 9px;border-radius:8px;background:rgba(44,94,59,.1);font-size:12px;"><strong>Ответ команды:</strong> ${esc(r.adminReply)}</div>` : ''}
        </div>`).join('')}</div>` : ''}
      `;
      card.querySelectorAll('[data-star]').forEach(b => {
        b.onclick = () => {
          rating = Number(b.dataset.star);
          card.querySelectorAll('[data-star]').forEach(x => x.classList.toggle('on', Number(x.dataset.star) <= rating));
        };
      });
      card.querySelector('#kmRevSend').onclick = async () => {
        const text = (card.querySelector('#kmRevText').value || '').trim();
        const name = (card.querySelector('#kmRevName').value || '').trim() || 'Гость';
        const topic = card.querySelector('#kmRevTopic').value;
        const stEl = card.querySelector('#kmRevStatus');
        const btn = card.querySelector('#kmRevSend');
        if (!text) { if (stEl) stEl.textContent = 'Напишите текст отзыва!'; return; }
        btn.disabled = true; btn.textContent = 'Отправка…';
        const item = {
          id: 'rev_' + Date.now().toString(36),
          name, userId: me.id, topic, rating, text,
          status: 'pending', adminReply: '', createdAt: Date.now()
        };
        const d = await fetchStoreData() || { siteContent: {} };
        if (!Array.isArray(d.siteContent.projectReviews)) d.siteContent.projectReviews = [];
        d.siteContent.projectReviews.unshift(item);
        const ok = await saveStoreData(d);
        if (ok) {
          card.querySelector('#kmRevText').value = '';
          if (stEl) stEl.textContent = 'Спасибо! Ваш отзыв отправлен в панель управления.';
        } else {
          if (stEl) stEl.textContent = 'Не удалось отправить — попробуйте чуть позже.';
        }
        btn.disabled = false; btn.textContent = 'Отправить отзыв';
      };
    };

    render(loadCached());
    getHomeAnchor().appendChild(card);
    fetchStoreData().then(d => {
      if (d && d.siteContent && Array.isArray(d.siteContent.projectReviews)) {
        saveCached(d.siteContent.projectReviews);
        render(d.siteContent.projectReviews);
      }
    });
  }

  function boot() {
    injectCss();
    initEventsCalendar();
    initPolls();
    initMemoryEraSlider();
    initTimeCapsule();
    initLeaderboard();
    initBeforeAfterCurtain();
    initGlobalSearch();
    initProjectReviews();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 180));
  else setTimeout(boot, 180);
})();
