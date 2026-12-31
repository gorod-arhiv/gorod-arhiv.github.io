/* edu-v121.js — Расширенный модуль для преподавателей, учеников и админ-панели
 * Платформа «Города-архивы: Козлов — Мичуринск (2026–2045)»
 * Хранилище: Supabase archive_store (data.siteContent.edu) + offline cache localStorage
 */
(function () {
  'use strict';
  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const STORE_KEY = 'kozlov_michurinsk_archive_v4';
  const EDU_CACHE_KEY = 'km_edu_cache_v121';
  const EDU_DRAFT_KEY = 'km_edu_drafts_v121';
  const EDU_FLASH_KEY = 'km_edu_flash_learned_v121';
  const EDU_ROUTE_KEY = 'km_edu_route_v121';
  const EDU_CLASS_KEY = 'km_edu_student_class_v121';
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  if (!['teachers.html', 'students.html', 'admin.html'].includes(page)) return;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const randCode = (p) => p + '-' + Math.floor(1000 + Math.random() * 9000);
  const jget = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

  function defaultEdu() {
    return {
      classes: [],
      tasks: [],
      submissions: [],
      comments: [],
      quizzes: [],
      quizResults: [],
      announcements: [],
      lessons: []
    };
  }
  function normEdu(raw) {
    const d = defaultEdu();
    if (raw && typeof raw === 'object') {
      Object.keys(d).forEach((k) => { if (Array.isArray(raw[k])) d[k] = raw[k]; });
    }
    return d;
  }

  let _stateCache = null;

  async function pullState() {
    try {
      const r = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }
      });
      if (r.ok) {
        const rows = await r.json();
        if (rows && rows[0] && rows[0].data) {
          _stateCache = rows[0].data;
          if (!_stateCache.siteContent) _stateCache.siteContent = {};
          _stateCache.siteContent.edu = normEdu(_stateCache.siteContent.edu);
          jset(EDU_CACHE_KEY, _stateCache.siteContent.edu);
          return _stateCache;
        }
      }
    } catch (_) {}
    const loc = jget(STORE_KEY, {});
    if (!loc.siteContent) loc.siteContent = {};
    loc.siteContent.edu = normEdu(loc.siteContent.edu || jget(EDU_CACHE_KEY, null));
    _stateCache = loc;
    return loc;
  }

  function saveEduLocal(edu) {
    const clean = normEdu(edu);
    jset(EDU_CACHE_KEY, clean);
    try {
      const loc = jget(STORE_KEY, {});
      if (!loc.siteContent) loc.siteContent = {};
      loc.siteContent.edu = clean;
      jset(STORE_KEY, loc);
    } catch (_) {}
    if (_stateCache) {
      if (!_stateCache.siteContent) _stateCache.siteContent = {};
      _stateCache.siteContent.edu = clean;
    }
    return clean;
  }

  async function pushEdu(edu) {
    const clean = saveEduLocal(edu);
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      const r = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY },
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (r.ok) {
        const rows = await r.json();
        const data = (rows && rows[0] && rows[0].data) || {};
        if (!data.siteContent) data.siteContent = {};
        data.siteContent.edu = clean;
        const ctrl2 = new AbortController();
        const timer2 = setTimeout(() => ctrl2.abort(), 6000);
        await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main`, {
          method: 'PATCH',
          headers: {
            apikey: SB_KEY,
            Authorization: 'Bearer ' + SB_KEY,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          },
          body: JSON.stringify({ data }),
          signal: ctrl2.signal
        });
        clearTimeout(timer2);
        _stateCache = data;
      }
    } catch (err) {
      console.warn('edu sync fallback local:', err && err.message);
    }
    return clean;
  }

  function currentUser() {
    const st = _stateCache || jget(STORE_KEY, {});
    const users = Array.isArray(st.users) ? st.users : [];
    const curId = localStorage.getItem('km_current_user_id_v1') || st.currentUserId || '';
    const curEmail = (localStorage.getItem('km_session_email_v1') || '').toLowerCase();
    const curPhone = (localStorage.getItem('km_session_phone_v1') || '').replace(/\D+/g, '');
    const found = users.find((u) => {
      if (!u) return false;
      if (curId && (String(u.id || '') === curId || String(u.userId || '') === curId)) return true;
      if (curEmail && String(u.email || '').toLowerCase() === curEmail) return true;
      if (curPhone && String(u.phone || '').replace(/\D+/g, '') === curPhone) return true;
      return false;
    });
    if (found) {
      return {
        id: String(found.id || found.userId || curId || 'u'),
        name: found.fio || found.name || found.email || 'Участник',
        email: found.email || curEmail || '',
        xp: Number(found.xp || 0),
        lastSeen: found.lastSeen || found.updatedAt || ''
      };
    }
    const storedName = localStorage.getItem('km_session_user_v1') || '';
    return {
      id: curId || (curEmail || curPhone || 'guest_' + (storedName || 'anon')),
      name: storedName || curEmail || 'Гость',
      email: curEmail,
      xp: 0,
      lastSeen: ''
    };
  }

  function daysLeftText(iso) {
    if (!iso) return '';
    const target = new Date(iso + 'T23:59:59');
    if (isNaN(target.getTime())) return '';
    const diff = Math.ceil((target.getTime() - Date.now()) / 86400000);
    if (diff < 0) return `Просрочено на ${Math.abs(diff)} дн.`;
    if (diff === 0) return 'Сдача сегодня';
    if (diff === 1) return 'Остался 1 день';
    return `Осталось ${diff} дн.`;
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'km-edu-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function compressImg(file, maxW = 720, q = 0.72) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const sc = Math.min(1, maxW / img.width);
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * sc);
          c.height = Math.round(img.height * sc);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/webp', q));
        };
        img.onerror = rej;
        img.src = r.result;
      };
      r.onerror = rej;
      r.readAsDataURL(file);
    });
  }

  function injectCss() {
    if (document.getElementById('kmEduV121Css')) return;
    const s = document.createElement('style');
    s.id = 'kmEduV121Css';
    s.textContent = `
      .km-edu-wrap { margin-top: 18px; width: 100%; }
      .km-edu-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
      .km-edu-tab {
        padding: 9px 14px; border-radius: 999px; border: 1px solid var(--border, #cbd5e1);
        background: var(--surface-solid, #fff); color: inherit; font-weight: 700;
        font-size: 13px; cursor: pointer; font-family: inherit;
      }
      .km-edu-tab.active {
        background: var(--accent, #2c5e3b); border-color: var(--accent, #2c5e3b); color: #fff;
      }
      body.dark-theme .km-edu-tab, html[data-theme="dark"] .km-edu-tab {
        background: #17221c; border-color: #2f4338; color: #eaf2ec;
      }
      body.dark-theme .km-edu-tab.active, html[data-theme="dark"] .km-edu-tab.active {
        background: #2f6d4f; border-color: #2f6d4f; color: #fff;
      }
      .km-edu-card {
        background: var(--surface-solid, #fff); border: 1px solid var(--border, #d8d5cc);
        border-radius: 16px; padding: 16px; margin-bottom: 14px;
      }
      body.dark-theme .km-edu-card, html[data-theme="dark"] .km-edu-card {
        background: #17221c; border-color: #2f4338; color: #eaf2ec;
      }
      .km-edu-grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
      .km-edu-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .km-edu-item {
        border: 1px solid var(--border, rgba(128,128,128,.25)); border-radius: 12px;
        padding: 12px; margin-bottom: 10px; background: rgba(44,94,59,0.03);
      }
      body.dark-theme .km-edu-item, html[data-theme="dark"] .km-edu-item {
        background: rgba(255,255,255,0.03); border-color: #2f4338;
      }
      .km-edu-badge {
        display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 999px;
        font-size: 11.5px; font-weight: 700; background: rgba(44,94,59,0.14); color: #2c5e3b;
      }
      .km-edu-badge.warn { background: #fef3c7; color: #92400e; }
      .km-edu-badge.ok { background: #dcfce7; color: #166534; }
      .km-edu-badge.err { background: #fee2e2; color: #991b1b; }
      .km-edu-badge.info { background: #dbeafe; color: #1e40af; }
      .km-edu-inp, .km-edu-sel, .km-edu-ta {
        width: 100%; box-sizing: border-box; padding: 8px 11px; border-radius: 10px;
        border: 1px solid var(--border, #cbd5e1); background: var(--surface-solid, #fff);
        color: inherit; font-family: inherit; font-size: 13.5px;
      }
      body.dark-theme .km-edu-inp, body.dark-theme .km-edu-sel, body.dark-theme .km-edu-ta,
      html[data-theme="dark"] .km-edu-inp, html[data-theme="dark"] .km-edu-sel, html[data-theme="dark"] .km-edu-ta {
        background: #121c17; border-color: #2f4338; color: #eaf2ec;
      }
      .km-edu-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        padding: 8px 13px; border-radius: 10px; border: 1px solid var(--border, #cbd5e1);
        background: transparent; color: inherit; font-weight: 700; font-size: 13px;
        cursor: pointer; font-family: inherit; text-decoration: none;
      }
      .km-edu-btn.pri { background: var(--accent, #2c5e3b); border-color: var(--accent, #2c5e3b); color: #fff; }
      .km-edu-btn.dng { border-color: #dc2626; color: #dc2626; }
      .km-edu-btn.sm { padding: 5px 10px; font-size: 12px; border-radius: 8px; }
      .km-edu-flash {
        perspective: 900px; cursor: pointer; min-height: 150px;
        border: 1.5px solid var(--accent, #2c5e3b); border-radius: 14px;
        padding: 18px; display: flex; flex-direction: column; justify-content: center;
        align-items: center; text-align: center; background: rgba(44,94,59,0.06);
        transition: transform .18s ease, background .18s ease;
      }
      .km-edu-flash:hover { transform: translateY(-2px); }
      .km-edu-flash.flipped { background: var(--accent, #2c5e3b); color: #fff; }
      .km-edu-table { width: 100%; border-collapse: collapse; font-size: 13px; }
      .km-edu-table th, .km-edu-table td {
        padding: 8px 10px; border-bottom: 1px solid var(--border, rgba(128,128,128,.2));
        text-align: left;
      }
      .km-edu-toast {
        position: fixed; bottom: 20px; right: 20px; z-index: 9999;
        background: #17221c; color: #fff; padding: 10px 16px; border-radius: 10px;
        font-size: 13px; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,.3);
      }
      /* Fullscreen projector overlay */
      #kmProjOverlay {
        position: fixed; inset: 0; z-index: 1200; background: #111814; color: #f5f2eb;
        display: flex; flex-direction: column; justify-content: space-between; padding: 32px;
      }
      #kmProjOverlay.hidden { display: none !important; }
      @media print {
        header, .km-edu-tabs, .km-edu-no-print, footer, .theme-btn { display: none !important; }
        body { background: #fff !important; color: #000 !important; }
      }
    `;
    document.head.appendChild(s);
  }

  /* ================== БАЗОВЫЕ ДАННЫЕ (УРОКИ, КАРТОЧКИ, ДОКЛАДЫ, МАРШРУТ) ================== */
  const LESSON_PLANS = [
    {
      id: 'l1635',
      title: 'Основание крепости Козлов (1635)',
      duration: '45 мин',
      grade: '5–7 классы',
      slides: [
        { h: 'Зачем строили Козлов', t: 'В 1635 году по указу царя Михаила Фёдоровича воеводы Иван Биркин и Михаил Спешнев заложили крепость Козлов на Козловском урочище как звено Белгородской засечной черты.' },
        { h: 'Какой была крепость', t: 'Деревянный острог, валы, рвы и сторожевые башни защищали южные рубежи России от набегов.' },
        { h: 'Интерактив для класса', t: 'Откройте на сайте «Карту памяти» и найдите исторический центр города — место, где стояли стены крепости.' },
        { h: 'Итоговый вопрос', t: 'Как стратегическое положение Козлова определило его дальнейший рост как торгового города?' }
      ]
    },
    {
      id: 'lmerch',
      title: 'Купеческий Козлов XIX — нач. XX вв.',
      duration: '45 мин',
      grade: '7–9 классы',
      slides: [
        { h: 'Торговое сердце региона', t: 'Козлов прославился зерновой торговлей, ярмарками и появлением железной дороги во второй половине XIX века.' },
        { h: 'Архитектурное наследие', t: 'Боголюбский собор (проект К. Тона), купеческие особняки и торговые ряды сформировали облик старого города.' },
        { h: 'Практика на сайте', t: 'Сравните исторические и современные названия улиц в разделе «Справочник улиц».' },
        { h: 'Домашнее задание', t: 'Подберите фото одного купеческого здания и опишите его судьбу в разделе «Ученикам».' }
      ]
    },
    {
      id: 'lpodvig',
      title: 'Подвиг народа (1941–1945)',
      duration: '45 мин',
      grade: '5–11 классы',
      slides: [
        { h: 'Город-госпиталь и тыл', t: 'В годы Великой Отечественной войны Мичуринск стал крупным узлом снабжения, эвакуации и госпитальной базой.' },
        { h: 'Живая память семей', t: 'У каждого класса есть возможность сохранить фотографии и истории прадедов в семейной ленте.' },
        { h: 'Работа с архивом', t: 'Перейдите в раздел «Подвиг народа» и выберите одну историю для короткого выступления на 2 минуты.' }
      ]
    },
    {
      id: 'lba',
      title: 'Город «Было — Стало»: работа с фотоархивом',
      duration: '45 мин',
      grade: '6–10 классы',
      slides: [
        { h: 'Метод визуального сравнения', t: 'Сравнение одного ракурса в разные эпохи помогает проследить изменения архитектуры, транспорта и городской среды.' },
        { h: 'Эксперимент на уроке', t: 'Откройте интерактивную шторку «Было — Стало» на главной странице и выделите 3 детали, которые изменились, и 3 — которые сохранились.' },
        { h: 'Мини-проект', t: 'Сделайте современное фото памятного места и загрузите его в «Старый альбом города».' }
      ]
    }
  ];

  const FLASH_DATES = [
    { q: '1635', a: 'Основание крепости Козлов воеводами И. Биркиным и М. Спешневым.' },
    { q: '1636', a: 'Завершение основных укреплений на Козловском урочище.' },
    { q: '1847–1873', a: 'Строительство Боголюбского собора по проекту Константина Тона.' },
    { q: '1866', a: 'Открытие железнодорожного движения через станцию Козлов.' },
    { q: '1875', a: 'Начало садоводческой деятельности И. В. Мичурина в Козлове.' },
    { q: '1932', a: 'Переименование города Козлов в Мичуринск.' },
    { q: '1941–1945', a: 'Годы Великой Отечественной войны: город-госпиталь и тыловой узел.' }
  ];

  const REPORT_TOPICS = {
    'Боголюбский собор': {
      dates: ['1847', '1873', '1990-е'],
      facts: [
        'Построен по проекту архитектора Константина Тона в русско-византийском стиле.',
        'Один из самых узнаваемых кафедральных храмов Тамбовской земли.',
        'Сочетает голубые купола, монументальные пропорции и богатый декор фасадов.'
      ],
      plan: ['1. Введение: почему собор стал символом Козлова.', '2. История строительства и архитектор К. Тон.', '3. Архитектурные особенности храма.', '4. Судьба в XX веке и восстановление.', '5. Вывод: значение собора сегодня.']
    },
    'Основание Козлова (1635)': {
      dates: ['1635', '1636', '1650-е'],
      facts: [
        'Заложен по указу царя Михаила Фёдоровича на южной границе государства.',
        'Строительством руководили воеводы Иван Биркин и Михаил Спешнев.',
        'Валы и башни крепости входили в систему защиты рубежей России.'
      ],
      plan: ['1. Причины строительства южной крепости.', '2. Выбор места и первые строители.', '3. Устройство острога и Козловского вала.', '4. Роль города в XVII веке.', '5. Заключение: как мы помним дату основания.']
    },
    'И. В. Мичурин и садоводство': {
      dates: ['1875', '1899', '1932'],
      facts: [
        'С 1875 года Иван Владимирович Мичурин создавал в Козлове опытный питомник.',
        'Вывел десятки морозостойких сортов плодово-ягодных культур.',
        'В 1932 году город получил название Мичуринск.'
      ],
      plan: ['1. Начало пути в Козлове.', '2. Опытный питомник и методы селекции.', '3. Знаменитые сорта и вклад в науку.', '4. Переименование города в 1932 году.', '5. Наследие в современном Мичуринске.']
    },
    'Купеческие династии': {
      dates: ['XVIII–XIX вв.', '1866'],
      facts: [
        'Купцы активно развивали зерновую торговлю, ярмарки и каменное строительство.',
        'Железная дорога 1866 года усилила торговую роль Козлова.',
        'На средства горожан строились школы, больницы и храмы.'
      ],
      plan: ['1. Торговый расцвет Козлова.', '2. Влияние железной дороги 1866 года.', '3. Купеческая архитектура центра.', '4. Благотворительность и меценатство.', '5. Что сохранилось на современных улицах.']
    }
  };

  const ROUTE_STOPS = [
    { id: 'st1', name: 'Боголюбский кафедральный собор', note: 'Осмотрите фасад и найдите черты русско-византийского стиля.' },
    { id: 'st2', name: 'Улица Советская (бывш. Московская)', note: 'Сравните исторические дома с архивным фото.' },
    { id: 'st3', name: 'Площадь Славы и мемориал', note: 'Запишите имя одного героя-земляка для урока памяти.' },
    { id: 'st4', name: 'Козловский вал (место крепости 1635 г.)', note: 'Определите направление южной оборонительной линии.' },
    { id: 'st5', name: 'Дом-музей И. В. Мичурина', note: 'Узнайте, какие сорта были выведены в питомнике.' }
  ];

  /* ================== РЕЖИМ ПРОЕКТОРА ================== */
  function openProjector(plan) {
    let ov = document.getElementById('kmProjOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'kmProjOverlay';
      document.body.appendChild(ov);
    }
    let idx = 0;
    const render = () => {
      const s = plan.slides[idx];
      ov.classList.remove('hidden');
      ov.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div style="opacity:.75;font-weight:700;">${esc(plan.title)} · Слайд ${idx + 1} / ${plan.slides.length}</div>
          <button type="button" class="km-edu-btn" id="kmProjClose" style="color:#fff;border-color:rgba(255,255,255,.35);">✕ Выход (Esc)</button>
        </div>
        <div style="max-width:980px;margin:0 auto;text-align:center;">
          <h2 style="font-size:clamp(1.8rem,4vw,3.1rem);margin:0 0 20px;line-height:1.15;">${esc(s.h)}</h2>
          <p style="font-size:clamp(1.15rem,2.1vw,1.65rem);line-height:1.55;opacity:.92;">${esc(s.t)}</p>
        </div>
        <div style="display:flex;justify-content:center;gap:14px;">
          <button type="button" class="km-edu-btn" id="kmProjPrev" style="color:#fff;border-color:rgba(255,255,255,.35);" ${idx === 0 ? 'disabled' : ''}>← Назад</button>
          <button type="button" class="km-edu-btn pri" id="kmProjNext">${idx === plan.slides.length - 1 ? 'Завершить' : 'Далее →'}</button>
        </div>
      `;
      ov.querySelector('#kmProjClose').onclick = close;
      ov.querySelector('#kmProjPrev').onclick = () => { if (idx > 0) { idx--; render(); } };
      ov.querySelector('#kmProjNext').onclick = () => { if (idx < plan.slides.length - 1) { idx++; render(); } else close(); };
    };
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight' && idx < plan.slides.length - 1) { idx++; render(); }
      if (e.key === 'ArrowLeft' && idx > 0) { idx--; render(); }
    };
    const close = () => {
      ov.classList.add('hidden');
      document.removeEventListener('keydown', onKey);
    };
    document.addEventListener('keydown', onKey);
    render();
  }

  /* ================== TEACHERS.HTML ================== */
  async function initTeachers() {
    const hostParent = document.getElementById('tchCab');
    if (!hostParent) return;
    let root = document.getElementById('kmEduTeacherRoot');
    if (!root) {
      root = document.createElement('section');
      root.id = 'kmEduTeacherRoot';
      root.className = 'km-edu-wrap';
      hostParent.appendChild(root);
    }

    let st = await pullState();
    let edu = normEdu(st.siteContent && st.siteContent.edu);
    let activeTab = 'review';

    function render() {
      const pendingSubs = edu.submissions.filter((s) => !s.grade).length;
      root.innerHTML = `
        <div class="km-edu-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
            <h2 style="margin:0;font-size:1.25rem;">Расширенный кабинет преподавателя</h2>
            <span class="km-edu-badge">${pendingSubs} на проверке</span>
          </div>
          <div class="km-edu-tabs km-edu-no-print">
            <button type="button" class="km-edu-tab ${activeTab === 'review' ? 'active' : ''}" data-et="review">Задания и проверка</button>
            <button type="button" class="km-edu-tab ${activeTab === 'classes' ? 'active' : ''}" data-et="classes">Классы (${edu.classes.length})</button>
            <button type="button" class="km-edu-tab ${activeTab === 'quiz' ? 'active' : ''}" data-et="quiz">Тесты по коду (${edu.quizzes.length})</button>
            <button type="button" class="km-edu-tab ${activeTab === 'lessons' ? 'active' : ''}" data-et="lessons">Сценарии уроков</button>
            <button type="button" class="km-edu-tab ${activeTab === 'monitor' ? 'active' : ''}" data-et="monitor">Мониторинг и объявления</button>
          </div>
          <div id="kmEduTchBody"></div>
        </div>
      `;
      root.querySelectorAll('[data-et]').forEach((b) => {
        b.onclick = () => { activeTab = b.dataset.et; render(); };
      });
      const body = root.querySelector('#kmEduTchBody');
      if (activeTab === 'review') renderTchReview(body);
      if (activeTab === 'classes') renderTchClasses(body);
      if (activeTab === 'quiz') renderTchQuizzes(body);
      if (activeTab === 'lessons') renderTchLessons(body);
      if (activeTab === 'monitor') renderTchMonitor(body);
    }

    function renderTchReview(el) {
      const clsOpts = `<option value="">Для всех классов</option>` + edu.classes.map((c) => `<option value="${esc(c.code)}">${esc(c.name)} (${esc(c.code)})</option>`).join('');
      el.innerHTML = `
        <div class="km-edu-item">
          <div style="font-weight:700;margin-bottom:8px;">Новое задание с дедлайном и типом</div>
          <div class="km-edu-grid2" style="margin-bottom:8px;">
            <input class="km-edu-inp" id="etTaskTitle" placeholder="Название задания" />
            <select class="km-edu-sel" id="etTaskType">
              <option value="Эссе">Эссе / развёрнутый ответ</option>
              <option value="Фото-исследование">Фото-исследование</option>
              <option value="Поиск по улице">Поиск по улице</option>
              <option value="Викторина">Викторина</option>
            </select>
            <select class="km-edu-sel" id="etTaskClass">${clsOpts}</select>
            <input class="km-edu-inp" id="etTaskDue" type="date" />
          </div>
          <textarea class="km-edu-ta" id="etTaskDesc" rows="2" placeholder="Описание, критерии оценки и источники..." style="margin-bottom:8px;"></textarea>
          <div class="km-edu-row">
            <input class="km-edu-inp" id="etTaskXp" type="number" min="5" max="200" value="30" style="width:110px;" title="XP за зачёт" />
            <span style="font-size:12px;opacity:.75;">XP за зачёт</span>
            <button type="button" class="km-edu-btn pri" id="etTaskAddBtn">Опубликовать задание</button>
          </div>
        </div>
        <h3 style="margin:14px 0 8px;">Очередь работ на проверку (${edu.submissions.length})</h3>
        <div id="etSubsWrap"></div>
        <h3 style="margin:14px 0 8px;">Опубликованные задания (${edu.tasks.length})</h3>
        <div id="etTasksWrap"></div>
      `;
      el.querySelector('#etTaskAddBtn').onclick = async () => {
        const title = el.querySelector('#etTaskTitle').value.trim();
        const desc = el.querySelector('#etTaskDesc').value.trim();
        if (!title) { toast('Укажите название задания'); return; }
        edu.tasks.unshift({
          id: uid(),
          title,
          desc,
          type: el.querySelector('#etTaskType').value,
          classCode: el.querySelector('#etTaskClass').value,
          due: el.querySelector('#etTaskDue').value,
          xp: Number(el.querySelector('#etTaskXp').value || 30),
          author: currentUser().name,
          createdAt: new Date().toLocaleDateString('ru-RU')
        });
        await pushEdu(edu);
        toast('Задание опубликовано');
        render();
      };

      const subsWrap = el.querySelector('#etSubsWrap');
      if (!edu.submissions.length) {
        subsWrap.innerHTML = '<div style="opacity:.7;font-size:13px;">Пока нет сданных работ.</div>';
      } else {
        subsWrap.innerHTML = edu.submissions.map((s) => {
          const t = edu.tasks.find((x) => x.id === s.taskId);
          return `
            <div class="km-edu-item">
              <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <strong>${esc(s.studentName)}</strong>
                <span class="km-edu-badge ${s.grade ? 'ok' : 'warn'}">${s.grade ? esc(s.grade) : 'Ожидает проверки'}</span>
              </div>
              <div style="font-size:12px;opacity:.75;margin:3px 0 6px;">Задание: ${esc(t ? t.title : 'Удалено')} · ${esc(s.submittedAt || '')} ${s.classCode ? '· Класс: ' + esc(s.classCode) : ''}</div>
              <div style="font-size:13.5px;margin-bottom:6px;white-space:pre-wrap;">${esc(s.text || '')}</div>
              ${s.link ? `<div style="margin-bottom:6px;"><a href="${esc(s.link)}" target="_blank" rel="noopener">📎 Прикреплённая ссылка</a></div>` : ''}
              ${s.photo ? `<img src="${esc(s.photo)}" alt="" style="max-width:260px;border-radius:10px;margin-bottom:8px;display:block;" />` : ''}
              <div class="km-edu-row">
                <select class="km-edu-sel" data-gr-sel="${esc(s.id)}" style="width:150px;">
                  <option value="">Оценка...</option>
                  <option value="5 (Зачёт)" ${s.grade === '5 (Зачёт)' ? 'selected' : ''}>5 (Зачёт)</option>
                  <option value="4 (Хорошо)" ${s.grade === '4 (Хорошо)' ? 'selected' : ''}>4 (Хорошо)</option>
                  <option value="3 (Удовл.)" ${s.grade === '3 (Удовл.)' ? 'selected' : ''}>3 (Удовл.)</option>
                  <option value="На доработку" ${s.grade === 'На доработку' ? 'selected' : ''}>На доработку</option>
                </select>
                <input class="km-edu-inp" data-gr-com="${esc(s.id)}" value="${esc(s.comment || '')}" placeholder="Комментарий преподавателя..." style="flex:1;min-width:180px;" />
                <button type="button" class="km-edu-btn pri sm" data-gr-save="${esc(s.id)}">Сохранить</button>
              </div>
            </div>
          `;
        }).join('');
        subsWrap.querySelectorAll('[data-gr-save]').forEach((btn) => {
          btn.onclick = async () => {
            const id = btn.dataset.grSave;
            const sub = edu.submissions.find((x) => x.id === id);
            if (!sub) return;
            sub.grade = subsWrap.querySelector(`[data-gr-sel="${id}"]`).value;
            sub.comment = subsWrap.querySelector(`[data-gr-com="${id}"]`).value.trim();
            sub.checkedAt = new Date().toLocaleString('ru-RU');
            await pushEdu(edu);
            toast('Оценка сохранена');
            render();
          };
        });
      }

      const tasksWrap = el.querySelector('#etTasksWrap');
      tasksWrap.innerHTML = edu.tasks.map((t) => {
        const cmts = edu.comments.filter((c) => c.taskId === t.id);
        return `
          <div class="km-edu-item">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div><strong>${esc(t.title)}</strong> <span class="km-edu-badge">${esc(t.type || 'Задание')}</span> ${t.classCode ? `<span class="km-edu-badge info">${esc(t.classCode)}</span>` : ''}</div>
              <button type="button" class="km-edu-btn dng sm" data-tk-del="${esc(t.id)}">Удалить</button>
            </div>
            <div style="font-size:12.5px;opacity:.78;margin:4px 0;">${esc(t.desc || '')} ${t.due ? '· Дедлайн: ' + esc(t.due) : ''} · +${Number(t.xp || 30)} XP</div>
            ${cmts.length ? `<div style="font-size:12px;margin-top:6px;padding-top:6px;border-top:1px dashed rgba(128,128,128,.3);">${cmts.map((c) => `<div><strong>${esc(c.author)}:</strong> ${esc(c.text)}</div>`).join('')}</div>` : ''}
          </div>
        `;
      }).join('') || '<div style="opacity:.7;font-size:13px;">Расширенных заданий пока нет.</div>';
      tasksWrap.querySelectorAll('[data-tk-del]').forEach((b) => {
        b.onclick = async () => {
          edu.tasks = edu.tasks.filter((x) => x.id !== b.dataset.tkDel);
          await pushEdu(edu);
          render();
        };
      });
    }

    function renderTchClasses(el) {
      el.innerHTML = `
        <div class="km-edu-item">
          <div class="km-edu-row">
            <input class="km-edu-inp" id="ecName" placeholder="Например: 7А класс или Кружок краеведения" style="flex:1;min-width:220px;" />
            <button type="button" class="km-edu-btn pri" id="ecAdd">Создать класс</button>
          </div>
        </div>
        ${edu.classes.map((c) => {
          const members = Array.isArray(c.members) ? c.members : [];
          return `
          <div class="km-edu-item" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <strong>👥 ${esc(c.name)}</strong>
                <div style="font-size:12.5px;opacity:.8;">Код для учеников: <strong>${esc(c.code)}</strong> · В группе: <strong>${members.length}</strong> чел. · Работ: ${edu.submissions.filter((s) => s.classCode === c.code).length}</div>
              </div>
              <div class="km-edu-row">
                <button type="button" class="km-edu-btn sm" data-cp="${esc(c.code)}">Копировать код</button>
                <button type="button" class="km-edu-btn dng sm" data-cdel="${esc(c.id)}">Удалить</button>
              </div>
            </div>
            <div style="border-top:1px solid rgba(128,128,128,.2);padding-top:8px;">
              <div style="font-size:12px;font-weight:700;opacity:.85;margin-bottom:6px;">Состав группы класса:</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
                ${members.length ? members.map((m, mi) => `
                  <span style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;font-size:12px;background:rgba(44,94,59,0.12);border:1px solid rgba(44,94,59,0.28);">
                    ${m.role === 'teacher' ? '👩‍🏫' : '🎓'} ${esc(m.name)}
                    ${m.role !== 'teacher' ? `<button type="button" data-mdel="${esc(c.id)}:${mi}" style="border:none;background:none;color:#c33;cursor:pointer;font-size:11px;padding:0 2px;" title="Исключить">✕</button>` : ''}
                  </span>
                `).join('') : '<span style="font-size:12px;opacity:.65;">Пока никто не вступил — отправьте ученикам код класса.</span>'}
              </div>
              <div class="km-edu-row" style="gap:6px;">
                <input class="km-edu-inp" data-minp="${esc(c.id)}" placeholder="Добавить ученика вручную..." style="max-width:220px;padding:5px 8px;font-size:12.5px;" />
                <button type="button" class="km-edu-btn sm" data-madd="${esc(c.id)}">+ В группу</button>
              </div>
            </div>
          </div>`;
        }).join('') || '<div style="opacity:.7;font-size:13px;">Классы ещё не созданы.</div>'}
      `;
      const doCreateClass = () => {
        const inp = el.querySelector('#ecName');
        const name = inp ? inp.value.trim() : '';
        if (!name) { toast('Введите название класса'); if (inp) inp.focus(); return; }
        const tName = (currentUser() && currentUser().name) || 'Учитель';
        edu.classes.unshift({ id: uid(), name, code: randCode('KM'), teacher: tName, members: [{ name: tName, role: 'teacher', joinedAt: new Date().toLocaleDateString('ru-RU') }], createdAt: new Date().toLocaleDateString('ru-RU') });
        saveEduLocal(edu);
        toast('Класс создан!');
        render();
        pushEdu(edu);
      };
      el.querySelector('#ecAdd').onclick = doCreateClass;
      el.querySelector('#ecName').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); doCreateClass(); }
      });
      el.querySelectorAll('[data-cp]').forEach((b) => {
        b.onclick = () => { navigator.clipboard?.writeText(b.dataset.cp).catch(() => {}); toast('Код скопирован: ' + b.dataset.cp); };
      });
      el.querySelectorAll('[data-cdel]').forEach((b) => {
        b.onclick = () => { edu.classes = edu.classes.filter((x) => x.id !== b.dataset.cdel); saveEduLocal(edu); render(); pushEdu(edu); };
      });
      el.querySelectorAll('[data-madd]').forEach((b) => {
        b.onclick = () => {
          const cid = b.dataset.madd;
          const inp = el.querySelector(`[data-minp="${cid}"]`);
          const mname = inp ? inp.value.trim() : '';
          if (!mname) { toast('Введите имя ученика'); return; }
          const cls = edu.classes.find((x) => x.id === cid);
          if (!cls) return;
          if (!Array.isArray(cls.members)) cls.members = [];
          cls.members.push({ name: mname, role: 'student', joinedAt: new Date().toLocaleDateString('ru-RU') });
          saveEduLocal(edu); render(); pushEdu(edu);
          toast(`Ученик добавлен в группу «${cls.name}»`);
        };
      });
      el.querySelectorAll('[data-mdel]').forEach((b) => {
        b.onclick = () => {
          const [cid, mi] = b.dataset.mdel.split(':');
          const cls = edu.classes.find((x) => x.id === cid);
          if (cls && Array.isArray(cls.members)) {
            cls.members.splice(Number(mi), 1);
            saveEduLocal(edu); render(); pushEdu(edu);
          }
        };
      });
    }

    let draftQuizTitle = '';
    let draftQuizQs = [
      { q: '', correct: '', o2: '', o3: '', o4: '' }
    ];
    let editingQuizId = null;

    function renderTchQuizzes(el) {
      el.innerHTML = `
        <div class="km-edu-item">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <strong style="font-size:14.5px;">${editingQuizId ? 'Редактирование теста' : 'Конструктор проверочного теста'}</strong>
            <span class="km-edu-badge">Вопросов: ${draftQuizQs.length}</span>
          </div>
          <input class="km-edu-inp" id="eqTitle" value="${esc(draftQuizTitle)}" placeholder="Название теста (например, Основание Козлова)" style="margin-bottom:10px;" />
          <div id="eqCardsWrap">
            ${draftQuizQs.map((it, i) => `
              <div class="km-edu-item" style="background:rgba(44,94,59,0.04);margin-bottom:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                  <strong style="font-size:13px;">Вопрос №${i + 1}</strong>
                  ${draftQuizQs.length > 1 ? `<button type="button" class="km-edu-btn dng sm" data-qq-del="${i}">Удалить</button>` : ''}
                </div>
                <input class="km-edu-inp" data-qq-f="q" data-qq-i="${i}" value="${esc(it.q)}" placeholder="Текст вопроса..." style="margin-bottom:6px;" />
                <div class="km-edu-grid2">
                  <input class="km-edu-inp" data-qq-f="correct" data-qq-i="${i}" value="${esc(it.correct)}" placeholder="✅ Верный ответ" />
                  <input class="km-edu-inp" data-qq-f="o2" data-qq-i="${i}" value="${esc(it.o2)}" placeholder="Вариант ответа 2" />
                  <input class="km-edu-inp" data-qq-f="o3" data-qq-i="${i}" value="${esc(it.o3)}" placeholder="Вариант ответа 3 (необяз.)" />
                  <input class="km-edu-inp" data-qq-f="o4" data-qq-i="${i}" value="${esc(it.o4)}" placeholder="Вариант ответа 4 (необяз.)" />
                </div>
              </div>
            `).join('')}
          </div>
          <div class="km-edu-row" style="margin-bottom:10px;">
            <button type="button" class="km-edu-btn" id="eqAddQBtn">+ Добавить вопрос</button>
            <button type="button" class="km-edu-btn pri" id="eqSave">${editingQuizId ? 'Сохранить изменения теста' : 'Создать тест и получить код'}</button>
            ${editingQuizId ? `<button type="button" class="km-edu-btn sm" id="eqCancelEdit">Отмена</button>` : ''}
          </div>
          <details style="margin-top:8px;">
            <summary style="cursor:pointer;font-size:12.5px;font-weight:700;opacity:.85;">Массовое добавление вопросов текстом (сразу 5–30 шт.)</summary>
            <textarea class="km-edu-ta" id="eqRaw" rows="4" placeholder="По одному вопросу на строку:\nВопрос | Верный ответ | Вариант 2 | Вариант 3 | Вариант 4" style="margin:8px 0;"></textarea>
            <button type="button" class="km-edu-btn sm" id="eqImportRawBtn">+ Добавить вопросы из текста</button>
          </details>
        </div>
        ${edu.quizzes.map((q) => {
          const res = edu.quizResults.filter((r) => r.quizId === q.id);
          const avg = res.length ? Math.round(res.reduce((a, b) => a + b.pct, 0) / res.length) : 0;
          const url = `${location.origin}${location.pathname.replace('teachers.html', 'students.html')}?quiz=${encodeURIComponent(q.code)}`;
          return `
            <div class="km-edu-item">
              <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <strong>${esc(q.title)}</strong>
                <span class="km-edu-badge">${esc(q.code)}</span>
              </div>
              <div style="font-size:12.5px;opacity:.8;margin:4px 0 8px;">Вопросов: ${q.questions.length} · Прохождений: ${res.length} · Средний балл: ${avg}%</div>
              <div class="km-edu-row">
                <button type="button" class="km-edu-btn sm" data-qedit="${esc(q.id)}">✎ Изменить / добавить вопросы</button>
                <button type="button" class="km-edu-btn sm" data-qcp="${esc(url)}">Скопировать ссылку</button>
                <button type="button" class="km-edu-btn dng sm" data-qdel="${esc(q.id)}">Удалить</button>
              </div>
              ${res.length ? `<div style="margin-top:8px;font-size:12.5px;">${res.slice(0, 8).map((r) => `<div>• ${esc(r.studentName)}: <strong>${r.score}/${r.total} (${r.pct}%)</strong></div>`).join('')}</div>` : ''}
            </div>
          `;
        }).join('') || '<div style="opacity:.7;font-size:13px;">Тестов пока нет.</div>'}
      `;
      el.querySelector('#eqTitle').oninput = (e) => { draftQuizTitle = e.target.value; };
      el.querySelectorAll('[data-qq-f]').forEach((inp) => {
        inp.oninput = () => { draftQuizQs[Number(inp.dataset.qqI)][inp.dataset.qqF] = inp.value; };
      });
      el.querySelectorAll('[data-qq-del]').forEach((b) => {
        b.onclick = () => { draftQuizQs.splice(Number(b.dataset.qqDel), 1); renderTchQuizzes(el); };
      });
      el.querySelector('#eqAddQBtn').onclick = () => {
        draftQuizQs.push({ q: '', correct: '', o2: '', o3: '', o4: '' });
        renderTchQuizzes(el);
      };
      el.querySelector('#eqImportRawBtn').onclick = () => {
        const lines = el.querySelector('#eqRaw').value.split('\n').map((s) => s.trim()).filter(Boolean);
        let added = 0;
        lines.forEach((ln) => {
          const p = ln.split('|').map((s) => s.trim()).filter(Boolean);
          if (p.length >= 3) {
            draftQuizQs.push({ q: p[0], correct: p[1], o2: p[2], o3: p[3] || '', o4: p[4] || '' });
            added++;
          }
        });
        // drop empty placeholder row if imported real ones
        if (added > 0 && draftQuizQs.length > added && !draftQuizQs[0].q.trim() && !draftQuizQs[0].correct.trim()) {
          draftQuizQs.shift();
        }
        toast(added ? `Добавлено вопросов: ${added}` : 'Не найдено строк формата Вопрос | Верный | Вариант 2');
        renderTchQuizzes(el);
      };
      const cancelBtn = el.querySelector('#eqCancelEdit');
      if (cancelBtn) cancelBtn.onclick = () => {
        editingQuizId = null; draftQuizTitle = ''; draftQuizQs = [{ q: '', correct: '', o2: '', o3: '', o4: '' }];
        renderTchQuizzes(el);
      };
      el.querySelector('#eqSave').onclick = () => {
        const title = (draftQuizTitle || el.querySelector('#eqTitle').value).trim();
        const questions = draftQuizQs.map((it) => {
          const q = it.q.trim(), correct = it.correct.trim();
          const opts = [correct, it.o2.trim(), it.o3.trim(), it.o4.trim()].filter(Boolean);
          if (!q || !correct || opts.length < 2) return null;
          return { q, correct, opts };
        }).filter(Boolean);
        if (!title || !questions.length) { toast('Укажите название и хотя бы 1 полный вопрос'); return; }
        if (editingQuizId) {
          const ex = edu.quizzes.find((x) => x.id === editingQuizId);
          if (ex) { ex.title = title; ex.questions = questions; }
          toast('Тест обновлён!');
        } else {
          edu.quizzes.unshift({ id: uid(), code: randCode('QZ'), title, questions, createdAt: new Date().toLocaleDateString('ru-RU') });
          toast(`Тест создан (${questions.length} вопр.)!`);
        }
        editingQuizId = null; draftQuizTitle = ''; draftQuizQs = [{ q: '', correct: '', o2: '', o3: '', o4: '' }];
        saveEduLocal(edu);
        render();
        pushEdu(edu);
      };
      el.querySelectorAll('[data-qedit]').forEach((b) => {
        b.onclick = () => {
          const ex = edu.quizzes.find((x) => x.id === b.dataset.qedit);
          if (!ex) return;
          editingQuizId = ex.id;
          draftQuizTitle = ex.title;
          draftQuizQs = ex.questions.map((it) => {
            const others = (it.opts || []).filter((o) => o !== it.correct);
            return { q: it.q, correct: it.correct, o2: others[0] || '', o3: others[1] || '', o4: others[2] || '' };
          });
          renderTchQuizzes(el);
        };
      });
      el.querySelectorAll('[data-qcp]').forEach((b) => {
        b.onclick = () => { navigator.clipboard?.writeText(b.dataset.qcp).catch(() => {}); toast('Ссылка на тест скопирована'); };
      });
      el.querySelectorAll('[data-qdel]').forEach((b) => {
        b.onclick = () => { edu.quizzes = edu.quizzes.filter((x) => x.id !== b.dataset.qdel); saveEduLocal(edu); render(); pushEdu(edu); };
      });
    }

    let draftLesson = { title: '', duration: '45 мин', grade: '5–9 классы', slides: [{ h: '', t: '' }] };

    function renderTchLessons(el) {
      const allPlans = (edu.lessons || []).map((p) => ({ ...p, custom: true })).concat(LESSON_PLANS);
      el.innerHTML = `
        <div class="km-edu-item" style="margin-bottom:14px;">
          <div style="font-weight:700;margin-bottom:8px;">+ Добавить свой сценарий урока</div>
          <div class="km-edu-grid2" style="margin-bottom:8px;">
            <input class="km-edu-inp" id="elTitle" value="${esc(draftLesson.title)}" placeholder="Тема урока..." />
            <input class="km-edu-inp" id="elDuration" value="${esc(draftLesson.duration)}" placeholder="Длительность (напр. 45 мин)" />
            <input class="km-edu-inp" id="elGrade" value="${esc(draftLesson.grade)}" placeholder="Классы (напр. 6–8 классы)" />
          </div>
          ${draftLesson.slides.map((s, i) => `
            <div class="km-edu-item" style="margin-bottom:8px;background:rgba(44,94,59,0.04);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="font-size:12.5px;">Слайд ${i + 1}</strong>
                ${draftLesson.slides.length > 1 ? `<button type="button" class="km-edu-btn dng sm" data-sl-del="${i}">Удалить</button>` : ''}
              </div>
              <input class="km-edu-inp" data-sl-f="h" data-sl-i="${i}" value="${esc(s.h)}" placeholder="Заголовок слайда" style="margin-bottom:6px;" />
              <textarea class="km-edu-ta" rows="2" data-sl-f="t" data-sl-i="${i}" placeholder="Текст / задания для слайда...">${esc(s.t)}</textarea>
            </div>
          `).join('')}
          <div class="km-edu-row">
            <button type="button" class="km-edu-btn" id="elAddSlide">+ Добавить слайд</button>
            <button type="button" class="km-edu-btn pri" id="elSaveLesson">Сохранить сценарий</button>
          </div>
        </div>
        <div class="km-edu-grid2">${allPlans.map((p) => `
          <div class="km-edu-item">
            <div style="font-weight:800;font-size:14.5px;margin-bottom:4px;">${esc(p.title)} ${p.custom ? '<span class="km-edu-badge">Свой</span>' : ''}</div>
            <div style="font-size:12px;opacity:.75;margin-bottom:8px;">${esc(p.duration || '45 мин')} · ${esc(p.grade || '')} · ${(p.slides || []).length} слайдов</div>
            <div class="km-edu-row">
              <button type="button" class="km-edu-btn pri sm" data-proj="${esc(p.id)}">🖥️ Показать на доске</button>
              <button type="button" class="km-edu-btn sm" onclick="window.print()">🖨️ Печать (PDF)</button>
              ${p.custom ? `<button type="button" class="km-edu-btn dng sm" data-ldel="${esc(p.id)}">Удалить</button>` : ''}
            </div>
          </div>
        `).join('')}</div>`;
      el.querySelector('#elTitle').oninput = (e) => { draftLesson.title = e.target.value; };
      el.querySelector('#elDuration').oninput = (e) => { draftLesson.duration = e.target.value; };
      el.querySelector('#elGrade').oninput = (e) => { draftLesson.grade = e.target.value; };
      el.querySelectorAll('[data-sl-f]').forEach((inp) => {
        inp.oninput = () => { draftLesson.slides[Number(inp.dataset.slI)][inp.dataset.slF] = inp.value; };
      });
      el.querySelectorAll('[data-sl-del]').forEach((b) => {
        b.onclick = () => { draftLesson.slides.splice(Number(b.dataset.slDel), 1); renderTchLessons(el); };
      });
      el.querySelector('#elAddSlide').onclick = () => {
        draftLesson.slides.push({ h: '', t: '' });
        renderTchLessons(el);
      };
      el.querySelector('#elSaveLesson').onclick = () => {
        const title = draftLesson.title.trim();
        const slides = draftLesson.slides.map((s) => ({ h: s.h.trim(), t: s.t.trim() })).filter((s) => s.h || s.t);
        if (!title || !slides.length) { toast('Укажите тему урока и хотя бы 1 слайд'); return; }
        if (!Array.isArray(edu.lessons)) edu.lessons = [];
        edu.lessons.unshift({
          id: uid(), title, duration: draftLesson.duration.trim() || '45 мин',
          grade: draftLesson.grade.trim() || '5–11 классы', slides
        });
        draftLesson = { title: '', duration: '45 мин', grade: '5–9 классы', slides: [{ h: '', t: '' }] };
        saveEduLocal(edu);
        toast('Сценарий урока сохранён!');
        renderTchLessons(el);
        pushEdu(edu);
      };
      el.querySelectorAll('[data-proj]').forEach((b) => {
        b.onclick = () => {
          const p = allPlans.find((x) => x.id === b.dataset.proj);
          if (p) openProjector(p);
        };
      });
      el.querySelectorAll('[data-ldel]').forEach((b) => {
        b.onclick = () => {
          edu.lessons = (edu.lessons || []).filter((x) => x.id !== b.dataset.ldel);
          saveEduLocal(edu);
          renderTchLessons(el);
          pushEdu(edu);
        };
      });
    }

    function renderTchMonitor(el) {
      const users = Array.isArray(st.users) ? st.users : [];
      el.innerHTML = `
        <div class="km-edu-item">
          <div style="font-weight:700;margin-bottom:8px;">Объявление для учеников</div>
          <div class="km-edu-row">
            <input class="km-edu-inp" id="eaText" placeholder="Текст объявления..." style="flex:1;min-width:220px;" />
            <button type="button" class="km-edu-btn pri" id="eaSend">Опубликовать</button>
          </div>
          ${edu.announcements.slice(0, 5).map((a) => `<div style="font-size:12.5px;margin-top:8px;display:flex;justify-content:space-between;gap:8px;"><span>📢 ${esc(a.text)} <span style="opacity:.6;">(${esc(a.at)})</span></span><button type="button" class="km-edu-btn dng sm" data-adel="${esc(a.id)}">×</button></div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:12px 0 8px;">
          <h3 style="margin:0;">Мониторинг активности (${users.length})</h3>
          <button type="button" class="km-edu-btn sm" id="eaCsvBtn">⬇ Скачать ведомость CSV</button>
        </div>
        <div style="overflow-x:auto;">
          <table class="km-edu-table">
            <thead><tr><th>Участник</th><th>Сдано работ</th><th>Зачтено</th><th>Тесты</th><th>XP</th></tr></thead>
            <tbody>
              ${users.slice(0, 40).map((u) => {
                const name = u.fio || u.name || u.email || 'Участник';
                const uids = String(u.id || u.userId || '');
                const subs = edu.submissions.filter((s) => s.studentId === uids || s.studentName === name);
                const passed = subs.filter((s) => s.grade && s.grade !== 'На доработку').length;
                const qcnt = edu.quizResults.filter((r) => r.studentId === uids || r.studentName === name).length;
                return `<tr><td>${esc(name)}</td><td>${subs.length}</td><td>${passed}</td><td>${qcnt}</td><td>${Number(u.xp || 0)}</td></tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
      el.querySelector('#eaSend').onclick = async () => {
        const text = el.querySelector('#eaText').value.trim();
        if (!text) return;
        edu.announcements.unshift({ id: uid(), text, author: currentUser().name, at: new Date().toLocaleString('ru-RU') });
        await pushEdu(edu);
        toast('Объявление опубликовано');
        render();
      };
      el.querySelectorAll('[data-adel]').forEach((b) => {
        b.onclick = async () => { edu.announcements = edu.announcements.filter((x) => x.id !== b.dataset.adel); await pushEdu(edu); render(); };
      });
      el.querySelector('#eaCsvBtn').onclick = () => {
        const rows = [['Участник', 'Сдано работ', 'Зачтено', 'Тестов', 'XP']];
        users.forEach((u) => {
          const name = u.fio || u.name || u.email || 'Участник';
          const uids = String(u.id || u.userId || '');
          const subs = edu.submissions.filter((s) => s.studentId === uids || s.studentName === name);
          const passed = subs.filter((s) => s.grade && s.grade !== 'На доработку').length;
          const qcnt = edu.quizResults.filter((r) => r.studentId === uids || r.studentName === name).length;
          rows.push([name, subs.length, passed, qcnt, Number(u.xp || 0)]);
        });
        const csv = '\uFEFF' + rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(';')).join('\r\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        a.download = 'vedomost_klass.csv';
        a.click();
      };
    }

    render();
  }

  /* ================== STUDENTS.HTML ================== */
  async function initStudents() {
    const main = document.querySelector('main') || document.body;
    let root = document.getElementById('kmEduStudentRoot');
    if (!root) {
      root = document.createElement('section');
      root.id = 'kmEduStudentRoot';
      root.className = 'km-edu-wrap';
      main.appendChild(root);
    }
    const st = await pullState();
    const edu = normEdu(st.siteContent && st.siteContent.edu);
    const streets = (st.siteContent && Array.isArray(st.siteContent.streets)) ? st.siteContent.streets : [];
    const me = currentUser();
    let stuClass = localStorage.getItem(EDU_CLASS_KEY) || '';
    const params = new URLSearchParams(location.search);
    const initQuizCode = params.get('quiz') || '';
    let activeTab = initQuizCode ? 'quiz' : 'tasks';
    let flashIdx = 0;
    let flashFlipped = false;

    function render() {
      const ann = edu.announcements[0];
      root.innerHTML = `
        ${ann ? `<div class="km-edu-card" style="border-color:var(--accent,#2c5e3b);background:rgba(44,94,59,0.08);"><strong>📢 Объявление от преподавателя:</strong> ${esc(ann.text)} <span style="opacity:.65;font-size:12px;">(${esc(ann.at)})</span></div>` : ''}
        <div class="km-edu-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
            <h2 style="margin:0;font-size:1.25rem;">Учебный центр ученика</h2>
            <div class="km-edu-row">
              <input class="km-edu-inp" id="esClassCode" value="${esc(stuClass)}" placeholder="Код класса (KM-...)" style="width:150px;" />
              <button type="button" class="km-edu-btn sm" id="esClassJoin">Войти</button>
            </div>
          </div>
          ${(() => {
            if (!stuClass) return '';
            const cls = edu.classes.find((x) => (x.code || '').toUpperCase() === stuClass);
            if (!cls) return '';
            const members = Array.isArray(cls.members) ? cls.members : [];
            return `<div class="km-edu-item" style="margin-bottom:12px;border-color:rgba(44,94,59,0.4);background:rgba(44,94,59,0.06);">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <strong>👥 Группа класса: ${esc(cls.name)} (${esc(cls.code)})</strong>
                <button type="button" class="km-edu-btn sm" id="esLeaveClass">Выйти</button>
              </div>
              <div style="font-size:12px;opacity:.8;margin-bottom:6px;">Участников в группе: <strong>${members.length}</strong></div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                ${members.map((m) => `<span style="padding:3px 8px;border-radius:999px;font-size:12px;background:rgba(44,94,59,0.12);border:1px solid rgba(44,94,59,0.25);">${m.role==='teacher'?'👩‍🏫':'🎓'} ${esc(m.name)}</span>`).join('')}
              </div>
            </div>`;
          })()}
          <div class="km-edu-tabs">
            <button type="button" class="km-edu-tab ${activeTab === 'tasks' ? 'active' : ''}" data-st="tasks">Задания и трекер</button>
            <button type="button" class="km-edu-tab ${activeTab === 'quiz' ? 'active' : ''}" data-st="quiz">Тест по коду</button>
            <button type="button" class="km-edu-tab ${activeTab === 'flash' ? 'active' : ''}" data-st="flash">Карточки запоминания</button>
            <button type="button" class="km-edu-tab ${activeTab === 'report' ? 'active' : ''}" data-st="report">План доклада</button>
            <button type="button" class="km-edu-tab ${activeTab === 'route' ? 'active' : ''}" data-st="route">Учебный маршрут</button>
          </div>
          <div id="kmEduStuBody"></div>
        </div>
      `;
      root.querySelector('#esClassJoin').onclick = () => {
        const code = root.querySelector('#esClassCode').value.trim().toUpperCase();
        stuClass = code;
        localStorage.setItem(EDU_CLASS_KEY, stuClass);
        if (code) {
          const cls = edu.classes.find((x) => (x.code || '').toUpperCase() === code);
          if (cls) {
            if (!Array.isArray(cls.members)) cls.members = [];
            const myName = (me && me.name) || 'Ученик';
            const exists = cls.members.some((m) => m && m.name === myName && m.role !== 'teacher');
            if (!exists) {
              cls.members.push({ name: myName, role: 'student', joinedAt: new Date().toLocaleDateString('ru-RU') });
              saveEduLocal(edu);
              pushEdu(edu);
            }
            toast(`Вы вступили в группу класса «${cls.name}»!`);
          } else {
            toast(`Код класса сохранён: ${code}`);
          }
        } else {
          toast('Вы вышли из класса');
        }
        render();
      };
      const leaveBtn = root.querySelector('#esLeaveClass');
      if (leaveBtn) leaveBtn.onclick = () => {
        stuClass = ''; localStorage.setItem(EDU_CLASS_KEY, ''); toast('Вы вышли из группы класса'); render();
      };
      root.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => { activeTab = b.dataset.st; render(); }; });
      const body = root.querySelector('#kmEduStuBody');
      if (activeTab === 'tasks') renderStuTasks(body);
      if (activeTab === 'quiz') renderStuQuiz(body);
      if (activeTab === 'flash') renderStuFlash(body);
      if (activeTab === 'report') renderStuReport(body);
      if (activeTab === 'route') renderStuRoute(body);
    }

    function renderStuTasks(el) {
      const drafts = jget(EDU_DRAFT_KEY, {});
      const list = edu.tasks.filter((t) => !t.classCode || !stuClass || t.classCode === stuClass);
      if (!list.length) {
        el.innerHTML = '<div style="opacity:.75;font-size:13.5px;">Активных заданий с проверкой пока нет.</div>';
        return;
      }
      el.innerHTML = list.map((t) => {
        const sub = edu.submissions.find((s) => s.taskId === t.id && (s.studentId === me.id || s.studentName === me.name));
        const status = sub ? (sub.grade ? (sub.grade === 'На доработку' ? ['err', 'На доработку'] : ['ok', sub.grade]) : ['warn', 'На проверке']) : ['info', 'Новое'];
        const cmts = edu.comments.filter((c) => c.taskId === t.id);
        return `
          <div class="km-edu-item">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <strong>${esc(t.title)}</strong>
              <div class="km-edu-row">
                <span class="km-edu-badge">${esc(t.type || 'Задание')}</span>
                <span class="km-edu-badge ${status[0]}">${esc(status[1])}</span>
              </div>
            </div>
            <div style="font-size:13px;opacity:.85;margin-bottom:6px;">${esc(t.desc || '')}</div>
            <div style="font-size:12px;opacity:.7;margin-bottom:8px;">${t.due ? `Дедлайн: ${esc(t.due)} (${esc(daysLeftText(t.due))}) · ` : ''}+${Number(t.xp || 30)} XP</div>
            ${sub && sub.comment ? `<div style="font-size:12.5px;padding:7px 10px;border-radius:8px;background:rgba(44,94,59,0.1);margin-bottom:8px;"><strong>Комментарий учителя:</strong> ${esc(sub.comment)}</div>` : ''}
            <textarea class="km-edu-ta" rows="2" data-dr="${esc(t.id)}" placeholder="Ваш ответ (черновик сохраняется автоматически)..." style="margin-bottom:6px;">${esc(drafts[t.id] || (sub ? sub.text : ''))}</textarea>
            <div class="km-edu-row" style="margin-bottom:8px;">
              <input class="km-edu-inp" data-lk="${esc(t.id)}" value="${esc(sub ? (sub.link || '') : '')}" placeholder="Ссылка (необязательно)" style="flex:1;min-width:160px;" />
              <label class="km-edu-btn sm" style="cursor:pointer;">📷 Фото<input type="file" accept="image/*" data-ph="${esc(t.id)}" style="display:none;" /></label>
              <button type="button" class="km-edu-btn pri sm" data-send="${esc(t.id)}">${sub ? 'Обновить ответ' : 'Сдать работу'}</button>
            </div>
            <div style="border-top:1px dashed rgba(128,128,128,.25);padding-top:8px;">
              ${cmts.map((c) => `<div style="font-size:12px;margin-bottom:3px;"><strong>${esc(c.author)}:</strong> ${esc(c.text)}</div>`).join('')}
              <div class="km-edu-row" style="margin-top:4px;">
                <input class="km-edu-inp" data-cm-inp="${esc(t.id)}" placeholder="Задать вопрос по заданию..." style="flex:1;min-width:160px;" />
                <button type="button" class="km-edu-btn sm" data-cm-btn="${esc(t.id)}">Спросить</button>
              </div>
            </div>
          </div>
        `;
      }).join('');

      el.querySelectorAll('[data-dr]').forEach((ta) => {
        ta.oninput = () => {
          const d = jget(EDU_DRAFT_KEY, {});
          d[ta.dataset.dr] = ta.value;
          jset(EDU_DRAFT_KEY, d);
        };
      });
      const pendingPhotos = {};
      el.querySelectorAll('[data-ph]').forEach((inp) => {
        inp.onchange = async () => {
          const f = inp.files && inp.files[0];
          if (!f) return;
          pendingPhotos[inp.dataset.ph] = await compressImg(f, 700, 0.72);
          toast('Фото прикреплено');
        };
      });
      el.querySelectorAll('[data-send]').forEach((btn) => {
        btn.onclick = async () => {
          const tid = btn.dataset.send;
          const text = el.querySelector(`[data-dr="${tid}"]`).value.trim();
          const link = el.querySelector(`[data-lk="${tid}"]`).value.trim();
          if (!text && !link && !pendingPhotos[tid]) { toast('Напишите ответ или прикрепите ссылку/фото'); return; }
          const existing = edu.submissions.find((s) => s.taskId === tid && (s.studentId === me.id || s.studentName === me.name));
          if (existing) {
            existing.text = text;
            existing.link = link;
            if (pendingPhotos[tid]) existing.photo = pendingPhotos[tid];
            existing.submittedAt = new Date().toLocaleString('ru-RU');
          } else {
            edu.submissions.unshift({
              id: uid(),
              taskId: tid,
              studentId: me.id,
              studentName: me.name,
              classCode: stuClass,
              text,
              link,
              photo: pendingPhotos[tid] || '',
              grade: '',
              comment: '',
              submittedAt: new Date().toLocaleString('ru-RU')
            });
          }
          await pushEdu(edu);
          toast('Работа отправлена преподавателю');
          render();
        };
      });
      el.querySelectorAll('[data-cm-btn]').forEach((btn) => {
        btn.onclick = async () => {
          const tid = btn.dataset.cmBtn;
          const inp = el.querySelector(`[data-cm-inp="${tid}"]`);
          const txt = inp.value.trim();
          if (!txt) return;
          edu.comments.push({ id: uid(), taskId: tid, author: me.name, text: txt, at: new Date().toLocaleString('ru-RU') });
          await pushEdu(edu);
          render();
        };
      });
    }

    function renderStuQuiz(el) {
      el.innerHTML = `
        <div class="km-edu-row" style="margin-bottom:12px;">
          <input class="km-edu-inp" id="sqCode" value="${esc(initQuizCode)}" placeholder="Введите код теста (QZ-...)" style="max-width:240px;" />
          <button type="button" class="km-edu-btn pri" id="sqOpen">Открыть тест</button>
        </div>
        <div id="sqArea"></div>
      `;
      const startQuiz = (code) => {
        const q = edu.quizzes.find((x) => x.code.toUpperCase() === code.trim().toUpperCase());
        const area = el.querySelector('#sqArea');
        if (!q) { area.innerHTML = '<div style="opacity:.75;font-size:13px;">Тест с таким кодом не найден.</div>'; return; }
        area.innerHTML = `
          <h3 style="margin:0 0 10px;">${esc(q.title)}</h3>
          ${q.questions.map((it, i) => `
            <div class="km-edu-item">
              <div style="font-weight:700;margin-bottom:6px;">${i + 1}. ${esc(it.q)}</div>
              ${it.opts.slice().sort(() => Math.random() - 0.5).map((o) => `<label style="display:block;margin-bottom:4px;cursor:pointer;"><input type="radio" name="sq_${i}" value="${esc(o)}" /> ${esc(o)}</label>`).join('')}
            </div>
          `).join('')}
          <button type="button" class="km-edu-btn pri" id="sqSubmit">Завершить и отправить</button>
          <div id="sqRes" style="margin-top:10px;font-weight:700;"></div>
        `;
        area.querySelector('#sqSubmit').onclick = async () => {
          let score = 0;
          q.questions.forEach((it, i) => {
            const sel = area.querySelector(`input[name="sq_${i}"]:checked`);
            if (sel && sel.value === it.correct) score++;
          });
          const pct = Math.round((score / q.questions.length) * 100);
          edu.quizResults.unshift({
            id: uid(), quizId: q.id, studentId: me.id, studentName: me.name,
            score, total: q.questions.length, pct, at: new Date().toLocaleString('ru-RU')
          });
          await pushEdu(edu);
          area.querySelector('#sqRes').textContent = `Результат: ${score} из ${q.questions.length} (${pct}%) — отправлено преподавателю!`;
          toast(`Тест завершён: ${pct}%`);
        };
      };
      el.querySelector('#sqOpen').onclick = () => startQuiz(el.querySelector('#sqCode').value);
      if (initQuizCode) startQuiz(initQuizCode);
    }

    function renderStuFlash(el) {
      const deck = FLASH_DATES.concat(streets.map((s) => ({ q: s.oldName || s.before || '', a: `Сейчас: ${s.newName || s.after || ''}` })).filter((x) => x.q));
      const learned = jget(EDU_FLASH_KEY, {});
      const cur = deck[flashIdx % deck.length];
      const isLearned = !!learned[cur.q];
      const learnedCount = deck.filter((d) => learned[d.q]).length;
      el.innerHTML = `
        <div style="font-size:12.5px;opacity:.8;margin-bottom:8px;">Выучено: <strong>${learnedCount} / ${deck.length}</strong> (нажмите на карточку, чтобы перевернуть)</div>
        <div class="km-edu-flash ${flashFlipped ? 'flipped' : ''}" id="efCard">
          <div style="font-size:11.5px;opacity:.7;margin-bottom:6px;">${flashFlipped ? 'Ответ' : 'Вопрос / дата / старое название'}</div>
          <div style="font-size:1.35rem;font-weight:800;">${esc(flashFlipped ? cur.a : cur.q)}</div>
        </div>
        <div class="km-edu-row" style="margin-top:12px;justify-content:center;">
          <button type="button" class="km-edu-btn" id="efPrev">← Назад</button>
          <button type="button" class="km-edu-btn ${isLearned ? 'pri' : ''}" id="efMark">${isLearned ? '✓ Выучено' : 'Отметить как выученное'}</button>
          <button type="button" class="km-edu-btn" id="efNext">Дальше →</button>
        </div>
      `;
      el.querySelector('#efCard').onclick = () => { flashFlipped = !flashFlipped; renderStuFlash(el); };
      el.querySelector('#efPrev').onclick = () => { flashIdx = (flashIdx - 1 + deck.length) % deck.length; flashFlipped = false; renderStuFlash(el); };
      el.querySelector('#efNext').onclick = () => { flashIdx = (flashIdx + 1) % deck.length; flashFlipped = false; renderStuFlash(el); };
      el.querySelector('#efMark').onclick = () => {
        learned[cur.q] = !learned[cur.q];
        jset(EDU_FLASH_KEY, learned);
        renderStuFlash(el);
      };
    }

    function renderStuReport(el) {
      const topics = Object.keys(REPORT_TOPICS);
      el.innerHTML = `
        <div class="km-edu-row" style="margin-bottom:12px;">
          <select class="km-edu-sel" id="erSel" style="max-width:300px;">
            ${topics.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
          </select>
          <button type="button" class="km-edu-btn pri" id="erCopy">Скопировать план</button>
        </div>
        <div id="erBox" class="km-edu-item"></div>
      `;
      const draw = () => {
        const name = el.querySelector('#erSel').value;
        const d = REPORT_TOPICS[name];
        el.querySelector('#erBox').innerHTML = `
          <h3 style="margin:0 0 8px;">${esc(name)}</h3>
          <div style="margin-bottom:8px;"><strong>Ключевые даты:</strong> ${d.dates.map((x) => `<span class="km-edu-badge">${esc(x)}</span>`).join(' ')}</div>
          <div style="margin-bottom:8px;"><strong>Основные факты:</strong><ul>${d.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
          <div><strong>Структура выступления:</strong><div>${d.plan.map((p) => `<div>${esc(p)}</div>`).join('')}</div></div>
        `;
      };
      el.querySelector('#erSel').onchange = draw;
      el.querySelector('#erCopy').onclick = () => {
        const name = el.querySelector('#erSel').value;
        const d = REPORT_TOPICS[name];
        const txt = `${name}\nДаты: ${d.dates.join(', ')}\n\nФакты:\n- ${d.facts.join('\n- ')}\n\nПлан доклада:\n${d.plan.join('\n')}`;
        navigator.clipboard?.writeText(txt).catch(() => {});
        toast('План доклада скопирован');
      };
      draw();
    }

    function renderStuRoute(el) {
      const done = jget(EDU_ROUTE_KEY, {});
      const doneCount = ROUTE_STOPS.filter((s) => done[s.id]).length;
      el.innerHTML = `
        <div style="font-size:13px;opacity:.85;margin-bottom:10px;">Пройдено точек: <strong>${doneCount} / ${ROUTE_STOPS.length}</strong></div>
        ${ROUTE_STOPS.map((s) => `
          <label class="km-edu-item" style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;">
            <input type="checkbox" data-rt="${esc(s.id)}" ${done[s.id] ? 'checked' : ''} style="margin-top:3px;" />
            <div><strong>${esc(s.name)}</strong><div style="font-size:12.5px;opacity:.78;">${esc(s.note)}</div></div>
          </label>
        `).join('')}
        ${doneCount === ROUTE_STOPS.length ? '<div class="km-edu-badge ok">🎉 Маршрут пройден! Штамп добавлен в Паспорт краеведа</div>' : ''}
      `;
      el.querySelectorAll('[data-rt]').forEach((chk) => {
        chk.onchange = () => {
          done[chk.dataset.rt] = chk.checked;
          jset(EDU_ROUTE_KEY, done);
          if (ROUTE_STOPS.every((s) => done[s.id])) {
            const stmp = jget('km_stamps_v112', {});
            stmp.quest = true;
            jset('km_stamps_v112', stmp);
          }
          renderStuRoute(el);
        };
      });
    }

    render();
  }

  /* ================== ADMIN.HTML ================== */
  async function initAdmin() {
    const dash = document.getElementById('sec-dashboard');
    if (!dash || document.getElementById('kmAdminEduCard')) return;
    const st = await pullState();
    const edu = normEdu(st.siteContent && st.siteContent.edu);
    const card = document.createElement('div');
    card.id = 'kmAdminEduCard';
    card.className = 'card km-edu-card';
    card.style.marginTop = '16px';
    card.innerHTML = `
      <h3 style="margin:0 0 8px;">🎓 Учебный модуль (Преподаватели и Ученики)</h3>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <span class="km-edu-badge">Классов: ${edu.classes.length}</span>
        <span class="km-edu-badge">Заданий: ${edu.tasks.length}</span>
        <span class="km-edu-badge warn">Работ на проверке: ${edu.submissions.filter((s) => !s.grade).length}</span>
        <span class="km-edu-badge info">Тестов: ${edu.quizzes.length}</span>
        <span class="km-edu-badge">Объявлений: ${edu.announcements.length}</span>
      </div>
      <div style="font-size:12.5px;opacity:.8;">Управление заданиями, классами, тестами и оценками доступно преподавателям и администратору в разделе <a href="./teachers.html">Преподавателям</a>.</div>
    `;
    dash.appendChild(card);
  }

  function boot() {
    injectCss();
    if (page === 'teachers.html') initTeachers();
    if (page === 'students.html') initStudents();
    if (page === 'admin.html') initAdmin();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
