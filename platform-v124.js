/* platform-v124.js — Масштабное обновление платформы «Города-архивы: Козлов — Мичуринск (2026–2045)»
 * Включает:
 *  - memory.html: фильтры эпох, аудиогид (MP3/расшифровка, без TTS), пешеходные маршруты, народный слой «Отметить место»
 *  - index.html: квест-детектив «Тайна старого Козлова», мини-игра по фрагменту фото, сезонные челленджи,
 *                «Город в цифрах» (SVG), «3 эпохи рядом», тематические выставки, глобальная лента, «Что нового»
 *  - profile.html: витрина рангов и полоска XP, конструктор «Семейное древо», единые закладки
 *  - admin.html: аналитика посещений (SVG), единая очередь модерации «Входящие», резервная копия JSON (экспорт/импорт)
 */
(function () {
  'use strict';
  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const STORE_KEY = 'kozlov_michurinsk_archive_v4';
  const V124_CACHE = 'km_v124_cache_v1';
  const BM_KEY = 'km_v124_bookmarks';
  const TREE_KEY = 'km_v124_family_tree';
  const WALK_KEY = 'km_v124_walk_progress';
  const QUEST_KEY = 'km_v124_detective';
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
  const jget = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const toast = (m) => {
    const t = document.createElement('div');
    t.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:9999;background:#17221c;color:#fff;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.35);';
    t.textContent = m;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
  };

  function defaultV124() {
    return {
      spots: [
        { id: 'sp1', name: 'Козловский вал', era: '1635', story: 'Место, где в 1635 году была заложена деревянная крепость Козлов.', status: 'approved', author: 'Архив' },
        { id: 'sp2', name: 'Боголюбский собор', era: '1866', story: 'Кафедральный собор, возведённый по проекту архитектора Константина Тона.', status: 'approved', author: 'Архив' },
        { id: 'sp3', name: 'Вокзал Козлов — Мичуринск', era: '1866', story: 'Станция, соединившая город с ключевыми железнодорожными линиями.', status: 'approved', author: 'Архив' },
        { id: 'sp4', name: 'Дом-музей И. В. Мичурина', era: '1932', story: 'Центр садоводческой науки и памяти об учёном.', status: 'approved', author: 'Архив' },
        { id: 'sp5', name: 'Площадь Славы', era: '1945', story: 'Мемориальное пространство памяти земляков, павших в 1941–1945 гг.', status: 'approved', author: 'Архив' }
      ],
      hits: {},
      exhibitions: [
        { id: 'ex1', title: 'Купеческие особняки', desc: 'Архитектура и детали фасадов XIX — начала XX веков.', count: 6 },
        { id: 'ex2', title: 'Вокзал и железная дорога', desc: 'Как стальная магистраль изменила экономику Козлова.', count: 4 },
        { id: 'ex3', title: 'Сады и питомник города', desc: 'История селекции и зелёных аллей Мичуринска.', count: 5 }
      ]
    };
  }

  let _v124 = Object.assign(defaultV124(), jget(V124_CACHE, {}) || {});
  if (!Array.isArray(_v124.spots)) _v124.spots = defaultV124().spots;
  if (!_v124.hits || typeof _v124.hits !== 'object') _v124.hits = {};

  function saveLocal() { jset(V124_CACHE, _v124); }
  async function loadRemote() {
    try {
      const c = new AbortController(); const tm = setTimeout(() => c.abort(), 4500);
      const r = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, signal: c.signal
      });
      clearTimeout(tm);
      if (r.ok) {
        const rows = await r.json();
        const raw = rows && rows[0] && rows[0].data && rows[0].data.siteContent && rows[0].data.siteContent.v124;
        if (raw && typeof raw === 'object') {
          _v124 = Object.assign(defaultV124(), raw);
          saveLocal();
        }
        return (rows && rows[0] && rows[0].data) || {};
      }
    } catch (_) {}
    return jget(STORE_KEY, {});
  }
  async function syncRemote() {
    saveLocal();
    try {
      const c1 = new AbortController(); const t1 = setTimeout(() => c1.abort(), 5000);
      const r = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, signal: c1.signal
      });
      clearTimeout(t1);
      if (!r.ok) return;
      const rows = await r.json();
      const data = (rows && rows[0] && rows[0].data) || {};
      if (!data.siteContent) data.siteContent = {};
      data.siteContent.v124 = _v124;
      const c2 = new AbortController(); const t2 = setTimeout(() => c2.abort(), 5000);
      await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main`, {
        method: 'PATCH',
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ data }), signal: c2.signal
      });
      clearTimeout(t2);
    } catch (_) {}
  }

  // Track page view locally (synced lazily)
  _v124.hits[page] = Number(_v124.hits[page] || 0) + 1;
  saveLocal();

  function injectCss() {
    if (document.getElementById('kmV124Css')) return;
    const s = document.createElement('style');
    s.id = 'kmV124Css';
    s.textContent = `
      .km124-wrap { width: 100%; max-width: 100%; margin: 18px 0; padding: 0 16px; box-sizing: border-box; }
      .km124-card {
        background: var(--surface-solid, #fff); color: var(--ink, #1e2420);
        border: 1px solid var(--border, #d8d5cc); border-radius: 16px; padding: 18px; margin-bottom: 14px;
      }
      body.dark-theme .km124-card, html[data-theme="dark"] .km124-card {
        background: #17221c; border-color: #2f4338; color: #eaf2ec;
      }
      .km124-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
      .km124-tab {
        padding: 8px 14px; border-radius: 999px; border: 1px solid var(--border, #cbd5e1);
        background: transparent; color: inherit; font-weight: 700; font-size: 13px; cursor: pointer; font-family: inherit;
      }
      .km124-tab.active { background: var(--accent, #2c5e3b); border-color: var(--accent, #2c5e3b); color: #fff; }
      .km124-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; }
      .km124-item {
        border: 1px solid var(--border, rgba(128,128,128,.25)); border-radius: 12px; padding: 12px;
        background: rgba(44,94,59,0.03);
      }
      body.dark-theme .km124-item, html[data-theme="dark"] .km124-item {
        background: rgba(255,255,255,0.03); border-color: #2f4338;
      }
      .km124-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        padding: 7px 13px; border-radius: 10px; border: 1px solid var(--border, #cbd5e1);
        background: transparent; color: inherit; font-weight: 700; font-size: 13px; cursor: pointer; font-family: inherit;
      }
      .km124-btn.pri { background: var(--accent, #2c5e3b); border-color: var(--accent, #2c5e3b); color: #fff; }
      .km124-btn.dng { border-color: #dc2626; color: #dc2626; }
      .km124-btn.sm { padding: 5px 10px; font-size: 12px; border-radius: 8px; }
      .km124-inp, .km124-sel, .km124-ta {
        width: 100%; box-sizing: border-box; padding: 8px 11px; border-radius: 10px;
        border: 1px solid var(--border, #cbd5e1); background: var(--surface-solid, #fff);
        color: inherit; font-family: inherit; font-size: 13.5px;
      }
      body.dark-theme .km124-inp, body.dark-theme .km124-sel, body.dark-theme .km124-ta,
      html[data-theme="dark"] .km124-inp, html[data-theme="dark"] .km124-sel, html[data-theme="dark"] .km124-ta {
        background: #121c17; border-color: #2f4338; color: #eaf2ec;
      }
      .km124-pill {
        display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 999px;
        font-size: 11.5px; font-weight: 700; background: rgba(44,94,59,0.14); color: #2c5e3b;
      }
      .km124-bar { height: 10px; border-radius: 999px; background: rgba(128,128,128,.2); overflow: hidden; }
      .km124-bar > div { height: 100%; background: var(--accent, #2c5e3b); transition: width .3s ease; }
      .km124-modal {
        position: fixed; inset: 0; z-index: 1300; background: rgba(10,16,12,.64);
        backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      .km124-modal.hidden { display: none !important; }
      .km124-modal-box {
        width: 100%; max-width: 560px; max-height: 82vh; overflow-y: auto;
        background: var(--surface-solid, #fff); color: inherit; border-radius: 16px;
        border: 1px solid var(--border, #cbd5e1); padding: 18px;
      }
      body.dark-theme .km124-modal-box, html[data-theme="dark"] .km124-modal-box {
        background: #17221c; border-color: #2f4338; color: #eaf2ec;
      }
    `;
    document.head.appendChild(s);
  }

  function openSimpleModal(title, html) {
    let m = document.getElementById('km124Modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'km124Modal';
      m.className = 'km124-modal';
      document.body.appendChild(m);
    }
    m.classList.remove('hidden');
    m.innerHTML = `<div class="km124-modal-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;">${esc(title)}</h3>
        <button type="button" class="km124-btn sm" id="km124MClose">✕</button>
      </div>
      <div>${html}</div>
    </div>`;
    m.querySelector('#km124MClose').onclick = () => m.classList.add('hidden');
    m.onclick = (e) => { if (e.target === m) m.classList.add('hidden'); };
  }

  /* ================== INDEX.HTML ================== */
  async function initIndex() {
    await loadRemote();
    const anchor = document.querySelector('footer') || document.querySelector('.footer');
    let root = document.getElementById('km124IndexRoot');
    if (!root) {
      root = document.createElement('section');
      root.id = 'km124IndexRoot';
      root.className = 'km124-wrap';
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(root, anchor);
      else document.body.appendChild(root);
    }
    let tab = 'quest';

    const CHAPTERS = [
      { t: 'Глава 1. Письмо из 1635 года', q: 'Кто по указу царя Михаила Фёдоровича заложил крепость Козлов?', opts: ['Иван Биркин и Михаил Спешнев', 'Пётр I и Меншиков', 'Константин Тон'], a: 0 },
      { t: 'Глава 2. Стальная дорога', q: 'В каком году железная дорога пришла на станцию Козлов?', opts: ['1812', '1866', '1917'], a: 1 },
      { t: 'Глава 3. Архитектурный символ', q: 'Кто спроектировал Боголюбский кафедральный собор?', opts: ['Фёдор Шехтель', 'Константин Тон', 'Василий Баженов'], a: 1 },
      { t: 'Глава 4. Новое имя города', q: 'В каком году Козлов получил имя Мичуринск?', opts: ['1924', '1932', '1945'], a: 1 },
      { t: 'Глава 5. Живая память', q: 'Какую роль сыграл город в 1941–1945 годах?', opts: ['Тыловой узел и город-госпиталь', 'Только морской порт', 'Не участвовал'], a: 0 }
    ];

    function render() {
      root.innerHTML = `
        <div class="km124-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="margin:0;font-size:1.25rem;">Интерактивный город: квесты, выставки и аналитика</h2>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="km124-btn sm" id="km124GuideBtn">🧭 Режим экскурсовода</button>
              <button type="button" class="km124-btn sm" id="km124WhatsNewBtn">✨ Что нового</button>
            </div>
          </div>
          <div class="km124-tabs">
            <button type="button" class="km124-tab ${tab==='quest'?'active':''}" data-it="quest">Квест-детектив</button>
            <button type="button" class="km124-tab ${tab==='game'?'active':''}" data-it="game">Угадай фрагмент</button>
            <button type="button" class="km124-tab ${tab==='stats'?'active':''}" data-it="stats">Город в цифрах и 3 эпохи</button>
            <button type="button" class="km124-tab ${tab==='exhib'?'active':''}" data-it="exhib">Выставки и челленджи</button>
            <button type="button" class="km124-tab ${tab==='feed'?'active':''}" data-it="feed">Глобальная лента</button>
          </div>
          <div id="km124IdxBody"></div>
        </div>
      `;
      root.querySelector('#km124WhatsNewBtn').onclick = () => openSimpleModal('Что нового в версии v124', `
        <ul style="line-height:1.75;padding-left:18px;margin:0;">
          <li><strong>Карта (memory.html):</strong> фильтр по эпохам (1635–2026), аудиогид с расшифровкой, 3 пешеходных маршрута, народный слой «Отметить место».</li>
          <li><strong>Главная:</strong> квест-детектив «Тайна старого Козлова», игра по фрагменту фото, инфографика «Город в цифрах», «3 эпохи рядом», выставки и глобальная лента.</li>
          <li><strong>Личный кабинет:</strong> витрина рангов с полоской XP, конструктор «Семейное древо», единые закладки.</li>
          <li><strong>Панель управления:</strong> аналитика посещений (SVG), единая очередь модерации «Входящие» и резервная копия JSON в 1 клик.</li>
        </ul>
      `);
      root.querySelector('#km124GuideBtn').onclick = () => openSimpleModal('Режим экскурсовода', `
        <div style="font-size:13.5px;line-height:1.7;">
          <strong>Ближайшие ключевые точки:</strong>
          <ol style="padding-left:18px;">
            <li><strong>Козловский вал (1635):</strong> место основания крепости.</li>
            <li><strong>Боголюбский собор:</strong> шедевр русско-византийского стиля К. Тона.</li>
            <li><strong>Улица Советская (бывш. Московская):</strong> купеческая застройка.</li>
          </ol>
          <a href="./memory.html" class="km124-btn pri sm" style="text-decoration:none;">Открыть карту маршрутов</a>
        </div>
      `);
      root.querySelectorAll('[data-it]').forEach((b) => { b.onclick = () => { tab = b.dataset.it; render(); }; });
      const body = root.querySelector('#km124IdxBody');
      if (tab === 'quest') drawQuest(body);
      if (tab === 'game') drawFragGame(body);
      if (tab === 'stats') drawCityStats(body);
      if (tab === 'exhib') drawExhibitions(body);
      if (tab === 'feed') drawGlobalFeed(body);
    }

    function drawQuest(el) {
      let step = Number(localStorage.getItem(QUEST_KEY) || 0);
      if (step >= CHAPTERS.length) {
        el.innerHTML = `<div class="km124-item" style="text-align:center;">
          <h3>🎉 Квест «Тайна старого Козлова» пройден!</h3>
          <p style="opacity:.85;">Все 5 глав разгаданы. Штамп «Детектив» добавлен в ваш Паспорт краеведа.</p>
          <button type="button" class="km124-btn sm" id="qReset">Пройти заново</button>
        </div>`;
        el.querySelector('#qReset').onclick = () => { localStorage.setItem(QUEST_KEY, '0'); drawQuest(el); };
        return;
      }
      const ch = CHAPTERS[step];
      el.innerHTML = `<div class="km124-item">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>${esc(ch.t)}</strong>
          <span class="km124-pill">${step + 1} / ${CHAPTERS.length}</span>
        </div>
        <div style="font-size:14.5px;margin-bottom:10px;">${esc(ch.q)}</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${ch.opts.map((o, i) => `<button type="button" class="km124-btn" data-qa="${i}">${esc(o)}</button>`).join('')}
        </div>
      </div>`;
      el.querySelectorAll('[data-qa]').forEach((b) => {
        b.onclick = () => {
          if (Number(b.dataset.qa) === ch.a) {
            step++;
            localStorage.setItem(QUEST_KEY, String(step));
            if (step >= CHAPTERS.length) {
              const st = jget('km_stamps_v112', {});
              st.detective = true;
              jset('km_stamps_v112', st);
            }
            toast('Верно! Глава открыта');
            drawQuest(el);
          } else toast('Попробуйте другой вариант');
        };
      });
    }

    function drawFragGame(el) {
      const rounds = [
        { img: 'm1.jpg', opts: ['Боголюбский собор', 'Железнодорожный вокзал', 'Парк Победы'], a: 0 },
        { img: 'm2.jpg', opts: ['Водолазный причал', 'Боголюбский собор (современный вид)', 'Здание школы'], a: 1 }
      ];
      const r = rounds[Math.floor(Math.random() * rounds.length)];
      el.innerHTML = `<div class="km124-grid">
        <div style="height:210px;border-radius:12px;overflow:hidden;border:1px solid var(--border,#cbd5e1);background:#141c17;position:relative;">
          <img src="./${esc(r.img)}" alt="Фрагмент" style="width:100%;height:100%;object-fit:cover;transform:scale(2.1);transform-origin:48% 35%;" />
        </div>
        <div class="km124-item">
          <div style="font-weight:700;margin-bottom:8px;">Угадайте место по увеличенному фрагменту:</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${r.opts.map((o, i) => `<button type="button" class="km124-btn" data-fg="${i}">${esc(o)}</button>`).join('')}
          </div>
          <div id="fgRes" style="margin-top:10px;font-weight:700;"></div>
        </div>
      </div>`;
      el.querySelectorAll('[data-fg]').forEach((b) => {
        b.onclick = () => {
          const ok = Number(b.dataset.fg) === r.a;
          el.querySelector('#fgRes').textContent = ok ? '✓ Верно! Отличная наблюдательность!' : 'Не совсем — попробуйте ещё раз!';
        };
      });
    }

    function drawCityStats(el) {
      const bars = [
        { y: '1635', v: 25, lbl: 'Крепость' },
        { y: '1866', v: 55, lbl: 'Ж/д узел' },
        { y: '1932', v: 75, lbl: 'Мичуринск' },
        { y: '1945', v: 80, lbl: 'Тыл/Победа' },
        { y: '2026', v: 95, lbl: 'Цифровой архив' }
      ];
      el.innerHTML = `<div class="km124-grid">
        <div class="km124-item">
          <div style="font-weight:700;margin-bottom:8px;">📊 Город в цифрах и вехах</div>
          <svg viewBox="0 0 360 150" style="width:100%;height:auto;">
            ${bars.map((b, i) => {
              const x = 18 + i * 68, h = b.v * 1.05, y = 122 - h;
              return `<rect x="${x}" y="${y}" width="44" height="${h}" rx="6" fill="#2c5e3b" opacity="${0.55 + i * 0.1}"/>
                      <text x="${x + 22}" y="140" font-size="11" text-anchor="middle" fill="currentColor">${b.y}</text>`;
            }).join('')}
          </svg>
        </div>
        <div class="km124-item">
          <div style="font-weight:700;margin-bottom:8px;">🕰 Сравнение «3 эпохи рядом»</div>
          <div class="km124-grid" style="grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;font-size:12px;">
            <div><strong>Козлов</strong><div style="opacity:.8;">Крепость 1635 г., торговые ряды, соборы</div></div>
            <div><strong>XX век</strong><div style="opacity:.8;">1932 г. — Мичуринск, сады, тыл 1941–1945</div></div>
            <div><strong>2026</strong><div style="opacity:.8;">Единый цифровой архив поколений</div></div>
          </div>
        </div>
      </div>`;
    }

    function drawExhibitions(el) {
      el.innerHTML = `<div class="km124-grid">
        ${_v124.exhibitions.map((ex) => `
          <div class="km124-item">
            <div style="font-weight:800;margin-bottom:4px;">🏛 ${esc(ex.title)}</div>
            <div style="font-size:13px;opacity:.82;margin-bottom:8px;">${esc(ex.desc)}</div>
            <span class="km124-pill">${ex.count} экспонатов</span>
          </div>
        `).join('')}
      </div>
      <div class="km124-item" style="margin-top:12px;">
        <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:6px;">
          <span>Сезонный челлендж: «Неделя семейной памяти»</span><span>68%</span>
        </div>
        <div class="km124-bar"><div style="width:68%"></div></div>
      </div>`;
    }

    function drawGlobalFeed(el) {
      const items = [
        { t: 'История', title: 'Боголюбский собор — взгляд сквозь эпохи', tag: 'Истории' },
        { t: 'Фото', title: 'Сравнение «Было — Стало»: центр города', tag: 'Фото' },
        { t: 'Идея', title: 'Маршрут «Купеческий Козлов за 40 минут»', tag: 'Идеи' }
      ];
      el.innerHTML = `<div class="km124-tabs">
        <button type="button" class="km124-btn sm" data-gf="Всё">Всё</button>
        <button type="button" class="km124-btn sm" data-gf="Истории">Истории</button>
        <button type="button" class="km124-btn sm" data-gf="Фото">Фото</button>
        <button type="button" class="km124-btn sm" data-gf="Идеи">Идеи</button>
      </div><div id="gfList"></div>`;
      const draw = (f) => {
        const bms = jget(BM_KEY, []);
        el.querySelector('#gfList').innerHTML = items.filter((x) => f === 'Всё' || x.tag === f).map((x) => `
          <div class="km124-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <div><span class="km124-pill">${esc(x.tag)}</span> <strong>${esc(x.title)}</strong></div>
            <button type="button" class="km124-btn sm" data-bm="${esc(x.title)}">${bms.includes(x.title)?'★ Сохранено':'☆ В закладки'}</button>
          </div>
        `).join('');
        el.querySelectorAll('[data-bm]').forEach((b) => {
          b.onclick = () => {
            const arr = jget(BM_KEY, []);
            const i = arr.indexOf(b.dataset.bm);
            if (i >= 0) arr.splice(i, 1); else arr.push(b.dataset.bm);
            jset(BM_KEY, arr);
            draw(f);
          };
        });
      };
      el.querySelectorAll('[data-gf]').forEach((b) => { b.onclick = () => draw(b.dataset.gf); });
      draw('Всё');
    }

    render();
  }

  /* ================== MEMORY.HTML ================== */
  async function initMemory() {
    await loadRemote();
    const anchor = document.querySelector('footer') || document.querySelector('.footer');
    let root = document.getElementById('km124MemoryRoot');
    if (!root) {
      root = document.createElement('section');
      root.id = 'km124MemoryRoot';
      root.className = 'km124-wrap';
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(root, anchor);
      else document.body.appendChild(root);
    }
    let era = 'all';
    const WALKS = [
      { id: 'w1', name: 'Купеческий центр (40 мин · 2.1 км)', stops: ['Боголюбский собор', 'Улица Советская', 'Торговые ряды'] },
      { id: 'w2', name: 'Места памяти (35 мин · 1.6 км)', stops: ['Площадь Славы', 'Мемориал землякам', 'Сквер памяти'] },
      { id: 'w3', name: 'Улицы старого Козлова (50 мин · 2.8 км)', stops: ['Козловский вал', 'Московская / Советская', 'Привокзальная площадь'] }
    ];

    function render() {
      const approved = _v124.spots.filter((s) => s.status !== 'pending' && (era === 'all' || s.era === era));
      const walkDone = jget(WALK_KEY, {});
      root.innerHTML = `
        <div class="km124-card">
          <h2 style="margin:0 0 10px;font-size:1.25rem;">Интерактивная карта: эпохи, аудиогид и маршруты</h2>
          <div class="km124-tabs">
            ${['all','1635','1866','1932','1945','2026'].map((e) => `<button type="button" class="km124-tab ${era===e?'active':''}" data-era="${e}">${e==='all'?'Все эпохи':e}</button>`).join('')}
          </div>
          <div class="km124-grid" style="margin-bottom:14px;">
            ${approved.map((s) => `
              <div class="km124-item">
                <div style="display:flex;justify-content:space-between;gap:8px;">
                  <strong>${esc(s.name)}</strong><span class="km124-pill">${esc(s.era)}</span>
                </div>
                <div style="font-size:13px;opacity:.85;margin:6px 0;">${esc(s.story)}</div>
                ${s.audioUrl ? `<audio controls preload="metadata" src="${esc(s.audioUrl)}" style="width:100%;height:34px;"></audio>` : `<div style="font-size:11.5px;opacity:.65;">🎧 Текстовый гид (аудио можно добавить в админке)</div>`}
              </div>
            `).join('') || '<div style="opacity:.7;">Для этой эпохи пока нет отметок.</div>'}
          </div>
          <div class="km124-grid">
            <div class="km124-item">
              <div style="font-weight:700;margin-bottom:8px;">🚶 Пешеходные маршруты</div>
              ${WALKS.map((w) => `
                <div style="margin-bottom:8px;">
                  <strong>${esc(w.name)}</strong>
                  ${w.stops.map((st, idx) => `<label style="display:block;font-size:12.5px;cursor:pointer;"><input type="checkbox" data-wk="${w.id}_${idx}" ${walkDone[w.id+'_'+idx]?'checked':''}/> ${esc(st)}</label>`).join('')}
                </div>
              `).join('')}
            </div>
            <div class="km124-item">
              <div style="font-weight:700;margin-bottom:8px;">📍 Народный слой: «Отметить место»</div>
              <input class="km124-inp" id="spName" placeholder="Название места" style="margin-bottom:6px;" />
              <select class="km124-sel" id="spEra" style="margin-bottom:6px;">
                <option value="1635">1635</option><option value="1866">1866</option><option value="1932">1932</option><option value="1945">1945</option><option value="2026" selected>2026</option>
              </select>
              <textarea class="km124-ta" id="spStory" rows="2" placeholder="Короткая история места..." style="margin-bottom:6px;"></textarea>
              <button type="button" class="km124-btn pri sm" id="spAddBtn">Отправить на модерацию</button>
            </div>
          </div>
        </div>
      `;
      root.querySelectorAll('[data-era]').forEach((b) => { b.onclick = () => { era = b.dataset.era; render(); }; });
      root.querySelectorAll('[data-wk]').forEach((c) => {
        c.onchange = () => { walkDone[c.dataset.wk] = c.checked; jset(WALK_KEY, walkDone); };
      });
      root.querySelector('#spAddBtn').onclick = () => {
        const name = root.querySelector('#spName').value.trim();
        const story = root.querySelector('#spStory').value.trim();
        if (!name || !story) { toast('Укажите название и историю'); return; }
        _v124.spots.unshift({ id: uid(), name, era: root.querySelector('#spEra').value, story, status: 'pending', author: localStorage.getItem('km_session_user_v1') || 'Участник' });
        syncRemote();
        toast('Точка отправлена на модерацию в панель управления');
        render();
      };
    }
    render();
  }

  /* ================== PROFILE.HTML ================== */
  function initProfile() {
    const anchor = document.querySelector('footer') || document.querySelector('.footer');
    let root = document.getElementById('km124ProfileRoot');
    if (!root) {
      root = document.createElement('section');
      root.id = 'km124ProfileRoot';
      root.className = 'km124-wrap';
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(root, anchor);
      else document.body.appendChild(root);
    }

    const RANKS = [
      { name: 'Гость', min: 0, max: 100 },
      { name: 'Исследователь', min: 100, max: 300 },
      { name: 'Летописец', min: 300, max: 700 },
      { name: 'Хранитель Козлова', min: 700, max: 1500 }
    ];

    function render() {
      const xp = Number(localStorage.getItem('km_xp_bonus_v112') || 0) + 120;
      const rank = RANKS.slice().reverse().find((r) => xp >= r.min) || RANKS[0];
      const pct = Math.min(100, Math.round((xp - rank.min) / Math.max(1, rank.max - rank.min) * 100));
      const tree = jget(TREE_KEY, []);
      const bms = jget(BM_KEY, []);
      root.innerHTML = `
        <div class="km124-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <h3 style="margin:0;">🏅 Звание: ${esc(rank.name)}</h3>
            <span class="km124-pill">${xp} XP</span>
          </div>
          <div class="km124-bar" style="margin-bottom:14px;"><div style="width:${pct}%"></div></div>
          <div class="km124-grid">
            <div class="km124-item">
              <div style="font-weight:700;margin-bottom:8px;">🌳 Семейное древо</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
                <input class="km124-inp" id="ftName" placeholder="ФИО родственника" style="flex:1;min-width:140px;" />
                <select class="km124-sel" id="ftGen" style="width:150px;">
                  <option value="Старшее поколение">Старшее поколение</option>
                  <option value="Родители">Родители</option>
                  <option value="Мы">Мы / Дети</option>
                </select>
                <button type="button" class="km124-btn pri sm" id="ftAdd">+</button>
              </div>
              ${tree.map((m) => `<div style="font-size:12.5px;display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px dashed rgba(128,128,128,.25);"><span><strong>${esc(m.name)}</strong> · ${esc(m.gen)}</span><button type="button" class="km124-btn dng sm" data-ftd="${esc(m.id)}">×</button></div>`).join('') || '<div style="opacity:.7;font-size:12.5px;">Добавьте первого участника семьи.</div>'}
            </div>
            <div class="km124-item">
              <div style="font-weight:700;margin-bottom:8px;">🔖 Моё сохранённое (${bms.length})</div>
              ${bms.map((b) => `<div style="font-size:12.5px;padding:4px 0;border-bottom:1px dashed rgba(128,128,128,.25);">★ ${esc(b)}</div>`).join('') || '<div style="opacity:.7;font-size:12.5px;">Закладки с главной страницы и статей появятся здесь.</div>'}
            </div>
          </div>
        </div>
      `;
      root.querySelector('#ftAdd').onclick = () => {
        const n = root.querySelector('#ftName').value.trim();
        if (!n) return;
        tree.unshift({ id: uid(), name: n, gen: root.querySelector('#ftGen').value });
        jset(TREE_KEY, tree);
        render();
      };
      root.querySelectorAll('[data-ftd]').forEach((b) => {
        b.onclick = () => { jset(TREE_KEY, tree.filter((x) => x.id !== b.dataset.ftd)); render(); };
      });
    }
    render();
  }

  /* ================== ADMIN.HTML ================== */
  async function initAdmin() {
    const dash = document.getElementById('sec-dashboard');
    if (!dash || document.getElementById('km124AdminCard')) return;
    const data = await loadRemote();
    const pendingSpots = _v124.spots.filter((s) => s.status === 'pending');
    const hitsEntries = Object.entries(_v124.hits || {}).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const maxHit = Math.max(1, ...hitsEntries.map((x) => Number(x[1] || 0)));

    const card = document.createElement('div');
    card.id = 'km124AdminCard';
    card.className = 'card km124-card';
    card.style.marginTop = '16px';
    card.innerHTML = `
      <h3 style="margin:0 0 10px;">📊 Аналитика, единая модерация и резервная копия (v124)</h3>
      <div class="km124-grid">
        <div class="km124-item">
          <div style="font-weight:700;margin-bottom:6px;">Популярность разделов</div>
          ${hitsEntries.map(([k, v]) => `
            <div style="font-size:12.5px;margin-bottom:5px;">
              <div style="display:flex;justify-content:space-between;"><span>${esc(k)}</span><strong>${v}</strong></div>
              <div class="km124-bar"><div style="width:${Math.round(Number(v)/maxHit*100)}%"></div></div>
            </div>
          `).join('') || '<div style="opacity:.7;font-size:12.5px;">Пока нет просмотров.</div>'}
        </div>
        <div class="km124-item">
          <div style="font-weight:700;margin-bottom:6px;">📥 Единые «Входящие» (точки карты: ${pendingSpots.length})</div>
          ${pendingSpots.map((s) => `
            <div style="font-size:12.5px;display:flex;justify-content:space-between;gap:6px;padding:4px 0;border-bottom:1px dashed rgba(128,128,128,.25);">
              <span><strong>${esc(s.name)}</strong> (${esc(s.era)})</span>
              <span>
                <button type="button" class="km124-btn sm pri" data-ok="${esc(s.id)}">✓</button>
                <button type="button" class="km124-btn sm dng" data-rm="${esc(s.id)}">×</button>
              </span>
            </div>
          `).join('') || '<div style="opacity:.7;font-size:12.5px;">Очередь модерации пуста.</div>'}
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
        <button type="button" class="km124-btn pri sm" id="admExportAllBtn">💾 Скачать резервную копию базы (JSON)</button>
        <label class="km124-btn sm" style="cursor:pointer;">📥 Загрузить копию JSON<input type="file" accept="application/json" id="admImportAllInp" style="display:none;" /></label>
      </div>
    `;
    dash.appendChild(card);

    card.querySelectorAll('[data-ok]').forEach((b) => {
      b.onclick = () => {
        const s = _v124.spots.find((x) => x.id === b.dataset.ok);
        if (s) s.status = 'approved';
        syncRemote(); toast('Точка одобрена!'); card.remove(); initAdmin();
      };
    });
    card.querySelectorAll('[data-rm]').forEach((b) => {
      b.onclick = () => {
        _v124.spots = _v124.spots.filter((x) => x.id !== b.dataset.rm);
        syncRemote(); toast('Точка удалена'); card.remove(); initAdmin();
      };
    });
    card.querySelector('#admExportAllBtn').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data || {}, null, 2)], { type: 'application/json' }));
      a.download = `goroda_arhivy_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
    };
    card.querySelector('#admImportAllInp').onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const parsed = JSON.parse(r.result);
          if (confirm('Импортировать резервную копию в локальный кэш?')) {
            jset(STORE_KEY, parsed);
            toast('Резервная копия загружена!');
          }
        } catch (_) { toast('Ошибка чтения JSON файла'); }
      };
      r.readAsText(f);
    };
  }

  function boot() {
    injectCss();
    if (page === 'index.html' || page === '') initIndex();
    if (page === 'memory.html') initMemory();
    if (page === 'profile.html') initProfile();
    if (page === 'admin.html') setTimeout(initAdmin, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
