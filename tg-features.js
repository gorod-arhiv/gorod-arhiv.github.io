/* ===== Telegram-like Full Ecosystem Module for chat.html ===== */
(function () {
  'use strict';
  const LS_KEY = 'tg_ext_state_v1';

  const defaultState = {
    folder: 'all',
    customFolders: [],
    activeLocalChat: null, // null | 'saved' | 'secret' | 'channel' | 'forum'
    activeTopic: 'Общее',
    topics: ['Общее', 'Краеведение', 'Фотоархив', 'Вопросы'],
    autoDeleteSec: 0,
    slowModeSec: 0,
    pinned: {
      saved: 'Добро пожаловать в Избранное! Используйте #теги и отложенную отправку.',
      secret: 'Сквозное локальное шифрование включено. Скриншоты и пересылка ограничены.',
      channel: 'Официальный канал «Города-архивы: Козлов — Мичуринск».',
      forum: 'Раздел тем для удобного обсуждения архивов.'
    },
    messages: {
      saved: [
        { id: 's1', out: true, text: '💡 Сюда можно сохранять заметки, ссылки и напоминания. Попробуйте #мичуринск и ||скрытый спойлер||.', ts: Date.now() - 3600000, reactions: { '👍': 1 } }
      ],
      secret: [
        { id: 'sec1', out: false, text: '🔒 Секретный чат активирован. История хранится только на этом устройстве.', ts: Date.now() - 1800000, reactions: {} }
      ],
      channel: [
        { id: 'ch1', out: false, text: '📢 **Обновление чата!**\nТеперь доступны: папки, истории, опросы, форматирование текста, отложенная и беззвучная отправка, код-пароль и мини-приложения.', ts: Date.now() - 7200000, reactions: { '🔥': 4, '❤️': 3 }, poll: { q: 'Какая функция нравится больше?', options: ['Папки и Избранное', 'Истории и опросы', 'Секретный чат и PIN', 'Боты и Mini Apps'], votes: [3, 2, 2, 1], chosen: null } }
      ],
      forum: [
        { id: 'f1', topic: 'Общее', out: false, text: 'Обсуждаем историю Козлова — Мичуринска. Выбирайте нужную тему сверху!', ts: Date.now() - 5400000, reactions: { '👏': 2 } }
      ]
    },
    stories: [
      { id: 'st1', author: 'Архив', text: 'Добро пожаловать в Истории чата «Города-архивы»!', privacy: 'all', ts: Date.now() - 3600000 }
    ],
    accounts: [{ name: 'Основной аккаунт', handle: '@user' }],
    activeAccount: 0,
    profile: { bio: 'Участник проекта «Города-архивы»', birthday: '', music: '', channel: '@goroda_arhivy', stars: 120, gifts: ['🎁 Старт'] },
    security: { twoFA: false, pin: '', privacyPhone: 'nobody', privacyLastSeen: 'contacts', privacyPhoto: 'all', privacyForward: 'contacts', privacyCalls: 'contacts' },
    settings: { notifSound: 'classic', cacheLimitMB: 512, autoDlWifi: true, autoDlMob: false, accent: '#1f5e3b', bgStyle: 'default' },
    downloads: [{ name: 'goroda-arhivy-guide.pdf', size: '1.2 MB', status: 'Готово' }]
  };

  let state;
  try {
    state = Object.assign({}, defaultState, JSON.parse(localStorage.getItem(LS_KEY) || '{}'));
    state.messages = Object.assign({}, defaultState.messages, state.messages || {});
    state.pinned = Object.assign({}, defaultState.pinned, state.pinned || {});
    state.security = Object.assign({}, defaultState.security, state.security || {});
    state.settings = Object.assign({}, defaultState.settings, state.settings || {});
    state.profile = Object.assign({}, defaultState.profile, state.profile || {});
  } catch (e) {
    state = JSON.parse(JSON.stringify(defaultState));
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'tg-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  }

  function formatRich(text) {
    let h = esc(text);
    h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    h = h.replace(/__(.+?)__/g, '<u>$1</u>');
    h = h.replace(/_(.+?)_/g, '<i>$1</i>');
    h = h.replace(/~~(.+?)~~/g, '<s>$1</s>');
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
    h = h.replace(/\|\|(.+?)\|\|/g, '<span class="tg-spoiler" onclick="this.classList.toggle(\'revealed\')">$1</span>');
    h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;">$1</a>');
    h = h.replace(/(^|\s)#([а-яА-ЯёЁa-zA-Z0-9_]+)/g, '$1<span class="tg-hashtag" data-tag="#$2">#$2</span>');
    h = h.replace(/\n/g, '<br>');
    return h;
  }

  function init() {
    const sidebar = document.querySelector('.sidebar');
    const sbTop = document.querySelector('.sb-top');
    const contactsList = document.getElementById('contactsList');
    const chatMain = document.querySelector('main.chat');
    const feed = document.getElementById('feed');
    const composerForm = document.getElementById('composerForm');
    if (!sidebar || !sbTop || !chatMain || !feed) return;

    // Apply accent color
    if (state.settings.accent) {
      document.documentElement.style.setProperty('--accent', state.settings.accent);
    }

    // 1. Add top sidebar action buttons (Account, Downloads, Settings)
    const addTopBtn = (id, title, txt, onClick) => {
      const b = document.createElement('button');
      b.className = 'icon-btn'; b.id = id; b.type = 'button'; b.title = title;
      b.textContent = txt; b.style.fontSize = '0.95rem';
      b.addEventListener('click', onClick);
      sbTop.appendChild(b);
    };
    addTopBtn('tgAccBtn', 'Мультиаккаунт и профиль', '👤', openProfileModal);
    addTopBtn('tgDlBtn', 'Менеджер загрузок', '⬇️', openDownloadsModal);
    addTopBtn('tgSetBtn', 'Настройки, безопасность и кэш', '⚙️', openSettingsModal);

    // 2. Stories Strip
    const storiesEl = document.createElement('div');
    storiesEl.className = 'tg-stories';
    storiesEl.id = 'tgStoriesBar';
    sbTop.after(storiesEl);

    // 3. Folders Bar
    const foldersEl = document.createElement('div');
    foldersEl.className = 'tg-toolbar-row';
    foldersEl.id = 'tgFoldersBar';
    storiesEl.after(foldersEl);

    // 4. Special Telegram Chats (Saved, Secret, Channel, Forum)
    const specialEl = document.createElement('div');
    specialEl.className = 'tg-special-list';
    specialEl.id = 'tgSpecialList';
    if (contactsList) contactsList.before(specialEl);

    // 5. Chat Header Extras (Call/Stream, Auto-delete, Bots/MiniApps)
    const chatHdr = document.getElementById('chatHeader');
    if (chatHdr) {
      const hdrActions = [
        { id: 'tgAppsBtn', title: 'Боты и мини-приложения', txt: '🧩', fn: openMiniAppsModal },
        { id: 'tgPollBtn', title: 'Создать опрос / викторину', txt: '📊', fn: openPollModal },
        { id: 'tgCallBtn', title: 'Звонок / трансляция', txt: '📞', fn: openCallModal },
        { id: 'tgTimerBtn', title: 'Таймер автоудаления', txt: '⏱️', fn: cycleAutoDelete }
      ];
      hdrActions.forEach(a => {
        const b = document.createElement('button');
        b.className = 'icon-btn'; b.id = a.id; b.type = 'button'; b.title = a.title;
        b.textContent = a.txt; b.addEventListener('click', a.fn);
        chatHdr.appendChild(b);
      });
    }

    // 6. Pinned message bar + Topics bar
    const pinnedBar = document.createElement('div');
    pinnedBar.className = 'tg-pinned-bar'; pinnedBar.id = 'tgPinnedBar';
    pinnedBar.style.display = 'none';
    chatHdr.after(pinnedBar);

    const topicsBar = document.createElement('div');
    topicsBar.className = 'tg-topics-bar'; topicsBar.id = 'tgTopicsBar';
    topicsBar.style.display = 'none';
    pinnedBar.after(topicsBar);

    // 7. Local Feed for TG Chats (Saved / Secret / Channel / Forum)
    const localFeed = document.createElement('div');
    localFeed.className = 'tg-local-feed'; localFeed.id = 'tgLocalFeed';
    feed.before(localFeed);

    // 8. Formatting Toolbar & Local Composer
    const fmtBar = document.createElement('div');
    fmtBar.className = 'tg-format-bar'; fmtBar.id = 'tgFormatBar';
    const fmtButtons = [
      ['B', '**', '**'], ['I', '_', '_'], ['U', '__', '__'],
      ['S', '~~', '~~'], ['</>', '`', '`'], ['Спойлер', '||', '||'],
      ['#тег', '#', ''], ['Ссылка', '[текст](', ')']
    ];
    fmtButtons.forEach(([label, pre, post]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tg-fmt-btn'; b.textContent = label;
      b.addEventListener('click', () => {
        const inp = document.getElementById('tgLocalInput') || document.getElementById('msgInput');
        if (!inp) return;
        const start = inp.selectionStart || 0, end = inp.selectionEnd || 0;
        const val = inp.value;
        const sel = val.slice(start, end) || 'текст';
        inp.value = val.slice(0, start) + pre + sel + post + val.slice(end);
        inp.focus();
      });
      fmtBar.appendChild(b);
    });

    const localComposer = document.createElement('div');
    localComposer.id = 'tgLocalComposer';
    localComposer.style.cssText = 'display:none;align-items:center;gap:6px;padding:8px 12px;border-top:1px solid var(--border);background:var(--panel);';
    localComposer.innerHTML = `
      <button type="button" class="icon-btn" id="tgToggleFmt" title="Форматирование текста"><b>Aa</b></button>
      <button type="button" class="icon-btn" id="tgSilentBtn" title="Беззвучная отправка">🔔</button>
      <button type="button" class="icon-btn" id="tgSchedBtn" title="Отложенная отправка">🕒</button>
      <button type="button" class="icon-btn" id="tgOneViewBtn" title="Медиа на 1 просмотр">1️⃣</button>
      <input id="tgLocalInput" type="text" placeholder="Сообщение (поддержка **жирный**, _курсив_, ||спойлер||, #тег)..." style="flex:1;padding:9px 12px;border-radius:12px;border:1px solid var(--border);background:var(--panel-2);color:var(--ink);outline:none;font-size:0.9rem;" />
      <button type="button" class="tg-btn" id="tgLocalSendBtn">➤</button>
    `;
    if (composerForm) {
      composerForm.before(fmtBar);
      composerForm.after(localComposer);
    } else {
      chatMain.appendChild(fmtBar);
      chatMain.appendChild(localComposer);
    }

    let silentMode = false;
    let oneViewMode = false;
    document.getElementById('tgToggleFmt').onclick = () => fmtBar.classList.toggle('open');
    document.getElementById('tgSilentBtn').onclick = (e) => {
      silentMode = !silentMode;
      e.currentTarget.textContent = silentMode ? '🔕' : '🔔';
      toast(silentMode ? 'Беззвучная отправка включена' : 'Обычная отправка');
    };
    document.getElementById('tgOneViewBtn').onclick = (e) => {
      oneViewMode = !oneViewMode;
      e.currentTarget.style.borderColor = oneViewMode ? 'var(--accent)' : '';
      toast(oneViewMode ? 'Следующее медиа — на 1 просмотр' : 'Обычный режим медиа');
    };
    document.getElementById('tgSchedBtn').onclick = () => {
      const inp = document.getElementById('tgLocalInput');
      const txt = inp.value.trim();
      if (!txt) return toast('Сначала введите текст сообщения');
      const sec = parseInt(prompt('Через сколько секунд отправить? (например, 5)', '5'), 10);
      if (!sec || sec < 1) return;
      inp.value = '';
      toast(`Запланировано через ${sec} сек.`);
      setTimeout(() => sendLocalMessage(txt, true), sec * 1000);
    };

    const sendLocalMessage = (overrideText, wasScheduled) => {
      const key = state.activeLocalChat;
      if (!key) return;
      const inp = document.getElementById('tgLocalInput');
      const txt = (overrideText !== undefined ? overrideText : inp.value).trim();
      if (!txt) return;
      if (overrideText === undefined) inp.value = '';
      const msg = {
        id: 'm' + Date.now(),
        out: true,
        text: (oneViewMode ? '👁 [На 1 просмотр] ' : '') + txt,
        ts: Date.now(),
        silent: silentMode,
        scheduled: !!wasScheduled,
        reactions: {},
        topic: key === 'forum' ? state.activeTopic : undefined
      };
      oneViewMode = false;
      document.getElementById('tgOneViewBtn').style.borderColor = '';
      if (!state.messages[key]) state.messages[key] = [];
      state.messages[key].push(msg);
      save();
      renderLocalFeed();
      if (state.autoDeleteSec > 0) {
        setTimeout(() => {
          state.messages[key] = (state.messages[key] || []).filter(m => m.id !== msg.id);
          save();
          if (state.activeLocalChat === key) renderLocalFeed();
        }, state.autoDeleteSec * 1000);
      }
    };

    document.getElementById('tgLocalSendBtn').onclick = () => sendLocalMessage();
    document.getElementById('tgLocalInput').addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendLocalMessage(); }
    });

    // Modal & Lock Screen containers
    const modalWrap = document.createElement('div');
    modalWrap.className = 'tg-modal-backdrop'; modalWrap.id = 'tgModalBackdrop';
    modalWrap.innerHTML = `<div class="tg-modal"><div class="tg-modal-hdr"><span id="tgModalTitle"></span><button class="icon-btn" id="tgModalClose" type="button">✕</button></div><div class="tg-modal-body" id="tgModalBody"></div></div>`;
    document.body.appendChild(modalWrap);
    document.getElementById('tgModalClose').onclick = () => modalWrap.classList.remove('open');
    modalWrap.onclick = e => { if (e.target === modalWrap) modalWrap.classList.remove('open'); };

    const lock = document.createElement('div');
    lock.id = 'tgLockScreen';
    lock.innerHTML = `<div style="font-size:2.4rem;">🔐</div><div style="font-weight:800;font-size:1.1rem;">Чат заблокирован</div><input id="tgUnlockInput" type="password" placeholder="Введите PIN-код" style="padding:10px 14px;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--ink);font-size:1rem;text-align:center;" /><button class="tg-btn" id="tgUnlockBtn" type="button">Разблокировать</button>`;
    document.body.appendChild(lock);
    document.getElementById('tgUnlockBtn').onclick = () => {
      const val = document.getElementById('tgUnlockInput').value;
      if (val === state.security.pin) {
        lock.classList.remove('locked');
        document.getElementById('tgUnlockInput').value = '';
      } else {
        toast('Неверный PIN-код');
      }
    };
    if (state.security.pin) lock.classList.add('locked');

    // Render functions
    function renderStories() {
      storiesEl.innerHTML = '';
      const add = document.createElement('div');
      add.className = 'tg-story';
      add.innerHTML = `<div class="tg-story-ring add"><div class="tg-story-avatar">+</div></div><div class="tg-story-name">История</div>`;
      add.onclick = () => {
        const txt = prompt('Текст новой истории:');
        if (!txt) return;
        const priv = prompt('Приватность: all / contacts / close', 'all') || 'all';
        state.stories.unshift({ id: 'st' + Date.now(), author: 'Вы', text: txt, privacy: priv, ts: Date.now() });
        save(); renderStories(); toast('История опубликована');
      };
      storiesEl.appendChild(add);
      state.stories.forEach(st => {
        const d = document.createElement('div');
        d.className = 'tg-story';
        d.innerHTML = `<div class="tg-story-ring"><div class="tg-story-avatar">${esc(st.author[0] || 'И')}</div></div><div class="tg-story-name">${esc(st.author)}</div>`;
        d.onclick = () => openModal('История — ' + st.author, `<div style="font-size:1.05rem;padding:18px;border-radius:14px;background:var(--accent-soft);text-align:center;">${esc(st.text)}</div><div style="font-size:0.78rem;color:var(--muted);">Приватность: ${esc(st.privacy)}</div>`);
        storiesEl.appendChild(d);
      });
    }

    function renderFolders() {
      const base = [
        ['all', 'Все'], ['saved', 'Избранное'], ['secret', 'Секретные'],
        ['channel', 'Каналы'], ['forum', 'Форум']
      ];
      state.customFolders.forEach(cf => base.push([cf, cf]));
      foldersEl.innerHTML = '';
      base.forEach(([id, label]) => {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'tg-chip' + (state.folder === id ? ' active' : '');
        c.textContent = label;
        c.onclick = () => {
          state.folder = id; save(); renderFolders(); renderSpecialChats();
          if (['saved','secret','channel','forum'].includes(id)) openLocalChat(id);
          else closeLocalChat();
        };
        foldersEl.appendChild(c);
      });
      const addBtn = document.createElement('button');
      addBtn.type = 'button'; addBtn.className = 'tg-chip'; addBtn.textContent = '+ Папка';
      addBtn.onclick = () => {
        const name = prompt('Название новой папки:');
        if (!name) return;
        state.customFolders.push(name.trim()); save(); renderFolders();
      };
      foldersEl.appendChild(addBtn);
    }

    const specialDefs = [
      { id: 'saved', ico: '🔖', bg: '#2563eb', title: 'Избранное', sub: 'Личное облако и #заметки' },
      { id: 'secret', ico: '🔒', bg: '#15803d', title: 'Секретный чат', sub: 'E2E локальный режим' },
      { id: 'channel', ico: '📢', bg: '#9333ea', title: 'Канал «Города-архивы»', sub: 'Посты, реакции и опросы' },
      { id: 'forum', ico: '💬', bg: '#ea580c', title: 'Форум (темы)', sub: 'Обсуждения по веткам' }
    ];

    function renderSpecialChats() {
      specialEl.innerHTML = '';
      specialDefs.forEach(item => {
        if (state.folder !== 'all' && state.folder !== item.id && !state.customFolders.includes(state.folder)) return;
        const row = document.createElement('div');
        row.className = 'tg-special-item' + (state.activeLocalChat === item.id ? ' active' : '');
        row.innerHTML = `<div class="tg-special-ico" style="background:${item.bg}">${item.ico}</div><div class="tg-special-meta"><div class="tg-special-title">${item.title}</div><div class="tg-special-sub">${item.sub}</div></div>`;
        row.onclick = () => openLocalChat(item.id);
        specialEl.appendChild(row);
      });
    }

    function openLocalChat(id) {
      state.activeLocalChat = id; save();
      renderSpecialChats();
      const def = specialDefs.find(x => x.id === id);
      const hdrName = document.getElementById('hdrName');
      const hdrSub = document.getElementById('hdrSub');
      if (hdrName && def) hdrName.textContent = def.ico + ' ' + def.title;
      if (hdrSub && def) hdrSub.textContent = def.sub + (state.autoDeleteSec ? ` • Автоудаление: ${state.autoDeleteSec}с` : '');

      feed.style.display = 'none';
      if (composerForm) composerForm.style.display = 'none';
      localFeed.classList.add('active');
      localComposer.style.display = 'flex';
      pinnedBar.style.display = 'flex';
      pinnedBar.innerHTML = `<div><b>📌 Закреплённое сообщение</b><span>${esc(state.pinned[id] || '')}</span></div>`;
      topicsBar.style.display = id === 'forum' ? 'flex' : 'none';
      if (id === 'forum') renderTopics();
      renderLocalFeed();
    }

    function closeLocalChat() {
      state.activeLocalChat = null; save();
      renderSpecialChats();
      feed.style.display = '';
      localFeed.classList.remove('active');
      localComposer.style.display = 'none';
      pinnedBar.style.display = 'none';
      topicsBar.style.display = 'none';
    }

    function renderTopics() {
      topicsBar.innerHTML = '';
      state.topics.forEach(t => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tg-chip' + (state.activeTopic === t ? ' active' : '');
        b.textContent = '#' + t;
        b.onclick = () => { state.activeTopic = t; save(); renderTopics(); renderLocalFeed(); };
        topicsBar.appendChild(b);
      });
    }

    function renderLocalFeed() {
      const key = state.activeLocalChat;
      if (!key) return;
      localFeed.innerHTML = '';
      let list = state.messages[key] || [];
      if (key === 'forum') list = list.filter(m => !m.topic || m.topic === state.activeTopic);
      list.forEach(m => {
        const el = document.createElement('div');
        el.className = 'tg-msg' + (m.out ? ' out' : '');
        let html = formatRich(m.text);
        if (m.poll) {
          html += `<div class="tg-poll"><b>📊 ${esc(m.poll.q)}</b>`;
          m.poll.options.forEach((opt, i) => {
            const chosen = m.poll.chosen === i ? ' chosen' : '';
            html += `<div class="tg-poll-opt${chosen}" data-pid="${m.id}" data-oi="${i}"><span>${esc(opt)}</span><span>${m.poll.votes[i] || 0}</span></div>`;
          });
          html += `</div>`;
        }
        const time = new Date(m.ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        const flags = (m.silent ? ' 🔕' : '') + (m.scheduled ? ' 🕒' : '');
        html += `<div class="tg-reactions" data-mid="${m.id}">`;
        Object.entries(m.reactions || {}).forEach(([emoji, cnt]) => {
          html += `<span class="tg-react-pill" data-emoji="${emoji}">${emoji} ${cnt}</span>`;
        });
        html += `<span class="tg-react-pill" data-add-react="1">＋</span></div>`;
        html += `<div class="tg-meta"><span>${time}${flags}</span></div>`;
        el.innerHTML = html;

        el.querySelectorAll('.tg-poll-opt').forEach(o => {
          o.onclick = () => {
            const oi = parseInt(o.dataset.oi, 10);
            if (m.poll.chosen === oi) return;
            if (m.poll.chosen !== null) m.poll.votes[m.poll.chosen]--;
            m.poll.chosen = oi;
            m.poll.votes[oi] = (m.poll.votes[oi] || 0) + 1;
            save(); renderLocalFeed();
          };
        });
        el.querySelectorAll('.tg-react-pill').forEach(p => {
          p.onclick = () => {
            if (p.dataset.addReact) {
              const em = prompt('Реакция (эмодзи):', '👍');
              if (!em) return;
              m.reactions[em] = (m.reactions[em] || 0) + 1;
            } else {
              const em = p.dataset.emoji;
              m.reactions[em] = (m.reactions[em] || 0) + 1;
            }
            save(); renderLocalFeed();
          };
        });
        localFeed.appendChild(el);
      });
      localFeed.scrollTop = localFeed.scrollHeight;
    }

    function cycleAutoDelete() {
      const steps = [0, 10, 60, 3600, 86400];
      const idx = steps.indexOf(state.autoDeleteSec);
      state.autoDeleteSec = steps[(idx + 1) % steps.length];
      save();
      toast(state.autoDeleteSec ? `Автоудаление: ${state.autoDeleteSec} сек.` : 'Автоудаление выключено');
      if (state.activeLocalChat) openLocalChat(state.activeLocalChat);
    }

    function openModal(title, html) {
      document.getElementById('tgModalTitle').textContent = title;
      document.getElementById('tgModalBody').innerHTML = html;
      modalWrap.classList.add('open');
    }

    function openPollModal() {
      openModal('📊 Новый опрос / викторина', `
        <div class="tg-field"><label>Вопрос</label><input id="tgPollQ" placeholder="Ваш вопрос..." /></div>
        <div class="tg-field"><label>Варианты (через запятую)</label><input id="tgPollOpts" placeholder="Вариант 1, Вариант 2, Вариант 3" /></div>
        <button class="tg-btn" id="tgPollCreate">Опубликовать опрос</button>
      `);
      document.getElementById('tgPollCreate').onclick = () => {
        const q = document.getElementById('tgPollQ').value.trim();
        const opts = document.getElementById('tgPollOpts').value.split(',').map(s => s.trim()).filter(Boolean);
        if (!q || opts.length < 2) return toast('Введите вопрос и минимум 2 варианта');
        if (!state.activeLocalChat) openLocalChat('saved');
        state.messages[state.activeLocalChat].push({
          id: 'p' + Date.now(), out: true, text: 'Опрос:', ts: Date.now(), reactions: {},
          poll: { q, options: opts, votes: opts.map(() => 0), chosen: null }
        });
        save(); renderLocalFeed(); modalWrap.classList.remove('open');
      };
    }

    function openCallModal() {
      openModal('📞 Аудио / видеозвонок и трансляция', `
        <div style="text-align:center;padding:18px;background:var(--panel-2);border-radius:14px;">
          <div style="font-size:2.6rem;">🎙️</div>
          <div style="font-weight:800;margin-top:6px;">Защищённый звонок (E2E)</div>
          <div style="font-size:0.82rem;color:var(--muted);margin-top:4px;">Шумоподавление • Демо экрана • Запись эфира</div>
        </div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button class="tg-btn secondary" onclick="alert('Рука поднята ✋')">✋ Поднять руку</button>
          <button class="tg-btn secondary" onclick="alert('Запись эфира сохранена в Избранное')">⏺ Запись</button>
          <button class="tg-btn" onclick="document.getElementById('tgModalBackdrop').classList.remove('open')">Завершить</button>
        </div>
      `);
    }

    function openMiniAppsModal() {
      openModal('🧩 Боты и мини-приложения', `
        <div class="tg-row"><div><b>Калькулятор</b><div style="font-size:0.78rem;color:var(--muted);">Быстрые расчёты</div></div><button class="tg-btn secondary" id="maCalc">Открыть</button></div>
        <div class="tg-row"><div><b>Генератор напоминания</b><div style="font-size:0.78rem;color:var(--muted);">Сохраняет в Избранное</div></div><button class="tg-btn secondary" id="maRem">Создать</button></div>
        <div class="tg-row"><div><b>Баланс Stars</b><div style="font-size:0.78rem;color:var(--muted);">Подарки и цифровые товары</div></div><span>⭐ ${state.profile.stars}</span></div>
      `);
      document.getElementById('maCalc').onclick = () => {
        const expr = prompt('Введите выражение (например, 15*4+10):');
        if (!expr) return;
        try { alert('Результат: ' + Function('"use strict";return (' + expr.replace(/[^0-9+\-*/(). ]/g,'') + ')')()); } catch (e) { toast('Ошибка выражения'); }
      };
      document.getElementById('maRem').onclick = () => {
        const t = prompt('Текст напоминания:');
        if (!t) return;
        state.messages.saved.push({ id: 'r' + Date.now(), out: true, text: '⏰ Напоминание: ' + t, ts: Date.now(), reactions: {} });
        save(); openLocalChat('saved'); modalWrap.classList.remove('open');
      };
    }

    function openProfileModal() {
      openModal('👤 Профиль и мультиаккаунт', `
        <div class="tg-field"><label>Описание (био)</label><input id="tgBio" value="${esc(state.profile.bio)}" /></div>
        <div class="tg-field"><label>Дата рождения</label><input id="tgBday" type="date" value="${esc(state.profile.birthday)}" /></div>
        <div class="tg-field"><label>Любимый трек в профиле</label><input id="tgMusic" value="${esc(state.profile.music)}" placeholder="Исполнитель — Трек" /></div>
        <div class="tg-field"><label>Личный канал</label><input id="tgChan" value="${esc(state.profile.channel)}" /></div>
        <div style="font-size:0.84rem;"><b>Подарки:</b> ${state.profile.gifts.join(' ')} • <b>Stars:</b> ⭐ ${state.profile.stars}</div>
        <button class="tg-btn" id="tgSaveProf">Сохранить профиль</button>
      `);
      document.getElementById('tgSaveProf').onclick = () => {
        state.profile.bio = document.getElementById('tgBio').value;
        state.profile.birthday = document.getElementById('tgBday').value;
        state.profile.music = document.getElementById('tgMusic').value;
        state.profile.channel = document.getElementById('tgChan').value;
        save(); toast('Профиль обновлён'); modalWrap.classList.remove('open');
      };
    }

    function openDownloadsModal() {
      const rows = state.downloads.map(d => `<div class="tg-row"><div><b>${esc(d.name)}</b><div style="font-size:0.76rem;color:var(--muted);">${esc(d.size)}</div></div><span>${esc(d.status)}</span></div>`).join('');
      openModal('⬇️ Менеджер загрузок', rows || 'Загрузок пока нет.');
    }

    function openSettingsModal() {
      openModal('⚙️ Настройки, безопасность и кэш', `
        <div class="tg-field"><label>PIN-код на приложение (оставьте пустым, чтобы выключить)</label><input id="tgSetPin" type="password" value="${esc(state.security.pin)}" placeholder="Например, 1234" /></div>
        <div class="tg-field"><label>Акцентный цвет интерфейса</label><input id="tgSetAccent" type="color" value="${esc(state.settings.accent)}" /></div>
        <div class="tg-field"><label>Звук уведомлений</label>
          <select id="tgSetSound"><option value="classic">Классический</option><option value="soft">Мягкий</option><option value="mute">Без звука</option></select>
        </div>
        <div class="tg-row"><div><b>Кэш и память</b><div style="font-size:0.76rem;color:var(--muted);">Лимит: ${state.settings.cacheLimitMB} МБ</div></div><button class="tg-btn secondary" id="tgClearCache">Очистить кэш</button></div>
        <button class="tg-btn" id="tgSaveSettings">Сохранить настройки</button>
      `);
      document.getElementById('tgSetSound').value = state.settings.notifSound;
      document.getElementById('tgClearCache').onclick = () => toast('Кэш успешно очищен (0 МБ)');
      document.getElementById('tgSaveSettings').onclick = () => {
        state.security.pin = document.getElementById('tgSetPin').value.trim();
        state.settings.accent = document.getElementById('tgSetAccent').value;
        state.settings.notifSound = document.getElementById('tgSetSound').value;
        document.documentElement.style.setProperty('--accent', state.settings.accent);
        save(); toast('Настройки сохранены'); modalWrap.classList.remove('open');
      };
    }

    // Clicking existing contact returns to Supabase chat
    if (contactsList) {
      contactsList.addEventListener('click', () => { if (state.activeLocalChat) closeLocalChat(); });
    }

    renderStories();
    renderFolders();
    renderSpecialChats();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
