/* === Города-архивы: модуль расширений v97 ===
 * 1. Интерактивный таймлайн 1635 → 2045 (index.html)
 * 2. Блок «Проект месяца» (index.html)
 * 3. Конструктор «История моей семьи» (profile.html)
 * 4. Групповые чаты и каналы (chat.html)
 * 5. Блиц-режим 30 сек в викторинах (везде где есть #quizModal)
 * 6. QR-код профиля и «Поделиться» (profile.html)
 * 7. Фильтр и поиск в «Избранном» (profile.html)
 * 8. Мини-аналитика активности в admin.html
 */
(function () {
  'use strict';

  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const STORE_KEY = 'kozlov_michurinsk_archive_v4';
  const FAMILY_KEY = 'km_family_tree_v1';
  const BLITZ_KEY = 'km_quiz_blitz_best_v1';
  const CHANNELS_KEY = 'km_chat_channels_v1';

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const pageName = () => (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  function getSt() {
    try {
      if (typeof window._getArchiveState === 'function') {
        const s = window._getArchiveState();
        if (s && typeof s === 'object') return s;
      }
      return JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    } catch (_) { return {}; }
  }

  function injectStyles() {
    if (document.getElementById('kmV97Styles')) return;
    const st = document.createElement('style');
    st.id = 'kmV97Styles';
    st.textContent = `
      .km97-card { margin:16px 0; padding:16px 18px; border-radius:16px; border:1px solid var(--border,rgba(47,93,80,.18)); background:var(--surface,#fff); color:var(--ink,#1d2621); }
      body.dark .km97-card, body.dark-theme .km97-card { background:#18241f; border-color:rgba(255,255,255,.12); color:#ecf3ee; }
      .km97-tl-strip { display:flex; gap:10px; overflow-x:auto; padding:6px 2px 10px; -webkit-overflow-scrolling:touch; scrollbar-width:thin; }
      .km97-tl-btn { flex:0 0 auto; border:1px solid var(--border,rgba(47,93,80,.25)); background:transparent; color:inherit; border-radius:999px; padding:7px 14px; font-weight:800; font-size:13px; cursor:pointer; transition:all .15s; }
      .km97-tl-btn.active { background:var(--accent,#2f5d50); border-color:var(--accent,#2f5d50); color:#fff; }
      .km97-tl-detail { margin-top:8px; padding:12px 14px; border-radius:12px; background:rgba(47,93,80,.07); font-size:14px; line-height:1.45; }
      .km97-pm-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; margin-top:10px; }
      @media (max-width:760px) { .km97-pm-grid { grid-template-columns:1fr; } }
      .km97-pm-box { border:1px solid var(--border,rgba(47,93,80,.18)); border-radius:12px; padding:12px 14px; background:rgba(47,93,80,.04); }
      .km97-pm-tag { font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.05em; color:var(--accent,#2f5d50); margin-bottom:4px; }
      .km97-fam-item { display:flex; justify-content:space-between; align-items:flex-start; gap:10px; padding:9px 11px; border-radius:10px; border:1px solid var(--border,rgba(0,0,0,.1)); margin-bottom:7px; }
      .km97-modal-bd { display:none; position:fixed; inset:0; z-index:9940; background:rgba(15,23,20,.55); backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:14px; }
      .km97-modal-bd.open { display:flex; }
      .km97-modal { width:100%; max-width:480px; max-height:88vh; overflow-y:auto; background:var(--surface,#fff); color:var(--ink,#1d2621); border-radius:18px; padding:18px; box-shadow:0 20px 60px rgba(0,0,0,.28); }
      body.dark .km97-modal, body.dark-theme .km97-modal { background:#18241f; color:#ecf3ee; }
      .km97-blitz-bar { display:none; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; padding:7px 10px; border-radius:10px; background:rgba(245,158,11,.14); font-size:13px; font-weight:700; color:#b45309; }
      .km97-blitz-bar.on { display:flex; }
      .km97-kpi-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(130px,1fr)); gap:10px; margin-bottom:12px; }
      .km97-kpi { border:1px solid var(--border,rgba(47,93,80,.2)); border-radius:12px; padding:10px; text-align:center; background:rgba(47,93,80,.05); }
      .km97-kpi-num { font-size:24px; font-weight:800; color:var(--accent,#2f5d50); line-height:1.1; }
      .km97-kpi-lbl { font-size:12px; opacity:.8; margin-top:3px; }
    `;
    document.head.appendChild(st);
  }

  /* =========================================================
     1 & 2. ТАЙМЛАЙН 1635→2045 И «ПРОЕКТ МЕСЯЦА» (index.html)
     ========================================================= */
  function initIndexExtras() {
    const pn = pageName();
    if (pn !== 'index.html' && pn !== '') return;
    const anchor = document.getElementById('kmDayHistoryCard')
      || (document.getElementById('ovBaRange') && document.getElementById('ovBaRange').closest('section, .card'))
      || document.querySelector('main .card');
    if (!anchor) return;

    // 1. Timeline
    if (!document.getElementById('kmTimelineCard')) {
      const eras = [
        { y: '1635', t: 'Основание крепости Козлов', d: 'По указу царя Михаила Фёдоровича воеводы И. Биркин и М. Спешнев заложили укреплённый пункт Белгородской черты на Лесном Воронеже.', href: './memory.html', link: 'Открыть Карту памяти' },
        { y: '1779', t: 'Уездный город и регулярный план', d: 'Козлов получил статус уездного города Тамбовского наместничества, прямой «шахматный» план улиц и собственный герб с белым козлом.', href: './memory.html', link: 'Смотреть старые точки' },
        { y: '1866', t: 'Рязано-Козловская железная дорога', d: 'Город стал крупным торговым и железнодорожным узлом Центрального Черноземья, прославившись хлебным и мясным экспортом.', href: './memory.html', link: 'История вокзала и улиц' },
        { y: '1881', t: 'Рождение А. М. Герасимова', d: 'В Козлове родился будущий первый президент Академии художеств СССР, автор «Мокрой террасы» и основатель музея-усадьбы.', href: './memory.html', link: 'Музей-усадьба на карте' },
        { y: '1899', t: 'Основной питомник И. В. Мичурина', d: 'На окраине Козлова выросла легендарная лаборатория селекционера, где создано свыше 300 зимостойких сортов плодовых и ягодных культур.', href: './memory.html', link: 'Тропами Мичурина' },
        { y: '1915', t: 'Рождение В. М. Зельдина', d: 'В Козлове родился народный артист СССР Владимир Михайлович Зельдин, выходивший на сцену Театра Армии даже после столетнего юбилея.', href: './crafts.html', link: 'Культурное наследие' },
        { y: '1932', t: 'Переименование в Мичуринск', d: 'Уникальный в истории СССР случай переименования города в честь живого учёного за выдающийся вклад в науку и садоводство.', href: './memory.html', link: 'Хроника XX века' },
        { y: '2003', t: 'Статус наукограда России', d: 'Мичуринск стал первым и единственным наукоградом Российской Федерации в сфере агропромышленного комплекса.', href: './students.html', link: 'Наука и школьникам' },
        { y: '2026–2045', t: 'Города-архивы: образ будущего', d: 'Жители и школьники предлагают проекты обновления улиц, скверов и культурных пространств на 20 лет вперёд.', href: './future.html', link: 'Конструктор будущего' }
      ];
      const tl = document.createElement('div');
      tl.id = 'kmTimelineCard';
      tl.className = 'card km97-card';
      tl.innerHTML = `<h3 style="margin:0 0 8px;">Интерактивная шкала времени: Козлов — Мичуринск (1635–2045)</h3>`
        + `<div class="km97-tl-strip" id="kmTlStrip">${eras.map((e, i) => `<button type="button" class="km97-tl-btn${i === 0 ? ' active' : ''}" data-tli="${i}">${e.y}</button>`).join('')}</div>`
        + `<div class="km97-tl-detail" id="kmTlDetail"></div>`;
      const showEra = (i) => {
        const e = eras[i];
        tl.querySelector('#kmTlDetail').innerHTML = `<div style="font-weight:800;font-size:15px;margin-bottom:4px;">${e.y} — ${e.t}</div>`
          + `<div style="margin-bottom:8px;">${e.d}</div>`
          + `<a href="${e.href}" style="font-weight:700;color:var(--accent,#2f5d50);text-decoration:none;">${e.link} →</a>`;
        tl.querySelectorAll('.km97-tl-btn').forEach((b, idx) => b.classList.toggle('active', idx === i));
      };
      tl.querySelectorAll('.km97-tl-btn').forEach(b => b.addEventListener('click', () => showEra(Number(b.dataset.tli))));
      showEra(0);
      anchor.insertAdjacentElement('afterend', tl);
    }

    // 2. Project of the Month
    if (!document.getElementById('kmProjMonthCard')) {
      const st = getSt();
      const ideas = Array.isArray(st.ideas) ? st.ideas.slice() : [];
      const mems = Array.isArray(st.memories) ? st.memories.slice() : [];
      ideas.sort((a, b) => (Number(b.votes || b.likes || 0) - Number(a.votes || a.likes || 0)));
      mems.sort((a, b) => (Number(b.votes || b.likes || 0) - Number(a.votes || a.likes || 0)));
      const topIdea = ideas[0] || { title: 'Предложите первую идею месяца', desc: 'Откройте «Конструктор будущего» и соберите больше всего голосов жителей.', votes: 0 };
      const topMem = mems[0] || { title: 'Архивная история месяца', desc: 'Добавьте воспоминание или старую фотографию города на «Карту памяти».', votes: 0 };

      const pm = document.createElement('div');
      pm.id = 'kmProjMonthCard';
      pm.className = 'card km97-card';
      pm.innerHTML = `<h3 style="margin:0;">Проект и история месяца</h3>`
        + `<div class="km97-pm-grid">`
        + `  <div class="km97-pm-box"><div class="km97-pm-tag">Лидер голосования • Будущее</div><div style="font-weight:800;font-size:15px;margin-bottom:4px;">${esc(topIdea.title || 'Идея')}</div><div style="font-size:13px;opacity:.85;margin-bottom:8px;">${esc(String(topIdea.desc || topIdea.after || '').slice(0, 120))}</div><div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;"><strong>Голосов: ${Number(topIdea.votes || topIdea.likes || 0)}</strong><a href="./future.html" style="color:var(--accent,#2f5d50);font-weight:700;text-decoration:none;">Перейти →</a></div></div>`
        + `  <div class="km97-pm-box"><div class="km97-pm-tag">Лучшее воспоминание • Архив</div><div style="font-weight:800;font-size:15px;margin-bottom:4px;">${esc(topMem.title || 'Воспоминание')}</div><div style="font-size:13px;opacity:.85;margin-bottom:8px;">${esc(String(topMem.desc || topMem.text || topMem.story || '').slice(0, 120))}</div><div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;"><strong>Голосов: ${Number(topMem.votes || topMem.likes || 0)}</strong><a href="./memory.html" style="color:var(--accent,#2f5d50);font-weight:700;text-decoration:none;">На карту →</a></div></div>`
        + `</div>`;
      const prev = document.getElementById('kmTimelineCard') || anchor;
      prev.insertAdjacentElement('afterend', pm);
    }
  }

  /* =========================================================
     3, 6 & 7. ПРОФИЛЬ: СЕМЬЯ, QR-КОД, ФИЛЬТР ИЗБРАННОГО
     ========================================================= */
  function initProfileExtras() {
    if (pageName() !== 'profile.html') return;

    // 6. QR Code & Share button in .profile-actions
    const actions = document.querySelector('.profile-actions');
    if (actions && !document.getElementById('kmQrProfBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'kmQrProfBtn';
      btn.className = 'btn btn-outline btn-sm';
      btn.textContent = 'QR и ссылка';
      btn.addEventListener('click', () => {
        const curU = new URLSearchParams(location.search).get('u')
          || (document.getElementById('profIdBadge')?.textContent || '').replace(/^ID:\s*/i, '').trim()
          || localStorage.getItem('km_current_user_id_v1') || '';
        const url = `https://gorod-arhiv.github.io/profile.html${curU ? '?u=' + encodeURIComponent(curU) : ''}`;
        let bd = document.getElementById('kmQrModalBd');
        if (!bd) {
          bd = document.createElement('div');
          bd.id = 'kmQrModalBd';
          bd.className = 'km97-modal-bd';
          bd.innerHTML = `<div class="km97-modal" style="max-width:340px;text-align:center;">`
            + `<h3 style="margin:0 0 8px;">QR-код профиля</h3>`
            + `<p style="font-size:13px;opacity:.8;margin:0 0 12px;">Наведите камеру телефона, чтобы сразу открыть страницу профиля и добавить в друзья.</p>`
            + `<img id="kmQrImg" alt="QR" style="width:210px;height:210px;border-radius:12px;border:1px solid var(--border,#cbd5e1);background:#fff;padding:8px;" />`
            + `<input type="text" id="kmQrUrlInp" readonly style="width:100%;margin-top:12px;padding:8px 10px;border-radius:10px;border:1px solid var(--border,#cbd5e1);font-size:12.5px;text-align:center;" />`
            + `<div style="display:flex;gap:8px;margin-top:10px;">`
            + `<button type="button" id="kmQrCopyBtn" class="btn btn-primary btn-sm" style="flex:1;">Копировать</button>`
            + `<button type="button" id="kmQrCloseBtn" class="btn btn-outline btn-sm" style="flex:1;">Закрыть</button>`
            + `</div></div>`;
          document.body.appendChild(bd);
          bd.addEventListener('click', e => { if (e.target === bd) bd.classList.remove('open'); });
          bd.querySelector('#kmQrCloseBtn').addEventListener('click', () => bd.classList.remove('open'));
          bd.querySelector('#kmQrCopyBtn').addEventListener('click', () => {
            const inp = bd.querySelector('#kmQrUrlInp');
            navigator.clipboard?.writeText(inp.value).then(() => alert('Ссылка на профиль скопирована!')).catch(() => { inp.select(); document.execCommand('copy'); });
          });
        }
        bd.querySelector('#kmQrImg').src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(url)}`;
        bd.querySelector('#kmQrUrlInp').value = url;
        bd.classList.add('open');
      });
      actions.appendChild(btn);
    }

    // 7. Search & filter above #favoritesList
    const favList = document.getElementById('favoritesList');
    if (favList && !document.getElementById('kmFavSearchInp')) {
      const bar = document.createElement('input');
      bar.type = 'search';
      bar.id = 'kmFavSearchInp';
      bar.placeholder = 'Быстрый поиск в избранном…';
      bar.style.cssText = 'width:100%;padding:7px 10px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:transparent;color:inherit;font-size:13px;margin-bottom:8px;';
      favList.insertAdjacentElement('beforebegin', bar);
      bar.addEventListener('input', () => {
        const q = bar.value.trim().toLowerCase();
        favList.querySelectorAll('li').forEach(li => {
          li.style.display = (!q || li.textContent.toLowerCase().includes(q)) ? '' : 'none';
        });
      });
    }

    // 3. Family History Constructor card
    if (!document.getElementById('kmFamilyCard')) {
      const host = document.querySelector('#badgesGrid')?.closest('.card') || document.querySelector('main');
      if (!host) return;
      const card = document.createElement('div');
      card.id = 'kmFamilyCard';
      card.className = 'card km97-card';
      const loadFam = () => { try { return JSON.parse(localStorage.getItem(FAMILY_KEY) || '[]'); } catch(_) { return []; } };
      const saveFam = (arr) => { try { localStorage.setItem(FAMILY_KEY, JSON.stringify(arr)); } catch(_) {} };
      const paint = () => {
        const arr = loadFam();
        card.innerHTML = `<h3 style="margin:0 0 6px;">История моей семьи</h3>`
          + `<div style="font-size:12.5px;opacity:.78;margin-bottom:10px;">Сохраняйте карточки поколений и связывайте их с улицами Козлова — Мичуринска.</div>`
          + (arr.length ? arr.map((f, i) => `
              <div class="km97-fam-item">
                <div><strong>${esc(f.name)}</strong> <span style="opacity:.7;font-size:12px;">(${esc(f.years || 'годы не указаны')})</span><div style="font-size:12.5px;opacity:.85;margin-top:2px;">${esc(f.note || '')}</div></div>
                <button type="button" data-fdel="${i}" style="border:0;background:transparent;color:#dc2626;cursor:pointer;font-weight:800;">✕</button>
              </div>`).join('') : '<div style="font-size:12.5px;opacity:.65;margin-bottom:8px;">Пока нет записей — добавьте первую карточку ниже.</div>')
          + `<div style="display:grid;grid-template-columns:1fr 120px;gap:6px;margin-top:8px;">`
          + `<input type="text" id="kmFamName" placeholder="Кто это / ФИО" style="padding:7px 9px;border-radius:9px;border:1px solid var(--border,#cbd5e1);background:transparent;color:inherit;" />`
          + `<input type="text" id="kmFamYears" placeholder="Годы" style="padding:7px 9px;border-radius:9px;border:1px solid var(--border,#cbd5e1);background:transparent;color:inherit;" />`
          + `</div>`
          + `<input type="text" id="kmFamNote" placeholder="Короткая история или улица города" style="width:100%;margin-top:6px;padding:7px 9px;border-radius:9px;border:1px solid var(--border,#cbd5e1);background:transparent;color:inherit;" />`
          + `<button type="button" id="kmFamAddBtn" class="btn btn-primary btn-sm" style="margin-top:8px;width:100%;">+ Добавить в историю семьи</button>`;
        card.querySelectorAll('[data-fdel]').forEach(b => b.addEventListener('click', () => {
          const a = loadFam(); a.splice(Number(b.dataset.fdel), 1); saveFam(a); paint();
        }));
        card.querySelector('#kmFamAddBtn').addEventListener('click', () => {
          const name = (card.querySelector('#kmFamName').value || '').trim();
          if (!name) return;
          const a = loadFam();
          a.push({ name, years: card.querySelector('#kmFamYears').value.trim(), note: card.querySelector('#kmFamNote').value.trim() });
          saveFam(a); paint();
        });
      };
      paint();
      host.insertAdjacentElement('afterend', card);
    }
  }

  /* =========================================================
     4. ГРУППОВЫЕ ЧАТЫ И КАНАЛЫ (chat.html)
     ========================================================= */
  function initChatChannels() {
    if (pageName() !== 'chat.html') return;
    const head = document.querySelector('.sb-top') || document.querySelector('.sidebar-head') || document.querySelector('.sb-search');
    if (!head || document.getElementById('kmChannelsOpenBtn')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'kmChannelsOpenBtn';
    btn.textContent = 'Каналы';
    btn.title = 'Групповые чаты и каналы — открыть или создать';
    btn.style.cssText = 'border:1px solid var(--border,#cbd5e1);background:rgba(47,93,80,.12);color:var(--accent,#2f5d50);border-radius:999px;padding:5px 11px;font-size:12px;font-weight:800;cursor:pointer;margin-left:auto;white-space:nowrap;flex-shrink:0;';
    const themeBtn = head.querySelector('#themeBtn');
    if (themeBtn) {
      head.insertBefore(btn, themeBtn);
    } else {
      head.appendChild(btn);
    }

    const defRooms = [
      { id: 'kraevedy', name: 'Краеведы Козлова', desc: 'Обсуждение архивных находок и старых фото' },
      { id: 'future2045', name: 'Команда будущего 2045', desc: 'Идеи благоустройства и проекты города' },
      { id: 'news', name: 'Объявления и турниры', desc: 'Викторины, встречи и новости платформы' }
    ];
    const getRooms = () => {
      try {
        const extra = JSON.parse(localStorage.getItem(CHANNELS_KEY) || '[]');
        return defRooms.concat(Array.isArray(extra) ? extra : []);
      } catch (_) { return defRooms; }
    };

    let activeRoom = null;
    const openRoomModal = async (room) => {
      activeRoom = room;
      let bd = document.getElementById('kmChanModalBd');
      if (!bd) {
        bd = document.createElement('div');
        bd.id = 'kmChanModalBd';
        bd.className = 'km97-modal-bd';
        document.body.appendChild(bd);
        bd.addEventListener('click', e => { if (e.target === bd) bd.classList.remove('open'); });
      }
      const rooms = getRooms();
      if (!room) {
        bd.innerHTML = `<div class="km97-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h3 style="margin:0;">Групповые чаты и каналы</h3>
            <button type="button" id="kmChanClose" style="border:0;background:transparent;font-size:18px;cursor:pointer;color:inherit;">✕</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
            ${rooms.map(r => `<button type="button" data-room="${esc(r.id)}" style="text-align:left;padding:10px 12px;border-radius:12px;border:1px solid var(--border,#cbd5e1);background:rgba(47,93,80,.05);color:inherit;cursor:pointer;"><div style="font-weight:800;"># ${esc(r.name)}</div><div style="font-size:12px;opacity:.75;">${esc(r.desc || '')}</div></button>`).join('')}
          </div>
          <div style="display:flex;gap:6px;">
            <input type="text" id="kmNewChanName" placeholder="Название нового канала" style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:transparent;color:inherit;" />
            <button type="button" id="kmNewChanBtn" class="btn btn-primary btn-sm">Создать</button>
          </div>
        </div>`;
        bd.querySelector('#kmChanClose').onclick = () => bd.classList.remove('open');
        bd.querySelectorAll('[data-room]').forEach(b => b.onclick = () => openRoomModal(rooms.find(x => x.id === b.dataset.room)));
        bd.querySelector('#kmNewChanBtn').onclick = () => {
          const nm = (bd.querySelector('#kmNewChanName').value || '').trim();
          if (!nm) return;
          const extra = (() => { try { return JSON.parse(localStorage.getItem(CHANNELS_KEY) || '[]'); } catch(_) { return []; } })();
          const nr = { id: 'c_' + Date.now().toString(36), name: nm, desc: 'Пользовательский канал' };
          extra.push(nr);
          localStorage.setItem(CHANNELS_KEY, JSON.stringify(extra));
          openRoomModal(nr);
        };
        bd.classList.add('open');
        return;
      }

      const did = 'room_' + room.id;
      bd.innerHTML = `<div class="km97-modal" style="max-width:520px;display:flex;flex-direction:column;height:76vh;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <button type="button" id="kmChanBack" class="btn btn-outline btn-sm">← Каналы</button>
          <strong style="flex:1;text-align:center;"># ${esc(room.name)}</strong>
          <button type="button" id="kmChanClose" style="border:0;background:transparent;font-size:18px;cursor:pointer;color:inherit;">✕</button>
        </div>
        <div id="kmChanMsgs" style="flex:1;overflow-y:auto;padding:8px;border:1px solid var(--border,#cbd5e1);border-radius:12px;display:flex;flex-direction:column;gap:8px;">Загрузка…</div>
        <form id="kmChanForm" style="display:flex;gap:8px;margin-top:10px;">
          <input type="text" id="kmChanInp" placeholder="Написать в канал…" style="flex:1;padding:9px 11px;border-radius:10px;border:1px solid var(--border,#cbd5e1);background:transparent;color:inherit;" />
          <button type="submit" class="btn btn-primary btn-sm">Отправить</button>
        </form>
      </div>`;
      bd.querySelector('#kmChanBack').onclick = () => openRoomModal(null);
      bd.querySelector('#kmChanClose').onclick = () => bd.classList.remove('open');
      bd.classList.add('open');

      const loadMsgs = async () => {
        const box = bd.querySelector('#kmChanMsgs');
        if (!box) return;
        try {
          const r = await fetch(`${SB_URL}/rest/v1/chat_messages?dialog_id=eq.${encodeURIComponent(did)}&order=created_at.asc&limit=60`, { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY } });
          const rows = r.ok ? await r.json() : [];
          box.innerHTML = rows.length
            ? rows.map(m => `<div style="padding:7px 10px;border-radius:10px;background:rgba(47,93,80,.08);"><div style="font-size:11px;font-weight:800;opacity:.75;">${esc((m.raw_meta && m.raw_meta.sender_name) || m.from_id)} • ${new Date(m.created_at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</div><div style="font-size:13.5px;margin-top:2px;">${esc(m.text)}</div></div>`).join('')
            : '<div style="text-align:center;opacity:.65;padding:24px;">Пока нет сообщений — напишите первым!</div>';
          box.scrollTop = box.scrollHeight;
        } catch (_) { box.textContent = 'Не удалось загрузить сообщения.'; }
      };
      loadMsgs();

      bd.querySelector('#kmChanForm').onsubmit = async (e) => {
        e.preventDefault();
        const inp = bd.querySelector('#kmChanInp');
        const txt = (inp.value || '').trim();
        if (!txt) return;
        inp.value = '';
        const myId = (window._kmChatState && window._kmChatState.getMyId && window._kmChatState.getMyId()) || localStorage.getItem('km_current_user_id_v1') || 'user';
        let myName = myId;
        try {
          const u = (window._kmChatState && window._kmChatState.getUsers ? window._kmChatState.getUsers() : []).find(x => String(window._kmChatState.uidOf(x)) === String(myId));
          if (u) myName = window._kmChatState.displayNameOf(u);
        } catch (_) {}
        await fetch(`${SB_URL}/rest/v1/chat_messages`, {
          method: 'POST',
          headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({
            id: 'rm_' + Date.now() + '_' + Math.random().toString(36).slice(2,6),
            dialog_id: did, from_id: myId, to_id: did, text: txt, msg_type: 'text',
            raw_meta: { sender_name: myName }, read: true, hidden_for: [], created_at: new Date().toISOString()
          })
        }).catch(() => {});
        loadMsgs();
      };
    };

    btn.addEventListener('click', () => openRoomModal(null));
  }

  /* =========================================================
     5. БЛИЦ-РЕЖИМ (30 СЕКУНД НА ВОПРОС) В ВИКТОРИНАХ
     ========================================================= */
  function initQuizBlitz() {
    let blitzOn = false;
    let timer = null;
    let secLeft = 30;
    let lastQText = '';

    const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
    const ensureBar = () => {
      const modal = document.getElementById('quizModal');
      const body = document.getElementById('quizBody');
      if (!modal || !body) return;
      if (!document.getElementById('kmBlitzToggleBtn')) {
        const hdr = document.getElementById('quizProgressTag');
        if (hdr && hdr.parentElement) {
          const tBtn = document.createElement('button');
          tBtn.type = 'button';
          tBtn.id = 'kmBlitzToggleBtn';
          tBtn.className = 'btn btn-outline btn-sm';
          tBtn.style.marginLeft = '8px';
          tBtn.textContent = 'Блиц 30с: Выкл';
          tBtn.onclick = () => {
            blitzOn = !blitzOn;
            tBtn.textContent = blitzOn ? 'Блиц 30с: Вкл' : 'Блиц 30с: Выкл';
            tBtn.classList.toggle('btn-primary', blitzOn);
            tBtn.classList.toggle('btn-outline', !blitzOn);
            const bar = document.getElementById('kmBlitzBar');
            if (bar) bar.classList.toggle('on', blitzOn);
            if (!blitzOn) stopTimer();
            else startStepTimer();
          };
          hdr.insertAdjacentElement('afterend', tBtn);
        }
      }
      if (!document.getElementById('kmBlitzBar')) {
        const bar = document.createElement('div');
        bar.id = 'kmBlitzBar';
        bar.className = 'km97-blitz-bar';
        bar.innerHTML = `<span id="kmBlitzText">Осталось: 30 сек</span><span id="kmBlitzBest" style="font-size:11.5px;opacity:.85;"></span>`;
        body.insertAdjacentElement('beforebegin', bar);
      }
    };

    const startStepTimer = () => {
      stopTimer();
      if (!blitzOn) return;
      secLeft = 30;
      const bar = document.getElementById('kmBlitzBar');
      const txt = document.getElementById('kmBlitzText');
      if (bar) bar.classList.add('on');
      if (txt) txt.textContent = `Осталось: ${secLeft} сек`;
      timer = setInterval(() => {
        const modal = document.getElementById('quizModal');
        if (!modal || modal.classList.contains('hidden')) { stopTimer(); return; }
        secLeft -= 1;
        if (txt) txt.textContent = `Осталось: ${Math.max(0, secLeft)} сек`;
        if (secLeft <= 0) {
          stopTimer();
          const next = document.querySelector('#quizBody button.quiz-next-btn, #quizBody button.btn-primary');
          if (next) next.click();
        }
      }, 1000);
    };

    setInterval(() => {
      const modal = document.getElementById('quizModal');
      if (!modal || modal.classList.contains('hidden')) { stopTimer(); return; }
      ensureBar();
      const qEl = document.querySelector('#quizBody h3, #quizBody .quiz-q');
      const qTxt = qEl ? qEl.textContent : '';
      if (blitzOn && qTxt && qTxt !== lastQText) {
        lastQText = qTxt;
        startStepTimer();
      }
    }, 500);
  }

  /* =========================================================
     8. МИНИ-АНАЛИТИКА АКТИВНОСТИ В admin.html
     ========================================================= */
  function initAdminAnalytics() {
    if (pageName() !== 'admin.html') return;
    if (document.getElementById('kmAdmAnalyticsCard')) return;
    const target = document.getElementById('admBackupLogCard') || document.getElementById('admBaEditorCard');
    if (!target) return;

    const card = document.createElement('div');
    card.id = 'kmAdmAnalyticsCard';
    card.className = 'card km97-card';
    card.innerHTML = `<h3 style="margin:0 0 10px;">Аналитика активности платформы</h3><div id="kmAdmKpiWrap" class="km97-kpi-grid"></div><div id="kmAdmChartWrap"></div>`;
    target.insertAdjacentElement('beforebegin', card);

    const render = async () => {
      let st = getSt();
      try {
        const r = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY } });
        if (r.ok) {
          const rows = await r.json();
          if (rows && rows[0] && rows[0].data) st = rows[0].data;
        }
      } catch (_) {}
      const users = Array.isArray(st.users) ? st.users : [];
      const ideas = Array.isArray(st.ideas) ? st.ideas : [];
      const mems = Array.isArray(st.memories) ? st.memories : [];
      const crafts = Array.isArray(st.crafts) ? st.crafts : [];
      const dlgs = Array.isArray(st.dialogues) ? st.dialogues : [];
      const comms = Array.isArray(st.comments) ? st.comments : [];
      const verified = users.filter(u => u && (u.verifiedBadge || u.role === 'admin' || u.role === 'city_admin' || u.role === 'teacher' || u.badge)).length;
      const quizzes = users.reduce((s, u) => s + (Array.isArray(u.quizResults) ? u.quizResults.length : 0), 0);

      const metrics = [
        ['Участники', users.length],
        ['С галочкой', verified],
        ['Карта памяти', mems.length],
        ['Идеи будущего', ideas.length],
        ['Ремёсла', crafts.length],
        ['Диалоги', dlgs.length],
        ['Комментарии', comms.length],
        ['Пройдено тестов', quizzes]
      ];
      card.querySelector('#kmAdmKpiWrap').innerHTML = metrics.map(([l, v]) => `<div class="km97-kpi"><div class="km97-kpi-num">${v}</div><div class="km97-kpi-lbl">${l}</div></div>`).join('');

      const bars = metrics.slice(0, 6);
      const maxV = Math.max(1, ...bars.map(x => x[1]));
      card.querySelector('#kmAdmChartWrap').innerHTML = `<div style="display:flex;align-items:flex-end;gap:8px;height:110px;padding:10px 4px 0;">`
        + bars.map(([l, v]) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;"><div style="font-size:11px;font-weight:800;">${v}</div><div style="width:100%;max-width:44px;height:${Math.max(6, Math.round((v / maxV) * 74))}px;border-radius:8px 8px 0 0;background:var(--accent,#2f5d50);"></div><div style="font-size:10px;opacity:.78;text-align:center;line-height:1.1;">${l}</div></div>`).join('')
        + `</div>`;
    };
    render();
  }

  function boot() {
    injectStyles();
    initIndexExtras();
    initProfileExtras();
    initChatChannels();
    initQuizBlitz();
    initAdminAnalytics();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 450));
  else setTimeout(boot, 450);
})();
