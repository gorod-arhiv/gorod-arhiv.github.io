/* =====================================================================
   Telegram-style Groups & Channels for chat.html (v102)
   - Folder tabs in sidebar: Все / Личные / Группы / Каналы
   - "+" button in .sb-top: Создать группу / Создать канал
   - 2-step Telegram wizard: avatar, name, desc, public/@username or private, members picker
   - Channel broadcast mode (admins post, users subscribe/read) & Group chat mode
   - Channel/Group info panel: copy link, members, add/remove, edit, delete
   - Fast localStorage cache + Supabase sync + 6s AbortController timeout + live polling
   ===================================================================== */
(function () {
  'use strict';

  if ((location.pathname.split('/').pop() || '').toLowerCase() !== 'chat.html') return;

  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const CHANNELS_KEY = 'km_chat_channels_v1';
  const MSG_CACHE_KEY = 'km_chan_msgs_cache_v1';
  const SUBS_KEY = 'km_chan_subs_v1';

  const DEF_ROOMS = [
    {
      id: 'news',
      kind: 'channel',
      name: 'Объявления и турниры',
      desc: 'Официальные новости, викторины, встречи и обновления платформы «Города-архивы».',
      username: 'gorod_arhiv_news',
      isPublic: true,
      members: [],
      system: true,
      color: '#2563eb'
    },
    {
      id: 'kraevedy',
      kind: 'group',
      name: 'Краеведы Козлова',
      desc: 'Обсуждение архивных находок, старых фотографий и истории улиц.',
      username: 'kraevedy_kozlov',
      isPublic: true,
      members: [],
      system: true,
      color: '#2f5d50'
    },
    {
      id: 'future2045',
      kind: 'group',
      name: 'Команда будущего 2045',
      desc: 'Идеи благоустройства, архитектуры и развития города Мичуринска.',
      username: 'future_2045',
      isPublic: true,
      members: [],
      system: true,
      color: '#b08030'
    }
  ];

  const COLORS = ['#2f5d50', '#2563eb', '#b08030', '#7c3aed', '#0d9488', '#dc2626', '#4f46e5', '#059669'];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (name) => {
    const p = String(name || 'К').trim().split(/\s+/);
    return ((p[0] || 'К')[0] + (p[1] ? p[1][0] : '')).toUpperCase();
  };
  const pickColor = (id) => {
    let h = 0;
    const s = String(id || 'x');
    for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return COLORS[Math.abs(h) % COLORS.length];
  };


  function chkColor(v) {
    if (v === 'city_admin') return '#dc2626';
    if (v === 'admin') return '#2563eb';
    if (v === 'teacher') return '#16a34a';
    if (v === 'user') return '#64748b';
    return '';
  }
  function chkLabel(v) {
    if (v === 'city_admin') return 'Красная (администрация города)';
    if (v === 'admin') return 'Синяя (официальный)';
    if (v === 'teacher') return 'Зелёная (образовательный)';
    if (v === 'user') return 'Серая (подтверждённый)';
    return 'Без галочки';
  }
  function chkSvg(v, sz) {
    const col = chkColor(v);
    if (!col) return '';
    const s = sz || 15;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${col}" style="vertical-align:middle;flex-shrink:0;" title="${esc(chkLabel(v))}"><path d="M12 2l2.39 1.75 2.94-.37 1.24 2.69 2.69 1.24-.37 2.94L22.64 12l-1.75 2.39.37 2.94-2.69 1.24-1.24 2.69-2.94-.37L12 22.64l-2.39-1.75-2.94.37-1.24-2.69-2.69-1.24.37-2.94L1.36 12l1.75-2.39-.37-2.94 2.69-1.24 1.24-2.69 2.94.37L12 2zm-1.1 14.3l6.1-6.1-1.4-1.4-4.7 4.7-2.3-2.3-1.4 1.4 3.7 3.7z"/></svg>`;
  }
  function getRoomBadge(room) {
    if (room.verifyType && chkColor(room.verifyType)) return room.verifyType;
    if (room.id === 'news') return 'admin';
    return '';
  }

  async function fetchTimeout(url, opts, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms || 6000);
    try {
      return await fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal }));
    } finally {
      clearTimeout(timer);
    }
  }

  function getMe() {
    const st = window._kmChatState;
    const myId = String((st && st.getMyId && st.getMyId()) || localStorage.getItem('km_current_user_id_v1') || 'guest');
    let myName = myId;
    let isAdmin = myId.toUpperCase().startsWith('GA-');
    try {
      const users = (st && st.getUsers && st.getUsers()) || [];
      const u = users.find(x => String(st.uidOf(x)) === myId);
      if (u) {
        myName = st.displayNameOf(u);
        const uid = String(u.userId || u.userCode || myId).toUpperCase();
        if (uid.startsWith('GA-') || ['admin', 'city_admin', 'teacher'].includes(u.role) || ['admin', 'city_admin', 'teacher'].includes(u.verifyType)) {
          isAdmin = true;
        }
      }
    } catch (_) {}
    return { myId, myName, isAdmin };
  }

  function getAllUsers() {
    try {
      const st = window._kmChatState;
      const list = (st && st.getUsers && st.getUsers()) || [];
      return list.map(u => {
        const id = String(st.uidOf(u));
        const name = String(st.displayNameOf(u) || id);
        const ava = (typeof window.KM_GET_STATUS_AVATAR === 'function' && window.KM_GET_STATUS_AVATAR(u))
          || (st.getAvatarOf ? st.getAvatarOf(u) : (u.avatar || u.avatarDataUrl || u.photo || ''));
        return { id, name, ava, raw: u };
      });
    } catch (_) { return []; }
  }

  function loadLocalRooms() {
    try {
      const arr = JSON.parse(localStorage.getItem(CHANNELS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }
  function saveLocalRooms(arr) {
    try { localStorage.setItem(CHANNELS_KEY, JSON.stringify(arr)); } catch (_) {}
  }
  function loadSubs() {
    try { return JSON.parse(localStorage.getItem(SUBS_KEY) || '{}'); } catch (_) { return {}; }
  }
  function saveSubs(map) {
    try { localStorage.setItem(SUBS_KEY, JSON.stringify(map)); } catch (_) {}
  }
  function loadMsgCache() {
    try { return JSON.parse(localStorage.getItem(MSG_CACHE_KEY) || '{}'); } catch (_) { return {}; }
  }
  function saveMsgCache(did, rows) {
    try {
      const c = loadMsgCache();
      c[did] = (Array.isArray(rows) ? rows : []).slice(-100);
      localStorage.setItem(MSG_CACHE_KEY, JSON.stringify(c));
    } catch (_) {}
  }

  function mergeAllRooms(cloudCustom, localCustom) {
    const map = new Map();
    [...(cloudCustom || []), ...(localCustom || [])].forEach(r => {
      if (r && r.id && r.name) map.set(r.id, r);
    });
    return DEF_ROOMS.concat(Array.from(map.values()));
  }

  let cachedRooms = mergeAllRooms([], loadLocalRooms());
  let currentFolder = 'all';
  let activePoll = null;
  let currentOpenRoomId = null;

  function stopPoll() {
    if (activePoll) { clearInterval(activePoll); activePoll = null; }
  }

  async function syncRoomsFromCloud() {
    try {
      const r = await fetchTimeout(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }
      }, 6000);
      if (!r.ok) return cachedRooms;
      const arr = await r.json();
      const data = arr && arr[0] && arr[0].data;
      const cloudCustom = (data && data.siteContent && Array.isArray(data.siteContent.chatChannels)) ? data.siteContent.chatChannels : [];
      const localCustom = loadLocalRooms();
      const map = new Map();
      cloudCustom.forEach(x => { if (x && x.id && x.name) map.set(x.id, x); });
      localCustom.forEach(x => { if (x && x.id && x.name && !map.has(x.id)) map.set(x.id, x); });
      const mergedCustom = Array.from(map.values());
      saveLocalRooms(mergedCustom);
      cachedRooms = DEF_ROOMS.concat(mergedCustom);
      renderSidebarRooms();
      return cachedRooms;
    } catch (_) {
      return cachedRooms;
    }
  }

  async function pushRoomsToCloud(customRooms) {
    try {
      const r = await fetchTimeout(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }
      }, 6000);
      if (!r.ok) return false;
      const arr = await r.json();
      const data = (arr && arr[0] && arr[0].data && typeof arr[0].data === 'object') ? arr[0].data : {};
      if (!data.siteContent || typeof data.siteContent !== 'object') data.siteContent = {};
      data.siteContent.chatChannels = customRooms;
      const p = await fetchTimeout(`${SB_URL}/rest/v1/archive_store?on_conflict=id`, {
        method: 'POST',
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ id: 'main', data, updated_at: new Date().toISOString() })
      }, 7000);
      return p.ok;
    } catch (_) { return false; }
  }

  function isVisibleToMe(room) {
    const me = getMe();
    if (room.system || room.isPublic !== false) return true;
    if (me.isAdmin || String(room.createdBy || '') === me.myId) return true;
    return Array.isArray(room.members) && room.members.includes(me.myId);
  }

  function isEliteUser(me) {
    return !!(me && me.isAdmin); // GA- prefix or role/verifyType in ['admin', 'city_admin', 'teacher']
  }

  function canPostInRoom(room) {
    const me = getMe();
    if (room.kind !== 'channel') return true; // Groups: everyone can chat
    return isEliteUser(me); // Channels: ONLY admin, city_admin, teacher (GA-)
  }

  function canManageRoom(room) {
    if (room.system) return false;
    const me = getMe();
    return me.isAdmin || String(room.createdBy || '') === me.myId;
  }

  function avatarNode(room, size) {
    const sz = size || 40;
    if (room.avatar) {
      return `<img src="${room.avatar}" alt="" style="width:${sz}px;height:${sz}px;border-radius:50%;object-fit:cover;flex-shrink:0;" />`;
    }
    const bg = room.color || pickColor(room.id);
    return `<div style="width:${sz}px;height:${sz}px;border-radius:50%;flex-shrink:0;background:${bg};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${Math.round(sz * 0.38)}px;">${esc(initials(room.name))}</div>`;
  }

  function injectStyles() {
    if (document.getElementById('kmTgChanCss')) return;
    const st = document.createElement('style');
    st.id = 'kmTgChanCss';
    st.textContent = `
      .km-tg-folders { display:flex; gap:5px; padding:6px 12px 8px; overflow-x:auto; scrollbar-width:none; border-bottom:1px solid var(--border); background:var(--panel); }
      .km-tg-folders::-webkit-scrollbar { display:none; }
      .km-tg-tab { flex:0 0 auto; border:1px solid var(--border); background:var(--panel-2); color:var(--ink); border-radius:999px; padding:4px 11px; font-size:12px; font-weight:700; cursor:pointer; transition:all .15s; opacity:.85; }
      .km-tg-tab:hover { opacity:1; }
      .km-tg-tab.active { background:var(--accent); border-color:var(--accent); color:#fff; opacity:1; }
      .km-tg-rooms { display:flex; flex-direction:column; border-bottom:1px solid var(--border); background:var(--panel); }
      .km-tg-room-item { display:flex; align-items:center; gap:10px; padding:9px 12px; cursor:pointer; transition:background .12s; border:0; background:transparent; width:100%; text-align:left; color:var(--ink); font-family:inherit; }
      .km-tg-room-item:hover { background:var(--accent-soft); }
      .km-tg-room-meta { flex:1; min-width:0; }
      .km-tg-room-name { font-weight:700; font-size:13.5px; color:var(--ink); display:flex; align-items:center; gap:5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .km-tg-room-sub { font-size:11.5px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:1px; }
      .km-tg-badge { font-size:10px; font-weight:800; padding:1px 5px; border-radius:5px; text-transform:uppercase; flex-shrink:0; }
      .km-tg-badge.ch { background:rgba(37,99,235,.15); color:#3b82f6; }
      .km-tg-badge.gr { background:var(--accent-soft); color:var(--accent); }
      .km-tg-menu { position:fixed; z-index:99990; background:var(--panel); color:var(--ink); border:1px solid var(--border); border-radius:14px; padding:6px; box-shadow:0 12px 32px rgba(0,0,0,.28); min-width:215px; display:none; flex-direction:column; gap:2px; }
      .km-tg-menu.open { display:flex; }
      .km-tg-menu button { display:flex; align-items:center; gap:9px; padding:9px 11px; border-radius:9px; border:0; background:transparent; color:var(--ink); font-size:13.5px; font-weight:600; cursor:pointer; text-align:left; font-family:inherit; }
      .km-tg-menu button:hover { background:var(--accent-soft); }
      .km-tg-bd { position:fixed; inset:0; z-index:99995; background:rgba(8,14,10,.62); display:none; align-items:center; justify-content:center; padding:14px; backdrop-filter:blur(3px); }
      .km-tg-bd.open { display:flex; }
      .km-tg-modal { width:100%; max-width:520px; max-height:90vh; background:var(--panel); color:var(--ink); border:1px solid var(--border); border-radius:18px; box-shadow:0 24px 64px rgba(0,0,0,.38); display:flex; flex-direction:column; overflow:hidden; }
      .km-tg-mh { display:flex; align-items:center; gap:10px; padding:12px 14px; background:var(--panel); border-bottom:1px solid var(--border); color:var(--ink); }
      .km-tg-mh strong, .km-tg-mh button { color:var(--ink); }
      .km-tg-mb { padding:14px; overflow-y:auto; flex:1; background:var(--panel); color:var(--ink); }
      .km-tg-inp { width:100%; padding:9px 11px; border-radius:10px; border:1px solid var(--border); background:var(--panel-2); color:var(--ink); font-size:13.5px; font-family:inherit; outline:none; }
      .km-tg-inp::placeholder { color:var(--muted); }
      .km-tg-inp:focus { border-color:var(--accent); }
      .km-tg-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; border-radius:10px; padding:8px 13px; font-size:13px; font-weight:700; cursor:pointer; font-family:inherit; transition:opacity .15s, background .15s; border:1px solid transparent; white-space:nowrap; }
      .km-tg-btn:hover { opacity:.9; }
      .km-tg-btn-pri { background:var(--accent); color:#fff; border-color:var(--accent); }
      .km-tg-btn-out { background:var(--panel-2); color:var(--ink); border-color:var(--border); }
      .km-tg-btn-dan { background:rgba(220,38,38,.12); color:#ef4444; border-color:rgba(220,38,38,.35); }
      .km-tg-member-row { display:flex; align-items:center; gap:9px; padding:7px 8px; border-radius:10px; cursor:pointer; color:var(--ink); }
      .km-tg-member-row:hover { background:var(--accent-soft); }
      .km-tg-msg-feed { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px; background:var(--bg); }
      .km-tg-bubble { max-width:82%; padding:8px 12px; border-radius:14px; font-size:13.5px; line-height:1.42; word-break:break-word; box-shadow:0 1px 2px rgba(0,0,0,.08); }
      .km-tg-bubble.mine { align-self:flex-end; background:var(--bubble-out); color:var(--bubble-out-ink); border-bottom-right-radius:4px; }
      .km-tg-bubble.other { align-self:flex-start; background:var(--bubble-in); color:var(--bubble-in-ink); border:1px solid var(--border); border-bottom-left-radius:4px; }
      .km-tg-form-bar { display:flex; gap:8px; padding:10px 12px; background:var(--panel); border-top:1px solid var(--border); }
      .km-tg-icon-btn { border:1px solid var(--border); background:var(--panel-2); color:var(--ink); border-radius:8px; width:34px; height:34px; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; font-size:15px; flex-shrink:0; }
      .km-tg-icon-btn:hover { background:var(--accent-soft); }
    `;
    document.head.appendChild(st);
  }

  function renderSidebarRooms() {
    const roomsWrap = document.getElementById('kmTgRoomsList');
    const contactsList = document.getElementById('contactsList');
    if (!roomsWrap) return;

    const q = ((document.getElementById('searchInput') || {}).value || '').trim().toLowerCase();
    const visible = cachedRooms.filter(r => {
      if (!isVisibleToMe(r)) return false;
      if (currentFolder === 'direct') return false;
      if (currentFolder === 'groups' && r.kind !== 'group') return false;
      if (currentFolder === 'channels' && r.kind !== 'channel') return false;
      if (q && !(`${r.name} ${r.username || ''} ${r.desc || ''}`).toLowerCase().includes(q)) return false;
      return true;
    });

    if (contactsList) {
      contactsList.style.display = (currentFolder === 'groups' || currentFolder === 'channels') ? 'none' : '';
    }

    if (!visible.length && (currentFolder === 'groups' || currentFolder === 'channels')) {
      roomsWrap.innerHTML = `<div style="padding:20px 14px;text-align:center;font-size:13px;opacity:.7;">Пока пусто.<br/>Нажмите <strong>«+»</strong> вверху, чтобы создать ${currentFolder === 'channels' ? 'канал' : 'группу'}.</div>`;
      return;
    }

    const msgCache = loadMsgCache();
    roomsWrap.innerHTML = visible.map(r => {
      const msgs = msgCache['room_' + r.id] || [];
      const last = msgs.length ? msgs[msgs.length - 1] : null;
      const sub = last ? last.text : (r.desc || (r.kind === 'channel' ? 'Канал' : 'Группа'));
      return `<button type="button" class="km-tg-room-item" data-tg-open="${esc(r.id)}">
        ${avatarNode(r, 42)}
        <div class="km-tg-room-meta">
          <div class="km-tg-room-name">
            <span class="km-tg-badge ${r.kind === 'channel' ? 'ch' : 'gr'}">${r.kind === 'channel' ? 'Канал' : 'Группа'}</span>
            <span style="overflow:hidden;text-overflow:ellipsis;">${esc(r.name)}</span>${chkSvg(getRoomBadge(r), 14)}
          </div>
          <div class="km-tg-room-sub">${esc(sub)}</div>
        </div>
      </button>`;
    }).join('');

    roomsWrap.querySelectorAll('[data-tg-open]').forEach(el => {
      el.onclick = () => {
        const room = cachedRooms.find(x => x.id === el.dataset.tgOpen);
        if (room) openRoomChat(room);
      };
    });
  }

  function compressAvatar(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const sz = 160;
          const cv = document.createElement('canvas');
          cv.width = sz; cv.height = sz;
          const ctx = cv.getContext('2d');
          const m = Math.min(img.width, img.height);
          ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, sz, sz);
          resolve(cv.toDataURL('image/webp', 0.82));
        };
        img.onerror = () => resolve('');
        img.src = reader.result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  function getBd() {
    let bd = document.getElementById('kmTgModalBd');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'kmTgModalBd';
      bd.className = 'km-tg-bd';
      document.body.appendChild(bd);
      bd.addEventListener('click', e => {
        if (e.target === bd) { stopPoll(); currentOpenRoomId = null; bd.classList.remove('open'); }
      });
    }
    return bd;
  }

  /* ================== TELEGRAM-STYLE CREATION WIZARD ================== */
  function openCreateWizard(kind, existingRoom) {
    stopPoll();
    const isEdit = !!existingRoom;
    const isChannel = (existingRoom ? existingRoom.kind : kind) === 'channel';
    const me = getMe();
    if (isChannel && !isEdit && !isEliteUser(me)) {
      alert('Создавать каналы могут только администраторы, администраторы города и преподаватели. Вы можете создать группу!');
      return;
    }
    const bd = getBd();

    const draft = {
      kind: isChannel ? 'channel' : 'group',
      name: existingRoom ? existingRoom.name : '',
      desc: existingRoom ? (existingRoom.desc || '') : '',
      username: existingRoom ? (existingRoom.username || '') : '',
      isPublic: existingRoom ? (existingRoom.isPublic !== false) : true,
      avatar: existingRoom ? (existingRoom.avatar || '') : '',
      color: existingRoom ? (existingRoom.color || pickColor(existingRoom.id)) : COLORS[Math.floor(Math.random() * COLORS.length)],
      members: existingRoom ? Array.from(new Set(existingRoom.members || [me.myId])) : [me.myId]
    };

    const renderStep1 = () => {
      bd.innerHTML = `<div class="km-tg-modal">
        <div class="km-tg-mh">
          <strong style="flex:1;font-size:15.5px;">${isEdit ? (isChannel ? 'Настройки канала' : 'Настройки группы') : (isChannel ? 'Новый канал' : 'Новая группа')}</strong>
          <button type="button" id="kmTgClose" class="km-tg-icon-btn" style="border:0;background:transparent;">✕</button>
        </div>
        <div class="km-tg-mb">
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
            <label style="cursor:pointer;position:relative;" title="Загрузить фото">
              <div id="kmTgAvaPreview">${draft.avatar ? `<img src="${draft.avatar}" style="width:68px;height:68px;border-radius:50%;object-fit:cover;" />` : `<div style="width:68px;height:68px;border-radius:50%;background:${draft.color};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:24px;">${esc(initials(draft.name || (isChannel ? 'К' : 'Г')))}</div>`}</div>
              <input type="file" id="kmTgAvaFile" accept="image/*" style="display:none;" />
            </label>
            <div style="flex:1;min-width:0;">
              <input type="text" id="kmTgName" class="km-tg-inp" value="${esc(draft.name)}" placeholder="${isChannel ? 'Название канала' : 'Название группы'}" maxlength="60" />
              <div style="font-size:11.5px;opacity:.68;margin-top:4px;">Нажмите на кружок слева, чтобы поставить фото</div>
            </div>
          </div>

          <div style="margin-bottom:12px;">
            <label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;">Описание (необязательно)</label>
            <textarea id="kmTgDesc" class="km-tg-inp" rows="2" placeholder="${isChannel ? 'О чём этот канал?' : 'Для кого и для чего эта группа?'}">${esc(draft.desc)}</textarea>
          </div>

          <div style="margin-bottom:12px;">
            <label style="display:block;font-size:12px;font-weight:700;margin-bottom:6px;">Тип доступа</label>
            <div style="display:flex;gap:8px;">
              <button type="button" id="kmTgPubBtn" class="km-tg-btn ${draft.isPublic ? 'km-tg-btn-pri' : 'km-tg-btn-out'}" style="flex:1;">Публичный</button>
              <button type="button" id="kmTgPrivBtn" class="km-tg-btn ${!draft.isPublic ? 'km-tg-btn-pri' : 'km-tg-btn-out'}" style="flex:1;">Частный</button>
            </div>
            <div style="font-size:11.5px;opacity:.7;margin-top:5px;">
              ${draft.isPublic ? 'Виден всем пользователям в списке каналов/групп.' : 'Виден только создателю, администраторам и выбранным участникам.'}
            </div>
          </div>

          ${draft.isPublic ? `
            <div style="margin-bottom:12px;">
              <label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;">Короткий адрес (@ссылка)</label>
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-weight:800;opacity:.65;">@</span>
                <input type="text" id="kmTgUser" class="km-tg-inp" value="${esc(draft.username)}" placeholder="kozlov_chat" maxlength="32" />
              </div>
            </div>
          ` : ''}

          <div style="font-size:12px;padding:9px 11px;border-radius:10px;background:rgba(47,93,80,.08);margin-bottom:14px;">
            ${isChannel ? '📢 <strong>Канал:</strong> публиковать посты могут только администраторы, администраторы города и преподаватели. Остальные участники читают и подписываются.' : '👥 <strong>Группа:</strong> писать сообщения могут все участники группы.'}
          </div>

          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" id="kmTgCancel" class="km-tg-btn km-tg-btn-out">Отмена</button>
            <button type="button" id="kmTgNext" class="km-tg-btn km-tg-btn-pri">${isEdit ? 'Далее (участники) →' : 'Далее: участники →'}</button>
          </div>
        </div>
      </div>`;

      const saveInputs = () => {
        draft.name = (bd.querySelector('#kmTgName').value || '').trim();
        draft.desc = (bd.querySelector('#kmTgDesc').value || '').trim();
        const uEl = bd.querySelector('#kmTgUser');
        if (uEl) draft.username = (uEl.value || '').trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
      };

      bd.querySelector('#kmTgClose').onclick = () => bd.classList.remove('open');
      bd.querySelector('#kmTgCancel').onclick = () => bd.classList.remove('open');
      bd.querySelector('#kmTgAvaFile').onchange = async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const uri = await compressAvatar(f);
        if (uri) {
          draft.avatar = uri;
          bd.querySelector('#kmTgAvaPreview').innerHTML = `<img src="${uri}" style="width:68px;height:68px;border-radius:50%;object-fit:cover;" />`;
        }
      };
      bd.querySelector('#kmTgPubBtn').onclick = () => { saveInputs(); draft.isPublic = true; renderStep1(); };
      bd.querySelector('#kmTgPrivBtn').onclick = () => { saveInputs(); draft.isPublic = false; renderStep1(); };
      bd.querySelector('#kmTgNext').onclick = () => {
        saveInputs();
        if (!draft.name) {
          const n = bd.querySelector('#kmTgName');
          n.focus();
          n.style.borderColor = '#dc2626';
          return;
        }
        renderStep2();
      };
      bd.classList.add('open');
    };

    const renderStep2 = () => {
      const users = getAllUsers();
      bd.innerHTML = `<div class="km-tg-modal">
        <div class="km-tg-mh">
          <button type="button" id="kmTgBack1" class="km-tg-btn km-tg-btn-out">←</button>
          <strong style="flex:1;font-size:15px;">Добавить участников</strong>
          <span id="kmTgSelCnt" style="font-size:12px;font-weight:700;opacity:.7;">${draft.members.length}</span>
          <button type="button" id="kmTgClose" class="km-tg-icon-btn" style="border:0;background:transparent;">✕</button>
        </div>
        <div class="km-tg-mb">
          <input type="search" id="kmTgUserSearch" class="km-tg-inp" placeholder="Поиск пользователей…" style="margin-bottom:10px;" />
          <div id="kmTgUsersBox" style="display:flex;flex-direction:column;gap:2px;max-height:300px;overflow-y:auto;"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:8px;">
            <span id="kmTgSaveHint" style="font-size:11.5px;opacity:.7;">Синхронизация с облаком</span>
            <button type="button" id="kmTgCreateDone" class="km-tg-btn km-tg-btn-pri">${isEdit ? 'Сохранить' : (isChannel ? 'Создать канал' : 'Создать группу')}</button>
          </div>
        </div>
      </div>`;

      const drawUsers = (q) => {
        const box = bd.querySelector('#kmTgUsersBox');
        const list = users.filter(u => !q || (`${u.name} ${u.id}`).toLowerCase().includes(q));
        if (!list.length) {
          box.innerHTML = '<div style="text-align:center;opacity:.65;padding:16px;font-size:13px;">Пользователи не найдены</div>';
          return;
        }
        box.innerHTML = list.map(u => {
          const checked = draft.members.includes(u.id);
          const avaHtml = u.ava
            ? `<img src="${u.ava}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;" />`
            : `<div style="width:36px;height:36px;border-radius:50%;background:${pickColor(u.id)};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex-shrink:0;">${esc(initials(u.name))}</div>`;
          return `<label class="km-tg-member-row">
            <input type="checkbox" data-uid="${esc(u.id)}" ${checked ? 'checked' : ''} style="width:17px;height:17px;accent-color:var(--accent,#2f5d50);" />
            ${avaHtml}
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(u.name)}</div>
              <div style="font-size:11px;opacity:.65;">${esc(u.id)}</div>
            </div>
          </label>`;
        }).join('');
        box.querySelectorAll('input[data-uid]').forEach(cb => {
          cb.onchange = () => {
            const id = cb.dataset.uid;
            if (cb.checked) { if (!draft.members.includes(id)) draft.members.push(id); }
            else draft.members = draft.members.filter(x => x !== id);
            bd.querySelector('#kmTgSelCnt').textContent = draft.members.length;
          };
        });
      };
      drawUsers('');

      bd.querySelector('#kmTgUserSearch').oninput = (e) => drawUsers((e.target.value || '').trim().toLowerCase());
      bd.querySelector('#kmTgBack1').onclick = () => renderStep1();
      bd.querySelector('#kmTgClose').onclick = () => bd.classList.remove('open');
      bd.querySelector('#kmTgCreateDone').onclick = async () => {
        const doneBtn = bd.querySelector('#kmTgCreateDone');
        const hint = bd.querySelector('#kmTgSaveHint');
        doneBtn.disabled = true;
        doneBtn.textContent = 'Сохранение…';

        const custom = loadLocalRooms();
        let targetRoom;
        if (isEdit) {
          targetRoom = Object.assign({}, existingRoom, {
            name: draft.name,
            desc: draft.desc,
            username: draft.username,
            isPublic: draft.isPublic,
            avatar: draft.avatar,
            color: draft.color,
            members: Array.from(new Set(draft.members))
          });
          const idx = custom.findIndex(x => x.id === existingRoom.id);
          if (idx !== -1) custom[idx] = targetRoom;
          else custom.push(targetRoom);
        } else {
          const rid = (isChannel ? 'ch_' : 'gr_') + Date.now().toString(36);
          targetRoom = {
            id: rid,
            kind: draft.kind,
            name: draft.name,
            desc: draft.desc,
            username: draft.username || rid,
            isPublic: draft.isPublic,
            avatar: draft.avatar,
            color: draft.color,
            members: Array.from(new Set([me.myId, ...draft.members])),
            admins: [me.myId],
            createdBy: me.myId,
            createdByName: me.myName,
            createdAt: Date.now()
          };
          custom.push(targetRoom);
        }

        saveLocalRooms(custom);
        cachedRooms = DEF_ROOMS.concat(custom);
        renderSidebarRooms();
        const ok = await pushRoomsToCloud(custom);
        if (!ok && hint) hint.textContent = 'Сохранено локально';
        openRoomChat(targetRoom);
      };
    };

    renderStep1();
  }

  /* ================== ROOM INFO PANEL ================== */
  function openRoomInfo(room) {
    stopPoll();
    const bd = getBd();
    const me = getMe();
    const canEdit = canManageRoom(room);
    const allUsers = getAllUsers();
    const subs = loadSubs();
    const isSub = !!subs[room.id];

    const memIds = Array.from(new Set([...(room.members || []), ...(room.createdBy ? [room.createdBy] : [])]));
    const memHtml = memIds.length
      ? memIds.map(id => {
          const u = allUsers.find(x => x.id === id);
          const name = u ? u.name : id;
          const isOwner = String(room.createdBy || '') === id;
          return `<div style="display:flex;align-items:center;gap:8px;padding:6px 4px;">
            ${u && u.ava ? `<img src="${u.ava}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;" />` : `<div style="width:32px;height:32px;border-radius:50%;background:${pickColor(id)};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;">${esc(initials(name))}</div>`}
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:13px;">${esc(name)}</div>
              <div style="font-size:11px;opacity:.65;">${isOwner ? 'Создатель' : 'Участник'} • ${esc(id)}</div>
            </div>
          </div>`;
        }).join('')
      : '<div style="font-size:12.5px;opacity:.68;">Публичное сообщество — открыто всем участникам платформы.</div>';

    bd.innerHTML = `<div class="km-tg-modal">
      <div class="km-tg-mh">
        <button type="button" id="kmTgInfoBack" class="km-tg-btn km-tg-btn-out">←</button>
        <strong style="flex:1;">${room.kind === 'channel' ? 'О канале' : 'О группе'}</strong>
        <button type="button" id="kmTgClose" class="km-tg-icon-btn" style="border:0;background:transparent;">✕</button>
      </div>
      <div class="km-tg-mb">
        <div style="display:flex;flex-direction:column;align-items:center;text-align:center;margin-bottom:14px;">
          ${avatarNode(room, 76)}
          <div style="font-size:18px;font-weight:800;margin-top:8px;display:flex;align-items:center;gap:6px;justify-content:center;">${esc(room.name)}${chkSvg(getRoomBadge(room), 18)}</div>
          <div style="font-size:12.5px;opacity:.72;">${room.kind === 'channel' ? 'Канал' : 'Группа'}${room.username ? ' • @' + esc(room.username) : ''} • ${room.isPublic === false ? 'Частный' : 'Публичный'}</div>
          ${room.desc ? `<div style="font-size:13.5px;margin-top:8px;opacity:.9;max-width:90%;">${esc(room.desc)}</div>` : ''}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:14px;">
          <button type="button" id="kmTgSubBtn" class="km-tg-btn ${isSub ? 'km-tg-btn-out' : 'km-tg-btn-pri'}">${isSub ? (room.kind === 'channel' ? 'Отписаться' : 'Выйти') : (room.kind === 'channel' ? 'Подписаться' : 'Вступить')}</button>
          ${room.username ? `<button type="button" id="kmTgCopyLink" class="km-tg-btn km-tg-btn-out">Копировать @${esc(room.username)}</button>` : ''}
          ${canEdit ? `<button type="button" id="kmTgEditRoom" class="km-tg-btn km-tg-btn-out">Изменить</button>` : ''}
          ${canEdit && !getRoomBadge(room) ? `<button type="button" id="kmTgVerifyReq" class="km-tg-btn km-tg-btn-out">${room.verifyStatus === 'pending' ? 'Заявка на проверке…' : 'Подать на верификацию'}</button>` : ''}
          ${canEdit ? `<button type="button" id="kmTgDelRoom" class="km-tg-btn km-tg-btn-dan">Удалить</button>` : ''}
        </div>
        ${getRoomBadge(room) ? `<div style="text-align:center;font-size:12px;color:var(--muted);margin-bottom:10px;">Статус: <strong>${esc(chkLabel(getRoomBadge(room)))}</strong></div>` : (room.verifyStatus === 'pending' ? `<div style="text-align:center;font-size:12px;color:#b08030;margin-bottom:10px;">Заявка на верификацию ожидает решения администратора.</div>` : (room.verifyStatus === 'rejected' && room.verifyReason ? `<div style="text-align:center;font-size:12px;color:#ef4444;margin-bottom:10px;">Заявка отклонена: ${esc(room.verifyReason)}</div>` : ''))}
        <div style="font-size:11.5px;font-weight:800;opacity:.65;text-transform:uppercase;margin-bottom:6px;">Участники (${memIds.length || 'все'})</div>
        <div style="display:flex;flex-direction:column;gap:2px;max-height:220px;overflow-y:auto;">${memHtml}</div>
      </div>
    </div>`;

    bd.querySelector('#kmTgInfoBack').onclick = () => openRoomChat(room);
    bd.querySelector('#kmTgClose').onclick = () => { stopPoll(); bd.classList.remove('open'); };
    bd.querySelector('#kmTgSubBtn').onclick = () => {
      const s = loadSubs();
      if (s[room.id]) delete s[room.id]; else s[room.id] = true;
      saveSubs(s);
      openRoomInfo(room);
    };
    const cp = bd.querySelector('#kmTgCopyLink');
    if (cp) cp.onclick = () => {
      try { navigator.clipboard.writeText('@' + room.username); } catch (_) {}
      cp.textContent = 'Скопировано!';
      setTimeout(() => { cp.textContent = 'Копировать @' + room.username; }, 1400);
    };
    const ed = bd.querySelector('#kmTgEditRoom');
    if (ed) ed.onclick = () => openCreateWizard(room.kind, room);
    const vr = bd.querySelector('#kmTgVerifyReq');
    if (vr) vr.onclick = async () => {
      if (room.verifyStatus === 'pending') {
        alert('Заявка на верификацию уже отправлена и ожидает проверки в панели управления.');
        return;
      }
      const note = prompt(`Подать «${room.name}» на верификацию?\nКоротко опишите, для чего это сообщество (например: официальный чат класса, краеведческий клуб):`, room.desc || '');
      if (note === null) return;
      vr.disabled = true;
      vr.textContent = 'Отправка…';
      try {
        const r = await fetchTimeout(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
          headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }
        }, 6000);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const arr = await r.json();
        const data = (arr && arr[0] && arr[0].data && typeof arr[0].data === 'object') ? arr[0].data : {};
        if (!data.siteContent || typeof data.siteContent !== 'object') data.siteContent = {};
        if (!Array.isArray(data.siteContent.channelVerifications)) data.siteContent.channelVerifications = [];
        data.siteContent.channelVerifications = data.siteContent.channelVerifications.filter(x => x.roomId !== room.id || x.status !== 'pending');
        data.siteContent.channelVerifications.unshift({
          id: 'cv_' + Date.now().toString(36),
          roomId: room.id,
          roomName: room.name,
          roomKind: room.kind,
          username: room.username || '',
          requesterId: me.myId,
          requesterName: me.myName,
          note: String(note || '').trim(),
          status: 'pending',
          createdAt: Date.now()
        });
        if (!Array.isArray(data.siteContent.chatChannels)) data.siteContent.chatChannels = [];
        const ci = data.siteContent.chatChannels.findIndex(x => x.id === room.id);
        if (ci !== -1) { data.siteContent.chatChannels[ci].verifyStatus = 'pending'; data.siteContent.chatChannels[ci].verifyReason = ''; }
        const p = await fetchTimeout(`${SB_URL}/rest/v1/archive_store?on_conflict=id`, {
          method: 'POST',
          headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ id: 'main', data, updated_at: new Date().toISOString() })
        }, 7000);
        if (!p.ok) throw new Error('HTTP ' + p.status);
        room.verifyStatus = 'pending';
        room.verifyReason = '';
        const local = loadLocalRooms();
        const li = local.findIndex(x => x.id === room.id);
        if (li !== -1) { local[li].verifyStatus = 'pending'; saveLocalRooms(local); }
        openRoomInfo(room);
      } catch (err) {
        alert('Не удалось отправить заявку: ' + (err && err.message || 'нет связи'));
        vr.disabled = false;
        vr.textContent = 'Подать на верификацию';
      }
    };
    const dl = bd.querySelector('#kmTgDelRoom');
    if (dl) dl.onclick = async () => {
      if (!confirm(`Удалить ${room.kind === 'channel' ? 'канал' : 'группу'} «${room.name}»?`)) return;
      const next = loadLocalRooms().filter(x => x.id !== room.id);
      saveLocalRooms(next);
      cachedRooms = DEF_ROOMS.concat(next);
      await pushRoomsToCloud(next);
      renderSidebarRooms();
      bd.classList.remove('open');
    };
  }

  /* ================== TELEGRAM-STYLE ROOM CHAT ================== */
  function openRoomChat(room) {
    stopPoll();
    currentOpenRoomId = room.id;
    const bd = getBd();
    const me = getMe();
    const did = 'room_' + room.id;
    const canPost = canPostInRoom(room);
    const subs = loadSubs();
    const isSub = !!subs[room.id];

    bd.innerHTML = `<div class="km-tg-modal" style="max-width:560px;height:82vh;">
      <div class="km-tg-mh" style="gap:9px;">
        <button type="button" id="kmTgChatInfo" style="display:flex;align-items:center;gap:9px;border:0;background:transparent;color:inherit;cursor:pointer;flex:1;min-width:0;text-align:left;padding:0;">
          ${avatarNode(room, 40)}
          <div style="min-width:0;">
            <div style="font-weight:800;font-size:14.5px;display:flex;align-items:center;gap:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><span style="overflow:hidden;text-overflow:ellipsis;">${esc(room.name)}</span>${chkSvg(getRoomBadge(room), 15)}</div>
            <div id="kmTgChatStatus" style="font-size:11.5px;opacity:.7;">${room.kind === 'channel' ? 'Канал' : 'Группа'} • подключение…</div>
          </div>
        </button>
        <button type="button" id="kmTgRoomMediaBtn" title="Медиа, файлы, ссылки, голосовые" class="km-tg-icon-btn" style="font-size:14px;">📎</button>
        <button type="button" id="kmTgChatRefresh" title="Обновить" class="km-tg-icon-btn">↻</button>
        <button type="button" id="kmTgClose" class="km-tg-icon-btn" style="border:0;background:transparent;">✕</button>
      </div>
      ${room.pinnedText ? `<div id="kmTgPinBar" style="padding:7px 12px;background:var(--accent-soft);border-bottom:1px solid var(--border);font-size:12.5px;display:flex;align-items:center;gap:8px;color:var(--ink);"><span>📌</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><strong>Закреплено:</strong> ${esc(room.pinnedText)}</span>${canManageRoom(room) || isEliteUser(me) ? `<button type="button" id="kmTgUnpin" class="km-tg-icon-btn" style="width:24px;height:24px;font-size:12px;" title="Открепить">✕</button>` : ''}</div>` : ''}
      <div id="kmTgFeed" class="km-tg-msg-feed"></div>
      ${canPost ? `
        <form id="kmTgForm" class="km-tg-form-bar">
          <input type="text" id="kmTgInp" class="km-tg-inp" placeholder="${room.kind === 'channel' ? 'Написать пост в канал…' : 'Сообщение…'}" autocomplete="off" />
          <button type="submit" class="km-tg-btn km-tg-btn-pri" style="white-space:nowrap;">Отправить</button>
        </form>
      ` : `
        <div class="km-tg-form-bar" style="flex-direction:column;align-items:center;gap:5px;">
          <button type="button" id="kmTgSubBarBtn" class="km-tg-btn ${isSub ? 'km-tg-btn-out' : 'km-tg-btn-pri'}" style="width:100%;max-width:280px;">${isSub ? 'Вы подписаны (отписаться)' : 'Подписаться на канал'}</button>
          <div style="font-size:11px;color:var(--muted);text-align:center;">Публиковать в каналах могут только администраторы, администраторы города и преподаватели.</div>
        </div>
      `}
    </div>`;
    bd.classList.add('open');

    bd.querySelector('#kmTgClose').onclick = () => { stopPoll(); currentOpenRoomId = null; bd.classList.remove('open'); };
    bd.querySelector('#kmTgChatInfo').onclick = () => openRoomInfo(room);

    const subBar = bd.querySelector('#kmTgSubBarBtn');
    if (subBar) {
      subBar.onclick = () => {
        const s = loadSubs();
        if (s[room.id]) delete s[room.id]; else s[room.id] = true;
        saveSubs(s);
        openRoomChat(room);
      };
    }

    const renderMsgs = (rows) => {
      const feed = bd.querySelector('#kmTgFeed');
      if (!feed) return;
      const nearBot = (feed.scrollHeight - feed.scrollTop - feed.clientHeight) < 100;
      if (!rows || !rows.length) {
        feed.innerHTML = `<div style="text-align:center;opacity:.68;padding:34px 16px;font-size:13.5px;">${room.kind === 'channel' ? 'Постов пока нет.' : 'Пока нет сообщений — начните обсуждение!'}</div>`;
        return;
      }
      feed.innerHTML = rows.map(m => {
        const isMine = String(m.from_id || '') === me.myId;
        const sName = (m.raw_meta && m.raw_meta.sender_name) || m.from_id || 'Участник';
        const tStr = m.created_at ? new Date(m.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : '';
        return `<div class="km-tg-bubble ${isMine ? 'mine' : 'other'}">
          ${room.kind !== 'channel' && !isMine ? `<div style="font-size:11px;font-weight:800;color:var(--accent,#2f5d50);margin-bottom:2px;">${esc(sName)}</div>` : ''}
          <div>${esc(m.text).replace(/@([a-zA-Zа-яА-ЯёЁ0-9_]{2,28})/g, '<span style="color:#3b82f6;font-weight:700;">@$1</span>')}</div>
          ${canManageRoom(room) || isEliteUser(me) ? `<button type="button" data-pin-msg="${esc(m.id)}" title="Закрепить сообщение" style="border:0;background:transparent;cursor:pointer;font-size:11px;opacity:.55;padding:0;margin-left:4px;">📌</button>` : ''}
          <div style="font-size:10.5px;opacity:.62;text-align:right;margin-top:3px;">${tStr}${m._local ? ' • локально' : ''}</div>
        </div>`;
      }).join('');
      feed.querySelectorAll('[data-pin-msg]').forEach(pb => {
        pb.onclick = async () => {
          const msgObj = rows.find(x => x.id === pb.dataset.pinMsg);
          if (!msgObj) return;
          room.pinnedText = String(msgObj.text || '').slice(0, 140);
          const custom = loadLocalRooms();
          const ci = custom.findIndex(x => x.id === room.id);
          if (ci !== -1) custom[ci].pinnedText = room.pinnedText;
          else custom.push(Object.assign({}, room));
          saveLocalRooms(custom);
          await pushRoomsToCloud(custom);
          openRoomChat(room);
        };
      });
      const upb = bd.querySelector('#kmTgUnpin');
      if (upb) upb.onclick = async () => {
        room.pinnedText = '';
        const custom = loadLocalRooms();
        const ci = custom.findIndex(x => x.id === room.id);
        if (ci !== -1) { custom[ci].pinnedText = ''; saveLocalRooms(custom); await pushRoomsToCloud(custom); }
        openRoomChat(room);
      };
      if (nearBot) feed.scrollTop = feed.scrollHeight;
    };

    let localRows = (loadMsgCache()[did] || []);
    renderMsgs(localRows);

    const loadMsgs = async () => {
      if (!bd.classList.contains('open') || currentOpenRoomId !== room.id) return;
      const stEl = bd.querySelector('#kmTgChatStatus');
      try {
        const r = await fetchTimeout(
          `${SB_URL}/rest/v1/chat_messages?dialog_id=eq.${encodeURIComponent(did)}&order=created_at.asc&limit=100`,
          { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY } },
          6000
        );
        if (!r.ok) {
          if (stEl) stEl.textContent = `${room.kind === 'channel' ? 'Канал' : 'Группа'} • кэш (HTTP ${r.status})`;
          return;
        }
        const rows = await r.json();
        if (Array.isArray(rows)) {
          localRows = rows;
          saveMsgCache(did, rows);
          renderMsgs(rows);
          if (stEl) stEl.textContent = `${room.kind === 'channel' ? 'Канал' : 'Группа'} • ${rows.length} сообщ. • онлайн`;
        }
      } catch (e) {
        if (stEl) stEl.textContent = `${room.kind === 'channel' ? 'Канал' : 'Группа'} • офлайн (кэш)`;
      }
    };

    const rmb = bd.querySelector('#kmTgRoomMediaBtn');
    if (rmb) rmb.onclick = () => openSharedMediaModal(did, room.name);
    bd.querySelector('#kmTgChatRefresh').onclick = () => {
      const stEl = bd.querySelector('#kmTgChatStatus');
      if (stEl) stEl.textContent = 'Обновление…';
      loadMsgs();
    };

    loadMsgs();
    activePoll = setInterval(loadMsgs, 5000);

    const form = bd.querySelector('#kmTgForm');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const inp = bd.querySelector('#kmTgInp');
        const txt = (inp.value || '').trim();
        if (!txt) return;
        inp.value = '';
        const msg = {
          id: 'rm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          dialog_id: did,
          from_id: me.myId,
          to_id: did,
          text: txt,
          msg_type: 'text',
          raw_meta: { sender_name: me.myName },
          read: true,
          hidden_for: [],
          created_at: new Date().toISOString()
        };
        localRows = localRows.concat([Object.assign({ _local: true }, msg)]);
        saveMsgCache(did, localRows);
        renderMsgs(localRows);
        const feed = bd.querySelector('#kmTgFeed');
        if (feed) feed.scrollTop = feed.scrollHeight;

        const stEl = bd.querySelector('#kmTgChatStatus');
        try {
          const resp = await fetchTimeout(`${SB_URL}/rest/v1/chat_messages`, {
            method: 'POST',
            headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
            body: JSON.stringify(msg)
          }, 6000);
          if (resp.ok || resp.status === 409) {
            loadMsgs();
            renderSidebarRooms();
          } else if (stEl) {
            stEl.textContent = `Ошибка отправки (HTTP ${resp.status})`;
          }
        } catch (_) {
          if (stEl) stEl.textContent = 'Сохранено локально (нет связи)';
        }
      };
    }
  }


  /* ================== TELEGRAM-STYLE SHARED MEDIA (6 TABS) ================== */
  const FAVS_KEY = 'km_chat_favs_v1';
  const loadFavs = () => { try { return JSON.parse(localStorage.getItem(FAVS_KEY) || '{}'); } catch (_) { return {}; } };
  const saveFavs = (o) => { try { localStorage.setItem(FAVS_KEY, JSON.stringify(o)); } catch (_) {} };

  function injectMediaCss() {
    if (document.getElementById('kmTgMediaCss')) return;
    const s = document.createElement('style');
    s.id = 'kmTgMediaCss';
    s.textContent = `
      .km-sm-tabs { display:flex; gap:6px; overflow-x:auto; padding:8px 14px 10px; scrollbar-width:none; border-bottom:1px solid var(--border); background:var(--panel); }
      .km-sm-tabs::-webkit-scrollbar { display:none; }
      .km-sm-tab { flex:0 0 auto; border:0; background:transparent; color:var(--muted); font-size:13px; font-weight:700; padding:6px 13px; border-radius:999px; cursor:pointer; font-family:inherit; transition:all .15s; white-space:nowrap; }
      .km-sm-tab:hover { color:var(--ink); background:var(--panel-2); }
      .km-sm-tab.active { background:rgba(59,130,246,.18); color:#3b82f6; }
      .km-sm-grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:5px; }
      .km-sm-thumb { position:relative; aspect-ratio:1/1; border-radius:8px; overflow:hidden; background:var(--panel-2); cursor:pointer; display:block; border:1px solid var(--border); }
      .km-sm-thumb img, .km-sm-thumb video { width:100%; height:100%; object-fit:cover; display:block; }
      .km-sm-row { display:flex; align-items:center; gap:10px; padding:9px 10px; border-radius:11px; border:1px solid var(--border); background:var(--panel-2); color:var(--ink); text-decoration:none; }
      .km-sm-row:hover { border-color:var(--accent); }
      .km-sm-empty { text-align:center; color:var(--muted); padding:34px 14px; font-size:13.5px; }
      .km-sm-sub { font-size:12px; color:var(--muted); margin-top:2px; }
    `;
    document.head.appendChild(s);
  }

  async function fetchDialogMsgs(did) {
    // 1. Try live in-memory chat cache first, then localStorage caches
    let rows = [];
    try {
      const st = window._kmChatState;
      const live = st && st.getCache && st.getCache();
      if (live && Array.isArray(live[did]) && live[did].length) rows = live[did].slice();
    } catch (_) {}
    try {
      if (!rows.length) {
        const c1 = JSON.parse(localStorage.getItem('ga_fast_chat_cache_v1') || '{}');
        if (Array.isArray(c1[did])) rows = c1[did];
      }
    } catch (_) {}
    try {
      const c2 = loadMsgCache();
      if (!rows.length && Array.isArray(c2[did])) rows = c2[did];
    } catch (_) {}
    // 2. Refresh from Supabase with timeout
    try {
      const r = await fetchTimeout(
        `${SB_URL}/rest/v1/chat_messages?dialog_id=eq.${encodeURIComponent(did)}&order=created_at.desc&limit=200`,
        { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY } },
        6000
      );
      if (r.ok) {
        const fresh = await r.json();
        if (Array.isArray(fresh) && fresh.length) rows = fresh;
      }
    } catch (_) {}
    return rows;
  }

  function extractUrls(text) {
    const m = String(text || '').match(/https?:\/\/[^\s<>"')]+/gi);
    return m || [];
  }

  function fmtDateShort(iso) {
    try { return new Date(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' }); } catch (_) { return ''; }
  }

  async function openSharedMediaModal(did, title) {
    injectMediaCss();
    if (!did) {
      alert('Сначала выберите чат или канал.');
      return;
    }
    let bd = document.getElementById('kmSmBd');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'kmSmBd';
      bd.className = 'km-tg-bd';
      document.body.appendChild(bd);
      bd.addEventListener('click', e => { if (e.target === bd) bd.classList.remove('open'); });
    }

    const tabs = [
      ['media', 'Медиа'],
      ['favs', 'Избранное'],
      ['files', 'Файлы'],
      ['links', 'Ссылки'],
      ['music', 'Музыка'],
      ['voice', 'Голосовые']
    ];
    let activeTab = 'media';
    let allRows = [];

    const draw = () => {
      const media = [], files = [], links = [], music = [], voice = [];
      const favMap = loadFavs()[did] || {};
      const favs = [];

      allRows.forEach(m => {
        const mt = String(m.msg_type || 'text').toLowerCase();
        const url = m.media_url || '';
        const name = String(m.media_name || '');
        const mime = String(m.media_mime || (m.raw_meta && m.raw_meta.mime) || '');
        if (favMap[m.id]) favs.push(m);

        if (mt === 'image' || (url && /\.(jpe?g|png|webp|gif)$/i.test(name || url))) {
          media.push(Object.assign({ _kind: 'image', _url: url }, m));
        } else if (mt === 'video' || (url && /\.(mp4|webm|mov)$/i.test(name || url))) {
          media.push(Object.assign({ _kind: 'video', _url: url }, m));
        } else if (mt === 'voice') {
          voice.push(m);
        } else if (mt === 'audio' || mime.startsWith('audio/') || (url && /\.(mp3|m4a|wav|ogg|flac)$/i.test(name || url))) {
          music.push(m);
        } else if (mt === 'file' || (url && !mime.startsWith('image/') && !mime.startsWith('video/'))) {
          files.push(m);
        }
        extractUrls(m.text).forEach(u => links.push({ url: u, text: m.text, created_at: m.created_at, id: m.id }));
      });

      const counts = { media: media.length, favs: favs.length, files: files.length, links: links.length, music: music.length, voice: voice.length };
      const totalMedia = media.length + files.length + music.length + voice.length;
      const countLbl = activeTab === 'media' ? `${media.length} медиафайлов`
        : activeTab === 'favs' ? `${favs.length} в избранном`
        : activeTab === 'files' ? `${files.length} файлов`
        : activeTab === 'links' ? `${links.length} ссылок`
        : activeTab === 'music' ? `${music.length} аудиозаписей`
        : `${voice.length} голосовых`;

      let bodyHtml = '';
      if (activeTab === 'media') {
        bodyHtml = media.length
          ? `<div class="km-sm-grid">${media.map(x => x._kind === 'video'
              ? `<a class="km-sm-thumb" href="${esc(x._url)}" target="_blank" rel="noopener"><video src="${esc(x._url)}" muted playsinline></video></a>`
              : `<a class="km-sm-thumb" href="${esc(x._url)}" target="_blank" rel="noopener"><img src="${esc(x._url)}" alt="" loading="lazy" /></a>`
            ).join('')}</div>`
          : `<div class="km-sm-empty">Фото и видео в этом чате пока нет.</div>`;
      } else if (activeTab === 'favs') {
        bodyHtml = favs.length
          ? `<div style="display:flex;flex-direction:column;gap:8px;">${favs.map(m => `<div class="km-sm-row" style="justify-content:space-between;">
              <div style="min-width:0;flex:1;">
                <div style="font-size:13.5px;word-break:break-word;">${esc(m.text || m.media_name || 'Сообщение')}</div>
                <div class="km-sm-sub">${fmtDateShort(m.created_at)}</div>
              </div>
              <button type="button" class="km-tg-icon-btn" data-unfav="${esc(m.id)}" title="Убрать из избранного">★</button>
            </div>`).join('')}</div>`
          : `<div class="km-sm-empty">В избранном пока пусто.</div>`;
      } else if (activeTab === 'files') {
        bodyHtml = files.length
          ? `<div style="display:flex;flex-direction:column;gap:8px;">${files.map(m => `<a class="km-sm-row" href="${esc(m.media_url || '#')}" target="_blank" rel="noopener" download>
              <span style="font-size:20px;">📄</span>
              <div style="min-width:0;flex:1;">
                <div style="font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(m.media_name || 'Файл')}</div>
                <div class="km-sm-sub">${fmtDateShort(m.created_at)}</div>
              </div>
            </a>`).join('')}</div>`
          : `<div class="km-sm-empty">Файлов в этом чате пока нет.</div>`;
      } else if (activeTab === 'links') {
        bodyHtml = links.length
          ? `<div style="display:flex;flex-direction:column;gap:8px;">${links.map(l => `<a class="km-sm-row" href="${esc(l.url)}" target="_blank" rel="noopener">
              <span style="font-size:18px;">🔗</span>
              <div style="min-width:0;flex:1;">
                <div style="font-weight:700;font-size:13px;color:#3b82f6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(l.url)}</div>
                <div class="km-sm-sub">${fmtDateShort(l.created_at)}</div>
              </div>
            </a>`).join('')}</div>`
          : `<div class="km-sm-empty">Ссылок в этом чате пока нет.</div>`;
      } else if (activeTab === 'music') {
        bodyHtml = music.length
          ? `<div style="display:flex;flex-direction:column;gap:8px;">${music.map(m => `<div class="km-sm-row" style="flex-direction:column;align-items:stretch;gap:6px;">
              <div style="font-weight:700;font-size:13px;">🎵 ${esc(m.media_name || 'Аудиозапись')} <span class="km-sm-sub">• ${fmtDateShort(m.created_at)}</span></div>
              ${m.media_url ? `<audio controls preload="none" src="${esc(m.media_url)}" style="width:100%;height:34px;"></audio>` : ''}
            </div>`).join('')}</div>`
          : `<div class="km-sm-empty">Музыки и аудиофайлов пока нет.</div>`;
      } else {
        bodyHtml = voice.length
          ? `<div style="display:flex;flex-direction:column;gap:8px;">${voice.map(m => `<div class="km-sm-row" style="flex-direction:column;align-items:stretch;gap:6px;">
              <div style="font-weight:700;font-size:13px;">🎤 Голосовое сообщение <span class="km-sm-sub">• ${fmtDateShort(m.created_at)}</span></div>
              ${m.media_url ? `<audio controls preload="none" src="${esc(m.media_url)}" style="width:100%;height:34px;"></audio>` : ''}
            </div>`).join('')}</div>`
          : `<div class="km-sm-empty">Голосовых сообщений пока нет.</div>`;
      }

      bd.innerHTML = `<div class="km-tg-modal" style="max-width:560px;height:80vh;">
        <div class="km-tg-mh" style="align-items:flex-start;">
          <div style="flex:1;min-width:0;">
            <strong style="display:block;font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(title || 'Вложения чата')}</strong>
            <div class="km-sm-sub">${countLbl}${totalMedia ? ` • всего ${totalMedia}` : ''}</div>
          </div>
          <button type="button" id="kmSmClose" class="km-tg-icon-btn" style="border:0;background:transparent;">✕</button>
        </div>
        <div class="km-sm-tabs">
          ${tabs.map(([id, lbl]) => `<button type="button" class="km-sm-tab${id === activeTab ? ' active' : ''}" data-sm-tab="${id}">${lbl}${counts[id] ? ` <span style="opacity:.65;font-size:11px;">${counts[id]}</span>` : ''}</button>`).join('')}
        </div>
        <div class="km-tg-mb">${bodyHtml}</div>
      </div>`;

      bd.querySelector('#kmSmClose').onclick = () => bd.classList.remove('open');
      bd.querySelectorAll('[data-sm-tab]').forEach(b => {
        b.onclick = () => { activeTab = b.dataset.smTab; draw(); };
      });
      bd.querySelectorAll('[data-unfav]').forEach(b => {
        b.onclick = () => {
          const all = loadFavs();
          if (all[did]) { delete all[did][b.dataset.unfav]; saveFavs(all); }
          draw();
        };
      });
    };

    bd.classList.add('open');
    draw();
    allRows = await fetchDialogMsgs(did);
    if (bd.classList.contains('open')) draw();
  }

  function mountHeaderMediaButton() {
    const hdr = document.getElementById('chatHeader');
    if (!hdr || document.getElementById('kmHdrMediaBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'kmHdrMediaBtn';
    btn.className = 'icon-btn';
    btn.title = 'Медиа, Избранное, Файлы, Ссылки, Музыка, Голосовые';
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>';
    const clearBtn = document.getElementById('clearDlgBtn');
    if (clearBtn) hdr.insertBefore(btn, clearBtn);
    else hdr.appendChild(btn);
    btn.onclick = () => {
      const st = window._kmChatState;
      let did = (st && st.getDialogId && st.getDialogId()) || '';
      if (!did && st && st.getMyId && st.getPeer) {
        const peer = st.getPeer();
        const myId = st.getMyId();
        if (peer && myId) {
          const pid = st.uidOf ? st.uidOf(peer) : (peer.userId || peer.id || '');
          did = st.dialogIdOf ? st.dialogIdOf(myId, pid) : [String(myId), String(pid)].sort().join('__');
        }
      }
      const title = (document.getElementById('hdrName') || {}).textContent || 'Вложения чата';
      openSharedMediaModal(did, title);
    };
  }
  window.KM_OPEN_SHARED_MEDIA = openSharedMediaModal;

  // Auto-add "Медиа • Избранное • Файлы • Ссылки • Музыка • Голосовые" button inside DM peer profile modal (#kmPeerBd)
  const peerObs = new MutationObserver(() => {
    const body = document.querySelector('#kmPeerBd .km-peer-modal, #kmPeerBd [class*="modal"]');
    if (!body || body.querySelector('#kmPeerSharedMediaBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'kmPeerSharedMediaBtn';
    btn.className = 'km-tg-btn km-tg-btn-pri';
    btn.style.cssText = 'width:100%;margin-top:10px;white-space:normal;text-align:center;';
    btn.textContent = 'Медиа • Избранное • Файлы • Ссылки • Музыка • Голосовые';
    btn.onclick = () => {
      const st = window._kmChatState;
      let did = (st && st.getDialogId && st.getDialogId()) || '';
      const peer = st && st.getPeer && st.getPeer();
      if (!did && st && peer && st.getMyId) {
        const pid = st.uidOf ? st.uidOf(peer) : (peer.userId || peer.id || '');
        did = st.dialogIdOf ? st.dialogIdOf(st.getMyId(), pid) : [String(st.getMyId()), String(pid)].sort().join('__');
      }
      const bd = document.getElementById('kmPeerBd');
      if (bd) bd.classList.remove('open');
      const title = (document.getElementById('hdrName') || {}).textContent || 'Вложения чата';
      openSharedMediaModal(did, title);
    };
    body.appendChild(btn);
  });
  setTimeout(() => {
    const target = document.getElementById('kmPeerBd') || document.body;
    peerObs.observe(target, { childList: true, subtree: true, attributes: true });
  }, 500);


  function init() {
    injectStyles();

    // Hide old extras-v97 button if it appeared
    const oldBtn = document.getElementById('kmChannelsOpenBtn');
    if (oldBtn) oldBtn.remove();

    const sbTop = document.querySelector('.sb-top');
    const sbSearch = document.querySelector('.sb-search');
    const contactsList = document.getElementById('contactsList');
    if (!sbTop || !contactsList) return;

    // 1. Add Telegram-style "+" compose button in .sb-top
    if (!document.getElementById('kmTgComposeBtn')) {
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.id = 'kmTgComposeBtn';
      plus.className = 'icon-btn';
      plus.title = 'Создать группу или канал';
      plus.setAttribute('aria-label', 'Создать группу или канал');
      plus.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
      plus.style.marginLeft = 'auto';
      const themeBtn = sbTop.querySelector('#themeBtn');
      if (themeBtn) sbTop.insertBefore(plus, themeBtn);
      else sbTop.appendChild(plus);

      const menu = document.createElement('div');
      menu.id = 'kmTgComposeMenu';
      menu.className = 'km-tg-menu';
      menu.innerHTML = `
        <button type="button" id="kmTgNewGroup"><span>👥</span><span>Создать группу</span></button>
        <button type="button" id="kmTgNewChannel"><span>📢</span><span>Создать канал</span></button>
      `;
      document.body.appendChild(menu);

      plus.onclick = (e) => {
        e.stopPropagation();
        const chItem = menu.querySelector('#kmTgNewChannel');
        if (chItem) chItem.style.display = isEliteUser(getMe()) ? 'flex' : 'none';
        const r = plus.getBoundingClientRect();
        menu.style.top = (r.bottom + 6) + 'px';
        menu.style.left = Math.max(10, Math.min(window.innerWidth - 220, r.right - 210)) + 'px';
        menu.classList.toggle('open');
      };
      document.addEventListener('click', () => menu.classList.remove('open'));
      menu.querySelector('#kmTgNewGroup').onclick = () => { menu.classList.remove('open'); openCreateWizard('group'); };
      menu.querySelector('#kmTgNewChannel').onclick = () => { menu.classList.remove('open'); openCreateWizard('channel'); };
    }

    // 2. Add Telegram-style folder tabs under search bar
    if (sbSearch && !document.getElementById('kmTgFolders')) {
      const tabs = document.createElement('div');
      tabs.id = 'kmTgFolders';
      tabs.className = 'km-tg-folders';
      tabs.innerHTML = [
        ['all', 'Все'],
        ['direct', 'Личные'],
        ['groups', 'Группы'],
        ['channels', 'Каналы']
      ].map(([id, lbl]) => `<button type="button" class="km-tg-tab${id === currentFolder ? ' active' : ''}" data-folder="${id}">${lbl}</button>`).join('');
      sbSearch.insertAdjacentElement('afterend', tabs);

      tabs.querySelectorAll('.km-tg-tab').forEach(b => {
        b.onclick = () => {
          currentFolder = b.dataset.folder;
          tabs.querySelectorAll('.km-tg-tab').forEach(x => x.classList.toggle('active', x === b));
          renderSidebarRooms();
        };
      });
    }

    // 3. Add rooms container right above #contactsList
    if (!document.getElementById('kmTgRoomsList')) {
      const wrap = document.createElement('div');
      wrap.id = 'kmTgRoomsList';
      wrap.className = 'km-tg-rooms';
      contactsList.insertAdjacentElement('beforebegin', wrap);
    }

    const searchInp = document.getElementById('searchInput');
    if (searchInp) searchInp.addEventListener('input', renderSidebarRooms);

    // Sync chat.html theme with site-wide km_theme_v1 / kozlov_theme
    const syncGlobalTheme = () => {
      const isDark = document.body.classList.contains('dark');
      try {
        localStorage.setItem('ga_fast_chat_theme_v1', isDark ? 'dark' : 'light');
        localStorage.setItem('km_theme_v1', isDark ? 'dark' : 'light');
        localStorage.setItem('kozlov_theme', isDark ? 'dark' : 'light');
      } catch (_) {}
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    };
    const savedSiteTheme = localStorage.getItem('kozlov_theme') || localStorage.getItem('km_theme_v1') || localStorage.getItem('ga_fast_chat_theme_v1') || 'light';
    if (savedSiteTheme === 'dark') document.body.classList.add('dark');
    else if (savedSiteTheme === 'light') document.body.classList.remove('dark');
    syncGlobalTheme();
    new MutationObserver(syncGlobalTheme).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    mountHeaderMediaButton();
    renderSidebarRooms();
    syncRoomsFromCloud();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(init, 250));
  } else {
    setTimeout(init, 250);
  }
})();
