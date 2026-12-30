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

  function canPostInRoom(room) {
    const me = getMe();
    if (room.kind !== 'channel') return true; // Groups: everyone can chat
    if (me.isAdmin || String(room.createdBy || '') === me.myId) return true;
    return Array.isArray(room.admins) && room.admins.includes(me.myId);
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
      .km-tg-folders { display:flex; gap:5px; padding:6px 12px 8px; overflow-x:auto; scrollbar-width:none; border-bottom:1px solid var(--border,rgba(0,0,0,.08)); }
      .km-tg-folders::-webkit-scrollbar { display:none; }
      .km-tg-tab { flex:0 0 auto; border:1px solid var(--border,rgba(47,93,80,.2)); background:transparent; color:inherit; border-radius:999px; padding:4px 10px; font-size:12px; font-weight:700; cursor:pointer; transition:all .15s; opacity:.8; }
      .km-tg-tab.active { background:var(--accent,#2f5d50); border-color:var(--accent,#2f5d50); color:#fff; opacity:1; }
      .km-tg-rooms { display:flex; flex-direction:column; border-bottom:1px solid var(--border,rgba(0,0,0,.08)); }
      .km-tg-room-item { display:flex; align-items:center; gap:10px; padding:9px 12px; cursor:pointer; transition:background .12s; border:0; background:transparent; width:100%; text-align:left; color:inherit; font-family:inherit; }
      .km-tg-room-item:hover { background:rgba(47,93,80,.08); }
      .km-tg-room-meta { flex:1; min-width:0; }
      .km-tg-room-name { font-weight:700; font-size:13.5px; display:flex; align-items:center; gap:5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .km-tg-room-sub { font-size:11.5px; opacity:.7; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:1px; }
      .km-tg-badge { font-size:10px; font-weight:800; padding:1px 5px; border-radius:5px; text-transform:uppercase; flex-shrink:0; }
      .km-tg-badge.ch { background:rgba(37,99,235,.14); color:#1d4ed8; }
      .km-tg-badge.gr { background:rgba(47,93,80,.14); color:#2f5d50; }
      .km-tg-menu { position:fixed; z-index:99990; background:var(--surface,#fff); color:var(--ink,#1e293b); border:1px solid var(--border,#cbd5e1); border-radius:14px; padding:6px; box-shadow:0 12px 32px rgba(0,0,0,.18); min-width:210px; display:none; flex-direction:column; gap:2px; }
      .km-tg-menu.open { display:flex; }
      .km-tg-menu button { display:flex; align-items:center; gap:9px; padding:9px 11px; border-radius:9px; border:0; background:transparent; color:inherit; font-size:13.5px; font-weight:600; cursor:pointer; text-align:left; font-family:inherit; }
      .km-tg-menu button:hover { background:rgba(47,93,80,.1); }
      .km-tg-bd { position:fixed; inset:0; z-index:99995; background:rgba(15,23,42,.55); display:none; align-items:center; justify-content:center; padding:14px; backdrop-filter:blur(2px); }
      .km-tg-bd.open { display:flex; }
      .km-tg-modal { width:100%; max-width:500px; max-height:90vh; background:var(--surface,#fff); color:var(--ink,#1e293b); border:1px solid var(--border,#cbd5e1); border-radius:18px; box-shadow:0 24px 60px rgba(0,0,0,.28); display:flex; flex-direction:column; overflow:hidden; }
      .km-tg-mh { display:flex; align-items:center; gap:10px; padding:12px 14px; border-bottom:1px solid var(--border,rgba(0,0,0,.08)); }
      .km-tg-mb { padding:14px; overflow-y:auto; flex:1; }
      .km-tg-inp { width:100%; padding:9px 11px; border-radius:10px; border:1px solid var(--border,#cbd5e1); background:transparent; color:inherit; font-size:13.5px; font-family:inherit; }
      .km-tg-member-row { display:flex; align-items:center; gap:9px; padding:7px 8px; border-radius:10px; cursor:pointer; }
      .km-tg-member-row:hover { background:rgba(47,93,80,.07); }
      .km-tg-msg-feed { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px; background:rgba(47,93,80,.03); }
      .km-tg-bubble { max-width:82%; padding:8px 11px; border-radius:13px; font-size:13.5px; line-height:1.4; word-break:break-word; }
      .km-tg-bubble.mine { align-self:flex-end; background:rgba(47,93,80,.18); border-bottom-right-radius:4px; }
      .km-tg-bubble.other { align-self:flex-start; background:var(--surface,#fff); border:1px solid var(--border,rgba(0,0,0,.08)); border-bottom-left-radius:4px; }
      body.dark-theme .km-tg-modal, body.dark-theme .km-tg-menu { background:#18241f; border-color:rgba(255,255,255,.12); color:#ecf3ee; }
      body.dark-theme .km-tg-bubble.other { background:#203029; border-color:rgba(255,255,255,.1); }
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
            <span style="overflow:hidden;text-overflow:ellipsis;">${esc(r.name)}</span>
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
          <button type="button" id="kmTgClose" style="border:0;background:transparent;font-size:20px;cursor:pointer;color:inherit;">✕</button>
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
              <button type="button" id="kmTgPubBtn" class="btn btn-sm ${draft.isPublic ? 'btn-primary' : 'btn-outline'}" style="flex:1;">Публичный</button>
              <button type="button" id="kmTgPrivBtn" class="btn btn-sm ${!draft.isPublic ? 'btn-primary' : 'btn-outline'}" style="flex:1;">Частный</button>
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
            ${isChannel ? '📢 <strong>Канал:</strong> публиковать посты могут создатель и администраторы. Остальные участники читают и подписываются.' : '👥 <strong>Группа:</strong> писать сообщения могут все участники группы.'}
          </div>

          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" id="kmTgCancel" class="btn btn-outline btn-sm">Отмена</button>
            <button type="button" id="kmTgNext" class="btn btn-primary btn-sm">${isEdit ? 'Далее (участники) →' : 'Далее: участники →'}</button>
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
          <button type="button" id="kmTgBack1" class="btn btn-outline btn-sm">←</button>
          <strong style="flex:1;font-size:15px;">Добавить участников</strong>
          <span id="kmTgSelCnt" style="font-size:12px;font-weight:700;opacity:.7;">${draft.members.length}</span>
          <button type="button" id="kmTgClose" style="border:0;background:transparent;font-size:20px;cursor:pointer;color:inherit;">✕</button>
        </div>
        <div class="km-tg-mb">
          <input type="search" id="kmTgUserSearch" class="km-tg-inp" placeholder="Поиск пользователей…" style="margin-bottom:10px;" />
          <div id="kmTgUsersBox" style="display:flex;flex-direction:column;gap:2px;max-height:300px;overflow-y:auto;"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:8px;">
            <span id="kmTgSaveHint" style="font-size:11.5px;opacity:.7;">Синхронизация с облаком</span>
            <button type="button" id="kmTgCreateDone" class="btn btn-primary btn-sm">${isEdit ? 'Сохранить' : (isChannel ? 'Создать канал' : 'Создать группу')}</button>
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
        <button type="button" id="kmTgInfoBack" class="btn btn-outline btn-sm">←</button>
        <strong style="flex:1;">${room.kind === 'channel' ? 'О канале' : 'О группе'}</strong>
        <button type="button" id="kmTgClose" style="border:0;background:transparent;font-size:20px;cursor:pointer;color:inherit;">✕</button>
      </div>
      <div class="km-tg-mb">
        <div style="display:flex;flex-direction:column;align-items:center;text-align:center;margin-bottom:14px;">
          ${avatarNode(room, 76)}
          <div style="font-size:18px;font-weight:800;margin-top:8px;">${esc(room.name)}</div>
          <div style="font-size:12.5px;opacity:.72;">${room.kind === 'channel' ? 'Канал' : 'Группа'}${room.username ? ' • @' + esc(room.username) : ''} • ${room.isPublic === false ? 'Частный' : 'Публичный'}</div>
          ${room.desc ? `<div style="font-size:13.5px;margin-top:8px;opacity:.9;max-width:90%;">${esc(room.desc)}</div>` : ''}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:14px;">
          <button type="button" id="kmTgSubBtn" class="btn btn-sm ${isSub ? 'btn-outline' : 'btn-primary'}">${isSub ? (room.kind === 'channel' ? 'Отписаться' : 'Выйти') : (room.kind === 'channel' ? 'Подписаться' : 'Вступить')}</button>
          ${room.username ? `<button type="button" id="kmTgCopyLink" class="btn btn-outline btn-sm">Копировать @${esc(room.username)}</button>` : ''}
          ${canEdit ? `<button type="button" id="kmTgEditRoom" class="btn btn-outline btn-sm">Изменить</button>` : ''}
          ${canEdit ? `<button type="button" id="kmTgDelRoom" class="btn btn-danger btn-sm">Удалить</button>` : ''}
        </div>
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
            <div style="font-weight:800;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(room.name)}</div>
            <div id="kmTgChatStatus" style="font-size:11.5px;opacity:.7;">${room.kind === 'channel' ? 'Канал' : 'Группа'} • подключение…</div>
          </div>
        </button>
        <button type="button" id="kmTgChatRefresh" title="Обновить" style="border:1px solid var(--border,#cbd5e1);background:transparent;border-radius:8px;padding:4px 8px;cursor:pointer;color:inherit;">↻</button>
        <button type="button" id="kmTgClose" style="border:0;background:transparent;font-size:20px;cursor:pointer;color:inherit;">✕</button>
      </div>
      <div id="kmTgFeed" class="km-tg-msg-feed"></div>
      ${canPost ? `
        <form id="kmTgForm" style="display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--border,rgba(0,0,0,.08));">
          <input type="text" id="kmTgInp" class="km-tg-inp" placeholder="${room.kind === 'channel' ? 'Написать пост в канал…' : 'Сообщение…'}" autocomplete="off" />
          <button type="submit" class="btn btn-primary btn-sm" style="white-space:nowrap;">Отправить</button>
        </form>
      ` : `
        <div style="padding:10px 12px;border-top:1px solid var(--border,rgba(0,0,0,.08));display:flex;align-items:center;justify-content:center;">
          <button type="button" id="kmTgSubBarBtn" class="btn ${isSub ? 'btn-outline' : 'btn-primary'} btn-sm" style="width:100%;max-width:260px;">${isSub ? 'Вы подписаны (отписаться)' : 'Подписаться на канал'}</button>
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
          <div>${esc(m.text)}</div>
          <div style="font-size:10.5px;opacity:.62;text-align:right;margin-top:3px;">${tStr}${m._local ? ' • локально' : ''}</div>
        </div>`;
      }).join('');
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

    renderSidebarRooms();
    syncRoomsFromCloud();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(init, 250));
  } else {
    setTimeout(init, 250);
  }
})();
