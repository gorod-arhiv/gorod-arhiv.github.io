/* --- module --- */
(function () {
      const STORAGE_KEY = 'kozlov_michurinsk_archive_v4';
      const ERA_LABELS = {
        past: 'Козлов (Прошлое)',
        present: 'Мичуринск (2026)',
        future: 'Видение (2035–2045)'
      };
      const CRAFT_CATS = ['Все', 'Ремёсла', 'Рецепты и традиции', 'Наука и агроинженерия', 'Экология'];

      const SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
      const MOON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

      const DEFAULT_DATA = {
        memories: [
          {
            id: 'm1',
            img: './m1.jpg',
            lat: 52.88499,
            lng: 40.50506,
            era: 'past',
            year: 'XVII–XIX вв.',
            title: 'Исторический центр Козлова',
            author: 'Городской краеведческий материал',
            desc: 'Купеческая застройка старого Козлова, торговые ряды и жилые кварталы, ставшие основой сегодняшней исторической части Мичуринска.'
          },
          {
            id: 'm2',
            img: './m2.jpg',
            lat: 52.89838,
            lng: 40.52599,
            era: 'past',
            year: '1932 г.',
            title: 'Переименование Козлова в Мичуринск',
            author: 'Архивная справка',
            desc: 'Город получил имя учёного-селекционера Ивана Владимировича Мичурина, определив вектор развития как центра отечественного садоводства и аграрной науки.'
          },
          {
            id: 'm3',
            img: './m3.jpg',
            lat: 52.885536,
            lng: 40.515283,
            era: 'present',
            year: '2026 г.',
            title: 'Мичуринский государственный аграрный университет (МичГАУ)',
            author: 'Студенческий архив',
            desc: 'Главный корпус МичГАУ (ул. Интернациональная, 101). Координаты можно уточнить перетаскиванием метки на карте.'
          },
          {
            id: 'm4',
            img: './m4.jpg',
            lat: 52.8920,
            lng: 40.5140,
            era: 'future',
            year: '2036–2045 гг.',
            title: 'Открытая цифровая набережная и штаб архива',
            author: 'Концепция «Города-архивы»',
            desc: 'Пространство, где на одном экране сменяются три слоя времени: чёрно-белые семейные фото прошлого, текущее состояние 2026 года и 3D-макет будущего от школьников и студентов.'
          }
        ],
        crafts: [
          {
            id: 'c1',
            cat: 'Наука и агроинженерия',
            title: 'Селекция и плодоводство',
            desc: 'Выведение и сохранение сортов плодовых культур — визитная карточка наукограда Мичуринска и основа локальной экономики.'
          },
          {
            id: 'c2',
            cat: 'Рецепты и традиции',
            title: 'Яблочные и садовые рецепты',
            desc: 'Семейные традиции заготовок, пастилы, варенья и выпечки, передающиеся из поколения в поколение в козловских и мичуринских семьях.'
          },
          {
            id: 'c3',
            cat: 'Ремёсла',
            title: 'Городское и купеческое ремесло',
            desc: 'Деревянная резьба наличников, ковка и традиционные домашние промыслы, сохранившиеся в архитектуре старого Козлова.'
          },
          {
            id: 'c4',
            cat: 'Экология',
            title: 'Зелёные маршруты и урбанистика',
            desc: 'Волонтерские и студенческие инициативы по озеленению дворов, сохранению парковых зон и бережному благоустройству береговой линии.'
          }
        ],
        ideas: [
          {
            id: 'i1',
            title: 'Ожившая набережная и лекторий под открытым небом',
            place: 'Береговая зона / сквер',
            before: 'Малоиспользуемый участок с нехваткой мест для встреч, выставок и спокойного отдыха молодёжи.',
            after: 'Деревянная прогулочная зона, открытый лекторий, площадка для выставок архивных фото и локальных мастерских.',
            votes: 420
          },
          {
            id: 'i2',
            title: 'Цифровой маршрут «От Козлова до Мичуринска»',
            place: 'Исторический центр города',
            before: 'Архивные сведения разбросаны по разным фондам и редко попадаются туристам и школьникам.',
            after: 'Пешеходный маршрут с QR-табличками, аудио-воспоминаниями старожилов и сравнением фото «Тогда и сейчас».',
            votes: 285
          },
          {
            id: 'i3',
            title: 'Молодёжная лаборатория городских идей при библиотеке',
            place: 'Городская библиотека',
            before: 'Классический читальный зал без площадки для совместных цифровых проектов.',
            after: 'Открытый штаб проекта «Город-архив»: оцифровка семейных фото, 3D-макеты улиц и встречи поколений.',
            votes: 194
          }
        ],
        dialogues: [
          {
            id: 'd1',
            tag: 'Оцифровка',
            group: 'Школьники и студенты',
            title: 'Семейные альбомы в цифру',
            author: 'Городской архив',
            desc: 'Старшеклассники и студенты МичГАУ сканируют старые снимки жителей, записывают короткие аудио-воспоминания и привязывают их к карте города.',
            img: ''
          },
          {
            id: 'd2',
            tag: 'Наставничество',
            group: 'Старшее поколение',
            title: 'Опыт, который не теряется',
            author: 'Краеведы Мичуринска',
            desc: 'Мастера, краеведы и преподаватели помогают ребятам проверять факты, оформлять проекты и доводить городские идеи до реальных презентаций.',
            img: ''
          },
          {
            id: 'd3',
            tag: 'Сценарий 2036',
            group: 'Городская библиотека',
            title: 'Штаб проекта «Город-архив»',
            author: 'Концепция «Города-архивы»',
            desc: 'Открытое пространство для всех поколений, где проходят презентации трёх «слоёв времени» (прошлое — настоящее — будущее) и голосование жителей.',
            img: ''
          }
        ],
        users: [],
        currentUserPhone: null,
        userVotes: {},
        reports: [],
        comments: []
      };

      let state = null;
      let activeTab = 'overview';
      let activeEra = 'all';
      let activeCraftCat = 'Все';
      let pickMode = false;
      let pendingVoteIdeaId = null;
      let editingPhotoMemoryId = null;

      function normalizePhone(p) {
        return String(p || '').replace(/[^\d+]/g, '');
      }
      function phonesMatch(a, b) {
        const da = String(a || '').replace(/\D+/g, '');
        const db = String(b || '').replace(/\D+/g, '');
        if (!da || !db) return false;
        if (da === db) return true;
        if (da.length >= 10 && db.length >= 10 && da.slice(-10) === db.slice(-10)) return true;
        return false;
      }

      function loadState() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.memories) && Array.isArray(parsed.ideas)) {
              return Object.assign({ users: [], currentUserPhone: null, userVotes: {}, crafts: JSON.parse(JSON.stringify(DEFAULT_DATA.crafts)), dialogues: JSON.parse(JSON.stringify(DEFAULT_DATA.dialogues)) }, parsed);
            }
          }
        } catch (e) {}
        return JSON.parse(JSON.stringify(DEFAULT_DATA));
      }

      const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
      const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
      const SB_TABLE = 'archive_store';
      const SB_ROW_ID = 'main';
      let _sbPushTimer = null;

      function saveState(skipCloud) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        if (!skipCloud) {
          clearTimeout(_sbPushTimer);
          _sbPushTimer = setTimeout(pushStateToCloud, 700);
        }
      }

      async function pushStateToCloud() {
        try {
          const payloadData = Object.assign({}, state);
          delete payloadData.currentUserPhone;
          await fetch(`${SB_URL}/rest/v1/${encodeURIComponent(SB_TABLE)}?on_conflict=id`, {
            method: 'POST',
            headers: {
              'apikey': SB_KEY,
              'Authorization': 'Bearer ' + SB_KEY,
              'Content-Type': 'application/json',
              'Prefer': 'resolution=merge-duplicates,return=minimal'
            },
            body: JSON.stringify({
              id: SB_ROW_ID,
              data: payloadData,
              updated_at: new Date().toISOString()
            })
          });
        } catch (e) {}
      }

      async function loadStateFromCloud() {
        try {
          const res = await fetch(`${SB_URL}/rest/v1/${encodeURIComponent(SB_TABLE)}?id=eq.${encodeURIComponent(SB_ROW_ID)}&select=data`, {
            cache: 'no-store',
            headers: {
              'apikey': SB_KEY,
              'Authorization': 'Bearer ' + SB_KEY
            }
          });
          if (!res.ok) return;
          const rows = await res.json();
          if (rows && rows.length && rows[0].data && typeof rows[0].data === 'object') {
            const remote = rows[0].data;
            const localCurUser = getCurrentUser();
            const localPhone = state.currentUserPhone || (localCurUser && (localCurUser.phone || localCurUser.email)) || '';
            const hasContent =
              (Array.isArray(remote.memories) && remote.memories.length) ||
              (Array.isArray(remote.crafts) && remote.crafts.length) ||
              (Array.isArray(remote.ideas) && remote.ideas.length) ||
              (Array.isArray(remote.dialogues) && remote.dialogues.length) ||
              (Array.isArray(remote.users)) ||
              (remote.siteContent && Object.keys(remote.siteContent).length);
            if (!hasContent) return;
            const remoteUsers = Array.isArray(remote.users) ? remote.users : [];
            const prevModKey = (() => {
              const u = getCurrentUser();
              return u ? `${u.status || 'active'}|${u.frozenUntil || 0}|${u.banReason || ''}` : '';
            })();
            state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_DATA)), remote);
            state.currentUserPhone = localPhone || null;

            // If user was logged in, keep their session safe across page switches & cloud lag!
            if (localCurUser || localPhone) {
              let lsUid = '', lsPhone = '', lsEmail = '';
              try {
                lsUid = localStorage.getItem('km_current_user_id_v1') || '';
                lsPhone = localStorage.getItem('km_session_phone_v1') || '';
                lsEmail = localStorage.getItem('km_session_email_v1') || '';
              } catch (_) {}
              const stillThere = kmFindUserInList(remoteUsers, localPhone || lsPhone, lsEmail || (localCurUser && localCurUser.email), lsUid || (localCurUser && localCurUser.id));
              if (!stillThere) {
                // Cloud might be lagging behind a recent login/registration (700ms debounce or offline).
                // Keep the local user in state.users and sync back instead of kicking the user out!
                if (localCurUser) {
                  state.users.push(localCurUser);
                  kmSaveSession(localCurUser);
                  saveState(false);
                }
              } else {
                const mod = getUserModStatus(stillThere);
                if (mod.type === 'banned') {
                  kmClearSession();
                  saveState(true);
                  renderAll();
                  showToast('Ваш аккаунт заблокирован: ' + mod.reason);
                  return;
                }
                kmSaveSession(stillThere);
              }
            }

            saveState(true);
            const nextModKey = (() => {
              const u = getCurrentUser();
              return u ? `${u.status || 'active'}|${u.frozenUntil || 0}|${u.banReason || ''}` : '';
            })();
            // Avoid interrupting user typing unless data/mod changed significantly
            const ae = document.activeElement;
            const typing = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT');
            if (!typing || nextModKey !== prevModKey) {
              renderAll();
            } else {
              checkCurrentUserModerationBanner();
            }
          }
        } catch (e) {}
      }

      window.showToast = showToast; window._getCurrentUser = function(){ try { return getCurrentUser(); } catch(_) { return null; } }; window._getArchiveState = function(){ return state; }; window._forcePushCloud = function(stObj){ try { if (stObj && stObj !== state) Object.assign(state, stObj); saveState(true); if (typeof pushStateToCloud === 'function') pushStateToCloud(); } catch(_){} };
      function showToast(msg) {
        const el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
      }

      function escapeHtml(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function kmSaveSession(u) {
        try {
          if (!u) return;
          const uid = String(u.id || u.userId || u.seqId || u.email || u.phone || '').trim();
          if (uid) localStorage.setItem('km_current_user_id_v1', uid);
          if (u.phone) localStorage.setItem('km_session_phone_v1', String(u.phone));
          if (u.email) localStorage.setItem('km_session_email_v1', String(u.email).toLowerCase());
          localStorage.setItem('km_session_user_v1', JSON.stringify(u));
          if (u.phone) state.currentUserPhone = u.phone;
          else if (u.email) state.currentUserPhone = u.email;
        } catch (_) {}
      }

      function kmClearSession() {
        try {
          localStorage.removeItem('km_current_user_id_v1');
          localStorage.removeItem('km_session_phone_v1');
          localStorage.removeItem('km_session_email_v1');
          localStorage.removeItem('km_session_user_v1');
          localStorage.removeItem('km_sb_access_token');
        } catch (_) {}
        if (state) state.currentUserPhone = null;
      }

      function kmFindUserInList(list, phone, email, uid) {
        if (!Array.isArray(list) || !list.length) return null;
        const np = phone ? normalizePhone(phone) : '';
        const em = email ? String(email).trim().toLowerCase() : '';
        const idStr = uid ? String(uid).trim() : '';
        return list.find(u => {
          if (!u) return false;
          if (idStr && (String(u.id || '') === idStr || String(u.userId || '') === idStr || String(u.seqId || '') === idStr)) return true;
          if (np && u.phone && normalizePhone(u.phone) === np) return true;
          if (em && u.email && String(u.email).trim().toLowerCase() === em) return true;
          if (phone && u.email && String(u.email).trim().toLowerCase() === String(phone).trim().toLowerCase()) return true;
          return false;
        }) || null;
      }

      function getCurrentUser() {
        const users = (state && Array.isArray(state.users)) ? state.users : [];
        let lsUid = '', lsPhone = '', lsEmail = '', lsSnap = null;
        try {
          lsUid = localStorage.getItem('km_current_user_id_v1') || '';
          lsPhone = localStorage.getItem('km_session_phone_v1') || '';
          lsEmail = localStorage.getItem('km_session_email_v1') || '';
          const raw = localStorage.getItem('km_session_user_v1');
          if (raw) lsSnap = JSON.parse(raw);
        } catch (_) {}

        const curPhone = (state && state.currentUserPhone) || lsPhone || '';
        const curEmail = lsEmail || '';
        if (!curPhone && !curEmail && !lsUid && !lsSnap) return null;

        let found = kmFindUserInList(users, curPhone, curEmail, lsUid);
        if (found) {
          // Keep session keys synchronized across all pages (chat, profile, students, etc.)
          if (!lsUid || lsPhone !== String(found.phone || '') || lsEmail !== String(found.email || '').toLowerCase()) {
            kmSaveSession(found);
          }
          if (state && !state.currentUserPhone && (found.phone || found.email)) {
            state.currentUserPhone = found.phone || found.email;
          }
          return found;
        }
        // Fallback to cached snapshot so switching pages never drops the user before cloud loads
        if (lsSnap && (lsSnap.phone || lsSnap.email || lsSnap.id)) {
          return lsSnap;
        }
        return null;
      }

      function renderThemeIcon() {
        const btn = document.getElementById('themeToggleBtn');
        if (!btn) return;
        const isDark = document.documentElement.classList.contains('dark');
        btn.innerHTML = isDark ? SUN_SVG : MOON_SVG;
      }

      function updateDroplet() {
        const nav = document.querySelector('.nav-tabs');
        const activeBtn = nav.querySelector('.nav-btn.active');
        const droplet = document.getElementById('navDroplet');
        if (!activeBtn || !droplet) return;
        const pad = 4;
        const rawLeft = activeBtn.offsetLeft;
        const rawTop = activeBtn.offsetTop;
        const rawWidth = activeBtn.offsetWidth;
        const rawHeight = activeBtn.offsetHeight;
        const left = Math.max(pad, rawLeft + 1);
        const top = Math.max(pad, rawTop + 1);
        const maxW = Math.max(20, nav.scrollWidth - left - pad);
        const maxH = Math.max(20, nav.clientHeight - top - pad);
        const width = Math.min(rawWidth - 2, maxW);
        const height = Math.min(rawHeight - 2, maxH);
        droplet.style.width = width + 'px';
        droplet.style.height = height + 'px';
        droplet.style.top = '0px';
        droplet.style.left = '0px';
        droplet.style.setProperty('--droplet-tx', `translate(${left}px, ${top}px)`);
        droplet.style.transform = `translate(${left}px, ${top}px)`;
        droplet.classList.remove('squish');
        void droplet.offsetWidth;
        droplet.classList.add('squish');
        clearTimeout(updateDroplet._t);
        updateDroplet._t = setTimeout(() => droplet.classList.remove('squish'), 320);
        if (nav.scrollWidth > nav.clientWidth + 2) {
          const targetScroll = left - (nav.clientWidth - width) / 2;
          nav.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
        }
      }

      function switchTab(tab) {
        activeTab = tab;
        document.body.setAttribute('data-tab', tab);
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
        ['overview', 'memory', 'crafts', 'future', 'dialogue'].forEach(id => {
          document.getElementById('view-' + id).classList.toggle('hidden', id !== tab);
        });
        updateDroplet();
        if (tab === 'memory') {
          setTimeout(() => {
            initMemoryMap();
            if (memoryMap && typeof memoryMap.resize === 'function') {
              memoryMap.resize();
            }
            renderMemories();
          }, 60);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      /* Account Menu & Modal */
      function renderAccountUI() {
        const user = getCurrentUser();
        const label = document.getElementById('accountBtnLabel');
        const badge = document.getElementById('accountStatusBadge');
        const regBtn = document.getElementById('menuRegisterBtn');
        const logBtn = document.getElementById('menuLoginBtn');
        const profBtn = document.getElementById('menuProfileBtn');
        const outBtn = document.getElementById('menuLogoutBtn');

        if (user) {
          label.textContent = user.fio.split(' ')[0] || 'Кабинет';
          badge.textContent = `В сети: ${user.fio} (${user.phone})`;
          regBtn.classList.add('hidden');
          logBtn.classList.add('hidden');
          profBtn.textContent = 'Личный кабинет';
          profBtn.classList.remove('hidden');
          outBtn.classList.remove('hidden');
        } else {
          label.textContent = 'Личный кабинет';
          badge.textContent = 'Гость · голосование закрыто';
          regBtn.classList.remove('hidden');
          logBtn.classList.remove('hidden');
          profBtn.classList.add('hidden');
          outBtn.classList.add('hidden');
        }
      }

      function getUserKey(u) {
        if (!u) return '';
        return (u.email || normalizePhone(u.phone) || '').toLowerCase();
      }

      async function hashPass(str) {
        if (window.crypto && window.crypto.subtle) {
          const buf = new TextEncoder().encode(String(str));
          const digest = await crypto.subtle.digest('SHA-256', buf);
          return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
        }
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
        return 'fnv_' + (h >>> 0).toString(16);
      }

      async function sbSendEmailOtp(email) {
        const res = await fetch(`${SB_URL}/auth/v1/otp`, {
          method: 'POST',
          headers: { 'apikey': SB_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, create_user: true })
        });
        if (!res.ok) throw new Error((await res.text()) || ('HTTP ' + res.status));
      }

      async function sbVerifyEmailOtp(email, token) {
        const res = await fetch(`${SB_URL}/auth/v1/verify`, {
          method: 'POST',
          headers: { 'apikey': SB_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, token, type: 'email' })
        });
        if (!res.ok) throw new Error((await res.text()) || ('HTTP ' + res.status));
        return await res.json();
      }

      async function sbSignInPassword(email, password) {
        const res = await fetch(`${SB_URL}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: { 'apikey': SB_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        if (!res.ok) throw new Error((await res.text()) || ('HTTP ' + res.status));
        return await res.json();
      }

      async function sbUpdatePassword(accessToken, password) {
        const res = await fetch(`${SB_URL}/auth/v1/user`, {
          method: 'PUT',
          headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
          body: JSON.stringify({ password })
        });
        if (!res.ok) throw new Error((await res.text()) || ('HTTP ' + res.status));
      }

      function renderProfileStats(user) {
        try { renderFavoritesInProfile(); renderCertsInProfile(); } catch (_) {}
        const key = getUserKey(user);
        const voteList = (state.userVotes && state.userVotes[normalizePhone(user.phone)]) || [];
        const myIdeas = (state.ideas || []).filter(i => i.createdBy && i.createdBy === key);
        const myMems = (state.memories || []).filter(m => m.createdBy && m.createdBy === key);
        const myCrafts = (state.crafts || []).filter(c => c.createdBy && c.createdBy === key);
        const myDlgs = (state.dialogues || []).filter(d => d.createdBy && d.createdBy === key);

        const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        setTxt('profStatVotes', voteList.length);
        setTxt('profStatIdeas', myIdeas.length);
        setTxt('profStatMemories', myMems.length);
        setTxt('profStatOther', myCrafts.length + myDlgs.length);

        const listEl = document.getElementById('profMyItems');
        if (!listEl) return;
        const recent = [
          ...myIdeas.map(x => ({ kind: 'Идея', title: x.title })),
          ...myMems.map(x => ({ kind: 'Память', title: x.title })),
          ...myCrafts.map(x => ({ kind: 'Ремесло', title: x.title })),
          ...myDlgs.map(x => ({ kind: 'Диалог', title: x.title }))
        ].slice(0, 5);
        if (!recent.length) {
          listEl.innerHTML = '<div style="color:var(--ink-muted); font-size:0.82rem;">Вы пока не добавляли свои записи или предложения.</div>';
        } else {
          listEl.innerHTML = '<div style="font-weight:600; margin-bottom:4px;">Ваши последние публикации:</div>' +
            recent.map(r => `<div style="padding:4px 0; border-bottom:1px solid var(--border);"><span style="color:var(--accent); font-weight:600;">${escapeHtml(r.kind)}:</span> ${escapeHtml(r.title)}</div>`).join('');
        }
      }

      function openAuthModal(mode) {
        if (mode === 'profile') { window.location.href = './profile.html'; return; }
        document.getElementById('accountMenu').classList.remove('open');
        document.getElementById('authModal').classList.remove('hidden');
        document.getElementById('authRegisterView').classList.toggle('hidden', mode !== 'register');
        document.getElementById('authLoginView').classList.toggle('hidden', mode !== 'login');
        document.getElementById('authProfileView').classList.toggle('hidden', mode !== 'profile');
        if (mode === 'profile') {
          const user = getCurrentUser();
          if (user) {
            document.getElementById('profFio').textContent = user.fio || '—';
            const em = document.getElementById('profEmail'); if (em) em.textContent = user.email || '—';
            document.getElementById('profPhone').textContent = user.phone || '—';
            document.getElementById('profBirth').textContent = user.birth || '—';
            renderProfileStats(user);
          }
        }
      }

      function closeAuthModal() {
        pendingVoteIdeaId = null;
        document.getElementById('authModal').classList.add('hidden');
      }

      /* Stats */

      let memorySearchQuery = '';
      let ideaSearchQuery = '';
      let ideaSortMode = 'popular';

      function isVisibleItem(item) {
        if (!item) return false;
        const ms = item.modStatus || 'approved';
        return ms !== 'pending' && ms !== 'rejected';
      }

      function getNewItemModStatus() {
        const sc = (state && state.siteContent) || {};
        return sc.requireModeration === true || sc.requireModeration === '1' ? 'pending' : 'approved';
      }

      const DEFAULT_BADGES = [{"id": "keeper", "name": "Хранитель памяти", "metric": "mems", "threshold": 3, "icon": "🏛", "img": "./badges/keeper.png"}, {"id": "archivist", "name": "Летописец Козлова", "metric": "mems", "threshold": 5, "icon": "📜", "img": "./badges/archivist.png"}, {"id": "innovator", "name": "Новатор", "metric": "ideas", "threshold": 1, "icon": "💡", "img": "./badges/innovator.png"}, {"id": "visionary", "name": "Архитектор 2045", "metric": "ideas", "threshold": 3, "icon": "🚀", "img": "./badges/visionary.png"}, {"id": "master", "name": "Мастер традиций", "metric": "craftsDlgs", "threshold": 1, "icon": "🎨", "img": "./badges/master.png"}, {"id": "voice", "name": "Голос города", "metric": "votes", "threshold": 5, "icon": "🗳", "img": "./badges/voice.png"}, {"id": "elector", "name": "Эксперт голосования", "metric": "votes", "threshold": 10, "icon": "⭐", "img": "./badges/elector.png"}, {"id": "speaker", "name": "Собеседник", "metric": "comments", "threshold": 3, "icon": "💬", "img": "./badges/speaker.png"}, {"id": "activist", "name": "Активист", "metric": "posts", "threshold": 3, "icon": "🌿", "img": "./badges/activist.png"}, {"id": "ambassador", "name": "Амбассадор проекта", "metric": "manual", "threshold": 0, "icon": "🏆", "img": "./badges/ambassador.png"}, {"id": "quiz_master", "name": "Знаток истории", "metric": "manual", "threshold": 0, "icon": "🎓", "img": "./badges/quiz_master.png"}, {"id": "quiz_general", "name": "Знаток Козлова — Мичуринска", "metric": "manual", "threshold": 0, "icon": "🏛", "img": "./badges/quiz_general.png"}, {"id": "quiz_kozlov", "name": "Летописец крепости Козлов", "metric": "manual", "threshold": 0, "icon": "🏰", "img": "./badges/quiz_kozlov.png"}, {"id": "quiz_michurin", "name": "Ученик Мичурина", "metric": "manual", "threshold": 0, "icon": "🍎", "img": "./badges/quiz_michurin.png"}, {"id": "quiz_gerasimov", "name": "Ценитель живописи", "metric": "manual", "threshold": 0, "icon": "🎨", "img": "./badges/quiz_gerasimov.png"}, {"id": "quiz_zeldin", "name": "Почитатель театра", "metric": "manual", "threshold": 0, "icon": "🎭", "img": "./badges/quiz_zeldin.png"}, {"id": "quiz_project", "name": "Проводник «Города-архивы»", "metric": "manual", "threshold": 0, "icon": "🧭", "img": "./badges/quiz_project.png"}, {"id": "award_participant", "name": "Сертификат участника", "metric": "manual", "threshold": 0, "icon": "📄", "img": "./badges/award_participant.png"}, {"id": "award_prize", "name": "Диплом призёра", "metric": "manual", "threshold": 0, "icon": "🥈", "img": "./badges/award_prize.png"}, {"id": "award_winner", "name": "Диплом победителя", "metric": "manual", "threshold": 0, "icon": "🥇", "img": "./badges/award_winner.png"}];

      function getBadgeConfig() {
        const sc = (state && state.siteContent) || {};
        const custom = sc.badgeThresholds || {};
        return DEFAULT_BADGES.map(b => ({
          ...b,
          threshold: (b.metric !== 'manual' && custom[b.id] !== undefined && Number(custom[b.id]) > 0)
            ? Number(custom[b.id])
            : b.threshold
        }));
      }

      function compressImageFile(file, maxW = 900, q = 0.72) {
        return new Promise((resolve) => {
          if (!file) { resolve(''); return; }
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              const scale = img.width > maxW ? (maxW / img.width) : 1;
              const canvas = document.createElement('canvas');
              canvas.width = Math.round(img.width * scale);
              canvas.height = Math.round(img.height * scale);
              canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
              resolve(canvas.toDataURL('image/jpeg', q));
            };
            img.onerror = () => resolve(String(reader.result || ''));
            img.src = String(reader.result || '');
          };
          reader.onerror = () => resolve('');
          reader.readAsDataURL(file);
        });
      }

      async function readAudioFile(file) {
        if (!file) return '';
        const MAX_AUDIO = 100 * 1024 * 1024;
        if (file.size > MAX_AUDIO) {
          throw new Error('Аудиофайл слишком большой (максимум 100 МБ).');
        }
        // Try uploading directly to Supabase Storage (chat-media) for streamable Range playback
        try {
          const ext = (file.name.split('.').pop() || 'mp3').toLowerCase().slice(0, 8);
          const safePath = `audio/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
          const upRes = await fetch(`${SB_URL}/storage/v1/object/chat-media/${safePath}`, {
            method: 'POST',
            headers: {
              'apikey': SB_KEY,
              'Authorization': 'Bearer ' + SB_KEY,
              'Content-Type': file.type || 'audio/mpeg',
              'x-upsert': 'true'
            },
            body: file
          });
          if (upRes.ok) {
            return `${SB_URL}/storage/v1/object/public/chat-media/${safePath}`;
          }
        } catch (_) {}
        // Fallback for small files (< 3 MB): base64; for larger files: local Blob URL (never truncates at 12s)
        if (file.size <= 3 * 1024 * 1024) {
          return await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
          });
        }
        return URL.createObjectURL(file);
      }

      async function notifyAdminTg(text) {
        try {
          const sc = (state && state.siteContent) || {};
          const chatId = String(sc.adminTgChatId || '').trim();
          if (!chatId) return;
          await fetch(SB_URL + '/functions/v1/tg-auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY },
            body: JSON.stringify({ action: 'notify', chat_id: chatId, text })
          });
        } catch (e) {}
      }

      function getCommentsCount(itemType, itemId) {
        return (state.comments || []).filter(c => c.itemType === itemType && c.itemId === itemId).length;
      }

      let _activeCommentCtx = null;
      function openCommentsModal(itemType, itemId, title) {
        _activeCommentCtx = { itemType, itemId, title };
        document.getElementById('commentsModalTitle').textContent = 'Обсуждение';
        document.getElementById('commentsModalSub').textContent = '«' + (title || 'Запись') + '»';
        renderCommentsList();
        document.getElementById('commentsModal').classList.remove('hidden');
      }

      
      window._replyToComment = function(authorName) {
        const inp = document.getElementById('commentTextInput') || document.querySelector('#commentsModal input[type="text"], #commentsModal textarea');
        if (!inp) return;
        const prefix = '@' + String(authorName || 'Участник').trim() + ', ';
        if (!inp.value.startsWith(prefix)) inp.value = prefix + inp.value;
        inp.focus();
      };

      
      window._getUserAvatarByName = function (authorName) {
        try {
          const users = (state && Array.isArray(state.users)) ? state.users : [];
          const n = String(authorName || '').trim().toLowerCase();
          const u = users.find(x => String(x.fio || x.name || '').trim().toLowerCase() === n);
          if (u && u.avatar && u.showAvatar !== false) {
            return `<img src="${u.avatar}" alt="" style="width:24px;height:24px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:6px;" />`;
          }
          const ini = (String(authorName || 'Ж').trim()[0] || 'Ж').toUpperCase();
          return `<span style="width:24px;height:24px;border-radius:50%;background:#2c5e3b;color:#fff;font-size:0.7rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin-right:6px;">${escapeHtml(ini)}</span>`;
        } catch (_) { return ''; }
      };

      function renderCommentsList() {
        const wrap = document.getElementById('commentsListWrap');
        if (!wrap || !_activeCommentCtx) return;
        const list = (state.comments || []).filter(c => c.itemType === _activeCommentCtx.itemType && c.itemId === _activeCommentCtx.itemId);
        if (!list.length) {
          wrap.innerHTML = '<div style="font-size:0.85rem; color:var(--ink-muted); padding:6px 0;">Пока нет комментариев — станьте первым!</div>';
          return;
        }
        const curU = getCurrentUser();
        const curKey = curU ? getUserKey(curU) : '';
        wrap.innerHTML = list.map(c => {
          const canDel = curKey && c.createdBy && curKey === c.createdBy;
          const dt = c.createdAt ? new Date(c.createdAt).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
          return `
            <div class="comment-item">
              <div class="comment-meta">
                <strong>${window._getUserAvatarByName(c.author || 'Житель')}${escapeHtml(c.author || 'Житель')}</strong>
                <span>${dt} · <button type="button" class="comment-reply-btn" onclick="window._replyToComment('${escapeHtml(c.author || 'Участник').replace(/'/g, '')}')">↩ Ответить</button>${canDel ? ` · <button type="button" class="inline-link-btn" data-del-comment="${escapeHtml(c.id)}">Удалить</button>` : ''}</span>
              </div>
              <div>${escapeHtml(c.text)}</div>
            </div>
          `;
        }).join('');
      }

      function computeUserStatsPublic(u) {
        const key = getUserKey(u);
        const normP = normalizePhone(u.phone);
        const fioLow = (u.fio || '').trim().toLowerCase();
        const uv = state.userVotes || {};
        const votes = Array.from(new Set([
          ...(normP && Array.isArray(uv[normP]) ? uv[normP] : []),
          ...(u.phone && Array.isArray(uv[u.phone]) ? uv[u.phone] : [])
        ])).length;
        const match = (it) => {
          if (!isVisibleItem(it)) return false;
          const cb = (it.createdBy || '').trim().toLowerCase();
          if (cb && (cb === key || (normP && cb === normP))) return true;
          const auth = (it.author || '').trim().toLowerCase();
          return fioLow && fioLow.length >= 3 && auth === fioLow;
        };
        const mems = (state.memories || []).filter(match).length;
        const ideas = (state.ideas || []).filter(match).length;
        const crafts = (state.crafts || []).filter(match).length;
        const dlgs = (state.dialogues || []).filter(match).length;
        const comments = (state.comments || []).filter(c => {
          const cb = (c.createdBy || '').trim().toLowerCase();
          return (cb && (cb === key || (normP && cb === normP))) || (fioLow && (c.author || '').toLowerCase() === fioLow);
        }).length;
        const posts = mems + ideas + crafts + dlgs;
        const metrics = { mems, ideas, craftsDlgs: crafts + dlgs, votes, comments, posts };
        const manual = Array.isArray(u.manualBadges) ? u.manualBadges : [];
        const badges = [];
        const badgeItems = [];
        getBadgeConfig().forEach(b => {
          const earnedAuto = b.metric !== 'manual' && (metrics[b.metric] || 0) >= b.threshold;
          const earnedManual = manual.includes(b.id);
          if (earnedAuto || earnedManual) {
            badges.push(`${b.icon} ${b.name}`);
            badgeItems.push({ id: b.id, name: b.name, icon: b.icon, img: (window.KM_BADGE_IMGS && window.KM_BADGE_IMGS[b.id]) || b.img || `./badges/${b.id}.png` });
          }
        });
        return { votes, mems, ideas, crafts, dlgs, comments, posts, score: posts * 3 + votes + comments, badges, badgeItems };
      }

      function renderLeaderboard() {
        const wrap = document.getElementById('leaderboardGrid');
        if (!wrap) return;
        const users = (state.users || []).filter(u => (u.status || 'active') !== 'banned');
        const ranked = users
          .map(u => ({ name: u.fio || 'Житель города', code: u.userId || u.userCode || u.seqId || u.id || '', st: computeUserStatsPublic(u) }))
          .filter(x => x.st.score > 0)
          .sort((a, b) => b.st.score - a.st.score)
          .slice(0, 6);
        if (!ranked.length) {
          wrap.innerHTML = '<div style="font-size:0.86rem; color:var(--ink-muted); padding:6px 0;">Пока нет активности — станьте первым участником рейтинга!</div>';
          return;
        }
        const medals = ['1 место', '2 место', '3 место'];
        wrap.innerHTML = ranked.map((r, idx) => `
          <div class="leader-card">
            <div class="leader-rank">${medals[idx] || (idx + 1) + ' место'}</div>
            <div class="leader-name">${r.code ? `<a href="./profile.html?u=${encodeURIComponent(r.code)}" style="color:inherit;text-decoration:none;border-bottom:1px dotted currentColor;">${escapeHtml(r.name)}</a>` : escapeHtml(r.name)}</div>
            <div class="leader-score">Публикаций: ${r.st.posts} · Голосов: ${r.st.votes}</div>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              ${(r.st.badgeItems || []).map(b => `<span class="badge-chip" style="display:inline-flex;align-items:center;gap:4px;"><img src="${escapeHtml((window.KM_BADGE_IMGS && window.KM_BADGE_IMGS[b.id]) || b.img)}" alt="" style="width:16px;height:20px;object-fit:contain;vertical-align:middle;" onerror="this.style.display='none'" />${escapeHtml(b.name)}</span>`).join('') || '<span class="badge-chip">Участник</span>'}
            </div>
          </div>
        `).join('');
      }

      function shareItem(title, typeLabel, tab, postId) {
        const base = 'https://gorod-arhiv.github.io/';
        const url = (tab && postId)
          ? `${base}?tab=${encodeURIComponent(tab)}&post=${encodeURIComponent(postId)}`
          : base;
        const text = `«${title}» (${typeLabel}) на платформе «Города-архивы: Козлов — Мичуринск»`;
        if (navigator.share) {
          navigator.share({ title, text, url }).catch(() => {});
          return;
        }
        const full = `${text} — ${url}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(full).then(() => showToast('Прямая ссылка на запись скопирована!')).catch(() => showToast(full));
        } else {
          prompt('Скопируйте прямую ссылку:', full);
        }
      }

      let _deepLinkDone = false;
      function handleDeepLink() {
        try {
          const sp = new URLSearchParams(window.location.search);
          if (sp.get('openProfile') === '1' && typeof openAuthModal === 'function' && getCurrentUser()) {
            openAuthModal('profile');
          }
        } catch (_) {}
        if (_deepLinkDone) return;
        let params;
        try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
        const tab = params.get('tab');
        const postId = params.get('post');
        if (!tab && !postId) { _deepLinkDone = true; return; }
        if (tab && ['overview', 'memory', 'crafts', 'future', 'dialogue'].includes(tab)) {
          switchTab(tab);
        }
        if (postId) {
          // Ensure search filters don't hide the target post
          if (tab === 'memory') { activeEra = 'all'; memorySearchQuery = ''; renderMemories(); }
          if (tab === 'crafts') { activeCraftCat = 'Все'; renderCrafts(); }
          if (tab === 'future') { ideaSearchQuery = ''; renderIdeas(); }
          setTimeout(() => {
            const safeId = (window.CSS && CSS.escape) ? CSS.escape(postId) : postId.replace(/"/g, '');
            const el = document.querySelector(`[data-post-id="${safeId}"]`);
            if (el) {
              _deepLinkDone = true;
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              el.classList.add('card-highlight');
              setTimeout(() => el.classList.remove('card-highlight'), 4500);
            }
          }, 180);
        } else {
          _deepLinkDone = true;
        }
      }

      function reportItem(itemType, itemId, itemTitle) {
        if (!guardUserCanAct()) return;
        const reason = prompt(`Пожаловаться на «${itemTitle}». Укажите причину (спам, оскорбление, ошибка и т.п.):`, '');
        if (reason === null) return;
        if (!reason.trim()) { showToast('Укажите причину жалобы'); return; }
        if (!Array.isArray(state.reports)) state.reports = [];
        const u = getCurrentUser();
        state.reports.unshift({
          id: 'r' + Date.now(),
          itemType,
          itemId,
          itemTitle,
          reason: reason.trim().slice(0, 300),
          reporter: u ? (u.fio || u.email || u.phone) : 'Гость',
          createdAt: new Date().toISOString()
        });
        saveState(true);
        pushStateToCloud();
        notifyAdminTg(`Новая жалоба на «${itemTitle}»: ${reason.trim().slice(0, 120)}`);
        showToast('Жалоба отправлена модератору');
      }

      function renderStats() {
        document.getElementById('statMemories').textContent = state.memories.length;
        document.getElementById('statIdeas').textContent = state.ideas.length;
      }

      /* Map */
      let memoryMap = null;
      let mapMarkers = [];
      let mapMarkersById = {};
      let draftMarker = null;
      let dragMarkersMode = false;
      let is3DMode = true;


      const DEFAULT_CITY_CENTER = [40.503, 52.895]; // [lng, lat]
      const MICHGAU_CENTER = [40.515283, 52.885536];    // [lng, lat]
      const OSM_FALLBACK_STYLE = {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap'
          }
        },
        layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm' }]
      };

      function parseCoord(val) {
        if (val === null || val === undefined || val === '') return NaN;
        const n = parseFloat(String(val).trim().replace(',', '.'));
        return Number.isFinite(n) ? n : NaN;
      }

      function toValidLatLng(m) {
        if (!m) return null;
        const lat = parseCoord(m.lat);
        const lng = parseCoord(m.lng);
        if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
        return { lat, lng };
      }

      let isSatelliteMode = false;

      function enhance3DMapColors(map, satelliteOn) {
        if (!map || !map.getStyle) return;
        try {
          const style = map.getStyle();
          const layers = (style && style.layers) ? style.layers : [];
          // Показываем аккуратные плоские контуры зданий на схеме, без громоздких 3D-коробок
          layers.forEach(l => {
            if (l.type === 'fill-extrusion') {
              try { map.setLayoutProperty(l.id, 'visibility', 'none'); } catch (_) {}
            } else if (l.id === 'building' || l.id.startsWith('building-')) {
              try {
                map.setLayoutProperty(l.id, 'visibility', 'visible');
                if (l.type === 'fill') {
                  map.setPaintProperty(l.id, 'fill-color', '#e8e2d8');
                  map.setPaintProperty(l.id, 'fill-outline-color', '#cfc5b6');
                  map.setPaintProperty(l.id, 'fill-opacity', 0.95);
                }
              } catch (_) {}
            } else if (l.type === 'symbol' && (l.id.includes('housenumber') || l.id.includes('house_number') || l.id.includes('address'))) {
              try {
                map.setLayoutProperty(l.id, 'visibility', 'visible');
                map.setPaintProperty(l.id, 'text-color', '#5b5146');
                map.setPaintProperty(l.id, 'text-halo-color', '#ffffff');
                map.setPaintProperty(l.id, 'text-halo-width', 1.4);
              } catch (_) {}
            }
          });

          // Чёткий спутник с русскими названиями улиц (точное совпадение координат, без сдвига)
          if (!map.getSource('hq-satellite')) {
            map.addSource('hq-satellite', {
              type: 'raster',
              tiles: [
                'https://mt0.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&hl=ru',
                'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&hl=ru',
                'https://mt2.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&hl=ru',
                'https://mt3.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&hl=ru'
              ],
              tileSize: 256,
              maxzoom: 20
            });
          }
          if (!map.getLayer('hq-satellite-layer')) {
            // Кладём спутник поверх подложки схемы (сразу со всеми русскими подписями на самом снимке)
            map.addLayer({
              id: 'hq-satellite-layer',
              type: 'raster',
              source: 'hq-satellite',
              paint: { 'raster-opacity': 1 },
              layout: { visibility: satelliteOn ? 'visible' : 'none' }
            });
          } else {
            map.setLayoutProperty('hq-satellite-layer', 'visibility', satelliteOn ? 'visible' : 'none');
          }
        } catch (_) {}
      }

      function eraColor(era) {
        if (era === 'past') return '#7a2e2b';
        if (era === 'future') return '#b08030';
        return '#2c5e3b';
      }

      function setDraftCoords(lat, lng, fly) {
        const rLat = Number(parseCoord(lat).toFixed(5));
        const rLng = Number(parseCoord(lng).toFixed(5));
        if (Number.isNaN(rLat) || Number.isNaN(rLng)) return;
        document.getElementById('memLat').value = rLat;
        document.getElementById('memLng').value = rLng;
        document.getElementById('pickedCoordsLabel').textContent = `Выбрано: ${rLat}, ${rLng}`;
        if (memoryMap) {
          if (!draftMarker) {
            const el = document.createElement('div');
            el.className = 'pin-draft';
            el.title = 'Перетащите для точного выбора места';
            draftMarker = new maplibregl.Marker({ element: el, draggable: true, anchor: 'center' })
              .setLngLat([rLng, rLat])
              .addTo(memoryMap);
            draftMarker.on('dragend', () => {
              const p = draftMarker.getLngLat();
              setDraftCoords(p.lat, p.lng, false);
            });
          } else {
            draftMarker.setLngLat([rLng, rLat]);
          }
          if (fly) {
            memoryMap.flyTo({ center: [rLng, rLat], zoom: Math.max(memoryMap.getZoom(), 16), pitch: is3DMode ? 55 : 0, speed: 1.2 });
          }
        }
      }

      function initMemoryMap() {
        if (memoryMap) return;
        if (typeof maplibregl === 'undefined') {
          const el = document.getElementById('memoryMap');
          if (el) el.innerHTML = '<div style="padding:30px;text-align:center;color:var(--ink-muted);">Не удалось загрузить библиотеку 3D-карты. Проверьте интернет-соединение.</div>';
          return;
        }
        memoryMap = new maplibregl.Map({
          container: 'memoryMap',
          style: 'https://tiles.openfreemap.org/styles/liberty',
          center: DEFAULT_CITY_CENTER,
          zoom: 14.3,
          pitch: 55,
          bearing: -18,
          antialias: true,
          attributionControl: false
        });
        memoryMap.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

        let fallbackUsed = false;
        memoryMap.on('error', (ev) => {
          if (fallbackUsed) return;
          const msg = (ev && ev.error && ev.error.message) ? String(ev.error.message) : '';
          if (msg.includes('openfreemap') || msg.includes('Failed to fetch') || msg.includes('style')) {
            fallbackUsed = true;
            try { memoryMap.setStyle(OSM_FALLBACK_STYLE); } catch (_) {}
          }
        });

        memoryMap.on('load', () => {
          enhance3DMapColors(memoryMap, false);
          renderMapMarkers(getFilteredMemories());
        });

        let _placePopup = null;
        window._usePlaceForMemory = (lat, lng, label) => {
          setDraftCoords(lat, lng, true);
          if (_placePopup) { _placePopup.remove(); _placePopup = null; }
          const formEl = document.getElementById('memoryForm');
          if (formEl) {
            const titleInput = document.getElementById('memTitle');
            if (titleInput && !titleInput.value.trim() && label) titleInput.value = label;
            formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          showToast('Координаты подставлены в форму');
        };

        memoryMap.on('click', async (e) => {
          const lat = Number(e.lngLat.lat.toFixed(6));
          const lng = Number(e.lngLat.lng.toFixed(6));

          if (pickMode) {
            setDraftCoords(lat, lng, false);
            pickMode = false;
            const btn = document.getElementById('pickOnMapBtn');
            if (btn) {
              btn.textContent = 'Указать место на карте';
              btn.classList.remove('map-btn-active');
            }
            document.getElementById('memoryMap')?.classList.remove('pick-mode');
            showToast('Точка указана на карте');
            return;
          }

          // Не перехватываем клик по существующему кружку-метке
          if (e.originalEvent && e.originalEvent.target && e.originalEvent.target.closest('.pin-circle-wrap, .pin-draft, .maplibregl-popup')) {
            return;
          }

          if (_placePopup) { _placePopup.remove(); _placePopup = null; }
          const routeUrl = `https://yandex.ru/maps/?rtext=~${lat},${lng}`;
          const buildCard = (title, sub, safeTitle) => `
            <div style="min-width:215px; font-family:var(--font-sans);">
              <div style="font-weight:700; font-size:0.95rem; line-height:1.28; margin-bottom:2px;">${escapeHtml(title)}</div>
              <div style="font-size:0.78rem; opacity:0.72; margin-bottom:8px;">${escapeHtml(sub)}</div>
              <button type="button" class="btn btn-primary btn-sm" style="width:100%; margin-bottom:8px;" onclick="window._usePlaceForMemory(${lat}, ${lng}, '${safeTitle}')">Добавить историю сюда</button>
              <div style="display:flex; gap:10px; justify-content:space-between; border-top:1px solid rgba(120,120,120,0.22); padding-top:7px; font-size:0.78rem;">
                <a href="${routeUrl}" target="_blank" rel="noopener" style="color:var(--green, #2c5e3b); font-weight:600; text-decoration:none;">Маршрут</a>
                <button type="button" style="background:none; border:none; padding:0; color:var(--ink-muted); cursor:pointer; font-size:0.78rem;" onclick="navigator.clipboard?.writeText('${lat}, ${lng}'); showToast('Координаты скопированы');">Копировать ${lat.toFixed(4)}, ${lng.toFixed(4)}</button>
              </div>
            </div>`;

          _placePopup = new maplibregl.Popup({ offset: 6, maxWidth: '280px' })
            .setLngLat([lng, lat])
            .setHTML(buildCard('Определяем адрес...', `${lat.toFixed(5)}, ${lng.toFixed(5)}`, ''))
            .addTo(memoryMap);

          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=ru`);
            if (!res.ok) throw new Error('geo fail');
            const data = await res.json();
            const a = data.address || {};
            const mainParts = [
              a.road || a.pedestrian || a.neighbourhood || a.suburb || data.name || 'Точка на карте',
              a.house_number || ''
            ].filter(Boolean);
            const title = mainParts.join(', ');
            const subParts = [a.city || a.town || a.village || 'Мичуринск', a.state || 'Тамбовская область'].filter(Boolean);
            const sub = subParts.join(', ');
            const safeTitle = escapeHtml(title).replace(/'/g, '&#39;');
            if (_placePopup && _placePopup.isOpen()) {
              _placePopup.setHTML(buildCard(title, sub, safeTitle));
            }
          } catch (_) {
            if (_placePopup && _placePopup.isOpen()) {
              _placePopup.setHTML(buildCard('Точка на карте', `${lat.toFixed(5)}, ${lng.toFixed(5)}`, ''));
            }
          }
        });
      }

      function getFilteredMemories() {
        const qMem = (memorySearchQuery || '').trim().toLowerCase();
        return (state.memories || []).filter(m => {
          if (!isVisibleItem(m)) return false;
          if (activeEra !== 'all' && m.era !== activeEra) return false;
          if (typeof timelineYearMax === 'number' && timelineYearMax < 2045) {
            const my = parseMemoryStartYear(m);
            if (my > timelineYearMax) return false;
          }
          if (qMem && !`${m.title || ''} ${m.desc || ''} ${m.author || ''} ${m.year || ''}`.toLowerCase().includes(qMem)) return false;
          return true;
        });
      }

      function renderMapMarkers(list) {
        if (!memoryMap) return;
        mapMarkers.forEach(mk => mk.remove());
        mapMarkers = [];
        mapMarkersById = {};
        list.forEach(m => {
          const coords = toValidLatLng(m);
          if (!coords) return;
          const el = document.createElement('div');
          el.className = 'pin-circle-wrap';
          const c = eraColor(m.era);
          const photoStyle = m.img ? `background-image:url('${escapeHtml(m.img)}');` : `background:${c};`;
          const innerDot = m.img ? '' : '<span class="pin-circle-inner"></span>';
          el.innerHTML = `<span class="pin-circle-ring" style="background:${c};"></span><span class="pin-circle-dot" style="${photoStyle}border-color:${m.img ? c : '#fff'};">${innerDot}</span>`;
          const popupImg = m.img ? `<img src="${m.img}" alt="${escapeHtml(m.title)}" style="width:100%;max-height:110px;object-fit:cover;border-radius:8px;margin-top:6px;" />` : '';
          const popupBtns = `<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">`
            + `<button type="button" class="btn btn-outline btn-sm" style="padding:4px 8px;font-size:11px;" onclick="window._editMemoryPhoto('${m.id}')">${m.img ? 'Изменить фото' : 'Добавить фото'}</button>`
            + (m.img ? `<button type="button" class="btn btn-outline btn-sm" style="padding:4px 8px;font-size:11px;" onclick="window._removeMemoryPhoto('${m.id}')">Удалить фото</button>` : '')
            + `</div>`;
          const popup = new maplibregl.Popup({ offset: 18, maxWidth: '260px' }).setHTML(
            `<div style="min-width:190px;"><strong>${escapeHtml(m.title)}</strong><br><small style="opacity:0.78;">${ERA_LABELS[m.era] || ''} · ${escapeHtml(m.year || '')}</small><br><small style="opacity:0.65;">${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}</small>${popupImg}<p style="margin-top:6px;font-size:12px;line-height:1.45;">${escapeHtml(m.desc || '')}</p>${popupBtns}</div>`
          );
          const marker = new maplibregl.Marker({ element: el, draggable: dragMarkersMode, anchor: 'center' })
            .setLngLat([coords.lng, coords.lat])
            .setPopup(popup)
            .addTo(memoryMap);

          marker.on('dragend', () => {
            const pos = marker.getLngLat();
            m.lat = Number(pos.lat.toFixed(5));
            m.lng = Number(pos.lng.toFixed(5));
            saveState(true);
            pushStateToCloud();
            showToast(`Координаты «${m.title}» сохранены`);
          });
          mapMarkers.push(marker);
          mapMarkersById[m.id] = marker;
        });
      }

      function renderMemories() {
        const grid = document.getElementById('memoryGrid');
        const qMem = (memorySearchQuery || '').trim().toLowerCase();
        const list = (state.memories || []).filter(m => {
          if (!isVisibleItem(m)) return false;
          if (activeEra !== 'all' && m.era !== activeEra) return false;
          if (qMem && !`${m.title || ''} ${m.desc || ''} ${m.author || ''} ${m.year || ''}`.toLowerCase().includes(qMem)) return false;
          return true;
        });
        renderMapMarkers(list);
        if (typeof renderRoutesBar === 'function') renderRoutesBar();
        grid.innerHTML = list.map(m => {
          const tagCls = m.era === 'past' ? 'tag-burgundy' : 'tag-green';
          const imgHtml = m.img ? `<img src="${m.img}" alt="${escapeHtml(m.title)}" style="width:100%;height:150px;object-fit:cover;border-radius:10px;margin-bottom:4px;" />` : '';
          return `
            <article class="card" data-post-id="${escapeHtml(m.id)}">
              ${imgHtml}${m.audio ? `<audio class="card-audio" controls preload="metadata" src="${m.audio}"></audio>` : ''}
              <div class="tag-row"><span class="${tagCls}">${ERA_LABELS[m.era] || m.era}</span><span class="tag-muted">${escapeHtml(m.year)}</span></div>
              <h3>${escapeHtml(m.title)}</h3>
              <p>${escapeHtml(m.desc)}</p>
              <div class="mem-card-actions" style="flex-wrap:wrap;gap:6px;">
                <span>${escapeHtml(m.author || 'Житель города')}</span>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-photo="${m.id}">${m.img ? 'Изменить фото' : 'Добавить фото'}</button>
                  ${m.img ? `<button type="button" class="btn btn-outline btn-sm" data-remove-photo="${m.id}">Удалить фото</button>` : ''}
                  <button type="button" class="btn btn-outline btn-sm" data-focus-id="${m.id}">На карте</button>
                </div>
              </div>
              <div class="card-mini-actions">
                <button type="button" class="mini-link-btn" data-comments-type="memories" data-comments-id="${escapeHtml(m.id)}" data-comments-title="${escapeHtml(m.title)}">Обсудить (${getCommentsCount('memories', m.id)})</button>
                <button type="button" class="fav-btn" data-fav-type="memories" data-fav-id="${escapeHtml(m.id)}">${isFav('memories', m.id) ? '★' : '☆'} В избранное</button>
                <button type="button" class="mini-link-btn" data-share-tab="memory" data-share-id="${escapeHtml(m.id)}" data-share-title="${escapeHtml(m.title)}" data-share-type="Карта памяти">Поделиться</button>
                <button type="button" class="mini-link-btn report" data-report-type="memories" data-report-id="${m.id}" data-report-title="${escapeHtml(m.title)}">Пожаловаться</button>
              </div>
            </article>
          `;
        }).join('');
      }

      function renderCrafts() {
        const chips = document.getElementById('craftChips');
        chips.innerHTML = CRAFT_CATS.map(c =>
          `<button class="chip ${c === activeCraftCat ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
        ).join('');
        const catSelect = document.getElementById('craftCat');
        if (catSelect && activeCraftCat !== 'Все') catSelect.value = activeCraftCat;
        const grid = document.getElementById('craftsGrid');
        const list = (state.crafts || []).filter(c => isVisibleItem(c) && (activeCraftCat === 'Все' || c.cat === activeCraftCat));
        grid.innerHTML = list.map(c => {
          const imgHtml = c.img ? `<img src="${c.img}" alt="${escapeHtml(c.title)}" style="width:100%;height:150px;object-fit:cover;border-radius:10px;margin-bottom:6px;" />` : '';
          const metaParts = [c.author, c.period].filter(Boolean).map(escapeHtml).join(' · ');
          const periodTag = c.period ? `<span class="tag-muted">${escapeHtml(c.period)}</span>` : '';
          return `
            <article class="card" data-post-id="${escapeHtml(c.id)}">
              ${imgHtml}
              <div class="tag-row"><span class="tag-green">${escapeHtml(c.cat)}</span>${periodTag}</div>
              <h3>${escapeHtml(c.title)}</h3>
              <p>${escapeHtml(c.desc)}</p>
              <div class="mem-card-actions" style="margin-top:auto;">
                <span>${metaParts || 'Городской каталог'}</span>
                <button type="button" class="btn btn-outline btn-sm" data-delete-craft="${c.id}">Удалить</button>
              </div>
              <div class="card-mini-actions">
                <button type="button" class="mini-link-btn" data-comments-type="crafts" data-comments-id="${escapeHtml(c.id)}" data-comments-title="${escapeHtml(c.title)}">Обсудить (${getCommentsCount('crafts', c.id)})</button>
                <button type="button" class="mini-link-btn" data-share-tab="crafts" data-share-id="${escapeHtml(c.id)}" data-share-title="${escapeHtml(c.title)}" data-share-type="Ремёсла и смыслы">Поделиться</button>
                <button type="button" class="mini-link-btn report" data-report-type="crafts" data-report-id="${c.id}" data-report-title="${escapeHtml(c.title)}">Пожаловаться</button>
              </div>
            </article>
          `;
        }).join('');
      }

      function renderDialogues() {
        const grid = document.getElementById('dialogueGrid');
        if (!grid) return;
        const list = (Array.isArray(state.dialogues) ? state.dialogues : []).filter(isVisibleItem);
        grid.innerHTML = list.map(d => {
          const tagCls = d.tag === 'Наставничество' ? 'tag-burgundy' : 'tag-green';
          const imgHtml = d.img ? `<img src="${d.img}" alt="${escapeHtml(d.title)}" style="width:100%;height:150px;object-fit:cover;border-radius:10px;margin-bottom:6px;" />` : '';
          const groupTag = d.group ? `<span class="tag-muted">${escapeHtml(d.group)}</span>` : '';
          return `
            <article class="card" data-post-id="${escapeHtml(d.id)}">
              ${imgHtml}${d.audio ? `<audio class="card-audio" controls preload="metadata" src="${d.audio}"></audio>` : ''}
              <div class="tag-row"><span class="${tagCls}">${escapeHtml(d.tag || 'Рукопись')}</span>${groupTag}</div>
              <h3>${escapeHtml(d.title)}</h3>
              <p>${escapeHtml(d.desc)}</p>
              <div class="mem-card-actions" style="margin-top:auto;">
                <span>${escapeHtml(d.author || 'Участник диалога')}</span>
                <button type="button" class="btn btn-outline btn-sm" data-delete-dialogue="${d.id}">Удалить</button>
              </div>
              <div class="card-mini-actions">
                <button type="button" class="mini-link-btn" data-comments-type="dialogues" data-comments-id="${escapeHtml(d.id)}" data-comments-title="${escapeHtml(d.title)}">Обсудить (${getCommentsCount('dialogues', d.id)})</button>
                <button type="button" class="mini-link-btn" data-share-tab="dialogue" data-share-id="${escapeHtml(d.id)}" data-share-title="${escapeHtml(d.title)}" data-share-type="Диалог поколений">Поделиться</button>
                <button type="button" class="mini-link-btn report" data-report-type="dialogues" data-report-id="${d.id}" data-report-title="${escapeHtml(d.title)}">Пожаловаться</button>
              </div>
            </article>
          `;
        }).join('');
      }

      function renderIdeas() {
        const user = getCurrentUser();
        const userVoteList = user ? (state.userVotes[normalizePhone(user.phone)] || []) : [];
        const grid = document.getElementById('ideasGrid');
        const qIdea = (ideaSearchQuery || '').trim().toLowerCase();
        const filteredIdeas = (state.ideas || []).filter(i => {
          if (!isVisibleItem(i)) return false;
          if (qIdea && !`${i.title || ''} ${i.place || ''} ${i.before || ''} ${i.after || ''}`.toLowerCase().includes(qIdea)) return false;
          return true;
        });
        const sorted = ideaSortMode === 'new'
          ? [...filteredIdeas].sort((a, b) => String(b.id).localeCompare(String(a.id)))
          : [...filteredIdeas].sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0));
        grid.innerHTML = sorted.map(i => {
          const voted = user && userVoteList.includes(i.id);
          return `
            <article class="card" data-post-id="${escapeHtml(i.id)}">
              <div class="tag-row"><span class="tag-burgundy">Проект 2035–2045</span><span class="tag-muted">${escapeHtml(i.place)}</span></div>
              <h3>${escapeHtml(i.title)}</h3>
              ${(() => {
                const _iB = i.imgBefore || i.photo || i.image || i.img || '';
                const _iA = i.imgAfter || '';
                if (_iB && _iA) {
                  return `<div class="ba-slider">
                  <img src="${_iB}" alt="Было" />
                  <img src="${_iA}" class="ba-img-after" alt="Станет" />
                  <div class="ba-divider"></div>
                  <div class="ba-handle">⇄</div>
                  <span class="ba-pill left">Было</span>
                  <span class="ba-pill right">Станет</span>
                  <input type="range" min="0" max="100" value="50" data-ba-range aria-label="Сравнение было и станет" />
                </div>`;
                }
                const _single = _iA || _iB;
                return _single ? `<img src="${_single}" alt="" style="width:100%;max-height:240px;object-fit:cover;border-radius:10px;margin:6px 0;cursor:pointer;" onclick="window.open(this.src,'_blank')" />` : '';
              })()}
              ${(i.before || i.text || i.desc) ? `<div class="ba-box"><div class="ba-label ba-before">Было (2026)</div><div style="white-space:pre-wrap;">${escapeHtml(i.before || i.text || i.desc || '')}</div></div>` : ''}
              ${(i.after || i.text || i.desc) ? `<div class="ba-box"><div class="ba-label ba-after">Станет (2035–2045)</div><div style="white-space:pre-wrap;">${escapeHtml(i.after || i.text || i.desc || '')}</div></div>` : ''}
              <div style="font-size:0.72rem; margin:2px 0 6px; ${i.adminApproved === true || i.modStatus === 'approved' ? 'color:#15803d;font-weight:600;' : 'color:#b45309;'}">${i.adminApproved === true || i.modStatus === 'approved' ? 'Пост подтверждён администрацией' : 'Не подтверждено администрацией'}</div>
              <div class="vote-row">
                <span class="vote-count">Голосов: ${i.votes}</span>
                <button class="btn ${voted ? 'btn-outline' : 'btn-primary'}" data-vote="${i.id}">${voted ? 'Голос учтён ✓' : 'Поддержать'}</button>
              </div>
              <div class="card-mini-actions">
                <button type="button" class="mini-link-btn" data-comments-type="ideas" data-comments-id="${escapeHtml(i.id)}" data-comments-title="${escapeHtml(i.title)}">Обсудить (${getCommentsCount('ideas', i.id)})</button>
                <button type="button" class="mini-link-btn" data-share-tab="future" data-share-id="${escapeHtml(i.id)}" data-share-title="${escapeHtml(i.title)}" data-share-type="Конструктор будущего">Поделиться</button>
                <button type="button" class="mini-link-btn report" data-report-type="ideas" data-report-id="${i.id}" data-report-title="${escapeHtml(i.title)}">Пожаловаться</button>
              </div>
            </article>
          `;
        }).join('');
      }

      function applyVote(ideaId) {
        const user = getCurrentUser();
        if (!user) {
          pendingVoteIdeaId = ideaId;
          openAuthModal('register');
          showToast('Для голосования необходимо зарегистрироваться');
          return;
        }
        const key = normalizePhone(user.phone);
        if (!Array.isArray(state.userVotes[key])) state.userVotes[key] = [];
        const idea = state.ideas.find(x => x.id === ideaId);
        if (!idea) return;
        const idx = state.userVotes[key].indexOf(ideaId);
        if (idx >= 0) {
          state.userVotes[key].splice(idx, 1);
          idea.votes = Math.max(0, idea.votes - 1);
          showToast('Голос снят');
        } else {
          state.userVotes[key].push(ideaId);
          try { const _it = (state.ideas || []).find(x => x && String(x.id) === String(ideaId)); if (_it && typeof window._kmPushNotification === 'function') { const _au = (state.users || []).find(x => x && ((_it.createdBy && String(x.id||x.email||x.phone) === String(_it.createdBy)) || (_it.author && String(x.fio||'') === String(_it.author)))); if (_au && (!user || String(_au.id) !== String(user.id))) window._kmPushNotification({ toKeys: [_au.id, _au.userId, _au.userCode, _au.email, _au.phone], type: 'like', title: 'Новый голос / лайк', text: (user ? (user.fio || 'Участник') : 'Участник') + ' оценил(а) вашу идею «' + (_it.title || 'Публикация') + '».', link: './future.html' }); } } catch (_) {}
          idea.votes += 1;
          showToast('Голос учтён');
        }
        saveState();
        renderIdeas();
      }

      function bindEvents() {
        document.getElementById('brandHome').addEventListener('click', () => switchTab('overview'));
        document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
        document.querySelectorAll('[data-goto]').forEach(el => el.addEventListener('click', () => switchTab(el.dataset.goto)));

        // Theme toggle (managed cleanly by unified handler below)
        const _curTheme = localStorage.getItem('kozlov_theme') || localStorage.getItem('km_theme_v1') || localStorage.getItem('ga_fast_chat_theme_v1') || 'light';
        document.body.classList.toggle('dark', _curTheme === 'dark');
        document.body.classList.toggle('dark-theme', _curTheme === 'dark');
        document.documentElement.setAttribute('data-theme', _curTheme === 'dark' ? 'dark' : 'light');
        renderThemeIcon();

        // Account menu
        const menuBtn = document.getElementById('accountMenuBtn');
        const menuEl = document.getElementById('accountMenu');
        menuBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const open = menuEl.classList.toggle('open');
          menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        document.addEventListener('click', () => {
          menuEl.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });

        document.getElementById('menuRegisterBtn').addEventListener('click', () => openAuthModal('register'));
        document.getElementById('menuLoginBtn').addEventListener('click', () => openAuthModal('login'));
        document.getElementById('menuProfileBtn').addEventListener('click', () => { window.location.href = './profile.html'; });
        document.getElementById('menuLogoutBtn').addEventListener('click', () => {
          kmClearSession();
          saveState();
          renderAccountUI();
          renderIdeas();
          showToast('Вы вышли из аккаунта');
        });

        document.getElementById('authCloseBtn').addEventListener('click', closeAuthModal);
        document.getElementById('switchToLoginBtn').addEventListener('click', () => openAuthModal('login'));
        document.getElementById('switchToRegisterBtn').addEventListener('click', () => openAuthModal('register'));
        document.getElementById('profileLogoutBtn').addEventListener('click', () => {
          kmClearSession();
          saveState();
          renderAccountUI();
          renderIdeas();
          closeAuthModal();
          showToast('Вы вышли из аккаунта');
        });

        let _pendingReg = null;
        document.getElementById('registerForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const fio = document.getElementById('regFio').value.trim();
          const email = document.getElementById('regEmail').value.trim().toLowerCase();
          const phone = document.getElementById('regPhone').value.trim();
          const birth = document.getElementById('regBirth').value;
          const pass = document.getElementById('regPass').value;
          const msg = document.getElementById('regMsg');
          if (!fio || !email || !phone || !birth || pass.length < 6) return;
          const consentEl = document.getElementById('regConsent');
          if (!ensureConsentChecked('regConsent', 'regConsentRow', msg)) return;
          if (findProfanity(fio)) {
            msg.textContent = 'Недопустимые слова в ФИО. Соблюдайте правила сообщества.';
            showToast('Запрещены нецензурные слова');
            return;
          }

          _pendingReg = { fio, email, phone, birth, passHash: await hashPass(pass), rawPass: pass };
          msg.textContent = 'Отправляем код подтверждения на ' + email + '...';
          try {
            await sbSendEmailOtp(email);
            document.getElementById('regCodeStep').classList.remove('hidden');
            msg.textContent = 'Код отправлен! Проверьте почту (и папку «Спам»).';
            showToast('Код отправлен на Email');
          } catch (err) {
            // Save local account with password if Supabase email template/limit isn't ready
            msg.textContent = 'Не удалось отправить письмо (' + (err.message || '').slice(0, 80) + '). Аккаунт сохранён по паролю.';
            const norm = normalizePhone(phone);
            const idx = state.users.findIndex(u => normalizePhone(u.phone) === norm || (u.email && u.email.toLowerCase() === email));
            const uObj = { fio, email, phone, birth, passHash: _pendingReg.passHash, consentAcceptedAt: new Date().toISOString() };
            if (idx >= 0) state.users[idx] = Object.assign({}, state.users[idx], uObj);
            else state.users.push(uObj);
            state.currentUserPhone = phone;
            kmSaveSession(uObj);
            saveState();
            renderAccountUI();
            renderIdeas();
            showToast('Аккаунт создан (вход по паролю)');
          }
        });

        document.getElementById('regVerifyOtpBtn').addEventListener('click', async () => {
          const msg = document.getElementById('regMsg');
          if (!ensureConsentChecked('regConsent', 'regConsentRow', msg)) return;
          if (!_pendingReg) return;
          const code = document.getElementById('regOtpCode').value.trim();
          if (code.length < 4) { msg.textContent = 'Введите код из письма.'; return; }
          try {
            const authRes = await sbVerifyEmailOtp(_pendingReg.email, code);
            if (authRes && authRes.access_token) {
              localStorage.setItem('km_sb_access_token', authRes.access_token);
              try { await sbUpdatePassword(authRes.access_token, _pendingReg.rawPass); } catch (e) {}
            }
            const norm = normalizePhone(_pendingReg.phone);
            const idx = state.users.findIndex(u => normalizePhone(u.phone) === norm || (u.email && u.email.toLowerCase() === _pendingReg.email));
            const uObj = { fio: _pendingReg.fio, email: _pendingReg.email, phone: _pendingReg.phone, birth: _pendingReg.birth, passHash: _pendingReg.passHash, verified: true, consentAcceptedAt: new Date().toISOString() };
            if (idx >= 0) state.users[idx] = Object.assign({}, state.users[idx], uObj);
            else state.users.push(uObj);
            state.currentUserPhone = _pendingReg.phone;
            kmSaveSession(uObj);
            saveState();
            renderAccountUI();
            renderIdeas();
            openAuthModal('profile');
            showToast('Email подтверждён, добро пожаловать!');
          } catch (err) {
            msg.textContent = 'Неверный или истёкший код.';
          }
        });


        // --- Telegram Bot OTP Auth (@goroda_arhivy_michurinsk_bot) ---
        const TG_BOT_USERNAME = 'goroda_arhivy_michurinsk_bot';
        const TG_AUTH_URL = SB_URL + '/functions/v1/tg-auth';
        let _tgRegSession = '';
        let _tgLoginSession = '';

        function makeTgSessionKey() {
          const rnd = (crypto && crypto.getRandomValues)
            ? Array.from(crypto.getRandomValues(new Uint8Array(12))).map(b => b.toString(16).padStart(2, '0')).join('')
            : (Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
          return 'km_' + rnd;
        }

        async function verifyTgCode(sessionKey, code) {
          const res = await fetch(TG_AUTH_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': SB_KEY,
              'Authorization': 'Bearer ' + SB_KEY
            },
            body: JSON.stringify({ action: 'verify', session_key: sessionKey, code: String(code || '').trim() })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) {
            throw new Error(data.error || 'Неверный или истёкший код');
          }
          return data;
        }

        document.getElementById('regTgBtn')?.addEventListener('click', async () => {
          const fio = document.getElementById('regFio').value.trim();
          const email = document.getElementById('regEmail').value.trim().toLowerCase();
          const phone = document.getElementById('regPhone').value.trim();
          const birth = document.getElementById('regBirth').value;
          const pass = document.getElementById('regPass').value;
          const msg = document.getElementById('regMsg');
          const consentEl = document.getElementById('regConsent');

          if (!fio || !phone || !birth || pass.length < 6) {
            msg.textContent = 'Сначала заполните ФИО, телефон, дату рождения и пароль (минимум 6 символов).';
            return;
          }
          if (!ensureConsentChecked('regConsent', 'regConsentRow', msg)) return;
          if (findProfanity(fio)) {
            msg.textContent = 'Недопустимые слова в ФИО. Соблюдайте правила сообщества.';
            showToast('Запрещены нецензурные слова');
            return;
          }

          _pendingReg = { fio, email, phone, birth, passHash: await hashPass(pass), rawPass: pass };
          _tgRegSession = makeTgSessionKey();
          const url = `https://t.me/${TG_BOT_USERNAME}?start=${encodeURIComponent(_tgRegSession)}`;
          const openLink = document.getElementById('regTgOpenLink');
          if (openLink) openLink.href = url;
          document.getElementById('regTgStep').classList.remove('hidden');
          msg.textContent = 'Откройте бота в Telegram, нажмите «Запустить» и введите полученный код.';
          window.open(url, '_blank', 'noopener');
        });

        document.getElementById('regTgVerifyBtn')?.addEventListener('click', async () => {
          const msg = document.getElementById('regMsg');
          if (!ensureConsentChecked('regConsent', 'regConsentRow', msg)) return;
          const code = document.getElementById('regTgCode').value.trim();
          if (!_pendingReg || !_tgRegSession) { msg.textContent = 'Сначала нажмите «Получить код в Telegram».'; return; }
          if (code.length < 4) { msg.textContent = 'Введите 6-значный код из Telegram.'; return; }
          msg.textContent = 'Проверяем код...';
          try {
            const data = await verifyTgCode(_tgRegSession, code);
            const norm = normalizePhone(_pendingReg.phone);
            const idx = state.users.findIndex(u => phonesMatch(u.phone, _pendingReg.phone) || (data.tg_user_id && u.tgUserId && String(u.tgUserId) === String(data.tg_user_id)));
            const uObj = {
              fio: _pendingReg.fio,
              email: _pendingReg.email || '',
              phone: _pendingReg.phone,
              birth: _pendingReg.birth,
              passHash: _pendingReg.passHash,
              verified: true,
              tgUserId: data.tg_user_id || null,
              tgUsername: data.tg_username || '',
              consentAcceptedAt: new Date().toISOString()
            };
            if (idx >= 0) state.users[idx] = Object.assign({}, state.users[idx], uObj);
            else state.users.push(uObj);
            state.currentUserPhone = _pendingReg.phone;
            kmSaveSession(uObj);
            saveState();
            renderAccountUI();
            checkCurrentUserModerationBanner();
            renderIdeas();
            openAuthModal('profile');
            showToast('Аккаунт подтверждён через Telegram!');
          } catch (err) {
            msg.textContent = err.message || 'Неверный или истёкший код.';
          }
        });

        function ensureConsentChecked(checkboxId, rowId, msgEl) {
          const cb = document.getElementById(checkboxId);
          const row = document.getElementById(rowId);
          if (!cb || cb.checked) {
            if (row) row.classList.remove('consent-error');
            return true;
          }
          if (row) row.classList.add('consent-error');
          const txt = 'Отметьте галочку согласия на обработку персональных данных, чтобы продолжить.';
          if (msgEl) { msgEl.style.color = '#b91c1c'; msgEl.textContent = txt; }
          showToast(txt);
          try { cb.focus(); } catch (_) {}
          return false;
        }
        ['regConsent', 'loginConsent'].forEach(id => {
          document.getElementById(id)?.addEventListener('change', (ev) => {
            if (ev.target.checked) {
              document.getElementById(id + 'Row')?.classList.remove('consent-error');
            }
          });
        });

        document.getElementById('loginTgBtn')?.addEventListener('click', () => {
          if (!ensureConsentChecked('loginConsent', 'loginConsentRow', document.getElementById('loginMsg'))) return;
          const msg = document.getElementById('loginMsg');
          const tgMsg = document.getElementById('loginTgMsg');
          _tgLoginSession = makeTgSessionKey();
          try { localStorage.setItem('km_tg_login_session', _tgLoginSession); } catch (e) {}
          const url = `https://t.me/${TG_BOT_USERNAME}?start=${encodeURIComponent(_tgLoginSession)}`;
          document.getElementById('loginTgStep').classList.remove('hidden');
          const txt = 'Откройте бота в Telegram, нажмите «Запустить» и введите код.';
          if (msg) msg.textContent = txt;
          if (tgMsg) { tgMsg.style.color = ''; tgMsg.textContent = ''; }
          window.open(url, '_blank', 'noopener');
        });

        async function handleTgLoginSubmit() {
          const code = (document.getElementById('loginTgCode').value || '').trim();
          const msg = document.getElementById('loginMsg');
          const tgMsg = document.getElementById('loginTgMsg');
          if (!ensureConsentChecked('loginConsent', 'loginConsentRow', msg)) {
            if (tgMsg) { tgMsg.style.color = '#b91c1c'; tgMsg.textContent = 'Сначала отметьте галочку согласия.'; }
            return;
          }
          const setStatus = (text, color) => {
            if (msg) { msg.style.color = color || ''; msg.textContent = text; }
            if (tgMsg) { tgMsg.style.color = color || ''; tgMsg.textContent = text; }
          };
          if (!_tgLoginSession) {
            try { _tgLoginSession = localStorage.getItem('km_tg_login_session') || ''; } catch (e) {}
          }
          if (!_tgLoginSession) {
            setStatus('Сначала нажмите «Войти через Telegram».', '#b91c1c');
            showToast('Сначала нажмите «Войти через Telegram»');
            return;
          }
          if (code.length < 4) {
            setStatus('Введите 6-значный код из Telegram.', '#b91c1c');
            showToast('Введите 6-значный код');
            return;
          }
          setStatus('Проверяем код...', '#229ED9');
          try {
            const data = await verifyTgCode(_tgLoginSession, code);
            let found = state.users.find(u => data.tg_user_id && u.tgUserId && String(u.tgUserId) === String(data.tg_user_id));
            if (!found) {
              const typed = (document.getElementById('loginEmail').value || '').trim().toLowerCase();
              found = state.users.find(u =>
                (typed && u.email && u.email.toLowerCase() === typed) ||
                (typed && phonesMatch(u.phone, typed))
              );
              if (found && data.tg_user_id) {
                found.tgUserId = data.tg_user_id;
                found.tgUsername = data.tg_username || found.tgUsername || '';
                found.verified = true;
              }
            }
            if (!found) {
              setStatus('Аккаунт с этим Telegram или номером не найден. Сначала зарегистрируйтесь.', '#b91c1c');
              showToast('Аккаунт не найден — зарегистрируйтесь');
              return;
            }
            const _modTg = getUserModStatus(found);
            if (_modTg.type === 'banned') {
              setStatus('Аккаунт заблокирован: ' + _modTg.reason, '#b91c1c');
              showToast('Аккаунт заблокирован');
              return;
            }
            try { localStorage.removeItem('km_tg_login_session'); } catch (e) {}
            _tgLoginSession = '';
            state.currentUserPhone = found.phone || found.email;
            kmSaveSession(found);
            saveState();
            renderAccountUI();
            checkCurrentUserModerationBanner();
            renderIdeas();
            closeAuthModal();
            showToast('Вы вошли через Telegram!');
          } catch (err) {
            setStatus(err.message || 'Неверный или истёкший код.', '#b91c1c');
            showToast(err.message || 'Неверный или истёкший код');
          }
        }

        document.getElementById('loginTgVerifyBtn')?.addEventListener('click', handleTgLoginSubmit);
        document.getElementById('loginTgCode')?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); handleTgLoginSubmit(); }
        });

        document.getElementById('sendLoginOtpBtn').addEventListener('click', async () => {
          const email = document.getElementById('loginEmail').value.trim().toLowerCase();
          const msg = document.getElementById('loginMsg');
          if (!ensureConsentChecked('loginConsent', 'loginConsentRow', msg)) return;
          if (!email || !email.includes('@')) { msg.textContent = 'Укажите ваш Email для отправки кода.'; return; }
          try {
            await sbSendEmailOtp(email);
            document.getElementById('loginCodeStep').classList.remove('hidden');
            msg.textContent = 'Одноразовый код отправлен на ' + email;
            showToast('Код отправлен на Email');
          } catch (err) {
            msg.textContent = 'Ошибка отправки кода: ' + (err.message || '').slice(0, 90);
          }
        });

        document.getElementById('loginVerifyOtpBtn').addEventListener('click', async () => {
          const email = document.getElementById('loginEmail').value.trim().toLowerCase();
          const code = document.getElementById('loginOtpCode').value.trim();
          const msg = document.getElementById('loginMsg');
          if (!ensureConsentChecked('loginConsent', 'loginConsentRow', msg)) return;
          try {
            const authRes = await sbVerifyEmailOtp(email, code);
            if (authRes && authRes.access_token) localStorage.setItem('km_sb_access_token', authRes.access_token);
            let found = state.users.find(u => u.email && u.email.toLowerCase() === email);
            if (!found) {
              found = { fio: email.split('@')[0], email, phone: email, birth: '', verified: true };
              state.users.push(found);
            }
            const _modOtp = getUserModStatus(found);
            if (_modOtp.type === 'banned') {
              msg.textContent = 'Аккаунт заблокирован. Причина: ' + _modOtp.reason;
              showToast('Аккаунт заблокирован');
              return;
            }
            if (!found.consentAcceptedAt) found.consentAcceptedAt = new Date().toISOString();
            state.currentUserPhone = found.phone || found.email;
            kmSaveSession(found);
            saveState();
            renderAccountUI();
            checkCurrentUserModerationBanner();
            renderIdeas();
            openAuthModal('profile');
            showToast('Вы вошли по коду');
          } catch (err) {
            msg.textContent = 'Неверный код из письма.';
          }
        });

        document.getElementById('loginForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const loginId = document.getElementById('loginEmail').value.trim().toLowerCase();
          const pass = document.getElementById('loginPass').value;
          const msg = document.getElementById('loginMsg');
          if (!ensureConsentChecked('loginConsent', 'loginConsentRow', msg)) return;
          if (!loginId || !pass) { msg.textContent = 'Введите Email (или телефон) и пароль.'; return; }
          const pHash = await hashPass(pass);
          // 1. Try Supabase password login if email
          if (loginId.includes('@')) {
            try {
              const authRes = await sbSignInPassword(loginId, pass);
              if (authRes && authRes.access_token) localStorage.setItem('km_sb_access_token', authRes.access_token);
              let found = state.users.find(u => u.email && u.email.toLowerCase() === loginId);
              if (!found) {
                found = { fio: loginId.split('@')[0], email: loginId, phone: loginId, birth: '', passHash: pHash };
                state.users.push(found);
              }
              const _mod = getUserModStatus(found);
              if (_mod.type === 'banned') {
                msg.textContent = 'Аккаунт заблокирован за нарушение правил. Причина: ' + _mod.reason;
                showToast('Аккаунт заблокирован');
                return;
              }
              if (!found.consentAcceptedAt) found.consentAcceptedAt = new Date().toISOString();
              state.currentUserPhone = found.phone || found.email;
            kmSaveSession(found);
              saveState();
              renderAccountUI();
              checkCurrentUserModerationBanner();
              renderIdeas();
              closeAuthModal();
              showToast(_mod.type === 'frozen' ? ('Аккаунт заморожен до ' + formatFreezeDate(_mod.until)) : ('С возвращением, ' + found.fio + '!'));
              return;
            } catch (err) {}
          }
          // 2. Local fallback match
          const norm = normalizePhone(loginId);
          const found = state.users.find(u =>
            ((u.email && u.email.toLowerCase() === loginId) || phonesMatch(u.phone, loginId)) &&
            (!u.passHash || u.passHash === pHash)
          );
          if (!found) {
            msg.textContent = 'Неверный логин или пароль. Можно войти по коду на Email.';
            return;
          }
          const _modLoc = getUserModStatus(found);
          if (_modLoc.type === 'banned') {
            msg.textContent = 'Аккаунт заблокирован за нарушение правил. Причина: ' + _modLoc.reason;
            showToast('Аккаунт заблокирован');
            return;
          }
          if (!found.passHash) found.passHash = pHash;
          state.currentUserPhone = found.phone || found.email;
            kmSaveSession(found);
          saveState();
          renderAccountUI();
          renderIdeas();
          closeAuthModal();
          showToast('С возвращением, ' + found.fio + '!');
        });

        document.getElementById('profPassForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const user = getCurrentUser();
          const newPass = document.getElementById('profNewPass').value;
          if (!user || newPass.length < 6) return;
          user.passHash = await hashPass(newPass);
          const token = localStorage.getItem('km_sb_access_token');
          if (token) {
            try { await sbUpdatePassword(token, newPass); } catch (err) {}
          }
          saveState();
          document.getElementById('profNewPass').value = '';
          showToast('Пароль сохранён');
        });

        // Era switcher
        document.querySelectorAll('.time-btn').forEach(b => {
          b.addEventListener('click', () => {
            activeEra = b.dataset.era;
            document.querySelectorAll('.time-btn').forEach(x => x.classList.toggle('active', x === b));
            renderMemories();
          });
        });

        // Manual map picking
        document.getElementById('pickOnMapBtn').addEventListener('click', () => {
          pickMode = !pickMode;
          const btn = document.getElementById('pickOnMapBtn');
          btn.textContent = pickMode ? 'Нажмите на 3D-карту...' : 'Указать место на карте';
          btn.classList.toggle('map-btn-active', pickMode);
          document.getElementById('memoryMap')?.classList.toggle('pick-mode', pickMode);
          if (pickMode) showToast('Кликните в нужное место на 3D-карте');
        });

        document.getElementById('toggleDragMarkersBtn')?.addEventListener('click', () => {
          dragMarkersMode = !dragMarkersMode;
          const btn = document.getElementById('toggleDragMarkersBtn');
          btn.classList.toggle('map-btn-active', dragMarkersMode);
          btn.textContent = dragMarkersMode ? 'Перетаскивание: ВКЛ' : 'Двигать метки';
          renderMapMarkers(getFilteredMemories());
          showToast(dragMarkersMode ? 'Перетаскивайте метки прямо по карте — координаты сохранятся в облако' : 'Перетаскивание меток выключено');
        });

        document.getElementById('toggleSatBtn')?.addEventListener('click', () => {
          if (!memoryMap) return;
          isSatelliteMode = !isSatelliteMode;
          const btn = document.getElementById('toggleSatBtn');
          if (btn) {
            btn.classList.toggle('map-btn-active', isSatelliteMode);
            btn.textContent = isSatelliteMode ? 'Спутник: ВКЛ' : 'Спутник';
          }
          enhance3DMapColors(memoryMap, isSatelliteMode);
          if (isSatelliteMode) { memoryMap.easeTo({ pitch: 0, bearing: 0, duration: 550 }); is3DMode = false; const t3 = document.getElementById('toggle3DBtn'); if (t3) t3.textContent = 'Вид: 2D'; const bm = document.getElementById('mapModeBadge'); if (bm) bm.textContent = 'Спутник'; } else { const bm = document.getElementById('mapModeBadge'); if (bm) bm.textContent = is3DMode ? '3D' : '2D'; }
          showToast(isSatelliteMode ? 'Включён чёткий спутник с улицами' : 'Включена чистая схема без выделения построек');
        });

        document.getElementById('toggle3DBtn')?.addEventListener('click', () => {
          if (!memoryMap) return;
          is3DMode = !is3DMode;
          document.getElementById('toggle3DBtn').textContent = is3DMode ? 'Вид: 3D' : 'Вид: 2D';
          const badge = document.getElementById('mapModeBadge');
          if (badge) badge.textContent = is3DMode ? '3D' : '2D';
          memoryMap.easeTo({ pitch: is3DMode ? 55 : 0, bearing: is3DMode ? -18 : 0, duration: 700 });
        });

        document.getElementById('rotateLeftBtn')?.addEventListener('click', () => {
          if (memoryMap) memoryMap.easeTo({ bearing: memoryMap.getBearing() - 35, duration: 450 });
        });

        document.getElementById('rotateRightBtn')?.addEventListener('click', () => {
          if (memoryMap) memoryMap.easeTo({ bearing: memoryMap.getBearing() + 35, duration: 450 });
        });

        document.getElementById('focusMichgauBtn').addEventListener('click', () => {
          if (memoryMap) memoryMap.flyTo({ center: MICHGAU_CENTER, zoom: 16.5, pitch: is3DMode ? 60 : 0, bearing: -20, speed: 1.2 });
        });

        document.getElementById('resetMapViewBtn')?.addEventListener('click', () => {
          if (memoryMap) memoryMap.flyTo({ center: DEFAULT_CITY_CENTER, zoom: 14.3, pitch: is3DMode ? 55 : 0, bearing: -18, speed: 1.2 });
        });

        ['memLat', 'memLng'].forEach(id => {
          document.getElementById(id).addEventListener('input', () => {
            const lat = parseCoord(document.getElementById('memLat').value);
            const lng = parseCoord(document.getElementById('memLng').value);
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) setDraftCoords(lat, lng, true);
          });
        });

        window._editMemoryPhoto = (memId) => {
          editingPhotoMemoryId = memId;
          const input = document.getElementById('editMemPhotoInput');
          input.value = '';
          input.click();
        };
        window._removeMemoryPhoto = (memId) => {
          const item = state.memories.find(m => m.id === memId);
          if (!item) return;
          item.img = '';
          saveState();
          renderMemories();
          showToast('Фото удалено с карты');
        };
        document.getElementById('editMemPhotoInput').addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file || !editingPhotoMemoryId) return;
          const targetId = editingPhotoMemoryId;
          const reader = new FileReader();
          reader.onload = () => {
            const item = state.memories.find(m => m.id === targetId);
            if (item) {
              item.img = reader.result;
              saveState();
              renderMemories();
              showToast('Фото обновлено на карте');
            }
            editingPhotoMemoryId = null;
          };
          reader.readAsDataURL(file);
        });

        document.getElementById('memoryGrid').addEventListener('click', (e) => {
          const editBtn = e.target.closest('[data-edit-photo]');
          if (editBtn) {
            window._editMemoryPhoto(editBtn.dataset.editPhoto);
            return;
          }
          const remBtn = e.target.closest('[data-remove-photo]');
          if (remBtn) {
            window._removeMemoryPhoto(remBtn.dataset.removePhoto);
            return;
          }
          const btn = e.target.closest('[data-focus-id]');
          if (!btn) return;
          const item = state.memories.find(m => m.id === btn.dataset.focusId);
          const coords = toValidLatLng(item);
          if (item && coords && memoryMap) {
            document.getElementById('memoryMap')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            memoryMap.flyTo({ center: [coords.lng, coords.lat], zoom: 16.8, pitch: is3DMode ? 60 : 0, speed: 1.2 });
            const mk = mapMarkersById[item.id];
            if (mk && mk.getPopup() && !mk.getPopup().isOpen()) mk.togglePopup();
            showToast(`Открыто: ${item.title}`);
          }
        });

        // Memory form

        document.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-open-legal]');
          if (btn) {
            e.preventDefault();
            e.stopPropagation();
            openLegalModal(btn.getAttribute('data-open-legal'));
          }
        });
        document.getElementById('legalCloseBtn')?.addEventListener('click', closeLegalModal);
        document.getElementById('legalOkBtn')?.addEventListener('click', closeLegalModal);
        document.getElementById('legalModal')?.addEventListener('click', (e) => {
          if (e.target.id === 'legalModal') closeLegalModal();
        });
        window.addEventListener('resize', () => requestAnimationFrame(updateDroplet));



        document.addEventListener('input', (e) => {
          if (e.target.matches('[data-ba-range]')) {
            const val = Number(e.target.value);
            const slider = e.target.closest('.ba-slider');
            if (!slider) return;
            const afterImg = slider.querySelector('.ba-img-after');
            const div = slider.querySelector('.ba-divider');
            const handle = slider.querySelector('.ba-handle');
            if (afterImg) afterImg.style.clipPath = `inset(0 0 0 ${val}%)`;
            if (div) div.style.left = val + '%';
            if (handle) handle.style.left = val + '%';
          }
        });
        document.addEventListener('click', (e) => {
          const cb = e.target.closest('[data-comments-id]');
          if (cb) {
            openCommentsModal(cb.getAttribute('data-comments-type'), cb.getAttribute('data-comments-id'), cb.getAttribute('data-comments-title'));
            return;
          }
          const dc = e.target.closest('[data-del-comment]');
          if (dc) {
            const cid = dc.getAttribute('data-del-comment');
            state.comments = (state.comments || []).filter(x => x.id !== cid);
            saveState(true);
            pushStateToCloud();
            renderCommentsList();
            renderAll();
            showToast('Комментарий удалён');
          }
        });
        document.getElementById('commentForm')?.addEventListener('submit', (e) => {
          e.preventDefault();
          if (!guardUserCanAct() || !_activeCommentCtx) return;
          const text = document.getElementById('commentTextInput').value.trim();
          if (!text) return;
          if (findProfanity(text)) {
            showToast('Комментарий содержит запрещённые слова.');
            return;
          }
          const u = getCurrentUser();
          if (!Array.isArray(state.comments)) state.comments = [];
          state.comments.push({
            id: 'cm' + Date.now(),
            itemType: _activeCommentCtx.itemType,
            itemId: _activeCommentCtx.itemId,
            author: u ? (u.fio || 'Житель города') : 'Житель города',
            createdBy: u ? getUserKey(u) : '',
            text: text.slice(0, 800),
            createdAt: new Date().toISOString()
          });
          document.getElementById('commentTextInput').value = '';
          saveState(true);
          pushStateToCloud();
          renderCommentsList();
          renderAll();
          try { if (_activeCommentCtx && typeof window._kmPushNotification === 'function') { const _pool = state[_activeCommentCtx.itemType] || state[_activeCommentCtx.itemType + 's'] || []; const _pit = _pool.find(x => x && String(x.id) === String(_activeCommentCtx.itemId)); if (_pit) { const _pau = (state.users || []).find(x => x && ((_pit.createdBy && String(x.id||x.email||x.phone) === String(_pit.createdBy)) || (_pit.author && String(x.fio||'') === String(_pit.author)))); if (_pau && (!u || String(_pau.id) !== String(u.id))) window._kmPushNotification({ toKeys: [_pau.id, _pau.userId, _pau.userCode, _pau.email, _pau.phone], type: 'comment', title: 'Новый комментарий', text: (u ? (u.fio || 'Участник') : 'Участник') + ': «' + text.slice(0, 90) + '»', link: './profile.html' }); } } } catch (_) {}
          showToast('Комментарий добавлен');
        });

        document.getElementById('memorySearchInput')?.addEventListener('input', (e) => {
          memorySearchQuery = e.target.value || '';
          renderMemories();
        });
        document.getElementById('ideaSearchInput')?.addEventListener('input', (e) => {
          ideaSearchQuery = e.target.value || '';
          renderIdeas();
        });
        document.getElementById('ideaSortSelect')?.addEventListener('change', (e) => {
          ideaSortMode = e.target.value || 'popular';
          renderIdeas();
        });
        document.addEventListener('click', (e) => {
          const sh = e.target.closest('[data-share-title]');
          if (sh) {
            shareItem(sh.getAttribute('data-share-title'), sh.getAttribute('data-share-type') || 'Запись', sh.getAttribute('data-share-tab'), sh.getAttribute('data-share-id'));
            return;
          }
          const rp = e.target.closest('[data-report-id]');
          if (rp) {
            reportItem(rp.getAttribute('data-report-type'), rp.getAttribute('data-report-id'), rp.getAttribute('data-report-title') || 'Запись');
          }
        });

        document.getElementById('memoryForm').addEventListener('submit', (e) => {
          e.preventDefault();
          if (!guardUserCanAct()) return;
          const title = document.getElementById('memTitle').value.trim();
          const era = document.getElementById('memEra').value;
          const year = document.getElementById('memYear').value.trim();
          const author = document.getElementById('memAuthor').value.trim() || 'Житель города';
          const desc = document.getElementById('memDesc').value.trim();
          if (findProfanity([title, author, desc])) {
            showToast('Текст содержит запрещённые слова. Пожалуйста, уберите нецензурную лексику.');
            return;
          }
          const file = document.getElementById('memImage').files[0];

          const latInput = parseCoord(document.getElementById('memLat').value);
          const lngInput = parseCoord(document.getElementById('memLng').value);
          const center = memoryMap ? memoryMap.getCenter() : { lat: DEFAULT_CITY_CENTER[1], lng: DEFAULT_CITY_CENTER[0] };
          const hasValidLat = !Number.isNaN(latInput) && latInput >= -90 && latInput <= 90;
          const hasValidLng = !Number.isNaN(lngInput) && lngInput >= -180 && lngInput <= 180;
          const lat = hasValidLat ? latInput : center.lat;
          const lng = hasValidLng ? lngInput : center.lng;

          const audioFile = document.getElementById('memAudio')?.files[0] || null;
          Promise.all([
            file ? compressImageFile(file, 960, 0.74) : Promise.resolve(''),
            audioFile ? readAudioFile(audioFile) : Promise.resolve('')
          ]).then(([imgData, audioData]) => {
            const _memOwner = getCurrentUser();
            const newId = 'm' + Date.now();
            const rLat = Number(lat.toFixed(5));
            const rLng = Number(lng.toFixed(5));
            state.memories.unshift({
              id: newId,
              createdBy: _memOwner ? getUserKey(_memOwner) : '',
              modStatus: getNewItemModStatus(),
              title, era, year, author, desc,
              lat: rLat,
              lng: rLng,
              img: imgData || '',
              audio: audioData || ''
            });
            saveState(true);
            pushStateToCloud();
            notifyAdminTg(`Новая метка памяти: «${title}» (${author})`);
            renderMemories();
            renderStats();
            renderLeaderboard();
            e.target.reset();
            document.getElementById('pickedCoordsLabel').textContent = 'Координаты не выбраны';
            if (draftMarker) { draftMarker.remove(); draftMarker = null; }
            if (memoryMap && isVisibleItem(state.memories[0])) {
              document.getElementById('memoryMap')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              memoryMap.flyTo({ center: [rLng, rLat], zoom: 16.5, pitch: is3DMode ? 60 : 0, speed: 1.2 });
              setTimeout(() => {
                const mk = mapMarkersById[newId];
                if (mk && mk.getPopup() && !mk.getPopup().isOpen()) mk.togglePopup();
              }, 600);
            }
            showToast(getNewItemModStatus() === 'pending' ? 'История отправлена на проверку модератору' : 'История добавлена на 3D-карту');
          }).catch(err => showToast(err.message || 'Ошибка загрузки файла'));
        });

        // Craft chips
        document.getElementById('craftChips').addEventListener('click', (e) => {
          const btn = e.target.closest('.chip');
          if (!btn) return;
          activeCraftCat = btn.dataset.cat;
          renderCrafts();
        });

        // Craft manuscript delete & add
        document.getElementById('craftsGrid').addEventListener('click', (e) => {
          const delBtn = e.target.closest('[data-delete-craft]');
          if (!delBtn) return;
          state.crafts = state.crafts.filter(c => c.id !== delBtn.dataset.deleteCraft);
          saveState();
          renderCrafts();
          showToast('Рукопись удалена из раздела');
        });

        document.getElementById('craftForm').addEventListener('submit', (e) => {
          e.preventDefault();
          if (!guardUserCanAct()) return;
          const cat = document.getElementById('craftCat').value;
          const title = document.getElementById('craftTitle').value.trim();
          const author = document.getElementById('craftAuthor').value.trim();
          const period = document.getElementById('craftPeriod').value.trim();
          const desc = document.getElementById('craftDesc').value.trim();
          if (findProfanity([title, author, period, desc])) {
            showToast('Текст содержит запрещённые слова. Пожалуйста, уберите нецензурную лексику.');
            return;
          }
          const file = document.getElementById('craftImage').files[0];

          const finish = (imgData) => {
            const _craftOwner = getCurrentUser();
            state.crafts.unshift({
              id: 'c' + Date.now(),
              createdBy: _craftOwner ? getUserKey(_craftOwner) : '',
              modStatus: getNewItemModStatus(),
              cat, title, author, period, desc,
              img: imgData || ''
            });
            saveState();
            renderCrafts();
            e.target.reset();
            if (activeCraftCat !== 'Все') document.getElementById('craftCat').value = activeCraftCat;
            showToast('Рукопись добавлена в «Ремёсла»');
          };

          if (file) {
            const reader = new FileReader();
            reader.onload = () => finish(reader.result);
            reader.readAsDataURL(file);
          } else {
            finish('');
          }
        });

        // Dialogue manuscript delete & add
        document.getElementById('dialogueGrid').addEventListener('click', (e) => {
          const delBtn = e.target.closest('[data-delete-dialogue]');
          if (!delBtn) return;
          state.dialogues = state.dialogues.filter(d => d.id !== delBtn.dataset.deleteDialogue);
          saveState();
          renderDialogues();
          showToast('Рукопись удалена из «Диалога поколений»');
        });

        document.getElementById('dialogueForm').addEventListener('submit', (e) => {
          e.preventDefault();
          if (!guardUserCanAct()) return;
          const tag = document.getElementById('dlgTag').value;
          const group = document.getElementById('dlgGroup').value.trim();
          const title = document.getElementById('dlgTitle').value.trim();
          const author = document.getElementById('dlgAuthor').value.trim();
          const desc = document.getElementById('dlgDesc').value.trim();
          if (findProfanity([group, title, author, desc])) {
            showToast('Текст содержит запрещённые слова. Пожалуйста, уберите нецензурную лексику.');
            return;
          }
          const file = document.getElementById('dlgImage').files[0];

          const finish = (imgData) => {
            if (!Array.isArray(state.dialogues)) state.dialogues = [];
            const _dlgOwner = getCurrentUser();
            state.dialogues.unshift({
              id: 'd' + Date.now(),
              createdBy: _dlgOwner ? getUserKey(_dlgOwner) : '',
              modStatus: getNewItemModStatus(),
              tag, group, title, author, desc,
              img: imgData || ''
            });
            saveState();
            renderDialogues();
            e.target.reset();
            showToast('Рукопись добавлена в «Диалог поколений»');
          };

          if (file) {
            const reader = new FileReader();
            reader.onload = () => finish(reader.result);
            reader.readAsDataURL(file);
          } else {
            finish('');
          }
        });

        // Idea voting
        document.getElementById('ideasGrid').addEventListener('click', (e) => {
          const btn = e.target.closest('[data-vote]');
          if (!btn) return;
          if (!guardUserCanAct()) return;
          applyVote(btn.dataset.vote);
        });

        // Idea form
        document.getElementById('ideaForm').addEventListener('submit', (e) => {
          e.preventDefault();
          if (!guardUserCanAct()) return;
          const _iTitle = document.getElementById('ideaTitle').value.trim();
          const _iPlace = document.getElementById('ideaPlace').value.trim();
          const _iBefore = document.getElementById('ideaBefore').value.trim();
          const _iAfter = document.getElementById('ideaAfter').value.trim();
          if (findProfanity([_iTitle, _iPlace, _iBefore, _iAfter])) {
            showToast('Текст содержит запрещённые слова. Пожалуйста, уберите нецензурную лексику.');
            return;
          }
          const _owner = getCurrentUser();
          state.ideas.unshift({
            id: 'i' + Date.now(),
            createdBy: _owner ? getUserKey(_owner) : '',
            authorId: _owner ? String(_owner.id || _owner.userId || _owner.userCode || '') : '',
            authorEmail: _owner ? String(_owner.email || '') : '',
            author: _owner ? String(_owner.fio || _owner.name || _owner.userCode || 'Участник') : 'Участник',
            modStatus: getNewItemModStatus(),
            title: _iTitle,
            place: _iPlace,
            before: _iBefore,
            after: _iAfter,
            text: _iAfter || _iBefore,
            desc: _iAfter || _iBefore,
            imgBefore: '',
            imgAfter: '',
            photo: '',
            image: '',
            votes: 1,
            createdAt: Date.now()
          });
          const _fBefore = document.getElementById('ideaImgBefore')?.files[0] || null;
          const _fAfter = document.getElementById('ideaImgAfter')?.files[0] || null;
          const _newIdea = state.ideas[0];
          Promise.all([
            _fBefore ? compressImageFile(_fBefore, 900, 0.72) : Promise.resolve(''),
            _fAfter ? compressImageFile(_fAfter, 900, 0.72) : Promise.resolve('')
          ]).then(([bData, aData]) => {
            if (bData) { _newIdea.imgBefore = bData; if (!_newIdea.photo) _newIdea.photo = bData; _newIdea.image = _newIdea.photo; }
            if (aData) { _newIdea.imgAfter = aData; _newIdea.photo = aData; _newIdea.image = aData; }
            saveState(true);
            pushStateToCloud();
            notifyAdminTg(`Новая идея будущего: «${_iTitle}» (${_iPlace})`);
            renderIdeas();
            renderStats();
            renderLeaderboard();
            e.target.reset();
            showToast(getNewItemModStatus() === 'pending' ? 'Идея отправлена на проверку модератору' : 'Проект опубликован');
          });
        });

        // Backup
        document.getElementById('exportBtn')?.addEventListener('click', () => {
          const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'kozlov-michurinsk-2026-2045.json';
          a.click();
          URL.revokeObjectURL(a.href);
        });

        document.getElementById('importInput')?.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(reader.result);
              if (parsed && Array.isArray(parsed.memories) && Array.isArray(parsed.ideas)) {
                state = Object.assign({ users: [], currentUserPhone: null, userVotes: {}, crafts: JSON.parse(JSON.stringify(DEFAULT_DATA.crafts)), dialogues: JSON.parse(JSON.stringify(DEFAULT_DATA.dialogues)) }, parsed);
                saveState();
                renderAll();
                showToast('Данные импортированы');
              }
            } catch (err) { showToast('Ошибка JSON'); }
          };
          reader.readAsText(file);
        });

        document.getElementById('resetDemoBtn')?.addEventListener('click', () => {
          state = JSON.parse(JSON.stringify(DEFAULT_DATA));
          saveState();
          renderAll();
          showToast('Данные сброшены к примеру');
        });

        window.addEventListener('resize', updateDroplet);
      }


      const DEFAULT_COMMUNITY_RULES = "1. Уважение к участникам\nОбщайтесь корректно и доброжелательно. Оскорбления, травля, угрозы, дискриминация и переход на личности запрещены.\n\n2. Запрет нецензурной лексики и спама\nНа платформе запрещены матерные слова (в том числе завуалированные), реклама, флуд и публикации не по теме города Козлова — Мичуринска.\n\n3. Достоверность и бережное отношение к памяти\nПубликуйте реальные истории, семейные воспоминания, рецепты и предложения по развитию города. Не выкладывайте заведомо ложную информацию и чужие материалы без указания источника или разрешения.\n\n4. Безопасность и фотографии\nЗапрещено загружать материалы, нарушающие законодательство РФ, сцены насилия, порнографию, а также личные данные других людей (телефоны, адреса, документы) без их согласия.\n\n5. Модерация и санкции\nЗа нарушение правил администрация платформы вправе:\n— удалить публикацию без предупреждения;\n— временно заморозить аккаунт (на 1, 3, 7 или 30 дней — без возможности добавлять записи и голосовать);\n— заблокировать аккаунт навсегда при грубых или повторных нарушениях.";
      const DEFAULT_PRIVACY_POLICY = "Настоящее Соглашение описывает порядок обработки персональных данных пользователей веб-платформы «Города-архивы: Козлов — Мичуринск (2026–2045)» (далее — Платформа) в соответствии с Федеральным законом РФ от 27.07.2006 № 152-ФЗ «О персональных данных».\n\n1. Какие данные собираются\nПри регистрации и использовании Платформы пользователь добровольно предоставляет:\n— фамилию, имя, отчество (ФИО);\n— адрес электронной почты (Email);\n— номер телефона;\n— дату рождения;\n— публикуемые пользователем тексты, фотографии и отметки на карте.\n\n2. Цели обработки персональных данных\n— создание и обслуживание личного кабинета пользователя;\n— авторизация и подтверждение Email (через сервис Supabase Auth);\n— учёт голосов в разделе «Конструктор будущего» и указание авторства публикаций;\n— модерация контента, обеспечение безопасности и соблюдение Правил сообщества;\n— обратная связь с пользователем по вопросам работы Платформы.\n\n3. Условия хранения и передачи данных\nДанные хранятся в защищённой базе данных с применением технических мер защиты. Платформа не продаёт и не передаёт персональные данные третьим лицам для рекламы. Передача допускается только в случаях, предусмотренных законодательством РФ, либо техническому провайдеру хранения (Supabase) для работы авторизации и синхронизации.\n\n4. Права пользователя\nПользователь имеет право:\n— запрашивать информацию о своих персональных данных;\n— требовать уточнения или удаления своих данных и аккаунта;\n— отозвать согласие на обработку персональных данных, обратившись к администрации Платформы.\n\n5. Согласие пользователя\nОтмечая соответствующий флажок при регистрации, пользователь подтверждает, что ознакомился с настоящим Соглашением и Правилами сообщества, и свободно, своей волей и в своём интересе даёт согласие на обработку указанных персональных данных на описанных условиях.";

      const BASE_PROFANITY_PATTERNS = [
        /(?:^|[^а-яё])(?:х[уy][йяеёию]|х[уy][еёи]в|п[ие]зд|бл[яь]|б[ля]{2,}|еб[ауиоеёы]|ёб|заеб|уеб|наеб|оху[еия]|аху[еия]|пид[оа]?р|гандон|гондон|муд[аио]?к|мудил|шлюх|сук[аиуео]|сучк|дроч|залуп|ман[дт][аеоуы]|ср[ао]ть|заср[ао]н|обоср|говн[оауе]|п[еи]зд[еёо]ш|п[еи]здабол|пох[уy][йя]|наху[йя]|иди\s*нах)/i
      ];

      function normalizeForProfanity(str) {
        if (!str) return '';
        const map = {
          'a':'а','b':'в','c':'с','e':'е','h':'н','k':'к','m':'м','o':'о',
          'p':'р','t':'т','x':'х','y':'у','3':'з','0':'о','6':'б','@':'а','$':'с'
        };
        let s = String(str).toLowerCase().replace(/ё/g, 'е');
        s = s.replace(/[abcehkmoptxy306@$]/g, ch => map[ch] || ch);
        s = s.replace(/(.)\1{2,}/g, '$1$1');
        return s;
      }

      function findProfanity(texts) {
        const joined = (Array.isArray(texts) ? texts : [texts]).filter(Boolean).join(' ');
        if (!joined.trim()) return false;
        const norm = normalizeForProfanity(joined);
        // Check with original spacing and collapsed single-letter obfuscation (e.g. "х у й")
        const compact = norm.replace(/([а-я])[^а-я]+(?=[а-я](?:[^а-я]|$))/g, '$1');
        for (const rx of BASE_PROFANITY_PATTERNS) {
          if (rx.test(norm) || rx.test(compact)) return true;
        }
        const customRaw = (state && state.siteContent && state.siteContent.bannedWords) || '';
        if (customRaw.trim()) {
          const customWords = customRaw.split(/[,;\n]+/).map(w => normalizeForProfanity(w.trim())).filter(w => w.length >= 2);
          for (const w of customWords) {
            if (norm.includes(w) || compact.includes(w)) return true;
          }
        }
        return false;
      }

      function openLegalModal(kind) {
        const modal = document.getElementById('legalModal');
        const titleEl = document.getElementById('legalModalTitle');
        const bodyEl = document.getElementById('legalModalBody');
        if (!modal || !titleEl || !bodyEl) return;
        const sc = (state && state.siteContent) || {};
        if (kind === 'privacy') {
          titleEl.textContent = 'Соглашение об обработке персональных данных';
          bodyEl.textContent = (sc.privacyPolicy && sc.privacyPolicy.trim()) ? sc.privacyPolicy : DEFAULT_PRIVACY_POLICY;
        } else {
          titleEl.textContent = 'Правила сообщества';
          bodyEl.textContent = (sc.communityRules && sc.communityRules.trim()) ? sc.communityRules : DEFAULT_COMMUNITY_RULES;
        }
        modal.classList.remove('hidden');
      }

      function closeLegalModal() {
        const modal = document.getElementById('legalModal');
        if (modal) modal.classList.add('hidden');
      }

      function getUserModStatus(u) {
        if (!u) return { type: 'active', until: 0, reason: '' };
        const st = u.status || 'active';
        if (st === 'banned') {
          return { type: 'banned', until: 0, reason: u.banReason || 'Нарушение правил сообщества' };
        }
        if (st === 'frozen') {
          const until = Number(u.frozenUntil) || 0;
          if (until > Date.now()) {
            return { type: 'frozen', until, reason: u.banReason || 'Нарушение правил сообщества' };
          }
        }
        return { type: 'active', until: 0, reason: '' };
      }

      function formatFreezeDate(ts) {
        if (!ts) return '';
        try {
          return new Date(ts).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        } catch (e) {
          return new Date(ts).toISOString().slice(0, 16).replace('T', ' ');
        }
      }

      function guardUserCanAct() {
        const u = getCurrentUser();
        if (!u) {
          showToast('Войдите в аккаунт или зарегистрируйтесь, чтобы публиковать и голосовать');
          if (typeof openAuthModal === 'function') openAuthModal('login');
          return false;
        }
        const mod = getUserModStatus(u);
        if (mod.type === 'banned') {
          kmClearSession();
          saveState(true);
          renderAccountUI();
          checkCurrentUserModerationBanner();
          showToast('Аккаунт заблокирован: ' + mod.reason);
          openLegalModal('rules');
          return false;
        }
        if (mod.type === 'frozen') {
          showToast('Аккаунт заморожен до ' + formatFreezeDate(mod.until) + '. Причина: ' + mod.reason);
          return false;
        }
        return true;
      }

      function checkCurrentUserModerationBanner() {
        const u = getCurrentUser();
        const existing = document.getElementById('globalModBanner');
        if (existing) existing.remove();
        if (!u) return;
        const mod = getUserModStatus(u);
        if (mod.type === 'banned') {
          kmClearSession();
          saveState(true);
          renderAccountUI();
          showToast('Ваш аккаунт заблокирован: ' + mod.reason);
          return;
        }
        if (mod.type === 'frozen') {
          const header = document.querySelector('.site-header');
          if (header && header.parentNode) {
            const div = document.createElement('div');
            div.id = 'globalModBanner';
            div.className = 'container';
            div.style.paddingTop = '10px';
            div.style.paddingBottom = '0';
            div.innerHTML = `<div class="mod-banner"><strong>Аккаунт временно заморожен</strong> до ${formatFreezeDate(mod.until)}. Причина: ${escapeHtml(mod.reason)}. Публикация записей и голосование временно недоступны. <button type="button" class="inline-link-btn" data-open-legal="rules">Правила сообщества</button></div>`;
            header.parentNode.insertBefore(div, header.nextSibling);
          }
        }
      }

      function copyDonateText(val, label) {
        if (!val) return;
        const done = () => showToast((label || 'Реквизиты') + ' скопированы');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(done).catch(() => {
            window.prompt('Скопируйте:', val);
          });
        } else {
          window.prompt('Скопируйте:', val);
        }
      }
      window._copyDonateText = copyDonateText;

      // ===== TIMELINE SLIDER (1635-2045) =====
      let timelineYearMax = 2045;
      function parseMemoryStartYear(m) {
        const s = String((m && m.year) || '');
        const match = s.match(/(1[6-9]\d{2}|20\d{2})/);
        if (match) return parseInt(match[1], 10);
        if (/XVII/i.test(s)) return 1635;
        if (/XVIII/i.test(s)) return 1700;
        if (/XIX/i.test(s)) return 1800;
        if (/XX/i.test(s)) return 1900;
        if (m && m.era === 'past') return 1850;
        if (m && m.era === 'future') return 2035;
        return 2026;
      }

      // ===== PEDESTRIAN ROUTES (AUDIO GUIDE) =====
      const DEFAULT_ROUTES = [
        { id: 'r1', name: 'Маршрут через эпохи', pointIds: ['m1', 'm2', 'm3', 'm4'] },
        { id: 'r2', name: 'Старый Козлов', pointIds: ['m1', 'm2'] },
        { id: 'r3', name: 'МичГАУ и будущее 2045', pointIds: ['m3', 'm4'] }
      ];
      let activeRoute = null;
      let activeRouteStep = 0;
      let addrSearchMarker = null;
      let gpsMarker = null;

      function getRoutesList() {
        if (Array.isArray(state.routes) && state.routes.length) return state.routes;
        return DEFAULT_ROUTES;
      }

      function renderRoutesBar() {
        const bar = document.getElementById('routesBar');
        if (!bar) return;
        const routes = getRoutesList();
        bar.innerHTML = `<strong style="font-size:0.8rem;">Маршруты:</strong>` + routes.map(r =>
          `<button type="button" class="route-chip ${activeRoute && activeRoute.id === r.id ? 'active' : ''}" data-route-id="${escapeHtml(r.id)}">${escapeHtml(r.name)} (${(r.pointIds || []).length})</button>`
        ).join('');
      }

      function drawRouteLineOnMap(points) {
        if (!memoryMap || !memoryMap.isStyleLoaded()) return;
        const coords = points.map(p => {
          const c = toValidLatLng(p);
          return c ? [c.lng, c.lat] : null;
        }).filter(Boolean);
        const geo = {
          type: 'Feature',
          geometry: { type: 'LineString', coordinates: coords }
        };
        if (memoryMap.getSource('active-route-line')) {
          memoryMap.getSource('active-route-line').setData(geo);
        } else {
          memoryMap.addSource('active-route-line', { type: 'geojson', data: geo });
          memoryMap.addLayer({
            id: 'active-route-line-layer',
            type: 'line',
            source: 'active-route-line',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 'line-color': '#d97706', 'line-width': 4.5, 'line-dasharray': [2, 1.4] }
          });
        }
      }

      function clearRouteLineOnMap() {
        if (!memoryMap) return;
        try {
          if (memoryMap.getSource('active-route-line')) {
            memoryMap.getSource('active-route-line').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: [] } });
          }
        } catch (_) {}
      }

      function goToRouteStep(stepIdx) {
        if (!activeRoute) return;
        const pts = (activeRoute.pointIds || []).map(id => (state.memories || []).find(m => m.id === id)).filter(Boolean);
        if (!pts.length) { showToast('В этом маршруте пока нет доступных точек'); return; }
        activeRouteStep = (stepIdx + pts.length) % pts.length;
        const p = pts[activeRouteStep];
        const coords = toValidLatLng(p);
        document.getElementById('routeNavBar')?.classList.remove('hidden');
        document.getElementById('routeNavTitle').textContent = `${activeRoute.name} · Шаг ${activeRouteStep + 1}/${pts.length}: ${p.title}`;
        drawRouteLineOnMap(pts);
        if (coords && memoryMap) {
          memoryMap.flyTo({ center: [coords.lng, coords.lat], zoom: 16.4, speed: 1.2 });
          setTimeout(() => {
            const mk = mapMarkersById[p.id];
            if (mk && mk.getPopup() && !mk.getPopup().isOpen()) mk.togglePopup();
          }, 550);
        }
      }

      // ===== FAVORITES / BOOKMARKS =====
      function getFavKey() {
        const u = getCurrentUser();
        return u ? getUserKey(u) : '__guest__';
      }
      function getFavList() {
        if (!state.favorites || typeof state.favorites !== 'object') state.favorites = {};
        const k = getFavKey();
        if (!Array.isArray(state.favorites[k])) state.favorites[k] = [];
        return state.favorites[k];
      }
      function isFav(type, id) {
        return getFavList().some(x => x.type === type && x.id === id);
      }
      function toggleFav(type, id) {
        if (!state.favorites || typeof state.favorites !== 'object') state.favorites = {};
        const k = getFavKey();
        const arr = Array.isArray(state.favorites[k]) ? state.favorites[k] : [];
        const idx = arr.findIndex(x => x.type === type && x.id === id);
        if (idx >= 0) {
          arr.splice(idx, 1);
          showToast('Убрано из избранного');
        } else {
          arr.unshift({ type, id });
          showToast('Добавлено в избранное');
        }
        state.favorites[k] = arr;
        saveState(true);
        pushStateToCloud();
        renderAll();
        renderFavoritesInProfile();
      }
      function renderCertsInProfile() {
        const u = getCurrentUser();
        const resWrap = document.getElementById('profQuizResultsList');
        if (resWrap) {
          const results = (u && Array.isArray(u.quizResults)) ? u.quizResults : [];
          if (!results.length) {
            resWrap.innerHTML = '<div style="color:var(--ink-muted);">Вы ещё не проходили тесты и викторины. Выберите тему на вкладке «Обзор».</div>';
          } else {
            resWrap.innerHTML = results.map(r => {
              const ico = r.tierKey === 'winner' ? '🥇' : r.tierKey === 'prize' ? '🥈' : '📄';
              const pctColor = r.pct >= 83 ? '#9a6b00' : r.pct >= 60 ? '#2b547e' : '#4a5568';
              return `<div class="quiz-res-row">
                <div><strong>${ico} ${escapeHtml(r.quizTitle || 'Викторина')}</strong><div style="font-size:0.74rem; color:var(--ink-muted);">${escapeHtml(r.dateStr || '')} ${r.docNo ? '· № ' + escapeHtml(r.docNo) : ''}</div></div>
                <div style="text-align:right; font-weight:700; color:${pctColor};">${r.score} из ${r.total} (${r.pct}%)<div style="font-size:0.7rem; font-weight:600;">${escapeHtml(r.tierLabel || '')}</div></div>
              </div>`;
            }).join('');
          }
        }
        const wrap = document.getElementById('profCertsList');
        if (!wrap) return;
        const certs = (u && Array.isArray(u.certificates)) ? u.certificates : [];
        if (!certs.length) {
          wrap.innerHTML = '<div style="color:var(--ink-muted);">Пройдите любую викторину на вкладке «Обзор», чтобы получить документ.</div>';
          return;
        }
        const logoSrc = document.querySelector('link[rel="icon"]')?.href || '';
        wrap.innerHTML = certs.map((c, idx) => {
          const cls = c.tierKey === 'winner' ? 'tier-winner' : c.tierKey === 'prize' ? 'tier-prize' : '';
          const ico = c.tierKey === 'winner' ? '🥇' : c.tierKey === 'prize' ? '🥈' : '📄';
          return `
          <div class="mini-cert-card ${cls}">
            <div class="mini-cert-head">
              <div style="display:flex; align-items:center; gap:7px;">
                ${logoSrc ? `<img src="${logoSrc}" alt="" style="width:24px; height:24px; object-fit:contain;" />` : ''}
                <div>
                  <div style="font-size:0.72rem; color:#555f58;">Цифровой проект «Города-Архивы: Козлов — Мичуринск»</div>
                  <div style="font-weight:800; font-size:0.86rem;">${ico} ${escapeHtml(c.tierLabel || 'СЕРТИФИКАТ')}</div>
                </div>
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-sm" style="padding:4px 9px; font-size:0.73rem;" onclick="window._reopenCert(${idx})">PDF</button>
                <button type="button" class="btn btn-outline btn-sm" style="padding:4px 9px; font-size:0.73rem;" onclick="window._downloadProfileCertPng(${idx})">PNG</button>
              </div>
            </div>
            <div style="font-size:0.8rem;"><strong>${escapeHtml(c.recipient || (u && u.fio) || 'Участник')}</strong> — «${escapeHtml(c.quizTitle || '')}» ${c.total ? `(${c.score}/${c.total}, ${c.pct}%)` : ''}</div>
            <div class="mini-cert-sig-row">
              <span>Дата: ${escapeHtml(c.dateStr || '—')} · № ${escapeHtml(c.docNo || '—')}</span>
              <span style="display:flex; align-items:center; gap:6px;"><img src="${AUTHOR_SIG_DATA_URI}" alt="Подпись" style="height:26px; width:auto; object-fit:contain;" /><strong>В. М. Сухарев</strong></span>
            </div>
          </div>`;
        }).join('');
      }
      window._reopenCert = function(idx) {
        const u = getCurrentUser();
        if (!u || !Array.isArray(u.certificates) || !u.certificates[idx]) return;
        const c = u.certificates[idx];
        const tier = c.tierKey === 'winner'
          ? { key: 'winner', label: c.tierLabel || 'ДИПЛОМ ПОБЕДИТЕЛЯ', cls: 'tier-winner', reason: c.reason || 'за блестящие знания и победу в исторической викторине' }
          : c.tierKey === 'prize'
            ? { key: 'prize', label: c.tierLabel || 'ДИПЛОМ ПРИЗЁРА', cls: 'tier-prize', reason: c.reason || 'за высокий результат и призовое место в исторической викторине' }
            : c.tierKey === 'custom'
              ? { key: 'winner', label: c.tierLabel || 'ДИПЛОМ', cls: 'tier-winner', reason: c.reason || 'за вклад в развитие проекта' }
              : { key: 'participant', label: c.tierLabel || 'СЕРТИФИКАТ УЧАСТНИКА', cls: 'tier-participant', reason: c.reason || 'за активное участие и интерес к истории родного края в викторине' };
        _lastCertData = {
          tier,
          quizTitle: c.quizTitle,
          score: c.score,
          total: c.total,
          pct: c.pct,
          recipient: c.recipient || u.fio || 'Участник проекта',
          dateStr: c.dateStr || new Date().toLocaleDateString('ru-RU'),
          docNo: c.docNo || 'ГА-2026',
          orgHeader: c.orgHeader || 'Цифровой проект «Города-Архивы: Козлов — Мичуринск»',
          authorLine: c.authorLine || 'Автор проекта · Сухарев В. М.',
          authorLinePrint: c.authorLine || 'Автор проекта · Сухарев Владислав Михайлович'
        };
        window._printCurrentCert();
      };

      function renderFavoritesInProfile() {
        const wrap = document.getElementById('profFavoritesList');
        if (!wrap) return;
        const favs = getFavList();
        if (!favs.length) {
          wrap.innerHTML = '<div style="color:var(--ink-muted);">Пока пусто — нажмите «☆ В избранное» на любой карточке.</div>';
          return;
        }
        wrap.innerHTML = favs.map(f => {
          const item = (state[f.type] || []).find(x => x.id === f.id);
          const title = item ? (item.title || 'Запись') : 'Удалённая запись';
          const tab = f.type === 'memories' ? 'memory' : (f.type === 'ideas' ? 'ideas' : 'crafts');
          return `<div class="fav-item-row">
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">★ ${escapeHtml(title)}</span>
            <div style="display:flex; gap:6px; flex-shrink:0;">
              <button type="button" class="mini-link-btn" onclick="document.getElementById('authModal').classList.add('hidden'); switchTab('${tab}');">Открыть</button>
              <button type="button" class="mini-link-btn report" data-fav-type="${escapeHtml(f.type)}" data-fav-id="${escapeHtml(f.id)}">✕</button>
            </div>
          </div>`;
        }).join('');
      }

      // ===== INTERACTIVE HISTORICAL QUIZZES & CERTIFICATES =====
      const _kmFallbackQuizTopics = {
        general: {
          title: 'Большая викторина: Козлов — Мичуринск (28 вопросов)',
          questions: [
            { q: 'На какой степной дороге («сакме») была заложена крепость Козлов в 1635 году для защиты от набегов?', options: ['Ногайский шлях', 'Кальмиусская сакма', 'Владимирский тракт', 'Сибирский тракт'], correct: 0, note: 'Крепость Козлов строилась на Ногайском шляхе и перекрыла путь набегам на рязанские земли.' },
            { q: 'Кто был первым известным поселенцем на месте будущего Козлова в 1627 году?', options: ['Отшельник Иосиф', 'Воевода Иван Биркин', 'Купец Попов', 'Монах Феодосий'], correct: 0, note: 'В 1627 году здесь поселился отшельник Иосиф, а в 1635-м община стала Козловским Троицким монастырём.' },
            { q: 'В каком году Козлов официально получил статус уездного города Тамбовского наместничества?', options: ['1635', '1708', '1779', '1866'], correct: 2, note: 'Указ о преобразовании в уездный город Тамбовского наместничества вышел в 1779 году.' },
            { q: 'С какого события в 1860-е годы Козлов резко вырос как крупнейший хлебный рынок Центральной России?', options: ['Открытие Рязанско-Козловской железной дороги', 'Строительство морского порта', 'Открытие золотых приисков', 'Перенос столицы губернии'], correct: 0, note: 'Со станции Козлов ежегодно отправляли около 6 млн пудов грузов, главным образом зерна и муки.' },
            { q: 'Какое здание в Мичуринске (построенное в 1913 году) связано с архитектурным проектом А. М. Герасимова?', options: ['Мичуринский драматический театр', 'Железнодорожный вокзал', 'Троицкий собор', 'Торговые ряды'], correct: 0, note: 'По проекту А. М. Герасимова в 1913 году было построено здание Мичуринского драмтеатра.' },
            { q: 'Кто из знаменитых уроженцев Козлова попал в Книгу рекордов Гиннесса как самый возрастной действующий актёр?', options: ['Владимир Зельдин', 'Александр Герасимов', 'Иван Мичурин', 'Иван Биркин'], correct: 0, note: 'Владимир Михайлович Зельдин выходил на сцену даже после столетнего юбилея.' },
            { q: 'Какой сорт яблони И. В. Мичурина появился как почковая вариация на ветке Антоновки могилёвской белой в 1888 году?', options: ['Антоновка шестисотграммовая (полуторафунтовая)', 'Бельфлер-китайка', 'Китайка золотая ранняя', 'Бессемянка мичуринская'], correct: 0, note: 'Плоды этого сорта достигали массы до 600 граммов; в продажу он вышел в 1892 году.' },
            { q: 'В каком году город Козлов был переименован в Мичуринск в честь учёного-селекционера?', options: ['1924', '1932', '1935', '1941'], correct: 1, note: 'Город получил имя Ивана Владимировича Мичурина при жизни учёного, в 1932 году.' },
            { q: 'Какие два воеводы по указу царя Михаила Фёдоровича руководили закладкой Козловской крепости?', options: ['Иван Биркин и Михаил Спешнев', 'Дмитрий Пожарский и Кузьма Минин', 'Григорий Ромодановский и Иван Хованский', 'Алексей Шеин и Борис Шереметев'], correct: 0, note: 'Иван Биркин и Михаил Спешнев составили «отписку» царю с описанием построенной крепости.' },
            { q: 'Начало возведению какого крупного оборонительного комплекса России положил Козлов?', options: ['Белгородской черты', 'Засечной черты Сибири', 'Царицынской линии', 'Кавказской линии'], correct: 0, note: 'Белгородская черта протянулась более чем на 800 км и включила 27 городов-крепостей.' },
            { q: 'На берегах какой реки возник исторический центр Козлова — Мичуринска?', options: ['Лесной Воронеж', 'Волга', 'Ока', 'Кама'], correct: 0, note: 'Козловская крепость была заложена на высоком берегу реки Лесной Воронеж у впадения Каменки.' },
            { q: 'Сколько башен насчитывал Козловский кремль согласно описанию XVII века?', options: ['10 башен (2 проездных и 8 глухих)', '4 башни', '18 башен', '6 башен'], correct: 0, note: 'Острог с обламами имел длину стен 788 метров.' },
            { q: 'Какой храм был заложен в Козлове 18 (28) октября 1635 года?', options: ['Покровская церковь', 'Исаакиевский собор', 'Храм Христа Спасителя', 'Смоленская церковь'], correct: 0, note: 'Покровская церковь была заложена через неделю после начала строительства города.' },
            { q: 'Какую примерно численность населения имел уездный Козлов в 1784 году?', options: ['Около 780 жителей', 'Около 25 000 жителей', 'Около 100 000 жителей', 'Около 9 500 жителей'], correct: 0, note: 'К 1861 году население выросло уже примерно до 26 тысяч человек.' },
            { q: 'В чём уникальность современного статуса Мичуринска среди городов России?', options: ['Единственный наукоград РФ в сфере АПК и плодоводства', 'Единственный курорт на море', 'Столица металлургии', 'Самый молодой город Сибири'], correct: 0, note: 'Этот статус закреплён за Мичуринском благодаря научному наследию И. В. Мичурина.' },
            { q: 'Как называется крупнейший аграрный университет Мичуринска?', options: ['Мичуринский государственный аграрный университет (МичГАУ)', 'Тамбовский политех', 'Воронежский госуниверситет', 'Рязанская академия'], correct: 0, note: 'МичГАУ — ключевой центр подготовки специалистов АПК и база проекта «Города-архивы».' },
            { q: 'От скрещивания каких сортов И. В. Мичурин получил «Бельфлер-китайку»?', options: ['Бельфлер жёлтый × Китайка', 'Налив белый × Грушовка', 'Скрыжапель × Апорт', 'Уэлси × Пепин'], correct: 0, note: 'Сорт сочетает крупные ароматные плоды с хорошей зимостойкостью.' },
            { q: 'Как называется итоговый труд И. В. Мичурина, изданный в 1934 году?', options: ['«Итоги шестидесятилетних работ»', '«Сад и огород»', '«Жизнь растений»', '«Флора России»'], correct: 0, note: 'В книге обобщён многолетний опыт гибридизации и воспитания плодовых культур.' },
            { q: 'В каком году И. В. Мичурин родился и в каком ушёл из жизни?', options: ['1855–1935', '1881–1963', '1915–2016', '1820–1899'], correct: 0, note: 'Иван Владимирович Мичурин прожил 79 лет и оставил более 300 сортов плодово-ягодных культур.' },
            { q: 'В каком году А. М. Герасимов написал картину «После дождя» («Мокрая терраса»)?', options: ['1935', '1918', '1949', '1958'], correct: 0, note: 'Полотно хранится в Государственной Третьяковской галерее.' },
            { q: 'Какую высокую должность занимал А. М. Герасимов в 1947–1957 годах?', options: ['Первый президент Академии художеств СССР', 'Директор Эрмитажа', 'Министр культуры', 'Ректор МГУ'], correct: 0, note: 'В 1939–1954 гг. он также возглавлял оргкомитет Союза художников СССР.' },
            { q: 'Какой период жизни после демобилизации А. М. Герасимов провёл в родном Козлове?', options: ['1918–1925 гг.', '1930–1938 гг.', '1945–1955 гг.', '1957–1963 гг.'], correct: 0, note: 'В 1925 году он переехал в Москву.' },
            { q: 'В каком музее Мичуринска сохраняется мастерская и наследие художника А. М. Герасимова?', options: ['Музей-усадьба А. М. Герасимова', 'Музей железной дороги', 'Музей авиации', 'Музей геологии'], correct: 0, note: 'Усадьба является одной из главных культурных точек Мичуринска.' },
            { q: 'В каком знаменитом фильме 1941 года В. М. Зельдин сыграл пастуха Мусаиба?', options: ['«Свинарка и пастух»', '«Кубанские казаки»', '«Карнавальная ночь»', '«Ирония судьбы»'], correct: 0, note: 'Режиссёр — Иван Пырьев, партнёрша по фильму — Марина Ладынина.' },
            { q: 'В каком театре В. М. Зельдин прослужил с 1945 по 2016 год?', options: ['Центральный академический театр Российской армии', 'Большой театр', 'Театр сатиры', 'Ленком'], correct: 0, note: 'Более 70 лет актёр оставался верен одной сцене.' },
            { q: 'Какой год рождения и смерти у Владимира Михайловича Зельдина?', options: ['1915–2016', '1901–1988', '1922–2005', '1881–1963'], correct: 0, note: 'Он родился 10 февраля 1915 года в Козлове и ушёл из жизни на 102-м году жизни.' },
            { q: 'Сколько слоёв времени объединяет карта проекта «Города-архивы»?', options: ['Три: Козлов (прошлое), Мичуринск (2026), Видение (2035–2045)', 'Один слой', 'Два слоя без будущего', 'Только старинные карты'], correct: 0, note: 'Ползунок «Лента времени» (1635–2045) позволяет проследить развитие города.' },
            { q: 'Кто является автором концепции платформы «Города-архивы: Козлов — Мичуринск»?', options: ['В. М. Сухарев (МичГАУ)', 'Неизвестная студия', 'И. В. Мичурин', 'А. М. Герасимов'], correct: 0, note: 'Проект подготовлен студентом МичГАУ Сухаревым Владиславом Михайловичем.' }
          ]
        },
        kozlov: {
          title: 'История города Козлова (1635–1932)',
          questions: [
            { q: 'Какие два воеводы по указу царя Михаила Фёдоровича руководили закладкой Козловской крепости в 1635 году?', options: ['Иван Биркин и Михаил Спешнев', 'Дмитрий Пожарский и Кузьма Минин', 'Григорий Ромодановский и Иван Хованский', 'Алексей Шеин и Борис Шереметев'], correct: 0, note: 'Иван Биркин и Михаил Спешнев составили «отписку» царю с описанием построенной крепости.' },
            { q: 'Начало возведению какого оборонительного комплекса России положила крепость Козлов?', options: ['Белгородской черты', 'Засечной черты Сибири', 'Царицынской сторожевой линии', 'Кавказской линии'], correct: 0, note: 'Белгородская черта протянулась более чем на 800 км и включила 27 городов-крепостей.' },
            { q: 'Сколько башен насчитывал Козловский кремль (острог длиной 788 м) согласно описанию XVII века?', options: ['10 башен (2 проездных и 8 глухих)', '4 башни', '20 башен', '6 башен'], correct: 0, note: 'Острог с обламами стоял на высоком берегу Лесного Воронежа у впадения реки Каменки.' },
            { q: 'Какой храм был заложен в Козлове 18 (28) октября 1635 года?', options: ['Покровская церковь', 'Исаакиевский собор', 'Храм Христа Спасителя', 'Смоленская церковь'], correct: 0, note: 'Покровская церковь стала одной из первых построек новой крепости.' },
            { q: 'Сколько человек примерно проживало в уездном Козлове в 1784 году?', options: ['Около 780 жителей', 'Около 25 000 жителей', 'Около 120 000 жителей', 'Около 10 000 жителей'], correct: 0, note: 'К 1861 году в городе жило уже около 26 тыс. человек.' },
            { q: 'Какая речка впадала в Лесной Воронеж рядом с площадкой Козловского кремля?', options: ['Каменка', 'Цна', 'Битюг', 'Хопёр'], correct: 0, note: 'Высокий мыс у впадения Каменки обеспечивал естественную защиту крепости.' },
            { q: 'Какой главный груз составлял свыше 5,5 млн пудов из 6 млн, отправляемых со станции Козлов?', options: ['Хлеб (овёс, рожь, мука, пшеница)', 'Каменный уголь', 'Лес-кругляк', 'Соль и рыба'], correct: 0, note: 'Одного овса грузили более 3 млн пудов ежегодно.' },
            { q: 'Какой охранный статус присвоен объекту «Козловский кремль» в ЕГРОКН РФ?', options: ['Объект культурного наследия федерального значения', 'Временный памятник', 'Местная смотровая площадка', 'Не имеет статуса'], correct: 0, note: 'Место крепости охраняется на федеральном уровне.' },
            { q: 'Сколько служилых людей (детей боярских, казаков и стрельцов) из 10 городов участвовало в строительстве крепости?', options: ['660 человек', '50 человек', '5 000 человек', '120 человек'], correct: 0, note: 'Крепость возвели в рекордные сроки осенью 1635 года.' },
            { q: 'На каком важном торговом и набеговом пути встала крепость Козлов?', options: ['Ногайский шлях', 'Путь «из варяг в греки»', 'Великий шёлковый путь', 'Архангельский тракт'], correct: 0, note: 'Крепость закрыла проход кочевников к центральным уездам государства.' },
            { q: 'Кто по преданию стал первым поселенцем на этом месте в 1627 году, положив начало монастырю?', options: ['Отшельник Иосиф', 'Воевода Спешнев', 'Князь Пожарский', 'Учёный Мичурин'], correct: 0, note: 'В 1635 году община была преобразована в Козловский Троицкий монастырь.' },
            { q: 'Благодаря кому, по словам историков, Козлов в 1860-е годы получил важнейшую железную дорогу?', options: ['Павлу Григорьевичу фон Дервизу', 'А. М. Герасимову', 'В. М. Зельдину', 'Царю Михаилу Фёдоровичу'], correct: 0, note: 'Рязанско-Козловская линия превратила город в крупный железнодорожный узел.' }
          ]
        },
        michurin: {
          title: 'Иван Владимирович Мичурин',
          questions: [
            { q: 'В каком году И. В. Мичурин обнаружил крупноплодную почковую вариацию «Антоновки шестисотграммовой»?', options: ['1875', '1888', '1905', '1921'], correct: 1, note: 'После четырёх лет испытаний сорт был выпущен в продажу в 1892 году.' },
            { q: 'От скрещивания каких форм выведен сорт яблони «Бельфлер-китайка»?', options: ['Бельфлер жёлтый × Китайка', 'Налив белый × Грушовка', 'Скрыжапель × Апорт', 'Коричное полосатое × Уэлси'], correct: 0, note: 'Сорт сочетает крупные ароматные плоды с повышенной зимостойкостью.' },
            { q: 'В плодах какого мичуринского сорта семян крайне мало или они вовсе отсутствуют?', options: ['Бессемянка мичуринская', 'Китайка золотая ранняя', 'Золотая осень', 'Десертное Петрова'], correct: 0, note: 'Сорт получен скрещиванием Скрыжапеля с Бессемянкой комсинской.' },
            { q: 'Как называется итоговый труд И. В. Мичурина, вышедший в 1934 году?', options: ['«Итоги шестидесятилетних работ»', '«Ботаника для всех»', '«Записки садовода»', '«Тайны русского леса»'], correct: 0, note: 'Книга обобщила многолетний опыт селекции и гибридизации.' },
            { q: 'Какой максимальной массы достигали плоды «Антоновки шестисотграммовой»?', options: ['До 600–608 г (средний вес около 240 г)', 'До 120 г', 'До 1500 г', 'Не более 90 г'], correct: 0, note: 'Высота крупного плода достигала почти 10 см, ширина — 12,5 см.' },
            { q: 'Какой сорт из пары «Налив белый × Китайка» созревает очень рано (конец июля — начало августа)?', options: ['Китайка золотая ранняя', 'Антоновка новая', 'Десертное Исаева', 'Бессемянка мичуринская'], correct: 0, note: 'Плоды золотисто-жёлтые, но хранятся недолго — до 10 дней.' },
            { q: 'Кто вывел сорт «Антоновка новая» от скрещивания Антоновки обыкновенной с сортом Бабушкино?', options: ['Профессор С. Ф. Черненко', 'А. М. Герасимов', 'В. М. Зельдин', 'Иван Биркин'], correct: 0, note: 'Мичуринская школа селекции активно развивалась учениками и последователями.' },
            { q: 'В чём особенность современного статуса Мичуринска среди городов РФ?', options: ['Единственный наукоград РФ в сфере АПК и плодоводства', 'Свободный порт', 'Столица металлургии', 'Город на море'], correct: 0, note: 'Наследие Мичурина определило вектор развития всего города.' },
            { q: 'Сколько примерно новых сортов плодово-ягодных культур создал И. В. Мичурин?', options: ['Более 300 сортов', 'Около 12 сортов', 'Около 5 сортов', 'Более 5 000 сортов'], correct: 0, note: 'Он вывел сорта яблони, груши, вишни, сливы, абрикоса, винограда и других культур.' },
            { q: 'До какого месяца сохраняются в лёжке плоды «Бессемянки мичуринской»?', options: ['До февраля', 'Только 3 дня', 'До сентября следующего года', 'До июля'], correct: 0, note: 'Это один из самых удачных зимних/позднеосенних сортов.' },
            { q: 'На каком дереве (возраст) Мичурин обнаружил ту самую ветку «Антоновки шестисотграммовой»?', options: ['На пятилетнем дереве', 'На столетнем дубе', 'На кусте малины', 'На молодой сосне'], correct: 0, note: 'Это классический пример закрепления почковой вариации (спура).' },
            { q: 'В каком году город Козлов официально переименовали в Мичуринск?', options: ['1932', '1917', '1945', '1961'], correct: 0, note: 'Это один из редких случаев переименования города в честь учёного при его жизни.' }
          ]
        },
        gerasimov: {
          title: 'Александр Михайлович Герасимов',
          questions: [
            { q: 'В каком году написана картина «После дождя» («Мокрая терраса») из Третьяковской галереи?', options: ['1915', '1924', '1935', '1947'], correct: 2, note: 'Холст маслом размером 78 × 85 см создан в 1935 году.' },
            { q: 'В какой день по новому стилю родился художник А. М. Герасимов в Козлове?', options: ['12 августа 1881 года (31 июля ст. ст.)', '10 февраля 1915 года', '23 июля 1963 года', '1 мая 1890 года'], correct: 0, note: 'Он родился в семье Михаила Софроновича и Евдокии Яковлевны Герасимовых.' },
            { q: 'В какие четыре страны художник ездил в командировку летом 1934 года?', options: ['Германия, Франция, Италия, Турция', 'США, Канада, Мексика, Куба', 'Китай, Япония, Корея, Индия', 'Норвегия, Швеция, Дания, Исландия'], correct: 0, note: 'Творческая поездка длилась три месяца.' },
            { q: 'Какой период жизни после демобилизации А. М. Герасимов провёл в родном Козлове?', options: ['1918–1925 гг.', '1925–1932 гг.', '1939–1954 гг.', '1957–1963 гг.'], correct: 0, note: 'В 1925 году он переехал в Москву и вступил в АХРР.' },
            { q: 'Какую должность в Союзе художников СССР Герасимов занимал в 1939–1954 годах?', options: ['Председатель оргкомитета Союза художников СССР', 'Ректор ВГИК', 'Директор Русского музея', 'Редактор «Огонька»'], correct: 0, note: 'В 1947–1957 гг. он также был первым президентом Академии художеств СССР.' },
            { q: 'Кто входил в круг наставников Герасимова в МУЖВЗ?', options: ['А. Архипов и Н. Касаткин', 'К. Малевич и В. Кандинский', 'И. Айвазовский и И. Шишкин', 'К. Брюллов и О. Кипренский'], correct: 0, note: 'Среди его учителей также отмечают влияние русского импрессионизма.' },
            { q: 'Где похоронен Александр Михайлович Герасимов?', options: ['Новодевичье кладбище (участок № 8)', 'В Мичуринске у драмтеатра', 'На Ваганьковском кладбище', 'В Санкт-Петербурге'], correct: 0, note: 'В 1976 году на могиле установили памятник работы скульптора Е. В. Вучетича.' },
            { q: 'В каком музее Мичуринска хранится коллекция ранних и мемориальных работ мастера?', options: ['Музей-усадьба А. М. Герасимова', 'Музей почвоведения', 'Планетарий', 'Дом-музей И. В. Мичурина'], correct: 0, note: 'В усадьбе бережно сохранена атмосфера мастерской художника.' },
            { q: 'Какое здание в Мичуринске было построено в 1913 году по проекту А. М. Герасимова?', options: ['Мичуринский драматический театр', 'Здание горадминистрации', 'Новое депо', 'Главпочтамт'], correct: 0, note: 'Герасимов проявлял талант не только в живописи, но и в архитектуре.' },
            { q: 'В каком году художник получил звание Народного художника СССР?', options: ['1943', '1925', '1960', '1917'], correct: 0, note: 'А академиком АХ СССР он стал в 1947 году.' },
            { q: 'Сколько лет прожил Александр Михайлович Герасимов (1881–1963)?', options: ['81 год', '65 лет', '95 лет', '72 года'], correct: 0, note: 'Он скончался в Москве 23 июля 1963 года.' },
            { q: 'В каком году А. М. Герасимов окончил Московское училище живописи, ваяния и зодчества?', options: ['1915', '1900', '1929', '1938'], correct: 0, note: 'Учёба проходила в период с 1903 по 1915 годы.' }
          ]
        },
        zeldin: {
          title: 'Владимир Михайлович Зельдин',
          questions: [
            { q: 'В каком фильме 1939 года состоялся кинодебют Владимира Зельдина?', options: ['«Семья Оппенгейма» (реж. Г. Рошаль)', '«Свинарка и пастух»', '«Броненосец Потёмкин»', '«Весёлые ребята»'], correct: 0, note: 'Дебютная роль была эпизодической, а всесоюзная слава пришла в 1941 году.' },
            { q: 'Какую роль сыграл Зельдин в фильме Ивана Пырьева «Свинарка и пастух» (1941)?', options: ['Грузина Мусаиба (пастуха)', 'Кузьмы', 'Офицера артиллерии', 'Композитора'], correct: 0, note: 'Партнёршей в фильме стала Марина Ладынина.' },
            { q: 'В каком театре он работал в 1938–1941 и 1943–1945 годах до перехода в Театр Армии?', options: ['Московский театр транспорта (МОСТТ)', 'МХАТ', 'Малый театр', 'Театр на Таганке'], correct: 0, note: 'С 1945 по 2016 год он служил в Театре Российской армии.' },
            { q: 'На каких музыкальных инструментах Зельдин научился играть с детства?', options: ['Скрипка, рояль и труба', 'Только баян', 'Только гитара', 'Орган и арфа'], correct: 0, note: 'Отец будущего актёра был музыкантом, мать — учительницей.' },
            { q: 'В каком году В. М. Зельдину присвоили звание Народного артиста СССР?', options: ['1954', '1959', '1975', '1991'], correct: 2, note: '7 марта 1975 года ему было присвоено звание Народного артиста СССР.' },
            { q: 'За какой футбольный клуб всю жизнь болел Владимир Михайлович Зельдин?', options: ['ЦСКА', 'Спартак', 'Зенит', 'Торпедо'], correct: 0, note: 'Он был преданным болельщиком армейского клуба.' },
            { q: 'Какая роль стала его жизненным девизом («Вдохни полной грудью живительный воздух жизни…»)?', options: ['Дон Кихот', 'Гамлет', 'Отелло', 'Чацкий'], correct: 0, note: 'Спектакль с его участием стал легендой Театра Армии.' },
            { q: 'Сколько месяцев не дожил В. М. Зельдин до своего 102-го дня рождения?', options: ['Чуть больше трёх месяцев', 'Почти год', 'Один день', 'Полгода'], correct: 0, note: 'Родился 10 февраля 1915 года, скончался 31 октября 2016 года.' },
            { q: 'В какой город вскоре после рождения Владимира в Козлове переехала его семья?', options: ['Тверь', 'Владивосток', 'Самара', 'Казань'], correct: 0, note: 'Однако Козлов (Мичуринск) навсегда остался его малой родиной.' },
            { q: 'В каком году Зельдин получил звание Заслуженного артиста РСФСР?', options: ['1954', '1941', '1975', '1999'], correct: 0, note: 'А в 1959 году — звание Народного артиста РСФСР.' },
            { q: 'В какую всемирно известную книгу рекордов занесено имя актёра?', options: ['Книга рекордов Гиннесса', 'Красная книга', 'Книга жалоб', 'Атлас мира'], correct: 0, note: 'Как самого возрастного действующего актёра на планете.' },
            { q: 'Какая из этих государственных наград была у В. М. Зельдина?', options: ['Орден Красной Звезды и медаль «За оборону Москвы»', 'Нобелевская премия', 'Оскар', 'Премия Пулитцера'], correct: 0, note: 'Он также был награждён орденом «За заслуги перед Отечеством».' }
          ]
        },
        project: {
          title: 'Обучающий тест: проект «Города-архивы» (12 вопросов)',
          questions: [
            { q: 'Какой конкурс и какой университет объединяют цифровую платформу «Города-архивы: Козлов — Мичуринск»?', options: ['Конкурс «Россия — взгляд в будущее», МичГАУ', 'Конкурс дизайна, МГТУ', 'Олимпиада по физике, МГУ', 'Архитектурный форум, СПбГУ'], correct: 0, note: 'Автор концепции — студент МичГАУ Сухарев Владислав Михайлович (В. М. Сухарев).' },
            { q: 'Какие три слоя времени можно переключать на «Карте памяти»?', options: ['Козлов (Прошлое), Мичуринск (2026), Видение (2035–2045)', 'Утро, день и вечер', 'Зима, весна и лето', 'Только фото до 1917 года'], correct: 0, note: 'Ползунок «Лента времени» (1635–2045) дополнительно фильтрует метки по году.' },
            { q: 'Как быстрее всего добавить новую историческую точку на конкретный дом?', options: ['Кликнуть по дому на карте и нажать «Добавить историю сюда»', 'Писать бумажное письмо', 'Ждать обновления раз в год', 'Править код вручную'], correct: 0, note: 'Карточка автоматически определяет улицу, дом и точные координаты.' },
            { q: 'Какой режим карты показывает реальные цветные спутниковые снимки с русскими улицами?', options: ['Кнопка «Спутник»', 'Кнопка «PDF»', 'Кнопка «Жалоба»', 'Кнопка «Избранное»'], correct: 0, note: 'Схема показывает аккуратные контуры домов с номерами, а «Спутник» — детальные снимки.' },
            { q: 'Для чего нужен раздел «Конструктор будущего»?', options: ['Предлагать идеи «Было / Станет» и голосовать за лучшие проекты', 'Читать прогноз погоды', 'Покупать билеты', 'Менять чужие пароли'], correct: 0, note: 'Жители формируют рейтинг инициатив развития города.' },
            { q: 'Что обязательно нужно отметить перед входом или регистрацией?', options: ['Галочку согласия на обработку персональных данных и правил сообщества', 'Выбрать цвет фона', 'Написать эссе', 'Ввести номер загранпаспорта'], correct: 0, note: 'Без галочки согласия (152-ФЗ) авторизация заблокирована.' },
            { q: 'Как работают готовые пешеходные «Маршруты» над картой?', options: ['Соединяют точки линией и ведут по шагам «Назад / Далее»', 'Удаляют все метки', 'Показывают цены', 'Меняют язык'], correct: 0, note: 'Вместе с кнопкой «Где я (GPS)» это полноценный городской гид.' },
            { q: 'Какой процент правильных ответов нужен для «ДИПЛОМА ПОБЕДИТЕЛЯ»?', options: ['83–100% (плюс значок «Знаток истории»)', 'От 10%', 'Ровно 50%', 'Без прохождения теста'], correct: 0, note: 'Пороги: 0–59% — Сертификат участника, 60–82% — Диплом призёра, 83–100% — Диплом победителя.' },
            { q: 'Где хранятся все сохранённые вами через кнопку «☆ В избранное» записи?', options: ['В Личном кабинете в блоке «★ Избранное»', 'В корзине браузера', 'На сайте погоды', 'Они нигде не сохраняются'], correct: 0, note: 'Оттуда к любой записи можно вернуться в один клик.' },
            { q: 'Как администратор может обезопасить базу данных от случайного удаления записей?', options: ['Создавать снимки базы (резервные копии) во вкладке «Настройки» админ-панели', 'Удалить браузер', 'Скрыть кнопку входа', 'Никак'], correct: 0, note: 'Система хранит до 8 снимков и журнал последних 25 действий.' },
            { q: 'Как устроена защита от спама и оскорблений на сайте?', options: ['Фильтр запрещённых слов, очередь премодерации, жалобы и уведомления в Telegram', 'Только ручная проверка раз в месяц', 'Защиты нет', 'Закрыт доступ всем'], correct: 0, note: 'Также админ может замораживать, блокировать и удалять нарушителей.' },
            { q: 'Что можно сделать прямо с экрана результата после прохождения любой викторины?', options: ['Вписать ФИО и скачать/распечатать именной диплом или сертификат в PDF', 'Только закрыть окно', 'Удалить профиль', 'Сменить координаты города'], correct: 0, note: 'Документ оформлен в альбомном формате A4 с гербом Мичуринска и подписью В. М. Сухарева.' }
          ]
        }
      };

      let _activeQuizKey = 'general';
      let _quizIdx = 0;
      let _quizScore = 0;
      let _quizLocked = false;
      let _lastCertData = null;

      function getAwardTier(score, total) {
        const pct = Math.round((score / total) * 100);
        if (pct >= 83) return { key: 'winner', label: 'ДИПЛОМ ПОБЕДИТЕЛЯ', cls: 'tier-winner', reason: 'за блестящие знания и победу в исторической викторине' };
        if (pct >= 60) return { key: 'prize', label: 'ДИПЛОМ ПРИЗЁРА', cls: 'tier-prize', reason: 'за высокий результат и призовое место в исторической викторине' };
        return { key: 'participant', label: 'СЕРТИФИКАТ УЧАСТНИКА', cls: 'tier-participant', reason: 'за активное участие и интерес к истории родного края в викторине' };
      }

      function getLiveQuizTopics() {
        return (typeof window.KM_GET_QUIZ_TOPICS === 'function')
          ? window.KM_GET_QUIZ_TOPICS((state && state.siteContent) || {})
          : _kmFallbackQuizTopics;
      }

      let _shuffledQuizList = [];
      function shuffleQuizQuestions(list) {
        return (list || []).map(item => {
          const opts = (item.options || []).map((text, idx) => ({ text, isRight: idx === Number(item.correct) }));
          for (let i = opts.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
          }
          const newCorrect = Math.max(0, opts.findIndex(o => o.isRight));
          return { ...item, options: opts.map(o => o.text), correct: newCorrect };
        });
      }

      function getQuizList(key) {
        if (key === _activeQuizKey && _shuffledQuizList.length) return _shuffledQuizList;
        const topics = getLiveQuizTopics();
        const t = topics[key] || topics.general;
        return t.questions;
      }

      const AUTHOR_SIG_DATA_URI = 'data:image/png;base64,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';

      function getCertSignatureSvg() {
        return `<div style="display:flex; justify-content:flex-end; align-items:flex-end; height:64px; margin-bottom:2px; border-bottom:1px solid #9aa49e; padding-bottom:2px;"><img src="${AUTHOR_SIG_DATA_URI}" alt="Личная подпись В. М. Сухарева" style="height:62px; width:auto; max-width:140px; display:block; object-fit:contain; filter:contrast(1.06);" /></div>`;
      }

      function buildCertInnerHtml(d) {
        const logoSrc = document.querySelector('link[rel="icon"]')?.href || '';
        const logoTag = logoSrc ? `<img src="${logoSrc}" alt="Герб Мичуринска" style="width:42px; height:42px; object-fit:contain; margin:0 auto 4px; display:block;" />` : '';
        return `
          <div class="cert-sheet ${d.tier.cls}">
            ${logoTag}
            <div class="cert-org">${escapeHtml(d.orgHeader || 'Цифровой проект «Города-Архивы: Козлов — Мичуринск»')}</div>
            <div class="cert-title">${d.tier.label}</div>
            <div style="font-size:0.78rem; color:#555f58;">Настоящим документом награждается</div>
            <div class="cert-recipient" id="certRecipientName">${escapeHtml(d.recipient)}</div>
            <div class="cert-reason">
              ${d.tier.reason}<br>
              <strong>«${escapeHtml(d.quizTitle)}»</strong><br>
              ${d.resultText !== undefined ? escapeHtml(d.resultText) : (d.total ? `Результат: <strong>${d.score} из ${d.total} (${d.pct}%)</strong>` : '')}
            </div>
            <div class="cert-footer">
              <div>
                <div><strong>Дата выдачи:</strong> ${d.dateStr}</div>
                <div><strong>№ документа:</strong> ${d.docNo}</div>
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=76x76&data=${encodeURIComponent('https://gorod-arhiv.github.io/?verify=' + (d.docNo || ''))}" alt="QR проверки" style="width:52px;height:52px;border:1px solid #d4cfc3;border-radius:4px;margin-top:4px;background:#fff;padding:2px;" />
              </div>
              <div class="cert-sign-col">
                ${getCertSignatureSvg()}
                <div><strong>В. М. Сухарев</strong></div>
                <div style="font-size:0.68rem; color:#5b665f;">${escapeHtml(d.authorLine || 'Автор проекта · Сухарев В. М.')}</div>
              </div>
            </div>
          </div>`;
      }

      window._printCurrentCert = function() {
        if (!_lastCertData) return;
        const nameInput = document.getElementById('certNameInput');
        if (nameInput && nameInput.value.trim()) _lastCertData.recipient = nameInput.value.trim();
        const d = _lastCertData;
        const logoSrc = document.querySelector('link[rel="icon"]')?.href || '';
        const borderMain = d.tier.key === 'winner' ? '#8b2c2e' : (d.tier.key === 'prize' ? '#2c5e3b' : '#4b5563');
        const borderGold = d.tier.key === 'winner' ? '#c8962e' : (d.tier.key === 'prize' ? '#5a8e6b' : '#9ca3af');
        const bgGrad = d.tier.key === 'winner' ? 'linear-gradient(155deg,#fffcf2,#f9eed2)' : (d.tier.key === 'prize' ? 'linear-gradient(155deg,#f8fcf9,#e7f2ea)' : 'linear-gradient(155deg,#fcfcfb,#f0efe9)');
        const win = window.open('', '_blank', 'width=1050,height=740');
        if (!win) { showToast('Разрешите всплывающие окна для печати диплома'); return; }
        win.document.write(`<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><title>${d.tier.label} — ${d.recipient}</title>
          <style>
            @page { size: A4 landscape; margin: 12mm; }
            body { margin:0; padding:0; font-family: Arial, sans-serif; background:#fff; display:flex; align-items:center; justify-content:center; min-height:100vh; }
            .sheet { width: 270mm; min-height: 182mm; box-sizing:border-box; padding:18mm 22mm; background:${bgGrad}; border:5px solid ${borderMain}; outline:3px solid ${borderGold}; outline-offset:-12px; text-align:center; display:flex; flex-direction:column; justify-content:space-between; }
            .org { font-size:12pt; text-transform:uppercase; letter-spacing:0.06em; color:#4b554f; font-weight:bold; line-height:1.45; }
            .title { font-family: Georgia, serif; font-size:34pt; font-weight:bold; color:${borderMain}; letter-spacing:0.06em; margin:10px 0 6px; }
            .sub { font-size:13pt; color:#555f58; }
            .name { font-family: Georgia, serif; font-size:26pt; font-weight:bold; border-bottom:2px solid ${borderGold}; display:inline-block; padding:4px 28px; margin:10px auto; color:#1c231e; }
            .reason { font-size:14pt; line-height:1.55; color:#2b332d; max-width:210mm; margin:0 auto; }
            .foot { display:flex; justify-content:space-between; align-items:flex-end; border-top:1.5px solid rgba(120,100,60,0.35); padding-top:12px; font-size:11.5pt; color:#3d463f; text-align:left; }
            .sign { text-align:right; }
            .noprint { position:fixed; top:12px; right:12px; }
            @media print { .noprint { display:none !important; } }
          </style></head><body>
          <button class="noprint" onclick="window.print()" style="padding:10px 18px;font-size:14px;background:#2c5e3b;color:#fff;border:none;border-radius:8px;cursor:pointer;">Сохранить PDF / Печать</button>
          <div class="sheet">
            <div>
              ${logoSrc ? `<img src="${logoSrc}" alt="" style="width:68px;height:68px;object-fit:contain;margin-bottom:8px;">` : ''}
              <div class="org">${escapeHtml(d.orgHeader || 'Цифровой проект «Города-Архивы: Козлов — Мичуринск»')}</div>
            </div>
            <div>
              <div class="title">${d.tier.label}</div>
              <div class="sub">Настоящим документом награждается</div>
              <div><span class="name">${escapeHtml(d.recipient)}</span></div>
              <div class="reason">${d.tier.reason}<br><strong>«${escapeHtml(d.quizTitle)}»</strong><br>${d.resultText !== undefined ? escapeHtml(d.resultText) : (d.total ? `Результат: <strong>${d.score} из ${d.total} (${d.pct}%)</strong>` : '')}</div>
            </div>
            <div class="foot">
              <div><div><strong>Дата выдачи:</strong> ${d.dateStr}</div><div><strong>№ документа:</strong> ${d.docNo}</div></div>
              <div class="sign">${getCertSignatureSvg()}<div><strong>В. М. Сухарев</strong></div><div style="font-size:10pt;color:#5b665f;">${escapeHtml(d.authorLinePrint || 'Автор проекта · Сухарев Владислав Михайлович')}</div></div>
            </div>
          </div>
          <script>setTimeout(function(){ window.print(); }, 350);<\/script>
          
</body></html>`);
        win.document.close();
      };

      window._openQuizModal = function(topicKey) {
        const topics = getLiveQuizTopics();
        _activeQuizKey = (topicKey && topics[topicKey]) ? topicKey : 'general';
        _quizIdx = 0;
        _quizScore = 0;
        _quizLocked = false;
        _lastCertData = null;
        _shuffledQuizList = shuffleQuizQuestions((topics[_activeQuizKey] || topics.general).questions || []);
        document.getElementById('quizModalTitle').textContent = (topics[_activeQuizKey] || topics.general).title;
        renderQuizStep();
        document.getElementById('quizModal')?.classList.remove('hidden');
      };

      function renderQuizStep() {
        const topic = getLiveQuizTopics()[_activeQuizKey] || getLiveQuizTopics().general;
        const list = _shuffledQuizList.length ? _shuffledQuizList : topic.questions;
        const body = document.getElementById('quizBody');
        const tag = document.getElementById('quizProgressTag');
        if (!body || !tag) return;

        if (_quizIdx >= list.length) {
          const pct = Math.round((_quizScore / list.length) * 100);
          const tier = getAwardTier(_quizScore, list.length);
          tag.textContent = `Итог: ${_quizScore} из ${list.length} (${pct}%)`;
          const u = getCurrentUser();
          const topicBadgeMap = {
            general: 'quiz_general',
            kozlov: 'quiz_kozlov',
            michurin: 'quiz_michurin',
            gerasimov: 'quiz_gerasimov',
            zeldin: 'quiz_zeldin',
            project: 'quiz_project'
          };
          const tierBadgeMap = {
            participant: 'award_participant',
            prize: 'award_prize',
            winner: 'award_winner'
          };
          const earnedIds = [topicBadgeMap[_activeQuizKey], tierBadgeMap[tier.key]].filter(Boolean);
          if (tier.key === 'winner') earnedIds.push('quiz_master');
          const allBadgeDefs = getBadgeConfig();
          const earnedObjs = earnedIds.map(id => allBadgeDefs.find(x => x.id === id)).filter(Boolean);
          const earnedLabels = earnedObjs.map(b => `${b.icon} ${b.name}`);

          const profileFio = u ? (u.fio || u.name || u.email || 'Участник проекта').trim() : 'Участник проекта';
          const recipientDefault = profileFio;
          const docNo = `ГА-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}${Math.floor(Math.random()*9)}`;
          const dateStr = new Date().toLocaleDateString('ru-RU');
          _lastCertData = {
            tier,
            quizKey: _activeQuizKey,
            quizTitle: topic.title,
            score: _quizScore,
            total: list.length,
            pct,
            recipient: recipientDefault,
            dateStr,
            docNo
          };

          let badgeMsg = '';
          if (u) {
            if (!Array.isArray(u.manualBadges)) u.manualBadges = [];
            earnedIds.forEach(bid => {
              if (!u.manualBadges.includes(bid)) u.manualBadges.push(bid);
            });
            if (!Array.isArray(u.quizResults)) u.quizResults = [];
            u.quizResults.unshift({
              quizKey: _activeQuizKey,
              quizTitle: topic.title,
              score: _quizScore,
              total: list.length,
              pct,
              tierKey: tier.key,
              tierLabel: tier.label,
              dateStr,
              ts: Date.now(),
              docNo
            });
            u.quizResults = u.quizResults.slice(0, 60);
            if (!Array.isArray(u.certificates)) u.certificates = [];
            const certRec = {
              tierKey: tier.key,
              tierLabel: tier.label,
              reason: tier.reason,
              quizKey: _activeQuizKey,
              quizTitle: topic.title,
              score: _quizScore,
              total: list.length,
              pct,
              recipient: recipientDefault,
              dateStr,
              docNo,
              issuedBy: 'auto'
            };
            u.certificates.unshift(certRec);
            u.certificates = u.certificates.slice(0, 40);
            if (!Array.isArray(state.issuedCertificates)) state.issuedCertificates = [];
            state.issuedCertificates.unshift({ ...certRec, userEmail: u.email || '', userPhone: u.phone || '' });
            state.issuedCertificates = state.issuedCertificates.slice(0, 500);
            saveState(true);
            pushStateToCloud();
            renderLeaderboard();
            renderProfileStats(u);
            badgeMsg = `<div style="margin:6px 0; padding:9px; border-radius:10px; background:rgba(22,163,74,0.13); font-size:0.83rem; text-align:center;"><strong>Полученные значки и документ (сохранены в профиль):</strong><br>${earnedObjs.map(b => `<span style="display:inline-flex;align-items:center;gap:5px;margin:3px 4px;padding:3px 8px 3px 5px;border-radius:10px;background:rgba(255,255,255,0.85);color:#1e2420;font-weight:600;"><img src="${escapeHtml((window.KM_BADGE_IMGS && window.KM_BADGE_IMGS[b.id]) || b.img || './badges/' + b.id + '.png')}" alt="" style="width:22px;height:27px;object-fit:contain;" onerror="this.style.display='none'" />${escapeHtml(b.name)}</span>`).join('')}<div style="margin-top:4px;font-size:0.78rem;">📊 Результат <strong>${_quizScore} из ${list.length} (${pct}%)</strong> и документ <strong>№ ${escapeHtml(docNo)}</strong> записаны в ваш личный кабинет.</div></div>`;
          } else {
            badgeMsg = `<div style="margin:6px 0; padding:9px; border-radius:10px; background:rgba(176,128,48,0.12); font-size:0.82rem; text-align:center;">Войдите в аккаунт, чтобы ФИО подставлялись автоматически из профиля, а результат, диплом и значки сохранились навсегда: ${earnedLabels.map(escapeHtml).join(', ')}. <button type="button" class="mini-link-btn" onclick="document.getElementById('quizModal').classList.add('hidden'); document.getElementById('authOpenBtn')?.click();">Войти →</button></div>`;
          }
          body.innerHTML = `
            <div style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:8px;">Пороги награждения: <strong>0–59%</strong> — Сертификат участника · <strong>60–82%</strong> — Диплом призёра · <strong>83–100%</strong> — Диплом победителя.</div>
            ${badgeMsg}
            <div class="form-group" style="margin-bottom:8px;">
              <label class="label" for="certNameInput">ФИО участника (зафиксировано из профиля)</label>
              <input class="input" id="certNameInput" type="text" value="${escapeHtml(recipientDefault)}" readonly tabindex="-1" style="background:rgba(44,94,59,0.06); color:#1f2d24; font-weight:700; cursor:not-allowed;" />
              <div class="locked-input-note">${u ? '🔒 Подставлено автоматически из вашего профиля. Изменение отключено.' : '🔒 Для именного документа с вашими ФИО войдите в профиль.'}</div>
            </div>
            <div id="certPreviewWrap">${buildCertInnerHtml(_lastCertData)}</div>
            <div style="display:flex; gap:8px; justify-content:center; margin-top:10px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" onclick="window._printCurrentCert()">Скачать PDF</button>
              <button type="button" class="btn btn-outline" onclick="window._downloadCurrentCertPng()">Скачать картинкой (PNG)</button>
              <button type="button" class="btn btn-outline" onclick="window._openQuizModal('${_activeQuizKey}')">Пройти заново</button>
              <button type="button" class="btn btn-outline" onclick="document.getElementById('quizModal').classList.add('hidden')">Закрыть</button>
            </div>`;
          // ФИО участника строго заблокировано и берётся из профиля
          return;
        }

        const item = list[_quizIdx];
        const shuffled = (item.options || []).map((text, origIdx) => ({ text, isRight: origIdx === Number(item.correct) }));
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
        }
        const correctIdx = shuffled.findIndex(o => o.isRight);
        tag.textContent = `Вопрос ${_quizIdx + 1} из ${list.length}`;
        body.innerHTML = `
          <div style="font-size:1rem; font-weight:600; margin-bottom:12px;">${escapeHtml(item.q)}</div>
          <div id="quizOptionsWrap">${shuffled.map((opt, i) =>
            `<button type="button" class="quiz-option-btn" data-qopt="${i}">${escapeHtml(opt.text)}</button>`
          ).join('')}</div>
          <div id="quizExplain" style="font-size:0.85rem; color:var(--ink-muted); margin-top:6px;"></div>
          <button type="button" class="btn btn-primary hidden" id="quizNextBtn" style="width:100%; margin-top:10px;">Следующий вопрос</button>`;

        body.querySelectorAll('[data-qopt]').forEach(btn => {
          btn.addEventListener('click', () => {
            if (_quizLocked) return;
            _quizLocked = true;
            const chosen = Number(btn.getAttribute('data-qopt'));
            if (chosen === correctIdx) {
              _quizScore++;
              btn.classList.add('correct');
            } else {
              btn.classList.add('wrong');
              const rightBtn = body.querySelector(`[data-qopt="${correctIdx}"]`);
              if (rightBtn) rightBtn.classList.add('correct');
            }
            const exp = document.getElementById('quizExplain');
            if (exp) exp.textContent = item.note || '';
            const nxt = document.getElementById('quizNextBtn');
            if (nxt) {
              nxt.classList.remove('hidden');
              nxt.addEventListener('click', () => {
                _quizIdx++;
                _quizLocked = false;
                renderQuizStep();
              }, { once: true });
            }
          });
        });
      }

      // Wire up interactive listeners once DOM is ready
      document.addEventListener('click', (e) => {
        const fb = e.target.closest('[data-fav-id]');
        if (fb) {
          toggleFav(fb.getAttribute('data-fav-type'), fb.getAttribute('data-fav-id'));
          return;
        }
        const rc = e.target.closest('[data-route-id]');
        if (rc) {
          const rid = rc.getAttribute('data-route-id');
          activeRoute = getRoutesList().find(r => r.id === rid) || null;
          renderRoutesBar();
          if (activeRoute) goToRouteStep(0);
        }
      });

      document.getElementById('routePrevBtn')?.addEventListener('click', () => goToRouteStep(activeRouteStep - 1));
      document.getElementById('routeNextBtn')?.addEventListener('click', () => goToRouteStep(activeRouteStep + 1));
      document.getElementById('routeCloseBtn')?.addEventListener('click', () => {
        activeRoute = null;
        clearRouteLineOnMap();
        document.getElementById('routeNavBar')?.classList.add('hidden');
        renderRoutesBar();
      });

      document.getElementById('timelineSlider')?.addEventListener('input', (e) => {
        timelineYearMax = Number(e.target.value);
        const lbl = document.getElementById('timelineYearLabel');
        if (lbl) lbl.textContent = timelineYearMax >= 2045 ? 'Все годы' : `До ${timelineYearMax} г.`;
        renderMemories();
      });
      document.getElementById('timelineAllBtn')?.addEventListener('click', () => {
        timelineYearMax = 2045;
        const sl = document.getElementById('timelineSlider');
        if (sl) sl.value = 2045;
        const lbl = document.getElementById('timelineYearLabel');
        if (lbl) lbl.textContent = 'Все годы';
        renderMemories();
      });

      async function runMapAddrSearch() {
        const inp = document.getElementById('mapAddrSearchInput');
        const q = (inp?.value || '').trim();
        if (!q || !memoryMap) { showToast('Введите улицу или место для поиска'); return; }
        showToast('Ищем на карте...');
        try {
          const query = /мичуринск|козлов/i.test(q) ? q : `${q}, Мичуринск`;
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=ru&q=${encodeURIComponent(query)}`);
          const arr = await res.json();
          if (!Array.isArray(arr) || !arr.length) {
            showToast('Адрес не найден. Попробуйте уточнить название улицы.');
            return;
          }
          const hit = arr[0];
          const lat = parseFloat(hit.lat);
          const lng = parseFloat(hit.lon);
          if (addrSearchMarker) addrSearchMarker.remove();
          const el = document.createElement('div');
          el.className = 'pin-draft';
          addrSearchMarker = new maplibregl.Marker({ element: el, anchor: 'center' })
            .setLngLat([lng, lat])
            .setPopup(new maplibregl.Popup({ offset: 14 }).setHTML(`<div style="font-size:0.84rem;"><strong>${escapeHtml(hit.display_name || q)}</strong><br><button type="button" class="btn btn-primary btn-sm" style="margin-top:6px;width:100%;" onclick="window._usePlaceForMemory(${lat}, ${lng}, '')">Добавить историю сюда</button></div>`))
            .addTo(memoryMap);
          memoryMap.flyTo({ center: [lng, lat], zoom: 16.5, speed: 1.2 });
          addrSearchMarker.togglePopup();
        } catch (_) {
          showToast('Не удалось выполнить поиск адреса.');
        }
      }
      document.getElementById('mapAddrSearchBtn')?.addEventListener('click', runMapAddrSearch);
      document.getElementById('mapAddrSearchInput')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); runMapAddrSearch(); }
      });

      document.getElementById('locateMeBtn')?.addEventListener('click', () => {
        if (!navigator.geolocation) {
          showToast('Геолокация не поддерживается вашим браузером');
          return;
        }
        showToast('Определяем ваше местоположение...');
        navigator.geolocation.getCurrentPosition((pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          if (!memoryMap) return;
          if (gpsMarker) gpsMarker.remove();
          const el = document.createElement('div');
          el.className = 'gps-user-dot';
          el.title = 'Вы здесь';
          gpsMarker = new maplibregl.Marker({ element: el, anchor: 'center' })
            .setLngLat([lng, lat])
            .setPopup(new maplibregl.Popup({ offset: 12 }).setHTML('<strong>Вы здесь</strong>'))
            .addTo(memoryMap);
          memoryMap.flyTo({ center: [lng, lat], zoom: 16.2, speed: 1.2 });
          showToast('Местоположение найдено');
        }, () => {
          showToast('Не удалось получить GPS. Разрешите доступ к геолокации.');
        }, { enableHighAccuracy: true, timeout: 9000 });
      });

      setTimeout(() => { renderRoutesBar(); renderFavoritesInProfile(); }, 350);

      window._openDonateModal = function() {
        const sc = (state && state.siteContent) ? state.siteContent : {};
        const modal = document.getElementById('donateModal');
        const titleEl = document.getElementById('donateModalTitle');
        const textEl = document.getElementById('donateModalText');
        const bodyEl = document.getElementById('donateModalBody');
        if (!modal || !bodyEl) return;

        titleEl.textContent = (sc.donateTitle || '').trim() || 'Поддержать автора';
        textEl.textContent = (sc.donateText || '').trim() || 'Если проект «Города-архивы» вам нравится, вы можете поддержать его развитие любой удобной суммой.';

        const url = (sc.donateUrl || '').trim();
        const phone = (sc.donatePhone || '').trim();
        const bank = (sc.donateBank || '').trim();
        const card = (sc.donateCard || '').trim();

        let inner = '';
        if (url && /^https?:\/\//i.test(url)) {
          inner += `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" class="btn btn-primary" style="display:block; width:100%; margin-bottom:10px; text-decoration:none;">Перейти к поддержке</a>`;
          inner += `<div style="background:#fff; padding:10px; border-radius:12px; display:inline-block; border:1px solid var(--border); margin-bottom:10px;"><img src="https://api.qrserver.com/v1/create-qr-code/?size=168x168&data=${encodeURIComponent(url)}" alt="QR для поддержки" width="168" height="168" style="display:block;" /></div>`;
        }
        if (phone) {
          const safeP = escapeHtml(phone).replace(/'/g, '&#39;');
          inner += `<div class="donate-detail-row"><div><div style="font-size:0.74rem; color:var(--ink-muted);">СБП${bank ? ' · ' + escapeHtml(bank) : ''}</div><div class="donate-detail-val">${escapeHtml(phone)}</div></div><button type="button" class="btn btn-outline btn-sm" onclick="window._copyDonateText('${safeP}','Номер СБП')">Копировать</button></div>`;
        }
        if (card) {
          const safeC = escapeHtml(card).replace(/'/g, '&#39;');
          inner += `<div class="donate-detail-row"><div><div style="font-size:0.74rem; color:var(--ink-muted);">Номер карты${bank && !phone ? ' · ' + escapeHtml(bank) : ''}</div><div class="donate-detail-val">${escapeHtml(card)}</div></div><button type="button" class="btn btn-outline btn-sm" onclick="window._copyDonateText('${safeC}','Номер карты')">Копировать</button></div>`;
        }
        if (!inner) {
          inner = `<div style="padding:14px; border-radius:12px; background:var(--accent-soft, rgba(44,94,59,0.08)); font-size:0.86rem; color:var(--ink-muted); line-height:1.5;">Реквизиты и ссылка для поддержки ещё не указаны.<br>Автор может добавить их в <strong>Панели управления → Тексты сайта → Поддержка автора</strong>.</div>`;
        }
        bodyEl.innerHTML = inner;
        modal.classList.remove('hidden');
      };

      function applySiteContent() {
        const sc = (state && state.siteContent) || null;
        if (!sc || typeof sc !== 'object') return;
        if (sc.pageTitle) document.title = sc.pageTitle;
        document.querySelectorAll('[data-sc]').forEach(el => {
          const k = el.getAttribute('data-sc');
          if (typeof sc[k] === 'string' && sc[k].length) {
            el.textContent = sc[k];
          }
        });
      }

      function renderAll() {
        applySiteContent();
        renderAccountUI();
        checkCurrentUserModerationBanner();
        renderStats();
        renderMemories();
        renderCrafts();
        renderDialogues();
        renderIdeas();
        renderLeaderboard();
        requestAnimationFrame(updateDroplet);
      }

      state = loadState();
      bindEvents();
      renderAll();
      handleDeepLink();
      loadStateFromCloud().then(() => handleDeepLink());
      setInterval(loadStateFromCloud, 15000);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) loadStateFromCloud();
      });
    })();
;
/* --- module --- */
if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
;
/* --- module --- */
(function () {
      const header = document.querySelector('.site-header');
      if (!header) return;
      let lastY = window.scrollY || 0;
      let ticking = false;

      function updateHeaderVisibility() {
        const y = window.scrollY || 0;
        const menuBtn = document.getElementById('accountMenuBtn');
        const menuOpen = menuBtn && menuBtn.getAttribute('aria-expanded') === 'true';

        if (y < 60 || menuOpen) {
          header.classList.remove('header-hidden');
        } else if (y > lastY + 10 && y > 110) {
          header.classList.add('header-hidden');
        } else if (y < lastY - 8) {
          header.classList.remove('header-hidden');
        }
        lastY = Math.max(0, y);
        ticking = false;
      }

      window.addEventListener('scroll', () => {
        if (!ticking) {
          window.requestAnimationFrame(updateHeaderVisibility);
          ticking = true;
        }
      }, { passive: true });
    })();
;
/* --- module --- */
(function () {
      // === 1. Check Certificate Authenticity by docNo ===
      function findCertByDocNo(rawNo) {
        const q = String(rawNo || '').trim().toUpperCase();
        if (!q) return null;
        try {
          const st = JSON.parse(localStorage.getItem('kozlov_michurinsk_archive_v4') || '{}');
          const pools = [];
          if (Array.isArray(st.issuedCertificates)) {
            st.issuedCertificates.forEach(c => pools.push(c));
          }
          if (Array.isArray(st.users)) {
            st.users.forEach(u => {
              if (Array.isArray(u.certificates)) {
                u.certificates.forEach(c => pools.push({ ...c, recipient: c.recipient || u.fio || 'Участник' }));
              }
            });
          }
          return pools.find(c => String(c.docNo || '').trim().toUpperCase() === q) || null;
        } catch (_) { return null; }
      }
      function esc(s) {
        return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      }
      window._openVerifyCertModal = function () {
        document.getElementById('verifyCertResult').innerHTML = '';
        document.getElementById('verifyCertModal')?.classList.remove('hidden');
        setTimeout(() => document.getElementById('verifyCertInput')?.focus(), 80);
      };
      function runVerify() {
        const val = document.getElementById('verifyCertInput')?.value || '';
        const box = document.getElementById('verifyCertResult');
        if (!box) return;
        const found = findCertByDocNo(val);
        if (!found) {
          box.innerHTML = `<div style="padding:12px; border-radius:10px; background:rgba(220,38,38,0.09); border:1px solid rgba(220,38,38,0.3); color:#991b1b; font-size:0.86rem;">❌ Документ с номером <strong>${esc(val.trim().toUpperCase() || '—')}</strong> не найден в локальном реестре проекта. Убедитесь, что номер введён без опечаток.</div>`;
          return;
        }
        const logoSrc = document.querySelector('link[rel="icon"]')?.href || '';
        box.innerHTML = `
          <div style="padding:10px 12px; border-radius:10px; background:rgba(22,163,74,0.12); border:1px solid rgba(22,163,74,0.35); color:#166534; font-size:0.86rem; margin-bottom:10px;">
            ✅ <strong>Документ подлинный!</strong> Зарегистрирован в реестре проекта «Города-Архивы».
          </div>
          <div class="mini-cert-card ${found.tierKey === 'winner' ? 'tier-winner' : found.tierKey === 'prize' ? 'tier-prize' : ''}" style="padding:14px;">
            ${logoSrc ? `<img src="${logoSrc}" alt="Герб Мичуринска" style="width:36px; height:36px; object-fit:contain; margin:0 auto;" />` : ''}
            <div style="text-align:center; font-size:0.74rem; color:#555f58;">Цифровой проект «Города-Архивы: Козлов — Мичуринск»</div>
            <div style="text-align:center; font-weight:800; font-size:1.05rem;">${esc(found.tierLabel || 'СЕРТИФИКАТ')}</div>
            <div style="text-align:center; font-size:0.95rem; font-weight:700; margin:4px 0;">${esc(found.recipient || 'Участник')}</div>
            <div style="text-align:center; font-size:0.82rem; color:#374151;">«${esc(found.quizTitle || found.event || 'Викторина')}»${found.total ? `<br>Результат: <strong>${found.score} из ${found.total} (${found.pct}%)</strong>` : ''}</div>
            <div class="mini-cert-sig-row" style="margin-top:8px;">
              <span><strong>Дата:</strong> ${esc(found.dateStr || '—')}<br><strong>№:</strong> ${esc(found.docNo || '—')}</span>
              <span style="text-align:right;"><strong>В. М. Сухарев</strong><br>Автор проекта</span>
            </div>
          </div>`;
      }
      document.getElementById('verifyCertBtn')?.addEventListener('click', runVerify);
      document.getElementById('verifyCertInput')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runVerify(); } });

      // === 2. Feedback / Suggest Edit Form ===
      window._openFeedbackModal = function () {
        document.getElementById('feedbackModal')?.classList.remove('hidden');
      };
      document.getElementById('feedbackForm')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const name = (document.getElementById('fbName')?.value || '').trim();
        const contact = (document.getElementById('fbContact')?.value || '').trim();
        const topic = (document.getElementById('fbTopic')?.value || '').trim();
        const message = (document.getElementById('fbMessage')?.value || '').trim();
        if (!name || !message) return;
        try {
          const st = JSON.parse(localStorage.getItem('kozlov_michurinsk_archive_v4') || '{}');
          if (!Array.isArray(st.feedback)) st.feedback = [];
          st.feedback.unshift({
            id: 'fb_' + Date.now(),
            name, contact, topic, message,
            status: 'new',
            createdAt: new Date().toISOString()
          });
          localStorage.setItem('kozlov_michurinsk_archive_v4', JSON.stringify(st));
          // Sync to Supabase via app global push if available
          if (window._forcePushCloud) window._forcePushCloud(st);
          document.getElementById('feedbackForm').reset();
          document.getElementById('feedbackModal').classList.add('hidden');
          if (window.showToast) window.showToast('Сообщение отправлено автору проекта! Спасибо.');
          else alert('Сообщение отправлено автору проекта!');
        } catch (err) {
          alert('Не удалось сохранить сообщение. Попробуйте ещё раз.');
        }
      });

      // === 3. Accessibility: Large Font + Russian TTS ===
      const a11yKey = 'km_a11y_large_v1';
      const fontBtn = document.getElementById('a11yFontBtn');
      if (localStorage.getItem(a11yKey) === '1') {
        document.body.classList.add('a11y-large');
        fontBtn?.classList.add('active');
      }
      fontBtn?.addEventListener('click', () => {
        const on = document.body.classList.toggle('a11y-large');
        fontBtn.classList.toggle('active', on);
        try { localStorage.setItem(a11yKey, on ? '1' : '0'); } catch (_) {}
      });
      const ttsBtn = document.getElementById('a11yTtsBtn');
      let speaking = false;
      ttsBtn?.addEventListener('click', () => {
        if (!('speechSynthesis' in window)) {
          alert('Озвучка текста не поддерживается вашим браузером.');
          return;
        }
        if (speaking) {
          window.speechSynthesis.cancel();
          speaking = false;
          ttsBtn.classList.remove('active');
          ttsBtn.textContent = '🔊 Озвучить';
          return;
        }
        const activeSec = document.querySelector('main section:not(.hidden)') || document.body;
        const txt = (activeSec.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1400);
        if (!txt) return;
        const u = new SpeechSynthesisUtterance(txt);
        u.lang = 'ru-RU';
        u.rate = 0.95;
        u.onend = () => { speaking = false; ttsBtn.classList.remove('active'); ttsBtn.textContent = '🔊 Озвучить'; };
        u.onerror = () => { speaking = false; ttsBtn.classList.remove('active'); ttsBtn.textContent = '🔊 Озвучить'; };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
        speaking = true;
        ttsBtn.classList.add('active');
        ttsBtn.textContent = '⏹ Стоп';
      });

      // === 4. Overview Before/After Showcase ===
      function initOverviewBA() {
        const range = document.getElementById('ovBaRange');
        const after = document.getElementById('ovBaAfterImg');
        const line = document.getElementById('ovBaLine');
        const bImg = document.getElementById('ovBaBeforeImg');
        const bLbl = document.getElementById('ovBaBeforeLbl');
        const aLbl = document.getElementById('ovBaAfterLbl');
        const cap = document.getElementById('ovBaCaption');
        const sw = document.getElementById('ovBaSwitchWrap');
        if (!range || !after || !line) return;

        const applyPos = (v) => {
          after.style.clipPath = `inset(0 0 0 ${v}%)`;
          line.style.left = `${v}%`;
        };
        range.addEventListener('input', () => applyPos(range.value));
        applyPos(50);

        const pairs = [];
        try {
          const liveSt = (typeof window._getArchiveState === 'function' ? window._getArchiveState() : null)
            || JSON.parse(localStorage.getItem('kozlov_michurinsk_archive_v4') || '{}');
          const adminPairs = (liveSt && liveSt.siteContent && Array.isArray(liveSt.siteContent.beforeAfterShowcase))
            ? liveSt.siteContent.beforeAfterShowcase : [];
          adminPairs.forEach(it => {
            if (it && it.beforeImg && it.afterImg) {
              pairs.push({
                label: it.title || 'Было — Стало',
                b: it.beforeImg,
                a: it.afterImg,
                bl: it.beforeLabel || 'Было',
                al: it.afterLabel || 'Стало',
                desc: it.desc || it.title || ''
              });
            }
          });
          (liveSt.ideas || []).forEach(it => {
            if (it.beforeImg && it.afterImg) {
              pairs.push({ label: it.title || 'Идея', b: it.beforeImg, a: it.afterImg, bl: 'Было', al: 'Станет', desc: it.desc || '' });
            }
          });
        } catch (_) {}
        if (!pairs.length) {
          pairs.push({ label: 'Козлов — Мичуринск', b: 'm1.jpg', a: 'm2.jpg', bl: 'Архивный образ', al: 'Современный взгляд', desc: 'Перемещайте ползунок, чтобы сравнить фотографии из коллекции проекта.' });
          pairs.push({ label: 'Сады и улицы', b: 'm3.jpg', a: 'm4.jpg', bl: 'До обновления', al: 'После обновления', desc: 'Исторический и современный облик ключевых мест наукограда Мичуринска.' });
        }
        const pick = (i) => {
          const p = pairs[i];
          if (!p) return;
          bImg.src = p.b;
          after.src = p.a;
          bLbl.textContent = p.bl;
          aLbl.textContent = p.al;
          cap.textContent = p.desc || p.label;
          range.value = 50;
          applyPos(50);
          sw.querySelectorAll('button').forEach((btn, idx) => btn.classList.toggle('btn-primary', idx === i));
          sw.querySelectorAll('button').forEach((btn, idx) => btn.classList.toggle('btn-outline', idx !== i));
        };
        if (sw && pairs.length > 1) {
          sw.innerHTML = pairs.slice(0, 4).map((p, i) => `<button type="button" class="btn btn-sm ${i===0?'btn-primary':'btn-outline'}" data-bai="${i}">${esc(p.label.slice(0, 22))}</button>`).join('');
          sw.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => pick(Number(btn.dataset.bai))));
        }
        pick(0);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initOverviewBA);
      else initOverviewBA();
    })();
;
/* --- module --- */
(function () {
      const STORE_KEY = 'kozlov_michurinsk_archive_v4';
      function getSt() {
        try {
          if (typeof window._getArchiveState === 'function') {
            const live = window._getArchiveState();
            if (live && typeof live === 'object') return live;
          }
        } catch (_) {}
        try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (_) { return {}; }
      }
      function putSt(st) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (_) {}
        if (window._forcePushCloud) window._forcePushCloud(st);
      }
      function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

      // === 1. Dark Theme Toggle (delegated to single global window.KM_SET_THEME) ===
      const themeBtn = document.getElementById('a11yThemeBtn');
      themeBtn?.addEventListener('click', () => {
        const cur = (localStorage.getItem('kozlov_theme') || 'light') === 'dark';
        if (typeof window.KM_SET_THEME === 'function') window.KM_SET_THEME(!cur);
      });

      // === 2. Auto-open ?verify=ГА-... from QR scan ===
      try {
        const vCode = new URLSearchParams(window.location.search).get('verify');
        if (vCode && window._openVerifyCertModal) {
          setTimeout(() => {
            window._openVerifyCertModal();
            const inp = document.getElementById('verifyCertInput');
            if (inp) inp.value = vCode;
            document.getElementById('verifyCertBtn')?.click();
          }, 500);
        }
      } catch (_) {}

      // === 3. Download Certificate as PNG (Canvas) ===
      function renderCertObjToPng(c) {
        const cv = document.createElement('canvas');
        cv.width = 1200; cv.height = 840;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#fffdf8';
        ctx.fillRect(0, 0, cv.width, cv.height);
        const col = c.tierKey === 'winner' ? '#c8a23a' : c.tierKey === 'prize' ? '#6c87a6' : '#2c5e3b';
        ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.strokeRect(26, 26, 1148, 788);
        ctx.lineWidth = 2; ctx.strokeRect(46, 46, 1108, 748);

        ctx.fillStyle = '#4b5650'; ctx.font = 'bold 20px Arial, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('ЦИФРОВОЙ ПРОЕКТ «ГОРОДА-АРХИВЫ: КОЗЛОВ — МИЧУРИНСК»', 600, 178);

        ctx.fillStyle = '#1f2a24'; ctx.font = 'bold 54px Georgia, serif';
        ctx.fillText(String(c.tierLabel || 'СЕРТИФИКАТ УЧАСТНИКА'), 600, 268);

        ctx.fillStyle = '#555f58'; ctx.font = '22px Arial, sans-serif';
        ctx.fillText('Настоящим документом награждается', 600, 330);

        ctx.fillStyle = '#1a3570'; ctx.font = 'bold 42px Georgia, serif';
        ctx.fillText(String(c.recipient || 'Участник проекта'), 600, 398);

        ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(300, 418); ctx.lineTo(900, 418); ctx.stroke();

        ctx.fillStyle = '#2f3a34'; ctx.font = '23px Arial, sans-serif';
        const reason = c.reason || (c.tierKey === 'winner' ? 'за блестящие знания и победу в исторической викторине' : c.tierKey === 'prize' ? 'за высокие результаты и знание истории родного края' : 'за активное участие и интерес к истории родного края');
        ctx.fillText(reason, 600, 472);
        ctx.font = 'bold 26px Arial, sans-serif';
        ctx.fillText(`«${c.quizTitle || ''}»`, 600, 518);
        if (c.total) {
          ctx.font = '22px Arial, sans-serif';
          ctx.fillText(`Результат: ${c.score} из ${c.total} (${c.pct}%)`, 600, 560);
        }

        ctx.strokeStyle = '#d4cfc3'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(100, 626); ctx.lineTo(1100, 626); ctx.stroke();

        // Verification stamp box (offline-safe, zero CORS taint!)
        ctx.strokeStyle = '#2c5e3b'; ctx.lineWidth = 2;
        ctx.strokeRect(102, 650, 290, 92);
        ctx.textAlign = 'left'; ctx.fillStyle = '#2c5e3b'; ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('ПРОВЕРКА ПОДЛИННОСТИ', 118, 676);
        ctx.fillStyle = '#3d4842'; ctx.font = '18px Arial, sans-serif';
        ctx.fillText(`№ ${c.docNo || '—'} · ${c.dateStr || '—'}`, 118, 704);
        ctx.font = '14px Arial, sans-serif'; ctx.fillStyle = '#556059';
        ctx.fillText('gorod-arhiv.github.io', 118, 728);

        // Signature line & author
        ctx.strokeStyle = '#8b9690'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(860, 694); ctx.lineTo(1095, 694); ctx.stroke();
        ctx.textAlign = 'right'; ctx.fillStyle = '#1f2a24'; ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText('В. М. Сухарев', 1095, 722);
        ctx.font = '15px Arial, sans-serif'; ctx.fillStyle = '#5b665f';
        ctx.fillText('Автор проекта · Сухарев Владислав Михайлович', 1095, 745);

        const triggerDownload = () => {
          try {
            cv.toBlob((blob) => {
              if (!blob) return;
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.download = `diplom_${(c.docNo || 'GA').replace(/[^A-Za-z0-9_-]/g, '')}.png`;
              a.href = url;
              document.body.appendChild(a);
              a.click();
              a.remove();
              setTimeout(() => URL.revokeObjectURL(url), 1500);
            }, 'image/png');
          } catch (err) {
            alert('Не удалось сохранить PNG: ' + err.message);
          }
        };

        // Load ONLY same-origin data: URIs (coat of arms + real signature) — NEVER taints canvas!
        const logoSrc = document.querySelector('link[rel="icon"]')?.href || '';
        const sigEl = document.querySelector('.mini-cert-sig-row img, .cert-sheet img[alt*="подпись"], img[alt*="Подпись"]');
        const sigSrc = (sigEl && sigEl.src && sigEl.src.startsWith('data:')) ? sigEl.src : '';
        const loadDataImg = (src) => new Promise(res => {
          if (!src || !src.startsWith('data:')) return res(null);
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = src;
        });
        Promise.all([loadDataImg(logoSrc), loadDataImg(sigSrc)]).then(([logo, sig]) => {
          if (logo) ctx.drawImage(logo, 560, 66, 80, 80);
          if (sig) {
            const aspect = (sig.naturalWidth || 1) / (sig.naturalHeight || 1);
            const h = 76, w = Math.min(150, h * aspect);
            ctx.drawImage(sig, 1090 - w, 616, w, h);
          }
          triggerDownload();
        }).catch(triggerDownload);
      }

      window._downloadCurrentCertPng = function () {
        const docNoText = document.querySelector('.cert-sheet')?.innerText?.match(/ГА-[\w-]+/)?.[0] || 'GA';
        const recText = document.getElementById('certRecipientName')?.textContent || 'Участник проекта';
        const titleText = document.querySelector('.cert-sheet .cert-title')?.textContent || 'СЕРТИФИКАТ УЧАСТНИКА';
        const quizText = document.querySelector('.cert-sheet .cert-reason strong')?.textContent?.replace(/[«»]/g, '') || '';
        const isWin = titleText.includes('ПОБЕДИТЕЛЯ');
        const isPrz = titleText.includes('ПРИЗЁРА');
        renderCertObjToPng({
          tierKey: isWin ? 'winner' : isPrz ? 'prize' : 'participant',
          tierLabel: titleText, recipient: recText, quizTitle: quizText,
          docNo: docNoText, dateStr: new Date().toLocaleDateString('ru-RU')
        });
      };
      window._downloadProfileCertPng = function (idx) {
        try {
          const st = getSt();
          const curPhone = localStorage.getItem('km_current_user_phone') || '';
          const u = (st.users || []).find(x => (x.phone && x.phone === curPhone)) || (st.users || [])[0];
          const c = u && Array.isArray(u.certificates) ? u.certificates[idx] : null;
          if (c) renderCertObjToPng(c);
        } catch (_) {}
      };

      // === 4. Daily Historical Fact ===
      const DAILY_FACTS = [
        { t: '1635 год — основание Козлова', d: 'По указу царя Михаила Фёдоровича воеводы Иван Биркин и Михаил Спешнев заложили крепость Козлов на Белгородской черте с 10 башнями и стенами длиной 788 метров.' },
        { t: '1779 год — статус уездного города', d: 'Козлов получил официальный статус уездного города Тамбовского наместничества и регулярный план застройки.' },
        { t: '1866 год — приход железной дороги', d: 'Открытие Рязано-Козловской железной дороги превратило город в один из крупнейших торговых и хлебных узлов Центральной России.' },
        { t: '1888 год — «Антоновка шестисотграммовая»', d: 'Иван Владимирович Мичурин вывел знаменитый крупноплодный сорт яблок, ставший одним из символов садоводства.' },
        { t: '1881 год — рождение А. М. Герасимова', d: 'В Козлове родился будущий народный художник СССР и первый президент Академии художеств СССР Александр Михайлович Герасимов.' },
        { t: '1915 год — рождение В. М. Зельдина', d: 'В Козлове появился на свет легендарный актёр Владимир Михайлович Зельдин, попавший в Книгу рекордов Гиннесса как старейший действующий актёр.' },
        { t: '1932 год — переименование в Мичуринск', d: 'Ещё при жизни великого учёного город Козлов был переименован в Мичуринск в честь заслуг И. В. Мичурина.' },
        { t: '2003 год — статус наукограда РФ', d: 'Мичуринску присвоен почётный статус наукограда Российской Федерации как центру аграрной науки и садоводства.' }
      ];
      let factIdx = new Date().getDate() % DAILY_FACTS.length;
      function showFact(i) {
        const f = DAILY_FACTS[i % DAILY_FACTS.length];
        const t = document.getElementById('dailyFactTitle');
        const d = document.getElementById('dailyFactText');
        if (t) t.textContent = f.t;
        if (d) d.textContent = f.d;
      }
      showFact(factIdx);
      document.getElementById('nextDailyFactBtn')?.addEventListener('click', () => { factIdx = (factIdx + 1) % DAILY_FACTS.length; showFact(factIdx); });

      // === 5. City Poll ("Пульс города") ===
      const DEFAULT_POLL = {
        id: 'poll_main_2026',
        question: 'Какой маршрут добавить на карту памяти следующим?',
        options: ['Купеческий Козлов и старинные особняки', 'Сады и лаборатории Мичурина', 'Театральный и кинематографический маршрут', 'Железнодорожная история Кочетовки'],
        votes: [14, 19, 11, 8]
      };
      function getPoll() {
        const st = getSt();
        if (Array.isArray(st.polls) && st.polls.length) return st.polls[0];
        return DEFAULT_POLL;
      }
      function renderPoll() {
        const p = getPoll();
        const qEl = document.getElementById('cityPollQuestion');
        const oEl = document.getElementById('cityPollOptions');
        const mEl = document.getElementById('cityPollMeta');
        if (!qEl || !oEl) return;
        qEl.textContent = p.question;
        const votedMap = JSON.parse(localStorage.getItem('km_voted_polls_v1') || '{}');
        const voted = votedMap[p.id] !== undefined;
        const total = (p.votes || []).reduce((a, b) => a + Number(b || 0), 0);
        if (!voted) {
          oEl.innerHTML = p.options.map((opt, idx) => `<button type="button" class="poll-opt-btn" data-pidx="${idx}">${esc(opt)}</button>`).join('');
          oEl.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.pidx);
            const st = getSt();
            if (!Array.isArray(st.polls) || !st.polls.length) st.polls = [JSON.parse(JSON.stringify(DEFAULT_POLL))];
            st.polls[0].votes[idx] = Number(st.polls[0].votes[idx] || 0) + 1;
            putSt(st);
            votedMap[p.id] = idx;
            localStorage.setItem('km_voted_polls_v1', JSON.stringify(votedMap));
            renderPoll();
          }));
        } else {
          oEl.innerHTML = p.options.map((opt, idx) => {
            const v = Number((p.votes || [])[idx] || 0);
            const pct = total ? Math.round((v / total) * 100) : 0;
            const mark = votedMap[p.id] === idx ? '✓ ' : '';
            return `<div style="margin-bottom:8px;font-size:0.84rem;"><div style="display:flex;justify-content:space-between;"><span><strong>${mark}${esc(opt)}</strong></span><span>${pct}% (${v})</span></div><div class="poll-bar-bg"><div class="poll-bar-fill" style="width:${pct}%"></div></div></div>`;
          }).join('');
        }
        if (mEl) mEl.textContent = voted ? `Спасибо за голос! Всего ответов: ${total}` : `Всего ответов: ${total}`;
      }
      renderPoll();

      // === 6. GPS Check-in Quest ("Я здесь!") ===
      const GPS_POINTS = [
        { id: 'gp1', title: 'МичГАУ (учебный корпус)', lat: 52.885536, lng: 40.515283, desc: 'Научно-образовательный центр города-наукограда.' },
        { id: 'gp2', title: 'Боголюбский кафедральный собор', lat: 52.8939, lng: 40.4967, desc: 'Один из главных архитектурных символов Козлова — Мичуринска.' },
        { id: 'gp3', title: 'Мичуринский драматический театр', lat: 52.8972, lng: 40.5063, desc: 'Основан в 1913 году, связан с именами А. Герасимова и В. Зельдина.' },
        { id: 'gp4', title: 'Дом-музей И. В. Мичурина', lat: 52.8989, lng: 40.4847, desc: 'Исторический питомник и усадьба великого селекционера.' },
        { id: 'gp5', title: 'Памятник И. В. Мичурину', lat: 52.8952, lng: 40.5048, desc: 'Центральная площадь города Мичуринска.' }
      ];
      function haversineMeters(lat1, lon1, lat2, lon2) {
        const R = 6371000, dLat = (lat2-lat1)*Math.PI/180, dLon = (lon2-lon1)*Math.PI/180;
        const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
        return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
      }
      function renderGpsQuest() {
        const done = JSON.parse(localStorage.getItem('km_gps_done_v1') || '[]');
        const pr = document.getElementById('gpsQuestProgress');
        const lw = document.getElementById('gpsQuestList');
        if (pr) pr.textContent = `Пройдено точек: ${done.length} из ${GPS_POINTS.length}` + (done.length >= GPS_POINTS.length ? ' — 🏆 Вы получили значок «Пешеходный краевед»!' : '');
        if (!lw) return;
        lw.innerHTML = GPS_POINTS.map(pt => {
          const ok = done.includes(pt.id);
          return `<div class="gps-row" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div><strong>${ok ? '✅' : '📍'} ${esc(pt.title)}</strong><div style="font-size:0.78rem;color:var(--ink-muted);">${esc(pt.desc)}</div></div>
            ${ok ? '<span style="font-size:0.78rem;color:var(--accent);font-weight:700;">Отмечено</span>' : `<button type="button" class="btn btn-primary btn-sm" data-gpid="${pt.id}">Я здесь!</button>`}
          </div>`;
        }).join('');
        lw.querySelectorAll('button[data-gpid]').forEach(btn => btn.addEventListener('click', () => {
          const pt = GPS_POINTS.find(x => x.id === btn.dataset.gpid);
          if (!pt) return;
          if (!navigator.geolocation) { alert('Геолокация не поддерживается браузером.'); return; }
          btn.disabled = true; btn.textContent = 'Проверка...';
          navigator.geolocation.getCurrentPosition(pos => {
            const dist = haversineMeters(pos.coords.latitude, pos.coords.longitude, pt.lat, pt.lng);
            if (dist <= 200) {
              if (!done.includes(pt.id)) done.push(pt.id);
              localStorage.setItem('km_gps_done_v1', JSON.stringify(done));
              alert(`Отлично! Вы на месте (${dist} м). Точка засчитана!`);
              renderGpsQuest();
            } else {
              alert(`Сейчас вы в ${dist} м от точки «${pt.title}». Подойдите ближе (до 200 м), чтобы отметиться!`);
              btn.disabled = false; btn.textContent = 'Я здесь!';
            }
          }, () => { alert('Не удалось получить GPS-координаты. Разрешите доступ к геолокации.'); btn.disabled = false; btn.textContent = 'Я здесь!'; });
        }));
      }
      window._openGpsQuestModal = function () { renderGpsQuest(); document.getElementById('gpsQuestModal')?.classList.remove('hidden'); };

      // === 7. Timeline (1635–2045) ===
      const TL_EVENTS = [
        { y: '1635', era: 'kozlov', t: 'Основание крепости Козлов', d: 'Заложена воеводами И. Биркиным и М. Спешневым на Ногайском шляхе.' },
        { y: '1779', era: 'kozlov', t: 'Статус уездного города', d: 'Козлов включён в состав Тамбовского наместничества, утверждён регулярный план.' },
        { y: '1866', era: 'kozlov', t: 'Рязано-Козловская железная дорога', d: 'Строительство магистрали дало мощный толчок торговле и купечеству.' },
        { y: '1881', era: 'kozlov', t: 'Рождение А. М. Герасимова', d: 'В Козлове родился выдающийся русский и советский живописец.' },
        { y: '1915', era: 'kozlov', t: 'Рождение В. М. Зельдина', d: 'В городе родился легендарный актёр театра и кино, рекордсмен Гиннесса.' },
        { y: '1932', era: 'mich', t: 'Город назван Мичуринском', d: 'Переименование в честь великого учёного-селекционера И. В. Мичурина.' },
        { y: '1935', era: 'mich', t: 'Картина «После дождя (Мокрая терраса)»', d: 'Шедевр А. М. Герасимова, созданный в Мичуринске (Третьяковская галерея).' },
        { y: '2003', era: 'mich', t: 'Присвоение статуса наукограда РФ', d: 'Признание Мичуринска научным центром российского садоводства.' },
        { y: '2026', era: 'future', t: 'Запуск платформы «Города-архивы»', d: 'Создание живой интерактивной карты памяти, тестов и семейного архива.' },
        { y: '2045', era: 'future', t: 'Цифровая капсула времени', d: 'Сохранение историй, фото и голосов жителей Козлова — Мичуринска для будущих поколений.' }
      ];
      function renderTimeline(era) {
        const w = document.getElementById('timelineListWrap');
        if (!w) return;
        const list = era === 'all' ? TL_EVENTS : TL_EVENTS.filter(x => x.era === era);
        w.innerHTML = list.map(ev => `<div class="tl-card"><strong style="color:var(--accent);font-size:1rem;">${esc(ev.y)}</strong> — <strong>${esc(ev.t)}</strong><div style="font-size:0.83rem;color:var(--ink-muted);margin-top:3px;">${esc(ev.d)}</div></div>`).join('');
      }
      document.querySelectorAll('#tlFilterBar button').forEach(b => b.addEventListener('click', () => {
        document.querySelectorAll('#tlFilterBar button').forEach(x => { x.classList.remove('btn-primary'); x.classList.add('btn-outline'); });
        b.classList.remove('btn-outline'); b.classList.add('btn-primary');
        renderTimeline(b.dataset.era);
      }));
      window._openTimelineModal = function () { renderTimeline('all'); document.getElementById('timelineModal')?.classList.remove('hidden'); };

      // === 8. Old Kozlov Streets Dictionary ===
      const STREETS = [
        { old: 'Московская улица', now: 'Советская улица', note: 'Главная торговая и историческая ось старого Козлова.' },
        { old: 'Тамбовская улица', now: 'Интернациональная улица', note: 'Исторический выезд в сторону Тамбова и научный центр.' },
        { old: 'Монастырская улица', now: 'Коммунистическая улица', note: 'Вела к старым монастырским постройкам и собору.' },
        { old: 'Покровская площадь', now: 'Площадь им. И. В. Мичурина', note: 'Место Покровской церкви (1635) и главный общественный центр.' },
        { old: 'Дворянская улица', now: 'Украинская улица', note: 'Улица старинных купеческих и дворянских особняков.' },
        { old: 'Пятницкая улица', now: 'Революционная улица', note: 'Один из древних жилых районов Козлова.' },
        { old: 'Базарная площадь', now: 'Центральный рынок / ул. Советская', note: 'Место крупных ярмарок и хлебной торговли XIX века.' },
        { old: 'Набережная реки Лесной Воронеж', now: 'Набережная и городской парк', note: 'Любимое место прогулок горожан всех поколений.' }
      ];
      function renderStreets() {
        const w = document.getElementById('streetsListWrap');
        const q = (document.getElementById('streetsSearchInput')?.value || '').trim().toLowerCase();
        if (!w) return;
        const list = q ? STREETS.filter(s => `${s.old} ${s.now} ${s.note}`.toLowerCase().includes(q)) : STREETS;
        w.innerHTML = list.length ? list.map(s => `<div class="street-row"><div><strong>${esc(s.old)}</strong> → <strong style="color:var(--accent);">${esc(s.now)}</strong></div><div style="font-size:0.8rem;color:var(--ink-muted);margin-top:3px;">${esc(s.note)}</div></div>`).join('') : '<div style="color:var(--ink-muted);">Ничего не найдено.</div>';
      }
      document.getElementById('streetsSearchInput')?.addEventListener('input', renderStreets);
      window._openStreetsModal = function () { renderStreets(); document.getElementById('streetsModal')?.classList.remove('hidden'); };

      // === 9. Family Archive ===
      function renderFamilyArchive() {
        const w = document.getElementById('famListWrap');
        const q = (document.getElementById('famSearchInput')?.value || '').trim().toLowerCase();
        if (!w) return;
        const st = getSt();
        const list = Array.isArray(st.familyArchive) ? st.familyArchive : [];
        const filtered = q ? list.filter(x => `${x.surname} ${x.fullName} ${x.yearsArea} ${x.story}`.toLowerCase().includes(q)) : list;
        w.innerHTML = filtered.length ? filtered.map(x => `<div class="fam-card">${x.photo ? `<img src="${x.photo}" alt="" style="width:84px;height:84px;object-fit:cover;border-radius:10px;float:left;margin:0 12px 6px 0;border:1px solid var(--border);" />` : ''}<strong>${esc(x.surname)}</strong> · ${esc(x.fullName)}<div style="font-size:0.78rem;color:var(--accent);">${esc(x.yearsArea || '')}</div><div style="font-size:0.83rem;margin-top:4px;">${esc(x.story)}</div><div style="clear:both;"></div></div>`).join('') : '<div style="color:var(--ink-muted);font-size:0.85rem;">Пока записей нет. Нажмите «+ Добавить запись», чтобы первым сохранить память о своей семье!</div>';
      }
      document.getElementById('famSearchInput')?.addEventListener('input', renderFamilyArchive);
      document.getElementById('famToggleFormBtn')?.addEventListener('click', () => document.getElementById('famAddForm')?.classList.toggle('hidden'));
      document.getElementById('famAddForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const st = getSt();
        if (!Array.isArray(st.familyArchive)) st.familyArchive = [];
        const rec = {
          id: 'fam_' + Date.now(),
          surname: document.getElementById('famSurname').value.trim(),
          fullName: document.getElementById('famFullName').value.trim(),
          yearsArea: document.getElementById('famYearsArea').value.trim(),
          story: document.getElementById('famStory').value.trim(),
          createdAt: new Date().toISOString(),
          photo: ''
        };
        const file = document.getElementById('famPhotoInput')?.files?.[0];
        const finishSave = () => {
          st.familyArchive.unshift(rec);
          putSt(st);
          e.target.reset(); e.target.classList.add('hidden');
          renderFamilyArchive();
        };
        if (file) {
          const im = new Image();
          im.onload = () => {
            const cv = document.createElement('canvas');
            const maxW = 560, sc = Math.min(1, maxW / im.width);
            cv.width = Math.round(im.width * sc);
            cv.height = Math.round(im.height * sc);
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            rec.photo = cv.toDataURL('image/jpeg', 0.72);
            finishSave();
          };
          im.onerror = finishSave;
          im.src = URL.createObjectURL(file);
        } else {
          finishSave();
        }
      });
      window._openFamilyArchiveModal = function () { renderFamilyArchive(); document.getElementById('familyArchiveModal')?.classList.remove('hidden'); };

      // === 10. Events & Actions ===
      const DEFAULT_EVENTS = [
        { id: 'ev1', title: 'Пешеходная экскурсия «Тайны старого Козлова»', date: '2027-01-16', place: 'Площадь им. И. В. Мичурина', desc: 'Прогулка по историческим улицам с разбором архивных фотографий.' },
        { id: 'ev2', title: 'Вечер краеведения и встреча с хранителями архивов', date: '2027-01-24', place: 'Центральная библиотека', desc: 'Обмен семейными снимками и историями для карты памяти.' },
        { id: 'ev3', title: 'Открытый школьный турнир по викторинам проекта', date: '2027-02-10', place: 'Онлайн на платформе «Города-архивы»', desc: 'Командное и личное прохождение исторических тестов с дипломами.' }
      ];
      function renderEvents() {
        const w = document.getElementById('eventsListWrap');
        if (!w) return;
        const st = getSt();
        const list = (Array.isArray(st.events) && st.events.length) ? st.events : DEFAULT_EVENTS;
        const going = JSON.parse(localStorage.getItem('km_events_going_v1') || '{}');
        w.innerHTML = list.map(ev => {
          const isGoing = !!going[ev.id];
          const cnt = Number(ev.goingCount || 0) + (isGoing ? 1 : 0);
          return `<div class="event-card">
            <div style="font-weight:700;font-size:0.95rem;">${esc(ev.title)}</div>
            <div style="font-size:0.78rem;color:var(--accent);margin:2px 0;">📅 ${esc(ev.date)} · 📍 ${esc(ev.place)}</div>
            <div style="font-size:0.83rem;color:var(--ink-muted);margin-bottom:8px;">${esc(ev.desc)}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="btn ${isGoing ? 'btn-primary' : 'btn-outline'} btn-sm" data-evid="${esc(ev.id)}">${isGoing ? '✓ Я пойду' : 'Пойду'} (${cnt})</button>
              <button type="button" class="btn btn-outline btn-sm" data-ics="${esc(ev.id)}">Добавить в календарь (.ics)</button>
            </div>
          </div>`;
        }).join('');
        w.querySelectorAll('button[data-evid]').forEach(btn => btn.addEventListener('click', () => {
          const id = btn.dataset.evid;
          going[id] = !going[id];
          localStorage.setItem('km_events_going_v1', JSON.stringify(going));
          renderEvents();
        }));
        w.querySelectorAll('button[data-ics]').forEach(btn => btn.addEventListener('click', () => {
          const ev = list.find(x => x.id === btn.dataset.ics);
          if (!ev) return;
          const d = (ev.date || '2027-01-16').replace(/-/g, '');
          const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
DTSTART:${d}T100000Z
DTEND:${d}T120000Z
SUMMARY:${ev.title}
LOCATION:${ev.place}
DESCRIPTION:${ev.desc}
END:VEVENT
END:VCALENDAR`;
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
          a.download = `${ev.id}.ics`; a.click();
        }));
      }
      window._openEventsModal = function () { renderEvents(); document.getElementById('eventsModal')?.classList.remove('hidden'); };

      // === 11. Mini Archive Photo Editor ===
      let peImg = null, peRot = 0;
      function drawPe() {
        const cv = document.getElementById('peCanvas');
        if (!cv || !peImg) return;
        const ctx = cv.getContext('2d');
        const br = document.getElementById('peBright').value;
        const ct = document.getElementById('peContrast').value;
        const sp = document.getElementById('peSepia').value;
        document.getElementById('peBrightVal').textContent = br;
        document.getElementById('peContrastVal').textContent = ct;
        document.getElementById('peSepiaVal').textContent = sp;
        const w = peImg.naturalWidth, h = peImg.naturalHeight;
        const rotated = (peRot % 180) !== 0;
        const maxS = 900;
        const sc = Math.min(1, maxS / Math.max(w, h));
        cv.width = Math.round((rotated ? h : w) * sc);
        cv.height = Math.round((rotated ? w : h) * sc);
        ctx.save();
        ctx.filter = `brightness(${br}%) contrast(${ct}%) sepia(${sp}%)`;
        ctx.translate(cv.width / 2, cv.height / 2);
        ctx.rotate(peRot * Math.PI / 180);
        ctx.drawImage(peImg, -w * sc / 2, -h * sc / 2, w * sc, h * sc);
        ctx.restore();
      }
      document.getElementById('peFileInput')?.addEventListener('change', (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        const im = new Image(); im.onload = () => { peImg = im; peRot = 0; drawPe(); };
        im.src = URL.createObjectURL(f);
      });
      ['peBright', 'peContrast', 'peSepia'].forEach(id => document.getElementById(id)?.addEventListener('input', drawPe));
      document.getElementById('peRotateBtn')?.addEventListener('click', () => { peRot = (peRot + 90) % 360; drawPe(); });
      document.getElementById('peResetBtn')?.addEventListener('click', () => {
        document.getElementById('peBright').value = 100;
        document.getElementById('peContrast').value = 100;
        document.getElementById('peSepia').value = 0;
        peRot = 0; drawPe();
      });
      document.getElementById('peDownloadBtn')?.addEventListener('click', () => {
        if (!peImg) { alert('Сначала выберите фотографию.'); return; }
        const a = document.createElement('a');
        a.download = 'arhiv_foto_restored.png';
        a.href = document.getElementById('peCanvas').toDataURL('image/png');
        a.click();
      });
      window._openPhotoEditorModal = function () { document.getElementById('photoEditorModal')?.classList.remove('hidden'); };

      // === 12. Quiz Leaders Rating ===
      function renderQuizLeaders() {
        const w = document.getElementById('quizLeadersList');
        if (!w) return;
        const st = getSt();
        const users = (st.users || []).map(u => {
          const res = Array.isArray(u.quizResults) ? u.quizResults : [];
          if (!res.length) return null;
          const wins = res.filter(r => r.tierKey === 'winner').length;
          const avg = Math.round(res.reduce((s, r) => s + Number(r.pct || 0), 0) / res.length);
          const topics = new Set(res.map(r => r.quizKey || r.quizTitle)).size;
          return { name: u.fio || u.name || 'Участник', avatar: u.avatar || '', wins, avg, topics, total: res.length };
        }).filter(Boolean).sort((a, b) => (b.wins - a.wins) || (b.avg - a.avg) || (b.total - a.total));
        if (!users.length) {
          w.innerHTML = '<div style="font-size:0.84rem;color:var(--ink-muted);">Пройдите любой тест, чтобы занять первое место в рейтинге знатоков истории!</div>';
          return;
        }
        w.innerHTML = users.slice(0, 10).map((u, i) => `<div class="leader-row"><span style="display:flex;align-items:center;gap:8px;">${u.avatar ? `<img src="${u.avatar}" alt="" style="width:28px;height:28px;border-radius:50%;object-fit:cover;flex-shrink:0;" />` : `<span style="width:28px;height:28px;border-radius:50%;background:#2c5e3b;color:#fff;font-weight:700;font-size:0.78rem;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${esc((u.name||'У')[0].toUpperCase())}</span>`}<span><strong>${i===0?'🥇':i===1?'🥈':i===2?'🥉':(i+1)+'.'} ${esc(u.name)}</strong><div style="font-size:0.74rem;color:var(--ink-muted);">Тем пройдено: ${u.topics} · Попыток: ${u.total}</div></span></span><span style="text-align:right;font-weight:700;color:var(--accent);">Средн. ${u.avg}%<div style="font-size:0.72rem;color:#9a6b00;">Побед: ${u.wins}</div></span></div>`).join('');
      }
      renderQuizLeaders();

      // === 13. Global Site Search ===
      document.getElementById('globalSearchInput')?.addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        const box = document.getElementById('globalSearchResults');
        if (!box) return;
        if (q.length < 2) { box.innerHTML = ''; return; }
        const st = getSt();
        const hits = [];
        (st.memories || []).forEach(m => { if (`${m.title} ${m.desc} ${m.address}`.toLowerCase().includes(q)) hits.push({ cat: 'Карта памяти', txt: m.title }); });
        (st.ideas || []).forEach(m => { if (`${m.title} ${m.desc}`.toLowerCase().includes(q)) hits.push({ cat: 'Идея', txt: m.title }); });
        (st.crafts || []).forEach(m => { if (`${m.title} ${m.desc}`.toLowerCase().includes(q)) hits.push({ cat: 'Ремесло', txt: m.title }); });
        (st.familyArchive || []).forEach(m => { if (`${m.surname} ${m.fullName} ${m.story}`.toLowerCase().includes(q)) hits.push({ cat: 'Семейный архив', txt: `${m.surname} — ${m.fullName}` }); });
        STREETS.forEach(s => { if (`${s.old} ${s.now} ${s.note}`.toLowerCase().includes(q)) hits.push({ cat: 'Улица Козлова', txt: `${s.old} → ${s.now}` }); });
        TL_EVENTS.forEach(ev => { if (`${ev.y} ${ev.t} ${ev.d}`.toLowerCase().includes(q)) hits.push({ cat: 'Хронология', txt: `${ev.y}: ${ev.t}` }); });
        box.innerHTML = hits.length ? hits.slice(0, 12).map(h => `<div class="gsearch-item"><span><strong>${esc(h.txt)}</strong></span><span style="font-size:0.72rem;color:var(--ink-muted);white-space:nowrap;">${esc(h.cat)}</span></div>`).join('') : '<div style="font-size:0.83rem;color:var(--ink-muted);">Ничего не найдено по запросу.</div>';
      });

      // === 14. Fullscreen Jury / Classroom Slideshow ===
      let juryIdx = 0;
      function buildJurySlides() {
        const st = getSt();
        const memN = (st.memories || []).length;
        const usrN = (st.users || []).length;
        const certN = (st.users || []).reduce((s, u) => s + ((u.certificates || []).length), 0);
        const resN = (st.users || []).reduce((s, u) => s + ((u.quizResults || []).length), 0);
        return [
          `<div style="font-size:0.9rem;letter-spacing:2px;text-transform:uppercase;opacity:0.75;margin-bottom:10px;">Цифровой краеведческий проект</div>
           <h1 style="font-family:Georgia,serif;font-size:clamp(2rem,4vw,3.3rem);margin:0 0 14px;">Города-архивы: Козлов — Мичуринск</h1>
           <p style="font-size:1.15rem;opacity:0.9;max-width:700px;margin:0 auto;">Интерактивная платформа сохранения памяти, истории и будущего города на 2026–2045 годы.</p>`,
          `<h2 style="font-family:Georgia,serif;font-size:2rem;margin-bottom:8px;">Живая статистика платформы</h2>
           <div class="jury-kpi-row">
             <div class="jury-kpi-box"><div style="font-size:2.4rem;font-weight:800;">${memN}</div><div>точек памяти на карте</div></div>
             <div class="jury-kpi-box"><div style="font-size:2.4rem;font-weight:800;">98</div><div>вопросов в 6 викторинах</div></div>
             <div class="jury-kpi-box"><div style="font-size:2.4rem;font-weight:800;">${usrN}</div><div>участников зарегистрировано</div></div>
             <div class="jury-kpi-box"><div style="font-size:2.4rem;font-weight:800;">${certN}</div><div>дипломов и сертификатов</div></div>
           </div>
           <div style="opacity:0.8;">Пройдено тестов: ${resN} · Работает на ПК, смартфонах и как Android-приложение</div>`,
          `<h2 style="font-family:Georgia,serif;font-size:2rem;margin-bottom:12px;">Интерактивная карта и «Было — Стало»</h2>
           <p style="font-size:1.05rem;opacity:0.9;max-width:760px;margin:0 auto 18px;">Чистая векторная схема с номерами домов, спутниковые снимки без сдвига, 3 пешеходных маршрута, GPS-квест «Я здесь!» и лента времени 1635–2045.</p>
           <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;"><img src="m1.jpg" style="width:260px;height:165px;object-fit:cover;border-radius:12px;border:2px solid rgba(255,255,255,0.3);" /><img src="m2.jpg" style="width:260px;height:165px;object-fit:cover;border-radius:12px;border:2px solid rgba(255,255,255,0.3);" /></div>`,
          `<h2 style="font-family:Georgia,serif;font-size:2rem;margin-bottom:12px;">Викторины, значки и именные дипломы</h2>
           <p style="font-size:1.05rem;opacity:0.9;max-width:760px;margin:0 auto;">ФИО подставляются автоматически из профиля без права подмены. На каждом дипломе — реальная подпись автора проекта, уникальный номер <code>ГА-2026-...</code>, QR-код проверки подлинности и экспорт в PDF / PNG.</p>`,
          `<h2 style="font-family:Georgia,serif;font-size:2.1rem;margin-bottom:12px;">Спасибо за внимание!</h2>
           <p style="font-size:1.1rem;opacity:0.9;">Открытая платформа: <strong>gorod-arhiv.github.io</strong></p>
           <p style="font-size:0.95rem;opacity:0.75;margin-top:8px;">Автор проекта и главный разработчик: Сухарев Владислав Михайлович · Разработчик и соавтор платформы: Стародубов Андрей Никитович</p>`
        ];
      }
      function renderJurySlide() {
        const slides = buildJurySlides();
        document.getElementById('jurySlideBody').innerHTML = slides[juryIdx];
        document.getElementById('jurySlideDots').innerHTML = slides.map((_, i) => `<span style="width:10px;height:10px;border-radius:50%;background:${i===juryIdx?'#fff':'rgba(255,255,255,0.3)'};display:inline-block;"></span>`).join('');
      }
      window._openJurySlideshow = function () { juryIdx = 0; renderJurySlide(); document.getElementById('jurySlideModal')?.classList.remove('hidden'); };
      window._closeJurySlideshow = function () { document.getElementById('jurySlideModal')?.classList.add('hidden'); };
      document.getElementById('juryPrevBtn')?.addEventListener('click', () => { juryIdx = (juryIdx + 4) % 5; renderJurySlide(); });
      document.getElementById('juryNextBtn')?.addEventListener('click', () => { juryIdx = (juryIdx + 1) % 5; renderJurySlide(); });
      document.addEventListener('keydown', (e) => {
        const m = document.getElementById('jurySlideModal');
        if (!m || m.classList.contains('hidden')) return;
        if (e.key === 'Escape') window._closeJurySlideshow();
        if (e.key === 'ArrowRight') { juryIdx = (juryIdx + 1) % 5; renderJurySlide(); }
        if (e.key === 'ArrowLeft') { juryIdx = (juryIdx + 4) % 5; renderJurySlide(); }
      });
    })();
;
/* --- module --- */
(function () {
      const STORE_KEY = 'kozlov_michurinsk_archive_v4';
      function getSt() {
        try {
          if (typeof window._getArchiveState === 'function') {
            const live = window._getArchiveState();
            if (live && typeof live === 'object') return live;
          }
        } catch (_) {}
        try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (_) { return {}; }
      }
      function putSt(st) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (_) {}
        if (window._forcePushCloud) window._forcePushCloud(st);
      }
      function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

      // === Time Capsule 2045 ===
      function renderCapsule() {
        const cd = document.getElementById('capsuleCountdown');
        const lw = document.getElementById('capsuleListWrap');
        const target = new Date('2045-01-01T00:00:00').getTime();
        const days = Math.max(0, Math.ceil((target - Date.now()) / 86400000));
        if (cd) cd.innerHTML = `До открытия капсулы (1 января 2045): <span style="font-size:1.15rem;color:var(--accent);">${days.toLocaleString('ru-RU')} дн.</span>`;
        if (!lw) return;
        const list = Array.isArray(getSt().timeCapsule) ? getSt().timeCapsule : [];
        lw.innerHTML = list.length ? list.map(c => `
          <div class="fam-card">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <strong>🔒 ${esc(c.author)}</strong>
              <span style="font-size:0.74rem;color:var(--ink-muted);">Запечатано: ${esc(c.dateStr || '')}</span>
            </div>
            <div style="font-size:0.84rem;margin-top:4px;font-style:italic;color:var(--ink-muted);">«${esc(c.message)}»</div>
          </div>
        `).join('') : '<div style="font-size:0.84rem;color:var(--ink-muted);">Пока капсула пуста. Напишите первое послание городу 2045 года!</div>';
      }
      window._openCapsuleModal = function () { renderCapsule(); document.getElementById('capsuleModal')?.classList.remove('hidden'); };
      document.getElementById('capsuleForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const st = getSt();
        if (!Array.isArray(st.timeCapsule)) st.timeCapsule = [];
        st.timeCapsule.unshift({
          id: 'cap_' + Date.now(),
          author: document.getElementById('capAuthor').value.trim(),
          message: document.getElementById('capMessage').value.trim(),
          dateStr: new Date().toLocaleDateString('ru-RU'),
          createdAt: new Date().toISOString()
        });
        putSt(st);
        e.target.reset();
        renderCapsule();
        if (window.showToast) window.showToast('Ваше послание запечатано в капсулу времени 2045!');
      });

      // === Printable A4 QR Stand ===
      function renderQrStandPreview() {
        const box = document.getElementById('qrsPreviewBox');
        if (!box) return;
        const t = document.getElementById('qrsTitle')?.value.trim() || 'Города-архивы: Козлов — Мичуринск';
        const sub = document.getElementById('qrsSubtitle')?.value.trim() || '';
        const url = document.getElementById('qrsUrl')?.value.trim() || 'https://gorod-arhiv.github.io/';
        const logoSrc = document.querySelector('link[rel="icon"]')?.href || '';
        const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(url)}`;
        box.innerHTML = `
          ${logoSrc ? `<img src="${logoSrc}" alt="" style="width:48px;height:48px;object-fit:contain;margin-bottom:6px;" />` : ''}
          <div style="font-size:0.74rem;letter-spacing:1.2px;text-transform:uppercase;color:#556059;">Цифровой проект</div>
          <div style="font-family:Georgia,serif;font-size:1.35rem;font-weight:700;margin:4px 0 10px;">${esc(t)}</div>
          <img src="${qrSrc}" alt="QR-код" style="width:168px;height:168px;padding:8px;background:#fff;border:1px solid #d4cfc3;border-radius:10px;display:block;margin:0 auto 10px;" />
          <div style="font-size:0.84rem;color:#3d4842;max-width:400px;margin:0 auto 6px;">${esc(sub)}</div>
          <div style="font-size:0.76rem;color:#2c5e3b;font-weight:700;">${esc(url)}</div>
        `;
      }
      ['qrsTitle', 'qrsSubtitle', 'qrsUrl'].forEach(id => document.getElementById(id)?.addEventListener('input', renderQrStandPreview));
      window._openQrStandModal = function () { renderQrStandPreview(); document.getElementById('qrStandModal')?.classList.remove('hidden'); };
      document.getElementById('qrsPrintBtn')?.addEventListener('click', () => {
        const t = document.getElementById('qrsTitle')?.value.trim() || 'Города-архивы: Козлов — Мичуринск';
        const sub = document.getElementById('qrsSubtitle')?.value.trim() || '';
        const url = document.getElementById('qrsUrl')?.value.trim() || 'https://gorod-arhiv.github.io/';
        const logoSrc = document.querySelector('link[rel="icon"]')?.href || '';
        const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=420x420&data=${encodeURIComponent(url)}`;
        const w = window.open('', '_blank', 'width=800,height=950');
        if (!w) { alert('Разрешите всплывающие окна для печати.'); return; }
        w.document.write(`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>QR-стенд А4 — ${esc(t)}</title>
          <style>
            @page { size: A4 portrait; margin: 14mm; }
            body { margin:0; font-family: Arial, sans-serif; background:#fff; display:flex; align-items:center; justify-content:center; min-height:95vh; text-align:center; }
            .poster { width:100%; max-width:680px; border:6px double #2c5e3b; border-radius:18px; padding:42px 36px; background:#fffdf8; box-sizing:border-box; }
            .no-print { position:fixed; top:12px; right:16px; }
            .no-print button { padding:10px 18px; background:#2c5e3b; color:#fff; border:none; border-radius:8px; font-weight:700; cursor:pointer; }
            @media print { .no-print { display:none; } }
          </style></head><body>
          <div class="no-print"><button onclick="window.print()">Печать А4 / PDF</button></div>
          <div class="poster">
            ${logoSrc ? `<img src="${logoSrc}" alt="Герб Мичуринска" style="width:96px;height:96px;object-fit:contain;margin-bottom:14px;" />` : ''}
            <div style="font-size:15px;letter-spacing:2px;text-transform:uppercase;color:#4f5d55;margin-bottom:10px;">Цифровой краеведческий проект</div>
            <h1 style="font-family:Georgia,serif;font-size:34px;color:#1e2420;margin:0 0 24px;">${esc(t)}</h1>
            <img src="${qrSrc}" alt="QR-код" style="width:300px;height:300px;padding:14px;background:#fff;border:2px solid #2c5e3b;border-radius:16px;display:block;margin:0 auto 24px;" />
            <p style="font-size:20px;line-height:1.5;color:#2f3a34;max-width:520px;margin:0 auto 18px;">${esc(sub)}</p>
            <div style="font-size:18px;color:#2c5e3b;font-weight:700;">${esc(url)}</div>
          </div></body></html>`);
        w.document.close();
      });
    })();
;
/* --- module --- */
(function () {
      const STORE_KEY = 'kozlov_michurinsk_archive_v4';
      function getSt() {
        try {
          if (typeof window._getArchiveState === 'function') {
            const live = window._getArchiveState();
            if (live && typeof live === 'object') return live;
          }
        } catch (_) {}
        try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (_) { return {}; }
      }
      function putSt(st) {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (_) {}
        if (window._forcePushCloud) window._forcePushCloud(st);
      }
      function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

      function ensureUserIds(st) {
        let changed = false;
        (st.users || []).forEach((u, i) => {
          if (!u.userId) {
            u.userId = (['admin','city_admin','teacher'].includes(u.role) || ['admin','city_admin','teacher'].includes(u.verifyType) ? 'GA-' : 'US-') + String(10001 + i);
            changed = true;
          }
        });
        return changed;
      }
      function getActiveUser(st) {
        try {
          if (typeof window._getCurrentUser === 'function') {
            const cu = window._getCurrentUser();
            if (cu) {
              const found = (st.users || []).find(u => (cu.email && u.email === cu.email) || (cu.phone && u.phone === cu.phone) || (cu.fio && u.fio === cu.fio));
              if (found) return found;
              return cu;
            }
          }
        } catch (_) {}
        const phone = localStorage.getItem('km_current_user_phone') || '';
        const email = localStorage.getItem('km_current_user_email') || '';
        const users = st.users || [];
        return users.find(u => (phone && u.phone === phone) || (email && u.email === email)) || null;
      }
      function avatarHtml(u, cls) {
        const ini = ((u?.fio || u?.name || 'У').trim()[0] || 'У').toUpperCase();
        const stAva = (u && typeof window.KM_GET_STATUS_AVATAR === 'function') ? window.KM_GET_STATUS_AVATAR(u) : '';
        const src = stAva || (u && (u.avatar || u.avatarDataUrl || u.photo || u.photoUrl)) || '';
        if (src) return `<img src="${src}" alt="" class="${cls}" style="object-fit:cover;" />`;
        return `<div class="${cls}">${esc(ini)}</div>`;
      }

      // === Hydrate Enhanced Profile whenever Auth Modal opens ===
      function refreshEnhancedProfile() {
        const st = getSt();
        if (ensureUserIds(st)) putSt(st);
        const u = getActiveUser(st);
        if (!u) return;
        const idEl = document.getElementById('profUserId');
        if (idEl) { const isStaff = ['admin','city_admin','teacher'].includes(u.role) || ['admin','city_admin','teacher'].includes(u.verifyType); const rawId = String(u.userId || (isStaff ? 'GA-10001' : 'US-10001')); idEl.textContent = rawId === 'GA-ADMIN' ? rawId : ((isStaff ? 'GA-' : 'US-') + rawId.replace(/^(GA|US)-/i, '')); }
        const avWrap = document.getElementById('profAvatarWrap');
        if (avWrap) avWrap.innerHTML = avatarHtml(u, 'prof-avatar');
        const bioP = document.getElementById('profBioPreview');
        if (bioP) bioP.textContent = [u.bio, u.city].filter(Boolean).join(' · ') || 'Участник проекта «Города-Архивы»';
        const bi = document.getElementById('profBioInput'); if (bi) bi.value = u.bio || '';
        const ci = document.getElementById('profCityInput'); if (ci) ci.value = u.city || '';
        const sSearch = document.getElementById('profSetSearchable'); if (sSearch) sSearch.checked = u.searchable !== false;
        const sDark = document.getElementById('profSetDark'); if (sDark) sDark.checked = document.body.classList.contains('dark-theme');
        const sLarge = document.getElementById('profSetLargeFont'); if (sLarge) sLarge.checked = document.body.classList.contains('a11y-large');
        const sSound = document.getElementById('profSetSound'); if (sSound) sSound.checked = localStorage.getItem('km_msg_sound_v1') !== '0';
      }
      document.getElementById('authOpenBtn')?.addEventListener('click', () => setTimeout(refreshEnhancedProfile, 120));
      setTimeout(refreshEnhancedProfile, 400);

      document.getElementById('profIdCopyBtn')?.addEventListener('click', () => {
        const idTxt = document.getElementById('profUserId')?.textContent || '';
        navigator.clipboard?.writeText(idTxt).catch(() => {});
        if (window.showToast) window.showToast('Ваш ID скопирован: ' + idTxt);
      });

      document.getElementById('profAvatarInput')?.addEventListener('change', (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        const st = getSt(); ensureUserIds(st);
        const u = getActiveUser(st); if (!u) return;
        const im = new Image();
        im.onload = () => {
          const cv = document.createElement('canvas');
          cv.width = 180; cv.height = 180;
          const s = Math.min(im.width, im.height);
          const sx = (im.width - s) / 2, sy = (im.height - s) / 2;
          cv.getContext('2d').drawImage(im, sx, sy, s, s, 0, 0, 180, 180);
          const dataUrl = cv.toDataURL('image/jpeg', 0.72);
          u.avatar = dataUrl;
          u.showAvatar = true;
          try {
            const live = window._getArchiveState && window._getArchiveState();
            if (live && Array.isArray(live.users)) {
              const target = live.users.find(x => (u.email && x.email === u.email) || (u.phone && x.phone === u.phone) || (u.fio && x.fio === u.fio));
              if (target) { target.avatar = dataUrl; target.showAvatar = true; }
            }
          } catch (_) {}
          putSt(st);
          refreshEnhancedProfile();
          if (window._syncHeaderAvatar) window._syncHeaderAvatar();
          if (window.showToast) window.showToast('Аватарка обновлена!');
        };
        im.src = URL.createObjectURL(f);
      });
      document.getElementById('profAvatarDelBtn')?.addEventListener('click', () => {
        const st = getSt(); const u = getActiveUser(st); if (!u) return;
        u.avatar = ''; putSt(st); refreshEnhancedProfile();
      });

      document.getElementById('profSaveSettingsBtn')?.addEventListener('click', () => {
        const st = getSt(); ensureUserIds(st);
        const u = getActiveUser(st);
        if (u) {
          u.bio = (document.getElementById('profBioInput')?.value || '').trim();
          u.city = (document.getElementById('profCityInput')?.value || '').trim();
          u.searchable = !!document.getElementById('profSetSearchable')?.checked;
          u.showAvatar = !!document.getElementById('profSetShowAvatar')?.checked;
          u.msgPrivacy = document.getElementById('profSetMsgPrivacy')?.value || 'all';
          putSt(st);
        }
        const dark = !!document.getElementById('profSetDark')?.checked;
        if (typeof window.KM_SET_THEME === 'function') window.KM_SET_THEME(dark);
        const tb = document.getElementById('a11yThemeBtn'); if (tb) tb.textContent = dark ? '☀️' : '🌙';

        const lg = !!document.getElementById('profSetLargeFont')?.checked;
        document.body.classList.toggle('a11y-large', lg);
        localStorage.setItem('km_a11y_large_v1', lg ? '1' : '0');
        document.getElementById('a11yFontBtn')?.classList.toggle('active', lg);

        const snd = !!document.getElementById('profSetSound')?.checked;
        localStorage.setItem('km_msg_sound_v1', snd ? '1' : '0');

        refreshEnhancedProfile();
        if (window.showToast) window.showToast('Настройки профиля сохранены!');
      });

      // === MAX-style Messenger ===
      let activePeerId = null;
      function renderMsgContacts() {
        const st = getSt(); ensureUserIds(st);
        const me = getActiveUser(st);
        const q = (document.getElementById('msgSearchInput')?.value || '').trim().toLowerCase();
        const lw = document.getElementById('msgContactsList');
        if (!lw || !me) return;
        const msgs = Array.isArray(st.messages) ? st.messages : [];
        const rawPeers = (st.users || []).filter(u => u.userId !== me.userId && (u.searchable !== false || q));
        const sukharevUser = (st.users || []).find(u => String(u.fio || '').toLowerCase().includes('сухарев') && u.avatar);
        const adminContact = { userId: 'GA-ADMIN', fio: 'В. М. Сухарев (Автор проекта)', email: '', city: 'Мичуринск', bio: 'Поддержка и вопросы по проекту', avatar: (sukharevUser && sukharevUser.avatar) || '', searchable: true };
        const peers = rawPeers.some(u => u.userId === 'GA-ADMIN') ? rawPeers : [adminContact, ...rawPeers];
        const filtered = q ? peers.filter(u => `${u.userId} ${u.fio} ${u.email} ${u.city}`.toLowerCase().includes(q)) : peers;
        if (!filtered.length) {
          lw.innerHTML = '<div style="padding:14px;font-size:0.82rem;color:var(--ink-muted);">Пользователи не найдены.</div>';
          return;
        }
        lw.innerHTML = filtered.map(u => {
          const dialog = msgs.filter(m => (m.fromId === me.userId && m.toId === u.userId) || (m.fromId === u.userId && m.toId === me.userId));
          const last = dialog[dialog.length - 1];
          return `<div class="msg-contact ${u.userId === activePeerId ? 'active' : ''}" data-pid="${esc(u.userId)}">
            ${avatarHtml(u, 'msg-av-sm')}
            <div style="overflow:hidden;flex:1;">
              <div style="font-weight:700;font-size:0.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(u.fio || u.email || 'Участник')}</div>
              <div style="font-size:0.72rem;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${last ? esc(last.text) : ('ID: ' + esc(u.userId))}</div>
            </div>
          </div>`;
        }).join('');
        lw.querySelectorAll('.msg-contact').forEach(el => el.addEventListener('click', () => {
          activePeerId = el.dataset.pid;
          renderMsgContacts();
          renderMsgChat();
        }));
      }
      function renderMsgChat() {
        const st = getSt(); ensureUserIds(st);
        const me = getActiveUser(st);
        const hdr = document.getElementById('msgChatHeader');
        const feed = document.getElementById('msgFeed');
        const inp = document.getElementById('msgTextInput');
        const btn = document.getElementById('msgSendBtn');
        if (!me || !activePeerId) return;
        const peer = activePeerId === 'GA-ADMIN'
          ? { userId: 'GA-ADMIN', fio: 'В. М. Сухарев (Автор проекта)', email: '', city: 'Мичуринск', avatar: (((st.users || []).find(u => String(u.fio || '').toLowerCase().includes('сухарев') && u.avatar)) || {}).avatar || '' }
          : (st.users || []).find(u => u.userId === activePeerId);
        if (!peer) return;
        inp.disabled = false; btn.disabled = false; const fi = document.getElementById('msgFileInput'); if (fi) fi.disabled = false;
        hdr.innerHTML = `${avatarHtml(peer, 'msg-av-sm')}<div><div>${esc(peer.fio || peer.email || 'Участник')}</div><div style="font-size:0.72rem;color:var(--accent);font-weight:600;">ID: ${esc(peer.userId)}${peer.city ? ' · ' + esc(peer.city) : ''}</div></div>`;
        const dialog = (Array.isArray(st.messages) ? st.messages : []).filter(m => (m.fromId === me.userId && m.toId === peer.userId) || (m.fromId === peer.userId && m.toId === me.userId));
        feed.innerHTML = dialog.length ? dialog.map(m => {
          const isMe = m.fromId === me.userId;
          const tm = m.ts ? new Date(m.ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : '';
          let attHtml = '';
          if (m.attachment && m.attachment.dataUrl) {
            const at = m.attachment;
            if (String(at.type || '').startsWith('image/')) {
              attHtml = `<img src="${at.dataUrl}" alt="${esc(at.name || 'Фото')}" style="max-width:260px; max-height:240px; border-radius:10px; display:block; margin-bottom:${m.text?'6px':'2px'}; cursor:pointer;" onclick="window.open('${at.dataUrl}','_blank')" />`;
            } else if (String(at.type || '').startsWith('audio/')) {
              attHtml = `<div style="margin-bottom:${m.text?'6px':'2px'};"><div style="font-size:0.72rem; opacity:0.85; margin-bottom:2px;">🎵 ${esc(at.name || 'Аудио')}</div><audio controls src="${at.dataUrl}" style="max-width:240px; height:34px;"></audio></div>`;
            } else {
              attHtml = `<a href="${at.dataUrl}" download="${esc(at.name || 'file')}" style="display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:8px; background:${isMe?'rgba(255,255,255,0.18)':'rgba(44,94,59,0.1)'}; color:${isMe?'#fff':'var(--accent)'}; text-decoration:none; font-weight:700; font-size:0.8rem; margin-bottom:${m.text?'6px':'2px'};">📄 ${esc(at.name || 'Файл')} <span style="opacity:0.75;font-weight:400;">(${Math.max(1, Math.round((at.size||0)/1024))} КБ)</span></a>`;
            }
          }
          return `<div class="msg-bubble ${isMe ? 'me' : 'them'}">${attHtml}${m.text ? esc(m.text) : ''}<div class="msg-time">${tm}</div></div>`;
        }).join('') : '<div style="margin:auto;text-align:center;color:var(--ink-muted);font-size:0.84rem;">Начните диалог — напишите первое сообщение!</div>';
        feed.scrollTop = feed.scrollHeight;
      }
      window._refreshChatIfOpen = function () {
        try { renderMsgContacts(); if (activePeerId) renderMsgChat(); } catch (_) {}
      };
      window._openMessengerModal = function () {
        const st = getSt();
        if (ensureUserIds(st)) putSt(st);
        const me = getActiveUser(st);
        const gn = document.getElementById('msgGuestNotice');
        const sh = document.getElementById('msgShell');
        const tag = document.getElementById('msgMyIdTag');
        if (!me) {
          gn.classList.remove('hidden'); sh.classList.add('hidden');
          if (tag) tag.textContent = '';
        } else {
          gn.classList.add('hidden'); sh.classList.remove('hidden');
          if (tag) tag.textContent = 'Ваш ID: ' + me.userId;
          renderMsgContacts();
          if (activePeerId) renderMsgChat();
        }
        document.querySelectorAll('main > section').forEach(s => s.classList.toggle('hidden', s.id !== 'view-messenger'));
      };
      document.getElementById('msgSearchInput')?.addEventListener('input', renderMsgContacts);
      let pendingMsgAtt = null;
      function renderMsgAttPreview() {
        const box = document.getElementById('msgAttachPreview');
        if (!box) return;
        if (!pendingMsgAtt) { box.classList.add('hidden'); box.innerHTML = ''; return; }
        box.classList.remove('hidden');
        const ico = pendingMsgAtt.type.startsWith('image/') ? '🖼️' : pendingMsgAtt.type.startsWith('audio/') ? '🎵' : '📄';
        box.innerHTML = `<span>${ico} <strong>${esc(pendingMsgAtt.name)}</strong> (${Math.max(1, Math.round((pendingMsgAtt.size||0)/1024))} КБ)</span><button type="button" class="mini-link-btn" style="margin-left:auto;" id="msgClearAttBtn">✕ Убрать</button>`;
        document.getElementById('msgClearAttBtn')?.addEventListener('click', () => {
          pendingMsgAtt = null;
          const fi = document.getElementById('msgFileInput'); if (fi) fi.value = '';
          renderMsgAttPreview();
        });
      }
      document.getElementById('msgFileInput')?.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        if (f.type.startsWith('image/')) {
          const im = new Image();
          im.onload = () => {
            const cv = document.createElement('canvas');
            const maxS = 800, sc = Math.min(1, maxS / Math.max(im.width, im.height));
            cv.width = Math.round(im.width * sc);
            cv.height = Math.round(im.height * sc);
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            const dataUrl = cv.toDataURL('image/jpeg', 0.76);
            pendingMsgAtt = { name: f.name, type: 'image/jpeg', size: Math.round(dataUrl.length * 0.75), dataUrl };
            renderMsgAttPreview();
          };
          im.src = URL.createObjectURL(f);
        } else {
          if (f.size > 1500000) {
            alert('Файл слишком большой (максимум ~1,5 МБ для хранения в облаке).');
            e.target.value = '';
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            pendingMsgAtt = { name: f.name, type: f.type || 'application/octet-stream', size: f.size, dataUrl: reader.result };
            renderMsgAttPreview();
          };
          reader.readAsDataURL(f);
        }
      });

      document.getElementById('msgSendForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('msgTextInput');
        const txt = (inp?.value || '').trim();
        if ((!txt && !pendingMsgAtt) || !activePeerId) return;
        const st = getSt(); ensureUserIds(st);
        const me = getActiveUser(st); if (!me) return;
        if (!Array.isArray(st.messages)) st.messages = [];
        const msgObj = { id: 'm_' + Date.now(), fromId: me.userId, toId: activePeerId, text: txt, ts: Date.now() };
        if (pendingMsgAtt) msgObj.attachment = pendingMsgAtt;
        st.messages.push(msgObj);
        if (st.messages.length > 500) st.messages = st.messages.slice(-500);
        putSt(st);
        inp.value = '';
        pendingMsgAtt = null;
        const fi = document.getElementById('msgFileInput'); if (fi) fi.value = '';
        renderMsgAttPreview();
        renderMsgContacts();
        renderMsgChat();
      });
    })();
;
/* --- module --- */
(function () {
      const wrap = document.getElementById('a11yFabWrap');
      const btn = document.getElementById('a11yDotsBtn');
      if (!wrap || !btn) return;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = wrap.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    })();
;
/* --- module --- */
window._syncHeaderAvatar = function () {
        try {
          const btn = document.querySelector('#authOpenBtn, .auth-menu-btn, .header-controls .btn-outline, .header-controls button');
          const st = getSt();
          const u = getActiveUser(st);
          if (!btn) return;
          btn.querySelectorAll('.hdr-mini-av').forEach(el => el.remove());
          if (!u) return;
          const ini = ((u.fio || u.name || 'У').trim()[0] || 'У').toUpperCase();
          if (u.avatar) {
            const img = document.createElement('img');
            img.src = u.avatar; img.className = 'hdr-mini-av'; img.alt = '';
            btn.prepend(img);
          } else {
            const sp = document.createElement('span');
            sp.className = 'hdr-mini-av'; sp.textContent = ini;
            btn.prepend(sp);
          }
        } catch (_) {}
      };
      setTimeout(window._syncHeaderAvatar, 500);
      setInterval(window._syncHeaderAvatar, 4000);
;
/* --- module --- */
(function () {
      document.getElementById('profExportMyDataBtn')?.addEventListener('click', () => {
        try {
          const cu = window._getCurrentUser && window._getCurrentUser();
          if (!cu) { alert('Сначала войдите в профиль.'); return; }
          const blob = new Blob([JSON.stringify(cu, null, 2)], { type: 'application/json;charset=utf-8' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `my_profile_${cu.userId || 'GA'}.json`;
          a.click();
        } catch (e) { alert('Не удалось выгрузить данные.'); }
      });
      document.getElementById('profClearCacheBtn')?.addEventListener('click', async () => {
        try {
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map(k => caches.delete(k)));
          }
          alert('Кэш очищен! Страница сейчас обновится.');
          location.reload();
        } catch (_) { location.reload(); }
      });
    })();
;
/* --- module --- */
(function () {
      const btn = document.getElementById('navMessengerBtn');
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopImmediatePropagation();
          window.location.href = './chat.html';
        }, true);
      }
    })();
;
/* --- module --- */
(function () {
      // Auto-sync incoming messages every 6s while Messenger tab is open
      setInterval(() => {
        const sec = document.getElementById('view-messenger');
        if (!sec || sec.classList.contains('hidden')) return;
        if (typeof window._refreshChatIfOpen === 'function') window._refreshChatIfOpen();
      }, 6000);
    })();
;
/* --- module --- */
(function () {
      try {
        document.body.classList.remove('large-font');
        localStorage.removeItem('kozlov_large_font');
        if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel();
      } catch (e) {}

      const STORAGE_KEY = 'kozlov_michurinsk_archive_v4';
      const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
      const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
      const SB_TABLE = 'archive_store';
      const SB_ROW_ID = 'main';
      const SESSION_KEY = 'km_current_user_id_v1';
      const VIRTUAL_CAM_RE = /obs|virtual|manycam|snap\s*camera|splitcam|camtwist|droidcam|iriun|xsplit|epoccam|youcam|altered/i;

      function readState() {
        try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : {}; } catch (e) { return {}; }
      }
      function getActiveUser(st) {
        try {
          const uid = localStorage.getItem(SESSION_KEY) || '';
          const users = Array.isArray(st.users) ? st.users : [];
          if (uid) {
            const byId = users.find(u => String(u.id) === String(uid) || String(u.userCode) === String(uid));
            if (byId) return byId;
          }
          const em = (document.getElementById('profEmail')?.textContent || '').trim().toLowerCase();
          if (em && em !== '—') return users.find(u => String(u.email || '').toLowerCase() === em) || null;
          return null;
        } catch (e) { return null; }
      }
      async function pushStateToCloud(st) {
        try {
          const res = await fetch(`${SB_URL}/rest/v1/${SB_TABLE}?id=eq.${SB_ROW_ID}`, {
            method: 'PATCH',
            headers: {
              'apikey': SB_KEY,
              'Authorization': 'Bearer ' + SB_KEY,
              'Content-Type': 'application/json',
              'Prefer': 'return=minimal'
            },
            body: JSON.stringify({ data: st, updated_at: new Date().toISOString() })
          });
          if (res.ok) return true;
          const res2 = await fetch(`${SB_URL}/rest/v1/${SB_TABLE}`, {
            method: 'POST',
            headers: {
              'apikey': SB_KEY,
              'Authorization': 'Bearer ' + SB_KEY,
              'Content-Type': 'application/json',
              'Prefer': 'resolution=merge-duplicates,return=minimal'
            },
            body: JSON.stringify({ id: SB_ROW_ID, data: st, updated_at: new Date().toISOString() })
          });
          return res2.ok;
        } catch (e) {
          console.warn('Cloud push warning:', e);
          return false;
        }
      }

      const settingsJump = document.getElementById('profSettingsJumpBtn');
      if (settingsJump) {
        settingsJump.addEventListener('click', () => {
          const box = document.querySelector('#authProfileView .prof-settings-box');
          if (!box) return;
          box.scrollIntoView({ behavior: 'smooth', block: 'center' });
          box.classList.add('km-highlight');
          setTimeout(() => box.classList.remove('km-highlight'), 1400);
        });
      }

      const ROLE_LABELS = {
        admin: 'Администратор (синяя галочка)',
        city_admin: 'Админ города (красная галочка)',
        teacher: 'Преподаватель (зелёная галочка)',
        user: 'Подтверждённый пользователь (серая галочка)'
      };
      function refreshVerifyBanner() {
        const banner = document.getElementById('profVerifyStatusBanner');
        const btn = document.getElementById('profVerifyBtn');
        if (!banner || !btn) return;
        const st = readState();
        const u = getActiveUser(st);
        if (!u) { banner.classList.add('hidden'); return; }
        const reqs = Array.isArray(st.verificationRequests) ? st.verificationRequests : [];
        const myReqs = reqs.filter(r => String(r.userId) === String(u.id)).sort((a,b) => (b.createdAt||0)-(a.createdAt||0));
        const latest = myReqs[0];

        if ((u.verifyType && ['admin','city_admin','teacher','user'].includes(u.verifyType)) || u.verifiedUser === true || u.adminVerified === true || ['admin','city_admin','teacher'].includes(u.role)) {
          const vt = u.verifyType || (['admin','city_admin','teacher'].includes(u.role) ? u.role : 'user');
          const lbl = ROLE_LABELS[vt] || 'Подтверждён';
          banner.className = '';
          banner.style.cssText = 'margin-bottom:10px; padding:10px 12px; border-radius:10px; font-size:0.84rem; font-weight:600; background:rgba(22,163,74,0.12); border:1px solid rgba(22,163,74,0.35); color:var(--ink,#14532d);';
          banner.textContent = '✓ Статус подтверждён: ' + lbl;
          btn.textContent = '✓ Верифицирован';
        } else if (latest && latest.status === 'pending') {
          banner.className = '';
          banner.style.cssText = 'margin-bottom:10px; padding:10px 12px; border-radius:10px; font-size:0.84rem; font-weight:600; background:rgba(217,119,6,0.12); border:1px solid rgba(217,119,6,0.38); color:var(--ink,#92400e);';
          banner.textContent = '⏳ Заявка на проверке: модератор проверит и подтвердит ваш статус.';
          btn.textContent = '⏳ На модерации';
        } else if (latest && latest.status === 'rejected') {
          banner.className = '';
          banner.style.cssText = 'margin-bottom:10px; padding:10px 12px; border-radius:10px; font-size:0.84rem; font-weight:600; background:rgba(220,38,38,0.10); border:1px solid rgba(220,38,38,0.32); color:#b91c1c;';
          banner.textContent = '✕ Предыдущая заявка отклонена. Вы можете отправить новое живое фото.';
          btn.textContent = '✓ Верификация';
        } else {
          banner.classList.add('hidden');
          btn.textContent = '✓ Верификация';
        }
      }

      const accBtn = document.getElementById('accountMenuBtn');
      if (accBtn) accBtn.addEventListener('click', () => setTimeout(refreshVerifyBanner, 120));
      const profModal = document.getElementById('authModal');
      if (profModal) {
        const mo = new MutationObserver(() => {
          if (!profModal.classList.contains('hidden')) setTimeout(refreshVerifyBanner, 80);
        });
        mo.observe(profModal, { attributes: true, attributeFilter: ['class'] });
      }

      const modal = document.getElementById('kmVerifyModal');
      const card = document.getElementById('kmVerifyCard');
      const closeBtn = document.getElementById('kmVerifyCloseBtn');
      const verifyBtn = document.getElementById('profVerifyBtn');
      const rolesWrap = document.getElementById('kmVerifyRoles');
      const video = document.getElementById('kmVerifyVideo');
      const preview = document.getElementById('kmVerifyPreview');
      const canvas = document.getElementById('kmVerifyCanvas');
      const placeholder = document.getElementById('kmCamPlaceholder');
      const startCamBtn = document.getElementById('kmStartCamBtn');
      const snapBtn = document.getElementById('kmSnapBtn');
      const retakeBtn = document.getElementById('kmRetakeBtn');
      const submitBtn = document.getElementById('kmVerifySubmitBtn');
      const noteInput = document.getElementById('kmVerifyNote');
      const warnBox = document.getElementById('kmCamWarn');
      const errBox = document.getElementById('kmVerifyError');
      const okBox = document.getElementById('kmVerifySuccess');

      let selectedRole = 'admin';
      let mediaStream = null;
      let capturedDataUrl = '';
      let isVirtualCam = false;
      let camLabel = '';

      function stopCamera() {
        if (mediaStream) {
          mediaStream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
          mediaStream = null;
        }
        if (video) { video.srcObject = null; video.classList.add('hidden'); }
      }
      function resetVerifyModal() {
        stopCamera();
        capturedDataUrl = '';
        isVirtualCam = false;
        camLabel = '';
        if (preview) { preview.src = ''; preview.classList.add('hidden'); }
        if (placeholder) { placeholder.textContent = 'Нажмите «Включить камеру», чтобы сделать живое фото'; placeholder.classList.remove('hidden'); }
        if (startCamBtn) startCamBtn.classList.remove('hidden');
        if (snapBtn) snapBtn.classList.add('hidden');
        if (retakeBtn) retakeBtn.classList.add('hidden');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Отправить на модерацию'; }
        if (warnBox) { warnBox.classList.add('hidden'); warnBox.textContent = ''; }
        if (errBox) { errBox.classList.add('hidden'); errBox.textContent = ''; }
        if (okBox) okBox.classList.add('hidden');
      }
      function showErr(msg) {
        if (!errBox) return;
        errBox.textContent = msg;
        errBox.classList.remove('hidden');
      }

      if (card) {
        card.addEventListener('paste', (e) => {
          if (e.target && e.target.id === 'kmVerifyNote') return;
          e.preventDefault();
          showErr('Вставка изображений запрещена — сделайте живой снимок с камеры.');
        });
        card.addEventListener('dragover', (e) => { e.preventDefault(); });
        card.addEventListener('drop', (e) => {
          e.preventDefault();
          showErr('Перетаскивание файлов запрещено — используйте только камеру.');
        });
      }
      if (rolesWrap) {
        rolesWrap.querySelectorAll('.km-verify-role-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            rolesWrap.querySelectorAll('.km-verify-role-opt').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedRole = btn.dataset.vrole || 'user';
          });
        });
      }

      async function startCamera() {
        if (errBox) errBox.classList.add('hidden');
        if (okBox) okBox.classList.add('hidden');
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          showErr('Ваш браузер не поддерживает доступ к камере. Откройте сайт в Chrome, Safari или Edge.');
          return;
        }
        try {
          stopCamera();
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false
          });
          const track = mediaStream.getVideoTracks()[0];
          camLabel = (track && track.label) ? track.label : '';
          isVirtualCam = VIRTUAL_CAM_RE.test(camLabel);
          if (isVirtualCam && warnBox) {
            warnBox.textContent = '⚠️ Обнаружена виртуальная камера (' + camLabel + '). Заявка будет отмечена для дополнительной проверки модератором.';
            warnBox.classList.remove('hidden');
          } else if (warnBox) {
            warnBox.classList.add('hidden');
          }
          video.srcObject = mediaStream;
          video.classList.remove('hidden');
          preview.classList.add('hidden');
          placeholder.classList.add('hidden');
          startCamBtn.classList.add('hidden');
          snapBtn.classList.remove('hidden');
          retakeBtn.classList.add('hidden');
        } catch (err) {
          showErr('Нет доступа к камере. Разрешите использование камеры в настройках браузера и попробуйте снова.');
        }
      }
      function takeSnapshot() {
        if (!mediaStream || !video.videoWidth) {
          showErr('Камера ещё не готова. Подождите секунду и нажмите снова.');
          return;
        }
        const maxW = 640;
        const scale = Math.min(1, maxW / video.videoWidth);
        const w = Math.round(video.videoWidth * scale);
        const h = Math.round(video.videoHeight * scale);
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, w, h);
        ctx.restore();
        capturedDataUrl = canvas.toDataURL('image/jpeg', 0.78);
        preview.src = capturedDataUrl;
        preview.classList.remove('hidden');
        stopCamera();
        snapBtn.classList.add('hidden');
        retakeBtn.classList.remove('hidden');
        submitBtn.disabled = false;
      }

      if (verifyBtn) verifyBtn.addEventListener('click', () => { resetVerifyModal(); modal.classList.remove('hidden'); });
      if (closeBtn) closeBtn.addEventListener('click', () => { stopCamera(); modal.classList.add('hidden'); });
      if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) { stopCamera(); modal.classList.add('hidden'); } });
      if (startCamBtn) startCamBtn.addEventListener('click', startCamera);
      if (snapBtn) snapBtn.addEventListener('click', takeSnapshot);
      if (retakeBtn) retakeBtn.addEventListener('click', () => { capturedDataUrl = ''; submitBtn.disabled = true; startCamera(); });

      if (submitBtn) {
        submitBtn.addEventListener('click', async () => {
          if (!capturedDataUrl) { showErr('Сначала сделайте живой снимок с камеры.'); return; }
          const st = readState();
          const u = getActiveUser(st);
          if (!u) { showErr('Войдите в аккаунт, чтобы отправить заявку на верификацию.'); return; }
          submitBtn.disabled = true;
          submitBtn.textContent = 'Отправка...';
          try {
            let payload = st;
            try {
              const g = await fetch(`${SB_URL}/rest/v1/${SB_TABLE}?id=eq.${SB_ROW_ID}&select=data`, {
                headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY },
                cache: 'no-store'
              });
              if (g.ok) {
                const rows = await g.json();
                if (rows && rows[0] && rows[0].data && typeof rows[0].data === 'object') payload = rows[0].data;
              }
            } catch (_) {}
            if (!Array.isArray(payload.verificationRequests)) payload.verificationRequests = [];
            const req = {
              id: 'vr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
              userId: String(u.id || u.userCode || u.email || u.phone || ''),
              userCode: String(u.userCode || u.id || ''),
              userName: String(u.fio || u.name || u.email || 'Пользователь'),
              userEmail: String(u.email || ''),
              userPhone: String(u.phone || ''),
              requestedRole: selectedRole,
              note: String((noteInput && noteInput.value) || '').trim(),
              photoDataUrl: capturedDataUrl,
              isVirtualCam: isVirtualCam,
              camLabel: camLabel,
              status: 'pending',
              createdAt: Date.now()
            };
            payload.verificationRequests.unshift(req);
            if (payload.verificationRequests.length > 50) payload.verificationRequests = payload.verificationRequests.slice(0, 50);
            const pushed = await pushStateToCloud(payload);
            if (!pushed) throw new Error('Cloud write failed');
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); } catch (_) {}
            if (okBox) okBox.classList.remove('hidden');
            if (errBox) errBox.classList.add('hidden');
            if (noteInput) noteInput.value = '';
            submitBtn.textContent = 'Отправлено ✓';
            refreshVerifyBanner();
          } catch (e) {
            showErr('Не удалось отправить заявку. Проверьте интернет и попробуйте снова.');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Отправить на модерацию';
          }
        });
      }
      window._openVerifyModal = () => { resetVerifyModal(); modal.classList.remove('hidden'); };
    })();
;
/* --- module --- */
(function () {
      const STORAGE_KEY = 'kozlov_michurinsk_archive_v4';
      const SESSION_KEY = 'km_current_user_id_v1';
      const STAFF_ROLES = ['admin', 'city_admin', 'teacher'];
      const ROLE_NAMES = {
        admin: 'Администратор',
        city_admin: 'Администратор города',
        teacher: 'Преподаватель',
        user: 'Подтверждённый пользователь'
      };

      function getState() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (e) { return {}; }
      }
      function isStaffUser(u) {
        if (!u) return false;
        return STAFF_ROLES.includes(String(u.role || '')) || STAFF_ROLES.includes(String(u.verifyType || ''));
      }
      function formatUserCode(u) {
        if (!u) return 'US-10000';
        const raw = String(u.userId || u.userCode || u.id || '10001');
        if (raw === 'GA-ADMIN') return raw;
        const num = raw.replace(/^(GA|US)-/i, '');
        return (isStaffUser(u) ? 'GA-' : 'US-') + num;
      }
      function getActiveUser(st) {
        try {
          const users = Array.isArray(st.users) ? st.users : [];
          const uid = localStorage.getItem(SESSION_KEY) || '';
          if (uid) {
            const byId = users.find(u => String(u.id) === String(uid) || String(u.userId) === String(uid) || String(u.userCode) === String(uid));
            if (byId) return byId;
          }
          const em = (document.getElementById('profEmail')?.textContent || '').trim().toLowerCase();
          if (em && em !== '—') return users.find(u => String(u.email || '').toLowerCase() === em) || null;
          return null;
        } catch (e) { return null; }
      }
      function normalizeStoredIds() {
        try {
          const st = getState();
          if (!Array.isArray(st.users)) return;
          let changed = false;
          st.users.forEach((u, i) => {
            if (!u) return;
            const target = formatUserCode(u.userId ? u : Object.assign({}, u, { userId: String(10001 + i) }));
            if (u.userId !== target && u.userId !== 'GA-ADMIN') {
              u.userId = target;
              u.userCode = target;
              changed = true;
            }
          });
          if (changed) localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
          const u = getActiveUser(st);
          const idEl = document.getElementById('profUserId');
          if (u && idEl) idEl.textContent = formatUserCode(u);
        } catch (e) {}
      }

      function esc(s) {
        return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      }

      function renderTeacherTasks() {
        const list = document.getElementById('tchTaskList');
        if (!list) return;
        const st = getState();
        const tasks = Array.isArray(st.teacherTasks) ? st.teacherTasks : [];
        if (tasks.length === 0) {
          list.innerHTML = '<div style="font-size:0.82rem; color:var(--ink-muted);">Сохранённых заданий пока нет.</div>';
          return;
        }
        list.innerHTML = tasks.map((t, i) => `
          <div style="padding:8px 10px; border-radius:8px; border:1px solid var(--border,#ddd); font-size:0.84rem;">
            <div style="display:flex; justify-content:space-between; gap:6px;">
              <strong>${esc(t.title)}</strong>
              <button type="button" data-tch-del="${i}" style="border:none; background:none; color:#dc2626; cursor:pointer; font-weight:700;">✕</button>
            </div>
            ${t.desc ? `<div style="margin-top:3px; color:var(--ink-muted);">${esc(t.desc)}</div>` : ''}
          </div>
        `).join('');
        list.querySelectorAll('[data-tch-del]').forEach(btn => {
          btn.addEventListener('click', () => {
            const st2 = getState();
            if (!Array.isArray(st2.teacherTasks)) return;
            st2.teacherTasks.splice(Number(btn.dataset.tchDel), 1);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(st2));
            renderTeacherTasks();
          });
        });
      }

      function renderTeachersView() {
        normalizeStoredIds();
        const locked = document.getElementById('teachersLockedCard');
        const cab = document.getElementById('teachersCabinet');
        if (!locked || !cab) return;
        const st = getState();
        const u = getActiveUser(st);
        const allowed = isStaffUser(u);

        if (!allowed) {
          locked.classList.remove('hidden');
          cab.classList.add('hidden');
          return;
        }
        locked.classList.add('hidden');
        cab.classList.remove('hidden');

        const roleKey = STAFF_ROLES.includes(u.verifyType) ? u.verifyType : u.role;
        const roleLine = document.getElementById('teachersRoleLine');
        if (roleLine) {
          roleLine.textContent = `Вы вошли как: ${ROLE_NAMES[roleKey] || roleKey} · ID: ${formatUserCode(u)}`;
        }
        const admLink = document.getElementById('teachersAdminLink');
        if (admLink) {
          if (roleKey === 'admin' || roleKey === 'city_admin') admLink.classList.remove('hidden');
          else admLink.classList.add('hidden');
        }
        const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        setTxt('tchStatUsers', (st.users || []).length);
        setTxt('tchStatMems', (st.memories || []).length);
        setTxt('tchStatIdeas', (st.ideas || []).length);
        setTxt('tchStatDialogs', (st.dialogues || []).length);
        renderTeacherTasks();
      }

      // Wire nav button "Преподавателям" so it works seamlessly with existing tabs
      const tBtn = document.getElementById('navTeachersBtn');
      if (tBtn) {
        tBtn.addEventListener('click', () => {
          document.querySelectorAll('.tab-view').forEach(s => s.classList.add('hidden'));
          const sec = document.getElementById('view-teachers');
          if (sec) sec.classList.remove('hidden');
          document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
          tBtn.classList.add('active');
          renderTeachersView();
        });
      }

      // Ensure clicking any other tab hides #view-teachers
      document.querySelectorAll('.nav-btn').forEach(btn => {
        if (btn.id === 'navTeachersBtn' || btn.id === 'navMessengerBtn') return;
        btn.addEventListener('click', () => {
          const sec = document.getElementById('view-teachers');
          if (sec) sec.classList.add('hidden');
        });
      });

      const reqVer = document.getElementById('teachersReqVerifyBtn');
      if (reqVer) reqVer.addEventListener('click', () => {
        if (typeof window._openVerifyModal === 'function') window._openVerifyModal();
      });
      const openLog = document.getElementById('teachersOpenLoginBtn');
      if (openLog) openLog.addEventListener('click', () => {
        const acc = document.getElementById('accountMenuBtn');
        if (acc) acc.click();
      });

      const saveTaskBtn = document.getElementById('tchTaskSaveBtn');
      if (saveTaskBtn) saveTaskBtn.addEventListener('click', () => {
        const title = (document.getElementById('tchTaskTitle')?.value || '').trim();
        const desc = (document.getElementById('tchTaskDesc')?.value || '').trim();
        if (!title) return;
        const st = getState();
        if (!Array.isArray(st.teacherTasks)) st.teacherTasks = [];
        st.teacherTasks.unshift({ title, desc, createdAt: Date.now() });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
        document.getElementById('tchTaskTitle').value = '';
        document.getElementById('tchTaskDesc').value = '';
        renderTeacherTasks();
      });

      const copyTaskBtn = document.getElementById('tchTaskCopyBtn');
      if (copyTaskBtn) copyTaskBtn.addEventListener('click', () => {
        const title = (document.getElementById('tchTaskTitle')?.value || '').trim();
        const desc = (document.getElementById('tchTaskDesc')?.value || '').trim();
        const text = [title, desc].filter(Boolean).join('\n');
        if (text && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
      });

      // Keep ID normalized whenever profile opens
      const authModal = document.getElementById('authModal');
      if (authModal) {
        new MutationObserver(() => {
          if (!authModal.classList.contains('hidden')) setTimeout(normalizeStoredIds, 60);
        }).observe(authModal, { attributes: true, attributeFilter: ['class'] });
      }
      setTimeout(normalizeStoredIds, 250);
    })();
;
/* --- module --- */
(function () {
      const STORAGE_KEY = 'kozlov_michurinsk_archive_v4';
      function getState() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (e) { return {}; }
      }
      function esc(s) {
        return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      }
      function showCustomTab(viewId, btnEl) {
        document.querySelectorAll('.tab-view').forEach(s => s.classList.add('hidden'));
        const target = document.getElementById(viewId);
        if (target) target.classList.remove('hidden');
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        if (btnEl) btnEl.classList.add('active');
      }

      function renderStudentsView() {
        const list = document.getElementById('stuTaskList');
        if (!list) return;
        const st = getState();
        const tasks = Array.isArray(st.teacherTasks) ? st.teacherTasks : [];
        if (tasks.length === 0) {
          list.innerHTML = '<div style="color:var(--ink-muted);">Заданий пока нет. Когда преподаватель опубликует задание, оно появится здесь.</div>';
          return;
        }
        list.innerHTML = tasks.map(t => `
          <div style="padding:9px 11px; border-radius:9px; border:1px solid var(--border,#d4dad6);">
            <div style="font-weight:700;">${esc(t.title)}</div>
            ${t.desc ? `<div style="margin-top:3px; color:var(--ink-muted); line-height:1.45;">${esc(t.desc)}</div>` : ''}
          </div>
        `).join('');
      }

      function renderPodvigCountdown() {
        const box = document.getElementById('podvigCountdown');
        if (!box) return;
        const target = new Date('2027-05-08T00:00:00+03:00').getTime();
        const diff = target - Date.now();
        if (diff <= 0) {
          box.textContent = 'Дата открытия: 8 мая 2027 года';
          return;
        }
        const days = Math.floor(diff / 86400000);
        const hours = Math.floor((diff % 86400000) / 3600000);
        box.textContent = `До 8 мая 2027 года осталось: ${days} дн. ${hours} ч.`;
      }

      const stuBtn = document.getElementById('navStudentsBtn');
      if (stuBtn) {
        stuBtn.addEventListener('click', () => {
          showCustomTab('view-students', stuBtn);
          renderStudentsView();
        });
      }
      const podBtn = document.getElementById('navPodvigBtn');
      if (podBtn) {
        podBtn.addEventListener('click', () => {
          showCustomTab('view-podvig', podBtn);
          renderPodvigCountdown();
        });
      }

      // Clicking any other nav tab hides both new sections
      document.querySelectorAll('.nav-btn').forEach(btn => {
        if (btn.id === 'navStudentsBtn' || btn.id === 'navPodvigBtn' || btn.id === 'navMessengerBtn') return;
        btn.addEventListener('click', () => {
          const s1 = document.getElementById('view-students');
          const s2 = document.getElementById('view-podvig');
          if (s1) s1.classList.add('hidden');
          if (s2) s2.classList.add('hidden');
        });
      });

      // Quick jump buttons inside #view-students
      document.querySelectorAll('[data-stu-goto]').forEach(btn => {
        btn.addEventListener('click', () => {
          const tab = btn.dataset.stuGoto;
          const navTarget = document.querySelector(`.nav-btn[data-tab="${tab}"]`);
          if (navTarget) navTarget.click();
        });
      });

      renderPodvigCountdown();
    })();
;
/* --- Multi-page navigation & initial section activation --- */
(function () {
  const ROUTES = {
    overview: './index.html',
    memory: './memory.html',
    crafts: './crafts.html',
    future: './future.html',
    dialogue: './dialogue.html',
    messenger: './chat.html',
    students: './students.html',
    teachers: './teachers.html',
    podvig: './podvig.html'
  };
  const activeTab = window.KM_ACTIVE_TAB || 'overview';

  document.querySelectorAll('.nav-tabs .nav-btn[data-tab]').forEach(btn => {
    const tab = btn.dataset.tab;
    if (!ROUTES[tab]) return;
    btn.addEventListener('click', (e) => {
      if (tab === activeTab) return; // already on this page
      e.preventDefault();
      e.stopImmediatePropagation();
      window.location.href = ROUTES[tab];
    }, true);
  });

  function activateInitial() {
    if (activeTab === 'overview') return;
    const targetBtn = document.querySelector(`.nav-tabs .nav-btn[data-tab="${activeTab}"]`);
    if (targetBtn) targetBtn.click();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(activateInitial, 25));
  } else {
    setTimeout(activateInitial, 25);
  }
})();
;
/* --- KM THEME + PUBLIC POSTS PATCH --- */
(function () {
  const STORAGE_KEY = 'kozlov_michurinsk_archive_v4';
  const SESSION_KEY = 'km_current_user_id_v1';
  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const SUN_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
  const MOON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  // === 1. BULLETPROOF THEME TOGGLE (syncs BOTH body.dark and body.dark-theme) ===
  function applyUnifiedTheme(isDark) {
    document.body.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark-theme', isDark);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
    // Keep font zoom permanently off
    document.body.classList.remove('a11y-large', 'large-font');
    const btn = document.getElementById('themeToggleBtn');
    if (btn) btn.innerHTML = isDark ? SUN_SVG : MOON_SVG;
  }
  const _savedT = localStorage.getItem('kozlov_theme') || localStorage.getItem('km_theme_v1') || localStorage.getItem('ga_fast_chat_theme_v1') || 'light';
  const initialDark = (_savedT === 'dark');
  applyUnifiedTheme(initialDark);

  // duplicate themeBtn click listener removed (managed by kmThemeInit)

  // === 2. PUBLIC USER POSTS (ideas, crafts/recipes, memories, dialogues) WITH STRICT OWNERSHIP ===
  const CAT_LABELS = {
    ideas:     'Идея для города',
    crafts:    'Рецепт / ремесло',
    memories:  'Воспоминание',
    dialogues: 'Диалог поколений'
  };
  const CAT_COLORS = {
    ideas:     '#2563eb',
    crafts:    '#d97706',
    memories:  '#16a34a',
    dialogues: '#7c3aed'
  };

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function getSt() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) { return {}; }
  }
  function saveSt(st) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (_) {}
  }
  function getMe(st) {
    const users = Array.isArray(st.users) ? st.users : [];
    const uid = localStorage.getItem(SESSION_KEY) || '';
    if (uid) {
      const byId = users.find(u => String(u.id) === String(uid) || String(u.userId) === String(uid) || String(u.userCode) === String(uid));
      if (byId) return byId;
    }
    const em = (document.getElementById('profEmail')?.textContent || '').trim().toLowerCase();
    if (em && em !== '—') return users.find(u => String(u.email || '').toLowerCase() === em) || null;
    return null;
  }
  function isAdmin(u) {
    if (!u) return false;
    return ['admin', 'city_admin'].includes(String(u.role || '')) || ['admin', 'city_admin'].includes(String(u.verifyType || ''));
  }
  function isOwner(item, me) {
    if (!item || !me) return false;
    const myIds = [me.id, me.userId, me.userCode].filter(Boolean).map(x => String(x).toLowerCase());
    const itemIds = [item.authorId, item.ownerId, item.userId, item.createdById].filter(Boolean).map(x => String(x).toLowerCase());
    if (itemIds.some(id => myIds.includes(id))) return true;
    const myEmail = String(me.email || '').trim().toLowerCase();
    const itemEmail = String(item.authorEmail || '').trim().toLowerCase();
    if (myEmail && itemEmail && myEmail === itemEmail) return true;
    return false;
  }
  async function pullCloud() {
    try {
      const res = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY }
      });
      if (res.ok) {
        const rows = await res.json();
        if (rows && rows[0] && rows[0].data) {
          saveSt(rows[0].data);
          return rows[0].data;
        }
      }
    } catch (_) {}
    return getSt();
  }
  async function pushCloud(st) {
    saveSt(st);
    try {
      await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main`, {
        method: 'PATCH',
        headers: {
          'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY,
          'Content-Type': 'application/json', 'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ data: st, updated_at: new Date().toISOString() })
      });
    } catch (_) {}
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxW = 800;
          const scale = Math.min(1, maxW / img.width);
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function getPostText(item) {
    return String(item.text || item.desc || item.description || item.story || item.answer || item.content || ((item.before || item.after) ? [item.before ? 'Было: ' + item.before : '', item.after ? 'Станет: ' + item.after : ''].filter(Boolean).join('\n') : ''));
  }
  function getPostTitle(item) {
    return String(item.title || item.name || item.question || item.place || 'Публикация');
  }
  function getPostPhoto(item) {
    return String(item.photo || item.image || item.photoDataUrl || item.imgAfter || item.imgBefore || item.img || '');
  }
  function setPostPhoto(item, dataUrl) {
    item.photo = dataUrl;
    item.image = dataUrl;
    item.imgBefore = dataUrl;
    item.imgAfter = dataUrl;
  }

  // Inject clean CSS for Public Community Feed + Owner Action Buttons
  if (!document.getElementById('kmCommunityCss')) {
    const stEl = document.createElement('style');
    stEl.id = 'kmCommunityCss';
    stEl.textContent = `
      .km-pub-section { max-width: 1180px; margin: 22px auto 36px; padding: 0 16px; }
      .km-pub-card {
        background: var(--surface, #fff); color: var(--ink, #1e2420);
        border: 1px solid var(--border, rgba(0,0,0,0.14)); border-radius: 16px;
        padding: 18px 20px; box-shadow: 0 6px 24px rgba(0,0,0,0.06);
      }
      .km-pub-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 12px; margin-top: 14px; }
      .km-post-item {
        border: 1px solid var(--border, rgba(0,0,0,0.14)); border-radius: 12px;
        padding: 13px 14px; background: var(--surface, #fff); display: flex; flex-direction: column; gap: 8px;
      }
      .km-post-photo { width: 100%; max-height: 220px; object-fit: cover; border-radius: 9px; border: 1px solid var(--border, rgba(0,0,0,0.1)); cursor: pointer; }
      .km-post-text { font-size: 0.9rem; line-height: 1.52; white-space: pre-wrap; word-break: break-word; }
      .km-post-meta { font-size: 0.76rem; color: var(--ink-muted, #64748b); display: flex; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
      .km-post-actions { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 2px; padding-top: 8px; border-top: 1px dashed var(--border, rgba(0,0,0,0.12)); }
      .km-cat-pill { font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 99px; color: #fff; }
      .km-filter-row { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; align-items: center; }
      .km-modal-bg { position: fixed; inset: 0; z-index: 9998; background: rgba(10,14,12,0.72); display: flex; align-items: center; justify-content: center; padding: 14px; }
      .km-modal-bg.hidden { display: none !important; }
      .km-modal-box { width: 100%; max-width: 480px; max-height: 92vh; overflow-y: auto; background: var(--surface, #fff); color: var(--ink, #1e2420); border-radius: 16px; padding: 20px; border: 1px solid var(--border, rgba(0,0,0,0.14)); }
      body.dark .km-pub-card, body.dark .km-post-item, body.dark .km-modal-box,
      body.dark-theme .km-pub-card, body.dark-theme .km-post-item, body.dark-theme .km-modal-box {
        background: #17201b; color: #ecf2ee; border-color: rgba(236,242,238,0.16);
      }
    `;
    document.head.appendChild(stEl);
  }

  // Mount public feed inside <main> so ALL visitors immediately see full text of all ideas, recipes, memories, dialogues!
  const mainEl = document.querySelector('main');
  if (mainEl && !document.getElementById('kmPublicFeedSection')) {
    const sec = document.createElement('section');
    sec.id = 'kmPublicFeedSection';
    sec.className = 'km-pub-section';
    sec.innerHTML = `
      <div class="km-pub-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div>
            <h2 style="font-family:var(--font-serif,Georgia,serif); margin:0 0 3px; font-size:1.35rem;">Публикации пользователей</h2>
            <div style="font-size:0.84rem; color:var(--ink-muted,#64748b);">Все идеи, рецепты, воспоминания и диалоги видны всем участникам. Менять фото и удалять пост может только его автор (или администратор).</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="kmNewPostBtn">+ Предложить идею / рецепт</button>
        </div>
        <div class="km-filter-row" id="kmPubFilters">
          <button type="button" class="btn btn-primary btn-sm" data-km-cat="all">Все</button>
          <button type="button" class="btn btn-outline btn-sm" data-km-cat="ideas">Идеи</button>
          <button type="button" class="btn btn-outline btn-sm" data-km-cat="crafts">Рецепты и ремёсла</button>
          <button type="button" class="btn btn-outline btn-sm" data-km-cat="memories">Воспоминания</button>
          <button type="button" class="btn btn-outline btn-sm" data-km-cat="dialogues">Диалоги</button>
          <button type="button" class="btn btn-outline btn-sm" data-km-cat="mine">Мои публикации</button>
        </div>
        <div class="km-pub-grid" id="kmPubGrid"></div>
      </div>
    `;
    mainEl.appendChild(sec);
  }

  // Modal for Create / Edit Post
  if (!document.getElementById('kmPostModal')) {
    const m = document.createElement('div');
    m.id = 'kmPostModal';
    m.className = 'km-modal-bg hidden';
    m.innerHTML = `
      <div class="km-modal-box">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 id="kmPostModalTitle" style="margin:0; font-family:var(--font-serif,Georgia,serif);">Новая публикация</h3>
          <button type="button" class="btn btn-outline btn-sm" id="kmPostModalClose">✕</button>
        </div>
        <div style="display:grid; gap:9px;">
          <div>
            <label style="font-size:0.8rem; font-weight:700; display:block; margin-bottom:3px;">Категория</label>
            <select id="kmPostCat" style="width:100%; padding:8px; border-radius:8px; border:1px solid var(--border,#ccc); background:var(--surface,#fff); color:var(--ink,#111);">
              <option value="ideas">Идея для города</option>
              <option value="crafts">Рецепт / ремесло</option>
              <option value="memories">Воспоминание</option>
              <option value="dialogues">Диалог поколений</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem; font-weight:700; display:block; margin-bottom:3px;">Заголовок *</label>
            <input type="text" id="kmPostTitleInput" placeholder="Например: Семейный рецепт яблочного пирога" style="width:100%; padding:8px; border-radius:8px; border:1px solid var(--border,#ccc); background:var(--surface,#fff); color:var(--ink,#111);" />
          </div>
          <div>
            <label style="font-size:0.8rem; font-weight:700; display:block; margin-bottom:3px;">Полный текст публикации *</label>
            <textarea id="kmPostTextInput" rows="5" placeholder="Опишите вашу идею, рецепт или историю подробно — этот текст увидят все..." style="width:100%; padding:8px; border-radius:8px; border:1px solid var(--border,#ccc); background:var(--surface,#fff); color:var(--ink,#111);"></textarea>
          </div>
          <div>
            <label style="font-size:0.8rem; font-weight:700; display:block; margin-bottom:3px;">Фотография (необязательно)</label>
            <input type="file" id="kmPostPhotoInput" accept="image/*" style="font-size:0.82rem;" />
            <div id="kmPostPhotoPreviewWrap" class="hidden" style="margin-top:6px;">
              <img id="kmPostPhotoPreview" src="" alt="Предпросмотр" style="max-height:140px; border-radius:8px; display:block; margin-bottom:4px;" />
              <button type="button" class="btn btn-outline btn-sm" id="kmPostPhotoClearBtn">Убрать фото</button>
            </div>
          </div>
          <div id="kmPostErr" style="color:#dc2626; font-size:0.82rem; display:none;"></div>
          <button type="button" class="btn btn-primary" id="kmPostSaveBtn">Опубликовать</button>
        </div>
      </div>
    `;
    document.body.appendChild(m);
  }

  let activeCat = 'all';
  let editingRef = null; // { cat, id } or null
  let tempPhoto = '';

  const pageTab = window.KM_ACTIVE_TAB || 'overview';
  if (pageTab === 'crafts') activeCat = 'crafts';
  if (pageTab === 'future') activeCat = 'ideas';
  if (pageTab === 'dialogue') activeCat = 'dialogues';
  if (pageTab === 'memory') activeCat = 'memories';

  function updateFilterButtons() {
    document.querySelectorAll('#kmPubFilters [data-km-cat]').forEach(btn => {
      const on = btn.dataset.kmCat === activeCat;
      btn.classList.toggle('btn-primary', on);
      btn.classList.toggle('btn-outline', !on);
    });
  }

  function renderPublicFeed() {
    const grid = document.getElementById('kmPubGrid');
    if (!grid) return;
    updateFilterButtons();
    const st = getSt();
    const me = getMe(st);
    const admin = isAdmin(me);

    const cats = ['ideas', 'crafts', 'memories', 'dialogues'];
    let all = [];
    cats.forEach(cat => {
      const arr = Array.isArray(st[cat]) ? st[cat] : [];
      arr.forEach((item, idx) => {
        if (!item) return;
        const id = String(item.id || `${cat}_${idx}`);
        all.push({ cat, id, idx, item, ts: Number(item.createdAt || item.date || 0) });
      });
    });

    all = all.filter(entry => {
      if (activeCat === 'mine') return me && isOwner(entry.item, me);
      if (activeCat !== 'all') return entry.cat === activeCat;
      return true;
    });
    all.sort((a, b) => b.ts - a.ts);

    if (!all.length) {
      grid.innerHTML = `<div style="font-size:0.88rem; color:var(--ink-muted,#64748b); padding:8px 0;">${activeCat === 'mine' ? 'У вас пока нет опубликованных постов.' : 'В этой категории пока нет публикаций — будьте первым!'}</div>`;
      return;
    }

    grid.innerHTML = all.map(({ cat, id, item }) => {
      const title = getPostTitle(item);
      const text = getPostText(item);
      const photo = getPostPhoto(item);
      const authorUser = (typeof window._kmFindUserForPost === 'function') ? window._kmFindUserForPost(item, st.users) : null;
      const author = authorUser && typeof window._kmRealUserName === 'function'
        ? window._kmRealUserName(authorUser)
        : String(item.author || item.authorName || item.ownerName || 'Участник');
      const authorAva = authorUser && typeof window._kmGetUserAvatar === 'function' ? window._kmGetUserAvatar(authorUser) : '';
      const authorCheck = authorUser && typeof window._kmCheckBadgeHtml === 'function' ? window._kmCheckBadgeHtml(authorUser) : '';
      const isApproved = item.adminApproved === true || item.modStatus === 'approved';
      const approvalLine = isApproved
        ? '<div style="font-size:0.72rem; color:#15803d; font-weight:600; margin-top:4px;">Пост подтверждён администрацией</div>'
        : '<div style="font-size:0.72rem; color:#b45309; opacity:0.9; margin-top:4px;">Не подтверждено администрацией</div>';
      const canManage = isOwner(item, me) || admin;
      const color = CAT_COLORS[cat] || '#1f5c41';
      return `
        <article class="km-post-item">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <strong style="font-size:0.98rem;">${esc(title)}</strong>
            <span class="km-cat-pill" style="background:${color};">${esc(CAT_LABELS[cat] || cat)}</span>
          </div>
          ${photo ? `<img class="km-post-photo" src="${esc(photo)}" alt="${esc(title)}" onclick="window.open(this.src,'_blank')" />` : ''}
          <div class="km-post-text">${esc(text || 'Текст отсутствует.')}</div>
          <div class="km-post-meta" style="align-items:center;">
            <span style="display:inline-flex;align-items:center;gap:6px;">
              ${authorAva ? `<img src="${esc(authorAva)}" alt="" style="width:20px;height:20px;border-radius:50%;object-fit:cover;flex-shrink:0;" />` : ''}
              <span>${esc(author)}${authorCheck}</span>
            </span>
            ${item.year ? `<span>${esc(item.year)}</span>` : ''}
          </div>
          ${approvalLine}
          ${canManage ? `
            <div class="km-post-actions">
              <button type="button" class="btn btn-outline btn-sm" data-km-act="edit" data-km-cat="${cat}" data-km-id="${esc(id)}">Редактировать / фото</button>
              <button type="button" class="btn btn-outline btn-sm" data-km-act="del" data-km-cat="${cat}" data-km-id="${esc(id)}" style="color:#dc2626; border-color:#dc2626;">Удалить</button>
            </div>
          ` : ''}
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-km-act]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const act = btn.dataset.kmAct;
        const cat = btn.dataset.kmCat;
        const id = btn.dataset.kmId;
        const st2 = getSt();
        const me2 = getMe(st2);
        const arr = Array.isArray(st2[cat]) ? st2[cat] : [];
        const i = arr.findIndex((x, idx) => String((x && x.id) || `${cat}_${idx}`) === id);
        if (i === -1) return;
        const target = arr[i];

        // Strict ownership check (only author or admin!)
        if (!isOwner(target, me2) && !isAdmin(me2)) {
          alert('Изменять или удалять эту публикацию может только её автор или администратор.');
          return;
        }
        if (act === 'del') {
          if (!confirm('Удалить эту публикацию?')) return;
          arr.splice(i, 1);
          st2[cat] = arr;
          await pushCloud(st2);
          renderPublicFeed();
        } else if (act === 'edit') {
          openPostModal({ cat, id, item: target });
        }
      });
    });
  }

  function openPostModal(editData) {
    const modal = document.getElementById('kmPostModal');
    const st = getSt();
    const me = getMe(st);
    if (!me) {
      alert('Войдите в аккаунт (кнопка «Личный кабинет» вверху), чтобы публиковать или редактировать записи.');
      return;
    }
    const catSel = document.getElementById('kmPostCat');
    const titleIn = document.getElementById('kmPostTitleInput');
    const textIn = document.getElementById('kmPostTextInput');
    const prevWrap = document.getElementById('kmPostPhotoPreviewWrap');
    const prevImg = document.getElementById('kmPostPhotoPreview');
    const err = document.getElementById('kmPostErr');
    err.style.display = 'none';
    document.getElementById('kmPostPhotoInput').value = '';

    if (editData) {
      editingRef = { cat: editData.cat, id: editData.id };
      document.getElementById('kmPostModalTitle').textContent = 'Редактировать публикацию';
      catSel.value = editData.cat;
      catSel.disabled = true;
      titleIn.value = getPostTitle(editData.item);
      textIn.value = getPostText(editData.item);
      tempPhoto = getPostPhoto(editData.item);
    } else {
      editingRef = null;
      document.getElementById('kmPostModalTitle').textContent = 'Новая публикация';
      catSel.value = (activeCat !== 'all' && activeCat !== 'mine') ? activeCat : 'ideas';
      catSel.disabled = false;
      titleIn.value = '';
      textIn.value = '';
      tempPhoto = '';
    }
    if (tempPhoto) {
      prevImg.src = tempPhoto;
      prevWrap.classList.remove('hidden');
    } else {
      prevWrap.classList.add('hidden');
    }
    modal.classList.remove('hidden');
  }

  document.getElementById('kmNewPostBtn')?.addEventListener('click', () => openPostModal(null));
  document.getElementById('kmPostModalClose')?.addEventListener('click', () => document.getElementById('kmPostModal').classList.add('hidden'));
  document.getElementById('kmPostModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'kmPostModal') e.currentTarget.classList.add('hidden');
  });
  document.getElementById('kmPostPhotoClearBtn')?.addEventListener('click', () => {
    tempPhoto = '';
    document.getElementById('kmPostPhotoPreviewWrap').classList.add('hidden');
    document.getElementById('kmPostPhotoInput').value = '';
  });
  document.getElementById('kmPostPhotoInput')?.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      tempPhoto = await compressImage(file);
      document.getElementById('kmPostPhotoPreview').src = tempPhoto;
      document.getElementById('kmPostPhotoPreviewWrap').classList.remove('hidden');
    } catch (_) {}
  });
  document.getElementById('kmPostSaveBtn')?.addEventListener('click', async () => {
    const st = getSt();
    const me = getMe(st);
    const err = document.getElementById('kmPostErr');
    if (!me) { err.textContent = 'Сначала войдите в аккаунт.'; err.style.display = 'block'; return; }
    const cat = document.getElementById('kmPostCat').value || 'ideas';
    const title = document.getElementById('kmPostTitleInput').value.trim();
    const text = document.getElementById('kmPostTextInput').value.trim();
    if (!title || !text) { err.textContent = 'Заполните заголовок и текст.'; err.style.display = 'block'; return; }

    if (!Array.isArray(st[cat])) st[cat] = [];
    if (editingRef) {
      const i = st[cat].findIndex((x, idx) => String((x && x.id) || `${cat}_${idx}`) === editingRef.id);
      if (i === -1) return;
      const target = st[cat][i];
      if (!isOwner(target, me) && !isAdmin(me)) {
        err.textContent = 'Нет прав на редактирование чужой публикации.';
        err.style.display = 'block';
        return;
      }
      target.title = title;
      target.name = title;
      target.text = text;
      target.desc = text;
      if (cat === 'ideas') { target.before = text; target.after = text; }
      if (cat === 'memories') { target.story = text; }
      if (cat === 'dialogues') { target.answer = text; }
      setPostPhoto(target, tempPhoto);
      target.updatedAt = Date.now();
    } else {
      const uid = String(me.id || me.userId || me.userCode || '');
      const obj = {
        id: `${cat}_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
        title, name: title, text, desc: text,
        before: cat === 'ideas' ? text : undefined,
        after: cat === 'ideas' ? text : undefined,
        story: cat === 'memories' ? text : undefined,
        answer: cat === 'dialogues' ? text : undefined,
        votes: cat === 'ideas' ? 1 : undefined,
        photo: tempPhoto, image: tempPhoto,
        imgBefore: cat === 'ideas' ? tempPhoto : undefined,
        imgAfter: cat === 'ideas' ? tempPhoto : undefined,
        author: String(me.fio || me.name || me.userCode || 'Участник'),
        authorId: uid,
        authorEmail: String(me.email || ''),
        adminApproved: false,
        modStatus: 'pending',
        createdAt: Date.now()
      };
      st[cat].unshift(obj);
    }
    document.getElementById('kmPostModal').classList.add('hidden');
    await pushCloud(st);
    renderPublicFeed();
  });

  document.querySelectorAll('#kmPubFilters [data-km-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.kmCat || 'all';
      renderPublicFeed();
    });
  });

  renderPublicFeed();
  pullCloud().then(() => renderPublicFeed());
  window._kmRenderPublicFeed = renderPublicFeed;
})();
;
/* --- KM AVATARS + CHECKMARKS + POST APPROVAL --- */
(function () {
  const STORAGE_KEY = 'kozlov_michurinsk_archive_v4';
  const AVA_CACHE_KEY = 'km_user_avatars_v1';
  const SESSION_KEY = 'km_current_user_id_v1';
  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';

  const CHECK_COLORS = {
    admin: '#2563eb',      // синяя галочка
    city_admin: '#dc2626', // красная галочка
    teacher: '#16a34a',    // зелёная галочка
    user: '#6b7280'        // серая галочка
  };
  const CHECK_TITLES = {
    admin: 'Администратор (подтверждён)',
    city_admin: 'Администратор города (подтверждён)',
    teacher: 'Преподаватель (подтверждён)',
    user: 'Подтверждённый пользователь'
  };

  function getSt() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) { return {}; } }
  function saveSt(st) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (_) {} }
  function getAvaCache() { try { return JSON.parse(localStorage.getItem(AVA_CACHE_KEY) || '{}'); } catch (_) { return {}; } }
  function saveAvaCache(c) { try { localStorage.setItem(AVA_CACHE_KEY, JSON.stringify(c)); } catch (_) {} }

  function realUserName(u) {
    if (!u) return 'Участник';
    return String(u.fio || u.fullName || u.name || u.displayName || u.username || u.email || 'Участник').trim();
  }
  function getUserKeys(u) {
    if (!u) return [];
    return [u.id, u.userId, u.userCode, u.email].filter(Boolean).map(x => String(x).trim().toLowerCase());
  }
  function getUserAvatar(u) {
    if (!u) return '';
    if (typeof window.KM_GET_STATUS_AVATAR === 'function') {
      const sa = window.KM_GET_STATUS_AVATAR(u);
      if (sa) return sa;
    }
    const direct = u.avatar || u.avatarDataUrl || u.photo || u.photoUrl || '';
    if (direct) return String(direct);
    const cache = getAvaCache();
    for (const k of getUserKeys(u)) {
      if (cache[k]) return String(cache[k]);
    }
    return '';
  }
  function persistUserAvatar(u, dataUrl) {
    if (!u) return;
    u.avatar = dataUrl;
    u.avatarDataUrl = dataUrl;
    u.photo = dataUrl;
    const cache = getAvaCache();
    getUserKeys(u).forEach(k => {
      if (dataUrl) cache[k] = dataUrl;
      else delete cache[k];
    });
    saveAvaCache(cache);
  }

  function getVerifyRole(u) {
    if (!u) return '';
    const vt = String(u.verifyType || '').trim().toLowerCase();
    const r = String(u.role || '').trim().toLowerCase();
    if (String(u.userId || u.userCode || '') === 'GA-ADMIN') return 'admin';
    if (['admin', 'city_admin', 'teacher', 'user'].includes(vt)) return vt;
    if (['admin', 'city_admin', 'teacher'].includes(r)) return r;
    if (u.verifiedUser === true || u.adminVerified === true) return 'user';
    return '';
  }

  function checkBadgeHtml(u) {
    const vr = getVerifyRole(u);
    if (!vr) return '';
    const color = CHECK_COLORS[vr] || '#6b7280';
    const title = CHECK_TITLES[vr] || 'Подтверждён';
    return `<span class="km-vcheck" title="${title}" style="display:inline-flex;align-items:center;vertical-align:middle;margin-left:4px;"><svg width="15" height="15" viewBox="0 0 24 24" fill="${color}" aria-label="${title}"><circle cx="12" cy="12" r="10"/><path d="M8 12.5l2.7 2.7L16.5 9.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  }

  function findUserForPost(item, users) {
    if (!item || !Array.isArray(users)) return null;
    const ids = [item.authorId, item.ownerId, item.userId, item.createdBy].filter(Boolean).map(x => String(x).trim().toLowerCase());
    const email = String(item.authorEmail || '').trim().toLowerCase();
    const name = String(item.author || item.authorName || '').trim().toLowerCase();
    return users.find(u => {
      const uKeys = getUserKeys(u);
      if (ids.some(id => uKeys.includes(id))) return true;
      if (email && String(u.email || '').trim().toLowerCase() === email) return true;
      if (name && realUserName(u).toLowerCase() === name) return true;
      return false;
    }) || null;
  }

  function getMe(st) {
    const users = Array.isArray(st.users) ? st.users : [];
    const uid = localStorage.getItem(SESSION_KEY) || '';
    if (uid) {
      const byId = users.find(u => String(u.id) === String(uid) || String(u.userId) === String(uid) || String(u.userCode) === String(uid));
      if (byId) return byId;
    }
    const em = (document.getElementById('profEmail')?.textContent || '').trim().toLowerCase();
    if (em && em !== '—') return users.find(u => String(u.email || '').trim().toLowerCase() === em) || null;
    return null;
  }

  async function pushCloud(st) {
    saveSt(st);
    try {
      await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main`, {
        method: 'PATCH',
        headers: {
          'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY,
          'Content-Type': 'application/json', 'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ data: st, updated_at: new Date().toISOString() })
      });
    } catch (_) {}
  }

  function compressAvatar(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxS = 256;
          const scale = Math.min(1, maxS / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function syncProfileAvatarAndBadge() {
    const st = getSt();
    const me = getMe(st);
    if (!me) return;
    const ava = getUserAvatar(me);
    // Keep avatar persisted inside state.users if recovered from local cache (NEVER persist temporary ban/freeze avatar!)
    const isTempStatusAva = (typeof window.KM_GET_STATUS_AVATAR === 'function') && !!window.KM_GET_STATUS_AVATAR(me);
    if (ava && !isTempStatusAva && !me.avatar) {
      me.avatar = ava;
      me.avatarDataUrl = ava;
      me.photo = ava;
      saveSt(st);
    }
    // Render avatar inside #profAvatarWrap
    const wrap = document.getElementById('profAvatarWrap');
    if (wrap && ava) {
      wrap.innerHTML = `<img src="${ava}" alt="Фото профиля" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:2px solid var(--border,#ccc);" />`;
    }
    // Render real name + colored checkmark inside #profFio
    const fioEl = document.getElementById('profFio');
    if (fioEl) {
      const nm = realUserName(me);
      fioEl.innerHTML = nm.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) + checkBadgeHtml(me);
    }
    if (typeof window._syncHeaderAvatar === 'function') {
      try { window._syncHeaderAvatar(); } catch (_) {}
    }
  }

  // Intercept avatar upload so it saves permanently across localStorage + Supabase + avatar cache
  const avaInput = document.getElementById('profAvatarInput');
  if (avaInput) {
    avaInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await compressAvatar(file);
        const st = getSt();
        const me = getMe(st);
        if (!me) return;
        persistUserAvatar(me, dataUrl);
        await pushCloud(st);
        syncProfileAvatarAndBadge();
        if (typeof window._kmRenderPublicFeed === 'function') window._kmRenderPublicFeed();
      } catch (_) {}
    });
  }
  const avaDel = document.getElementById('profAvatarDelBtn');
  if (avaDel) {
    avaDel.addEventListener('click', async () => {
      const st = getSt();
      const me = getMe(st);
      if (!me) return;
      persistUserAvatar(me, '');
      await pushCloud(st);
      syncProfileAvatarAndBadge();
    });
  }

  // Expose helpers globally
  window._kmRealUserName = realUserName;
  window._kmGetUserAvatar = getUserAvatar;
  window._kmCheckBadgeHtml = checkBadgeHtml;
  window._kmFindUserForPost = findUserForPost;
  window._kmSyncProfileVisuals = syncProfileAvatarAndBadge;

  // Observe profile modal opening to refresh avatar & checkmark
  const authModal = document.getElementById('authModal');
  if (authModal) {
    new MutationObserver(() => {
      if (!authModal.classList.contains('hidden')) setTimeout(syncProfileAvatarAndBadge, 90);
    }).observe(authModal, { attributes: true, attributeFilter: ['class'] });
  }
  setTimeout(syncProfileAvatarAndBadge, 300);
})();
;
(function () {
  if (/\/profile\.html/i.test(location.pathname)) return;
  const delBtn = document.getElementById('profAvatarDelBtn');
  const photoRow = delBtn && delBtn.parentElement;
  const existing = document.getElementById('kmOpenFullProfileLink');
  if (photoRow) {
    photoRow.style.justifyContent = 'center';
    if (existing) {
      if (existing.parentElement !== photoRow) photoRow.appendChild(existing);
    } else {
      const a = document.createElement('a');
      a.id = 'kmOpenFullProfileLink';
      a.href = './profile.html';
      a.className = 'btn btn-primary btn-sm';
      a.style.textDecoration = 'none';
      a.textContent = 'Личный кабинет';
      photoRow.appendChild(a);
    }
  }
})();


/* === KM_GUEST_READONLY_GUARD_V66 === */
(function() {
  function kmIsUserLoggedIn() {
    try {
      if (typeof getCurrentUser === 'function' && getCurrentUser()) return true;
      const uid = localStorage.getItem('km_current_user_id_v1') || localStorage.getItem('km_session_phone_v1') || localStorage.getItem('km_session_email_v1');
      if (uid && uid.trim()) return true;
      const raw = localStorage.getItem('kozlov_michurinsk_archive_v4');
      if (raw) {
        const st = JSON.parse(raw);
        if (st && (st.currentUserPhone || st.currentUserId)) return true;
      }
    } catch (_) {}
    return false;
  }

  function kmBlockGuest(e, msg) {
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    const text = msg || 'Это действие доступно только зарегистрированным пользователям. Войдите или создайте аккаунт.';
    try {
      if (typeof showToast === 'function') showToast(text);
      else alert(text);
      if (typeof openAuthModal === 'function') openAuthModal('register');
    } catch (_) {
      alert(text);
    }
    return false;
  }

  const RESTRICTED_IDS = new Set([
    'navMessengerBtn',
    'menuProfileBtn',
    'kmOpenFullProfileLink',
    'pickOnMapBtn',
    'toggleDragMarkersBtn',
    'famToggleFormBtn',
    'msgSendBtn',
    'tchTaskSaveBtn',
    'profVerifyBtn',
    'profAvatarDelBtn',
    'profSaveSettingsBtn',
    'profExportMyDataBtn',
    'verifyCertBtn',
    'commentSubmitBtn',
    'ideaSubmitBtn',
    'memSubmitBtn',
    'craftSubmitBtn',
    'dlgSubmitBtn'
  ]);

  const RESTRICTED_ATTRS = [
    'data-vote',
    'data-fav-id',
    'data-report-id',
    'data-del-comment',
    'data-delete-craft',
    'data-delete-dialogue',
    'data-delete-post',
    'data-del-post',
    'data-edit-photo',
    'data-edit-post'
  ];

  const ALLOWED_FORM_IDS = new Set([
    'loginForm',
    'registerForm',
    'regOtpForm',
    'loginOtpForm',
    'mapAddrSearchForm',
    'searchForm'
  ]);

  document.addEventListener('click', function(e) {
    if (kmIsUserLoggedIn()) return;
    const t = e.target;
    if (!t || !t.closest) return;

    // Never block interactions inside the login/register modal itself
    if (t.closest('#authModal, .auth-modal, #legalModal, .legal-modal')) return;
    // Never block theme toggle or login/register buttons or support mailto
    if (t.closest('#themeToggleBtn, #accountMenuBtn, #menuLoginBtn, #menuRegisterBtn, #openQrBtn, #openDonateBtn, a[href^="mailto:"]')) return;

    // Block going to chat.html
    const chatLink = t.closest('a[href*="chat.html"], #navMessengerBtn, [data-href*="chat.html"]');
    if (chatLink) {
      return kmBlockGuest(e, 'Чат доступен только зарегистрированным пользователям. Войдите или зарегистрируйтесь.');
    }

    // Block going to profile.html
    const profLink = t.closest('a[href*="profile.html"], #menuProfileBtn, #kmOpenFullProfileLink');
    if (profLink) {
      return kmBlockGuest(e, 'Личный кабинет доступен только зарегистрированным пользователям.');
    }

    // Block restricted buttons by ID
    const btn = t.closest('button, a');
    if (btn && btn.id && RESTRICTED_IDS.has(btn.id)) {
      return kmBlockGuest(e);
    }

    // Block action data-* buttons
    for (let i = 0; i < RESTRICTED_ATTRS.length; i++) {
      if (t.closest('[' + RESTRICTED_ATTRS[i] + ']')) {
        return kmBlockGuest(e);
      }
    }

    // Block file inputs outside auth modal
    if (t.closest('input[type="file"]')) {
      return kmBlockGuest(e, 'Загрузка файлов доступна только зарегистрированным пользователям.');
    }
  }, true);

  document.addEventListener('submit', function(e) {
    if (kmIsUserLoggedIn()) return;
    const form = e.target;
    if (!form) return;
    if (form.id && ALLOWED_FORM_IDS.has(form.id)) return;
    if (form.closest && form.closest('#authModal, .auth-modal')) return;
    return kmBlockGuest(e, 'Отправка форм доступна только зарегистрированным пользователям.');
  }, true);
})();


/* === KM_GLOBAL_MODAL_SCROLL_LOCK_V68 === */
(function() {
  function kmAnyModalVisible() {
    const nodes = document.querySelectorAll('.modal-backdrop, #authModal, #legalModal, #messengerModal');
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (!el.classList.contains('hidden')) {
        const st = window.getComputedStyle(el);
        if (st.display !== 'none' && st.visibility !== 'hidden' && Number(st.opacity || 1) > 0) {
          return true;
        }
      }
    }
    return false;
  }

  function kmSyncModalScrollLock() {
    const open = kmAnyModalVisible();
    document.documentElement.classList.toggle('km-modal-open', open);
    if (document.body) document.body.classList.toggle('km-modal-open', open);
  }

  const init = () => {
    if (!document.body) return;
    const mo = new MutationObserver(kmSyncModalScrollLock);
    mo.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] });
    kmSyncModalScrollLock();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // Prevent wheel/touch scrolling on dark backdrop outside modal card from scrolling page underneath
  const trap = function(e) {
    if (!kmAnyModalVisible()) return;
    const card = e.target && e.target.closest && e.target.closest('.modal-card, .modal');
    if (!card) {
      e.preventDefault();
    }
  };
  document.addEventListener('wheel', trap, { passive: false });
  document.addEventListener('touchmove', trap, { passive: false });
})();


/* === KM_V72_AVATAR_CORNER_OBSERVER === */
(function() {
  const COL = { admin: '#2563eb', city_admin: '#dc2626', teacher: '#16a34a', user: '#6b7280' };
  function vrOf(u) {
    if (!u) return '';
    const vt = String(u.verifyType || '').trim();
    const r = String(u.role || '').trim();
    if (['admin', 'city_admin', 'teacher', 'user'].includes(vt)) return vt;
    if (['admin', 'city_admin', 'teacher'].includes(r)) return r;
    if (u.verifiedUser === true || u.adminVerified === true) return 'user';
    return '';
  }
  function badgeEl(vr, isLg) {
    const sp = document.createElement('span');
    sp.className = 'km-ava-corner-check' + (isLg ? ' lg' : '');
    sp.style.background = COL[vr] || '#6b7280';
    const sz = isLg ? 13 : 9;
    sp.innerHTML = `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7.5"/></svg>`;
    return sp;
  }
  function syncHeroAvatarCheck() {
    try {
      const wrap = document.getElementById('profAvatarWrap');
      if (!wrap || typeof getCurrentUser !== 'function') return;
      const u = getCurrentUser();
      const old = wrap.querySelector('.km-ava-corner-check');
      if (old) old.remove();
      wrap.classList.add('km-ava-badge-wrap');
      const vr = vrOf(u);
      if (vr) wrap.appendChild(badgeEl(vr, true));
    } catch (_) {}
  }
  const run = () => {
    syncHeroAvatarCheck();
    setInterval(syncHeroAvatarCheck, 1200);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();


/* === KM_V76_VOVKA_AND_MAINTENANCE === */
(function() {
  function kmIsAdminViewer() {
    try {
      const u = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
      if (!u) return false;
      const id = String(u.userId || u.userCode || u.seqId || u.id || '').trim().toUpperCase();
      if (id.startsWith('GA-')) return true;
      const r = String(u.role || '').toLowerCase();
      const vt = String(u.verifyType || '').toLowerCase();
      return !id.startsWith('US-') && (['admin','city_admin','teacher'].includes(r) || ['admin','city_admin','teacher'].includes(vt));
    } catch (_) { return false; }
  }

  function kmCheckMaintenance() {
    if (typeof window._kmSiteGuardCheck === 'function') { window._kmSiteGuardCheck(); return; }
    try {
      const st = (typeof state === 'object' && state) ? state : JSON.parse(localStorage.getItem('kozlov_michurinsk_archive_v4') || '{}');
      const m = st && st.siteContent && st.siteContent.maintenance;
      const oldOv = document.getElementById('kmMaintOverlay');
      const oldBn = document.getElementById('kmMaintAdminBanner');
      if (!m || !m.enabled) {
        if (oldOv) oldOv.remove();
        if (oldBn) oldBn.remove();
        return;
      }
      if (kmIsAdminViewer()) {
        if (oldOv) oldOv.remove();
        if (!oldBn && document.body) {
          const bn = document.createElement('div');
          bn.id = 'kmMaintAdminBanner';
          bn.textContent = 'Режим техработ активен — обычные пользователи видят заглушку. Вы видите сайт как администратор.';
          document.body.appendChild(bn);
        }
        return;
      }
      if (oldBn) oldBn.remove();
      if (!oldOv && document.body) {
        const ov = document.createElement('div');
        ov.id = 'kmMaintOverlay';
        ov.innerHTML = '<div style="max-width:500px;padding:34px;border-radius:20px;border:1px solid var(--border,#cbd5e1);background:var(--surface,#fff);box-shadow:0 20px 50px rgba(0,0,0,0.14);">'
          + '<h2 style="margin:0 0 12px;font-family:var(--font-serif,serif);">Технические работы</h2>'
          + '<p style="margin:0;font-size:15px;line-height:1.55;opacity:.88;"></p>'
          + '</div>';
        ov.querySelector('p').textContent = m.message || 'На сайте проводятся технические работы. Скоро вернёмся!';
        document.body.appendChild(ov);
        document.documentElement.classList.add('km-modal-open');
      }
    } catch (_) {}
  }

  // Short in-memory cache for frequent Vovka answers (TTL 15 min)
  const vovkaCache = new Map();
  const VOVKA_CACHE_TTL = 15 * 60 * 1000;

  function getCachedVovka(key) {
    const entry = vovkaCache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.ts > VOVKA_CACHE_TTL) {
      vovkaCache.delete(key);
      return null;
    }
    return entry.val;
  }

  function setCachedVovka(key, val) {
    if (vovkaCache.size > 100) {
      const oldest = vovkaCache.keys().next().value;
      vovkaCache.delete(oldest);
    }
    vovkaCache.set(key, { ts: Date.now(), val });
  }

  const VOVKA_KB = [
    {
      keys: ['зельдин', 'владимир михайлович', 'свинарка и пастух', 'учитель танцев', 'театр армии', 'альдемаро', 'карнавальная ночь', '101 год'],
      title: 'Владимир Михайлович Зельдин (1915–2016)',
      text: 'Владимир Михайлович Зельдин родился 10 февраля 1915 года в Козлове (ныне Мичуринск) в семье музыканта. Всесоюзную славу ему принесла роль Мусаиба в фильме «Свинарка и пастух» (1941). Он снялся в картинах «Карнавальная ночь», «Дядя Ваня», «31 июня», «Десять негритят» и десятках других. Более 70 лет служил в Театре Российской Армии: спектакль «Учитель танцев» с его участием прошёл свыше тысячи раз. Народный артист СССР выходил на сцену даже после 100 лет и прожил 101 год.'
    },
    {
      keys: ['александр герасимов', 'мокрая терраса', 'после дождя', 'академия художеств', 'живопис', 'художник', 'усадьба герасимова'],
      title: 'Александр Михайлович Герасимов (1881–1963)',
      text: 'Александр Михайлович Герасимов родился 12 августа 1881 года в Козлове. Учился в Московском училище живописи, ваяния и зодчества у Коровина и Серова. Его визитной карточкой стала картина «После дождя» («Мокрая терраса», 1935), написанная в Мичуринске. Он был народным художником СССР и первым президентом Академии художеств СССР (1947–1957). Сегодня в городе работает Музей-усадьба А. М. Герасимова.'
    },
    {
      keys: ['сергей герасимов', 'пейзажист', 'герасимов сергей'],
      title: 'Сергей Васильевич Герасимов (1885–1964)',
      text: 'Выдающийся советский художник, пейзажист и портретист, народный художник СССР, тесно связанный с культурной историей Тамбовского края и Мичуринска. Его лирические пейзажи русской природы и иллюстрации вошли в золотой фонд отечественного искусства.'
    },
    {
      keys: ['мичурин', 'иван владимирович', 'селекционер', 'питомник', 'антоновка', 'славянка', 'бельфлёр', 'плодовод', 'садовод', '300 сортов'],
      title: 'Иван Владимирович Мичурин (1855–1935)',
      text: 'Выдающийся русский биолог и селекционер. Переехал в Козлов в 1872 году, основал знаменитый питомник на берегу Лесного Воронежа и вывел более 300 сортов плодовых и ягодных культур: «Антоновка шестисотграммовая», «Славянка», «Бельфлёр-китайка», «Ренет бергамотный», «Красное знамя», морозостойкие абрикосы, виноград и актинидию. В 1932 году, ещё при жизни учёного, Козлов был переименован в Мичуринск.'
    },
    {
      keys: ['крепость', 'козлов', '1635', 'биркин', 'спеснев', 'засечная черта', 'основан', 'история города', 'воевода', 'михаил фёдорович'],
      title: 'Город-крепость Козлов (1635–1932)',
      text: 'Козлов основан в 1635 году по указу царя Михаила Фёдоровича воеводами Иваном Биркиным и Михаилом Спесневым как укреплённая крепость Белгородской засечной черты на высоком берегу реки Лесной Воронеж для защиты южных рубежей России. Название связывают с урочищем Козлово. В XVIII–XIX веках стал крупным купеческим центром Черноземья, а в 1932 году получил имя Мичуринск.'
    },
    {
      keys: ['боголюбский собор', 'боголюбский', 'константин тон', 'главный храм', 'собор'],
      title: 'Боголюбский кафедральный собор',
      text: 'Величественный пятиглавый кафедральный собор Мичуринска, построенный в русско-византийском стиле по проекту знаменитого архитектора Константина Тона (автора Храма Христа Спасителя в Москве). Строился в 1848–1873 годах на средства купцов и горожан и стал главным архитектурным символом Козлова — Мичуринска.'
    },
    {
      keys: ['ильинская церковь', 'ильинский храм', 'самый старый храм', 'старинная церковь'],
      title: 'Ильинская церковь (1781)',
      text: 'Одна из старейших сохранившихся каменных построек Козлова — Мичуринска. Возведена в 1781 году в стиле барокко с высокой ярусной колокольней. Её силуэт украшает исторический центр города уже более двух столетий.'
    },
    {
      keys: ['троицкий монастырь', 'вознесенский', 'козловский монастырь', 'монастыр', 'православ'],
      title: 'Монастыри и храмы Козлова',
      text: 'В дореволюционном Козлове действовали знаменитый Козловский Троицкий мужской монастырь (основан в 1627 году) и Боголюбский женский монастырь. В городе также сохранились Покровская, Скорбященская церкви и другие памятники храмовой архитектуры XVIII–XIX веков.'
    },
    {
      keys: ['железная дорога', 'вокзал', 'рязанско-уральская', '1866', 'станция козлов', 'паровоз', 'поезд', 'локомотив'],
      title: 'Железная дорога и станция Козлов (1866)',
      text: 'В 1866 году через Козлов прошла Рязанско-Уральская железная дорога, превратившая город в крупнейший транспортный и хлеботорговый узел юга России. Станция «Козлов I» (ныне «Мичуринск-Уральский» и «Мичуринск-Воронежский») дала мощный толчок промышленности, росту населения и строительству купеческих особняков. Мичуринск и сегодня остаётся одним из главных железнодорожных узлов страны.'
    },
    {
      keys: ['наукоград', '2003', 'фнц', 'центр мичурина', 'генетика', 'биотехнолог', 'наука'],
      title: 'Статус Наукограда РФ (с 2003 года)',
      text: 'В 2003 году Мичуринск получил почётный статус Наукограда Российской Федерации — единственного в стране в сфере садоводства, агроэкологии, генетики и пищевых биотехнологий. Здесь работает Федеральный научный центр имени И. В. Мичурина, где создают новые сорта, технологии хранения плодов и продукты здорового питания.'
    },
    {
      keys: ['улица советская', 'московская', 'интернациональная', 'красноармейская', 'старые улицы', 'названия улиц', 'переименован'],
      title: 'Старые и современные названия улиц',
      text: 'Многие центральные улицы Мичуринска сохранили память о купеческом Козлове: Советская (бывшая Московская), Интернациональная (бывшая Монастырская), Революционная (бывшая Набережная), Липецкая (старый тракт на Липецк), Карла Маркса (бывшая Панская), Украинская (бывшая Старо-Купеческая). На «Карте памяти» можно сравнить старые и новые облик и имена улиц.'
    },
    {
      keys: ['купечеств', 'купцы', 'торгов', 'ярмарк', 'хлеб', 'ряды', 'гостиный двор', 'особняк'],
      title: 'Купеческий Козлов и торговые ряды',
      text: 'В XVIII–XIX веках Козлов славился как богатый хлеботорговый и купеческий город. Ежегодно здесь проходили крупные ярмарки, работали мукомольные мельницы, салотопенные и свечные заводы. Купцы жертвовали огромные средства на храмы, гимназии, больницы и благоустройство — их каменные особняки до сих пор украшают исторический центр Мичуринска.'
    },
    {
      keys: ['великая отечественная', 'вов', 'подвиг', '1941', '1945', 'войн', 'мемориал', 'площадь славы', 'герой советского союза', 'эвакогоспитал'],
      title: 'Козлов — Мичуринск в годы Великой Отечественной войны',
      text: 'В годы Великой Отечественной войны тысячи жителей Мичуринска ушли на фронт, многие стали Героями Советского Союза и кавалерами орденов Славы. В городе действовали крупные эвакогоспитали, оборонные мастерские и важнейший прифронтовой железнодорожный узел, через который шли эшелоны на Сталинградский и Воронежский фронты. Подробные истории фронтовиков и тружеников тыла собраны в разделе «Подвиг народа».'
    },
    {
      keys: ['драмтеатр', 'театр', 'драматический', 'спектакль', 'культура'],
      title: 'Мичуринский драматический театр',
      text: 'Мичуринский драматический театр — один из старейших театров Тамбовщины (история театральной традиции в Козлове ведётся с XIX века, современное здание построено в начале XX века). На его сцене выступали знаменитые актёры, и сегодня театр остаётся центром культурной жизни города.'
    },
    {
      keys: ['краеведческий музей', 'дом-музей', 'музеи', 'выставк', 'куда сходить', 'достопримечательн'],
      title: 'Музеи и достопримечательности Мичуринска',
      text: 'Главные места для прогулки и изучения истории: Боголюбский кафедральный собор, Ильинская церковь, Дом-музей И. В. Мичурина, Музей-усадьба А. М. Герасимова, Краеведческий музей, Мичуринский драматический театр, Основной питомник имени Мичурина, площадь Славы, исторические улицы Советская и Интернациональная, а также набережная реки Лесной Воронеж.'
    },
    {
      keys: ['лесной воронеж', 'река', 'природа', 'ландшафт', 'набережная', 'парк', 'экология'],
      title: 'Река Лесной Воронеж и природа края',
      text: 'Мичуринск раскинулся на берегах реки Лесной Воронеж (бассейн Дона). Вдоль реки тянутся пойменные луга, сады, дубравы и сосновые боры. Обновлённая набережная Лесного Воронежа — одно из любимых мест отдыха, прогулок и городских праздников.'
    },
    {
      keys: ['яблок', 'сорта яблонь', 'антоновка', 'бельфлёр', 'славянка', 'груша', 'вишня', 'актинидия', 'садоводство'],
      title: 'Знаменитые мичуринские сорта плодов',
      text: 'Среди самых знаменитых сортов И. В. Мичурина: яблони «Антоновка шестисотграммовая», «Славянка», «Бельфлёр-китайка», «Пепин шафранный», «Кандиль-китайка», груша «Бере зимняя Мичурина», вишня «Плодородная Мичурина», сливы «Ренклод колхозный», виноград «Русский конкорд», а также северные сорта абрикоса, черешни и актинидии.'
    },
    {
      keys: ['герб', 'флаг', 'символик', 'козёл', 'геральдика'],
      title: 'Герб и символика города',
      text: 'Исторический герб Козлова (утверждён в 1781 году) изображает белого козла в красном поле, символизирующего имя города-крепости и стойкость его жителей. Современный герб Мичуринска бережно соединяет историческую преемственность с образом плодородного наукограда.'
    },
    {
      keys: ['промышленность', 'завод', 'прогресс', 'мзп', 'машиностроение', 'эконом', 'предприяти'],
      title: 'Промышленность и экономика Мичуринска',
      text: 'Мичуринск — крупный промышленный центр Тамбовской области. Здесь развиты приборостроение (завод «Прогресс»), локомотиворемонтное и транспортное производство (МЛРЗ), пищевая и перерабатывающая промышленность, тепличные комплексы, а также наукоёмкое сельское хозяйство и биотехнологии.'
    },
    {
      keys: ['тамбовская область', 'тамбов', 'черноземье', 'география', 'население', 'климат', 'координат'],
      title: 'География и климат Мичуринска',
      text: 'Мичуринск расположен в северо-западной части Тамбовской области (Центральное Черноземье), примерно в 70 км от Тамбова и около 400 км от Москвы. Это второй по численности населения город области (около 90 тысяч жителей). Климат умеренно континентальный с плодородными чернозёмами, идеально подходящими для садоводства.'
    },
    {
      keys: ['ремесл', 'вышивка', 'кружево', 'гончар', 'дерево', 'кузнеч', 'мастер', 'промысл', 'рецепт', 'пирог', 'варенье'],
      title: 'Ремёсла, промыслы и гастрономия края',
      text: 'В Козлове — Мичуринске издавна славились плотничье и столярное дело, кузнечный промысел, гончарство, кружевоплетение и художественная вышивка, а также переработка плодов — домашнее варенье, пастила, сушёные яблоки, моченые антоновки и традиционная тамбовская выпечка. Все секреты мастеров собраны в разделе «Ремёсла и смыслы».'
    },
    {
      keys: ['день садовода', 'праздник', 'фестиваль', 'день города', 'традиции'],
      title: 'Праздники и культурные традиции',
      text: 'Визитная карточка города — всероссийский праздник «День садовода», ярмарки урожая, выставки цветов и плодов, а также День города Мичуринска. Летом и осенью на набережной и в историческом центре проходят концерты, экскурсии и народные гуляния.'
    },
    {
      keys: ['будущее', '2045', '2035', 'проект', 'идеи', 'развитие', 'конструктор будущего', 'капсула времени'],
      title: 'Образ города 2026–2045',
      text: 'В разделе «Конструктор будущего» жители предлагают идеи развития Мичуринска до 2045 года: благоустройство скверов и набережной, веломаршруты, цифровые экскурсии, сохранение старинных фасадов, молодёжные пространства и зелёные аллеи. Также работает «Капсула времени 2045», где можно оставить послание потомкам.'
    },
    {
      keys: ['автор', 'сухарев', 'стародубов', 'создал', 'разработ', 'кто сделал', 'о проекте', 'города-архивы', 'поддержк', 'почта', 'email', 'контакт'],
      title: 'Авторы и концепция проекта «Города-Архивы»',
      text: 'Цифровая платформа «Города-Архивы: Козлов — Мичуринск (2026–2045)» создана для сохранения живой памяти города, семейных историй, ремёсел и идей развития будущего. Автор проекта и главный разработчик — Сухарев Владислав Михайлович (поддержка: vladlovely0501@gmail.com). Разработчик и соавтор — Стародубов Андрей Никитович.'
    },
    {
      keys: ['раздел', 'функци', 'как пользоваться', 'возможност', 'значк', 'верифик', 'чат', 'друзь', 'обои', 'альбом', 'голосовые'],
      title: 'Возможности платформы «Города-Архивы»',
      text: 'На сайте доступны: интерактивная 3D-карта «Карта памяти» (эпохи 1635–2045, маршруты, аудиогид до 100 МБ), «Ремёсла и смыслы», «Конструктор будущего», «Диалог поколений», «Подвиг народа», кабинеты «Ученикам» и «Преподавателям» (классы, группы, журнал оценок по классам, рубрикатор с баллами), профили с друзьями, чёрным списком и 20 значками, а также чат в стиле Telegram (темы и обои, фотоальбомы до 10 фото, голосовые с ускорением 1×/1.5×/2×, закрепление и отключение уведомлений).'
    },
    {
      keys: ['учител', 'преподавател', 'ученик', 'класс', 'журнал', 'рубрикатор', 'код класса', 'тест'],
      title: 'Учебный центр (Ученикам и Преподавателям)',
      text: 'В разделах «Преподавателям» и «Ученикам» работают классы с кодами входа (KM-...), автоматические группы классов со списком участников, журнал оценок по каждому классу с расчётом пропусков и среднего балла, конструктор тестов, рубрикатор с баллами 0–3, карточки запоминания, таймер и колесо случайного ответа.'
    },
    {
      keys: ['россия', 'москва', 'санкт-петербург', 'петровская эпоха', 'российская империя', 'советский союз', 'ссср'],
      title: 'Контекст истории России',
      text: 'История Козлова — Мичуринска неразрывно связана с ключевыми эпохами России: укреплением южных рубежей при Михаиле Фёдоровиче (1635), расцветом купечества при Екатерине II (герб 1781 года), железнодорожным бумом XIX века (1866), научным прорывом XX века, Великой Отечественной войной и созданием наукоградов в XXI веке.'
    },
    {
      keys: ['помоги', 'черновик', 'доклад', 'сочинение', 'как написать', 'план', 'реферат', 'презентация'],
      title: 'Помощь с докладами и проектами',
      text: 'Я помогу составить план доклада или школьного проекта о Козлове — Мичуринске! Хорошая структура: 1) Введение (почему тема важна), 2) Историческая справка с точными датами, 3) Главные факты или биография, 4) Связь с сегодняшним Мичуринском, 5) Вывод и список источников (можно взять из «Карты памяти» и «Подвига народа»).'
    }
  ];

  function vovkaFallbackReply(raw) {
    const q = String(raw || '').toLowerCase().trim();
    const st = (typeof state === 'object' && state) ? state : {};
    const usersN = Array.isArray(st.users) ? st.users.length : 0;
    const memN = Array.isArray(st.memories) ? st.memories.length : 0;
    const ideasN = Array.isArray(st.ideas) ? st.ideas.length : 0;
    const craftsN = Array.isArray(st.crafts) ? st.crafts.length : 0;

    if (/^(привет|здравств|хай|ку|добрый|салют|йоу)/.test(q)) {
      return 'Привет! Я Вовка — ИИ-экскурсовод и энциклопедический помощник платформы «Города-Архивы: Козлов — Мичуринск». У меня большая база знаний: спрашивайте про Мичурина, Герасимова, Зельдина, крепость Козлов, храмы, железную дорогу, наукоград, старые улицы, сорта яблок, ремёсла, Великую Отечественную войну, науку, природу, учебный центр или попросите помочь с планом доклада!';
    }
    if (q.includes('статист') || q.includes('сколько участников') || q.includes('сколько меток')) {
      return `В базе проекта сейчас: участников — ${usersN}, меток памяти — ${memN}, идей будущего — ${ideasN}, ремёсел и рецептов — ${craftsN}.`;
    }
    if (q.includes('все') && (q.includes('геро') || q.includes('известн') || q.includes('люд') || q.includes('урожен'))) {
      return 'Главные имена Козлова — Мичуринска: селекционер И. В. Мичурин (1855–1935), живописец и первый президент Академии художеств СССР А. М. Герасимов (1881–1963), художник С. В. Герасимов (1885–1964), легендарный актёр В. М. Зельдин (1915–2016), а также воеводы Иван Биркин и Михаил Спеснев (основатели крепости Козлов в 1635 году). Спросите про любого из них!';
    }
    if (q.includes('что ты умеешь') || q.includes('что знаешь') || q.includes('темы')) {
      return 'Я знаю 28 подробных тем: основание Козлова (1635), И. В. Мичурин и его сорта, А. М. и С. В. Герасимовы, В. М. Зельдин, Боголюбский собор и Ильинская церковь, монастыри, железная дорога (1866), наукоград (2003), старые названия улиц, купечество и ярмарки, Великая Отечественная война, театр, музеи, река Лесной Воронеж, герб, промышленность, география, ремёсла и рецепты, праздники, будущее до 2045 года, учебный центр, авторы и функции платформы.';
    }

    // Weighted keyword matching across expanded encyclopedic KB
    const tokens = q.split(/[^а-яёa-z0-9-]+/).filter(t => t.length >= 3);
    const scored = [];
    for (const entry of VOVKA_KB) {
      let score = 0;
      for (const k of entry.keys) {
        if (q.includes(k)) score += (k.includes(' ') ? 5 : 3);
      }
      if (!score && tokens.length) {
        const hay = (entry.title + ' ' + entry.text).toLowerCase();
        for (const t of tokens) {
          if (hay.includes(t)) score += 1;
        }
      }
      if (score > 0) scored.push({ entry, score });
    }
    scored.sort((a, b) => b.score - a.score);
    if (scored.length === 1) return `${scored[0].entry.title}\n\n${scored[0].entry.text}`;
    if (scored.length > 1) return scored.slice(0, 2).map(s => `${s.entry.title}: ${s.entry.text}`).join('\n\n');

    return 'Я хорошо знаю 28 тем о Козлове (1635), Мичуринске (1932), великих земляках, храмах, железной дороге, сортах яблок, ремёслах, науке, войне, культуре и возможностях платформы. Попробуйте переформулировать вопрос или спросите: «Что ты знаешь?»';
  }

  function detectActiveEra() {
    try {
      const activeEraBtn = document.querySelector('[data-era].active, .era-btn.active, #eraSelect');
      if (activeEraBtn) {
        return activeEraBtn.value || activeEraBtn.dataset?.era || activeEraBtn.textContent?.trim() || '';
      }
    } catch (_) {}
    return '';
  }

  function collectPageDraftContext() {
    const val = (id) => {
      const el = document.getElementById(id);
      return el && typeof el.value === 'string' ? el.value.trim() : '';
    };
    const isVisible = (id) => {
      const el = document.getElementById(id);
      return !!(el && !el.classList.contains('hidden') && el.offsetParent !== null);
    };
    const drafts = [];
    const mem = { title: val('memTitle'), era: val('memEra'), year: val('memYear'), author: val('memAuthor'), lat: val('memLat'), lng: val('memLng'), desc: val('memDesc') };
    if (mem.title || mem.year || mem.desc) drafts.push({ section: 'Карта памяти', active: isVisible('view-memory'), fields: mem });
    const craft = { cat: val('craftCat'), title: val('craftTitle'), author: val('craftAuthor'), period: val('craftPeriod'), desc: val('craftDesc') };
    if (craft.title || craft.desc || craft.period) drafts.push({ section: 'Ремёсла и рецепты', active: isVisible('view-crafts'), fields: craft });
    const idea = { title: val('ideaTitle'), place: val('ideaPlace'), before: val('ideaBefore'), after: val('ideaAfter') };
    if (idea.title || idea.place || idea.before || idea.after) drafts.push({ section: 'Город будущего', active: isVisible('view-future'), fields: idea });
    const dlg = { tag: val('dlgTag'), group: val('dlgGroup'), title: val('dlgTitle'), author: val('dlgAuthor'), desc: val('dlgDesc') };
    if (dlg.title || dlg.desc || dlg.group) drafts.push({ section: 'Диалог поколений', active: isVisible('view-dialogue'), fields: dlg });
    if (!drafts.length) return null;
    drafts.sort((a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0));
    return drafts[0];
  }

  function applyVovkaFormFill(payload) {
    if (!payload || typeof payload !== 'object') return 0;
    const allowedIds = new Set([
      'memTitle', 'memEra', 'memYear', 'memAuthor', 'memLat', 'memLng', 'memDesc',
      'craftCat', 'craftTitle', 'craftAuthor', 'craftPeriod', 'craftDesc',
      'ideaTitle', 'ideaPlace', 'ideaBefore', 'ideaAfter',
      'dlgTag', 'dlgGroup', 'dlgTitle', 'dlgAuthor', 'dlgDesc'
    ]);
    let applied = 0;
    for (const [k, v] of Object.entries(payload)) {
      if (!allowedIds.has(k) || v === undefined || v === null) continue;
      const el = document.getElementById(k);
      if (!el) continue;
      const strVal = String(v).trim();
      if (!strVal) continue;
      if (el.tagName === 'SELECT') {
        const opt = Array.from(el.options).find(o => o.value === strVal || o.text.trim() === strVal);
        if (opt) { el.value = opt.value; applied++; }
      } else {
        el.value = strVal; applied++;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return applied;
  }

  function extractVovkaJson(rawText) {
    const m = String(rawText || '').match(/```json\s*([\s\S]*?)```/i);
    if (!m) return { cleanText: String(rawText || '').trim(), fillData: null };
    const cleanText = String(rawText || '').replace(m[0], '').trim();
    try { return { cleanText, fillData: JSON.parse(m[1].trim()) }; }
    catch (_) { return { cleanText, fillData: null }; }
  }

  const VOVKA_API_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co/functions/v1/vovka-chat';
  const VOVKA_ANON_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const vovkaHistory = [];
  const VOVKA_MAX_PROMPT_CHARS = 24000;
  const VOVKA_COOLDOWN_MS = 1800;
  let lastVovkaCallTs = 0;

  function buildVovkaPrompt(userText, draftObj) {
    const st = (typeof state === 'object' && state) ? state : {};
    const usersN = Array.isArray(st.users) ? st.users.length : 0;
    const memN = Array.isArray(st.memories) ? st.memories.length : 0;
    const ideasN = Array.isArray(st.ideas) ? st.ideas.length : 0;
    const craftsN = Array.isArray(st.crafts) ? st.crafts.length : 0;
    const activeEra = detectActiveEra();

    const systemContext = [
      'Ты — Вовка, цифровой ИИ-помощник, экскурсовод и редактор сайта «Города-Архивы: Козлов — Мичуринск (2026–2045)».',
      'Автор проекта и главный разработчик — Сухарев Владислав Михайлович (почта поддержки: vladlovely0501@gmail.com); разработчик и соавтор платформы — Стародубов Андрей Никитович.',
      'Энциклопедия Козлова — Мичуринска:',
      ...VOVKA_KB.map(e => `- ${e.title}: ${e.text}`),
      'Разделы: «Карта памяти» (memTitle, memEra: past|present|future, memYear, memAuthor, memLat, memLng, memDesc), «Ремёсла и рецепты» (craftCat, craftTitle, craftAuthor, craftPeriod, craftDesc), «Город будущего» (ideaTitle, ideaPlace, ideaBefore, ideaAfter), «Диалог поколений» (dlgTag, dlgGroup, dlgTitle, dlgAuthor, dlgDesc).',
      'При проверке черновика добавь в конце блок ```json ... ``` с улучшенными полями для автоподстановки.',
      activeEra ? `Активный слой времени на карте: ${activeEra}.` : '',
      `Статистика: участников — ${usersN}, меток — ${memN}, идей — ${ideasN}, ремёсел — ${craftsN}.`,
      'Отвечай на русском языке, живо и по делу.'
    ].filter(Boolean).join('\n');

    const draftBlock = draftObj ? `\n\n[ЧЕРНОВИК НА СТРАНИЦЕ — ${draftObj.section}]:\n${JSON.stringify(draftObj.fields, null, 2)}` : '';
    const recent = vovkaHistory.slice(-4).map((m) => `${m.role === 'user' ? 'Пользователь' : 'Вовка'}: ${m.text.slice(0, 240)}`).join('\n');
    const clippedUser = String(userText || '').slice(0, 1400);
    const full = recent
      ? `${systemContext}${draftBlock}\n\nДиалог:\n${recent}\nПользователь: ${clippedUser}\nВовка:`
      : `${systemContext}${draftBlock}\n\nПользователь: ${clippedUser}\nВовка:`;
    return full.slice(0, VOVKA_MAX_PROMPT_CHARS);
  }

  async function askVovkaAI(raw, draftObj) {
    const cacheKey = `${String(raw || '').toLowerCase().trim()}|${draftObj ? draftObj.section : ''}|${detectActiveEra()}`;
    const cached = getCachedVovka(cacheKey);
    if (cached) return cached;

    const now = Date.now();
    if (now - lastVovkaCallTs < VOVKA_COOLDOWN_MS) {
      await new Promise(r => setTimeout(r, VOVKA_COOLDOWN_MS - (now - lastVovkaCallTs)));
    }
    lastVovkaCallTs = Date.now();

    const prompt = buildVovkaPrompt(raw, draftObj);
    const res = await fetch(VOVKA_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': VOVKA_ANON_KEY, 'Authorization': 'Bearer ' + VOVKA_ANON_KEY },
      body: JSON.stringify({ prompt })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p?.text || '').join('').trim();
    if (!text) throw new Error('Empty Gemini response');
    setCachedVovka(cacheKey, text);
    return text;
  }

  function speakText(text) {
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || '').slice(0, 1200));
      utter.lang = 'ru-RU';
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  // Smart duplicate checker on memory & idea forms
  function initDuplicateGuard() {
    const checkList = (inputId, collectionKey, fieldKey, label) => {
      const inp = document.getElementById(inputId);
      if (!inp || inp.dataset.dupBound) return;
      inp.dataset.dupBound = '1';
      let hint = document.getElementById(inputId + 'DupHint');
      if (!hint) {
        hint = document.createElement('div');
        hint.id = inputId + 'DupHint';
        hint.className = 'vovka-dup-hint hidden';
        inp.insertAdjacentElement('afterend', hint);
      }
      const runCheck = () => {
        const q = (inp.value || '').trim().toLowerCase();
        if (q.length < 3) { hint.classList.add('hidden'); return; }
        const st = (typeof state === 'object' && state) ? state : {};
        const items = Array.isArray(st[collectionKey]) ? st[collectionKey] : [];
        const match = items.find(it => String(it?.[fieldKey] || it?.title || '').toLowerCase().includes(q));
        if (match) {
          hint.textContent = `⚠️ Похожая запись уже есть в разделе «${label}»: «${match.title || match[fieldKey]}»`;
          hint.classList.remove('hidden');
        } else {
          hint.classList.add('hidden');
        }
      };
      inp.addEventListener('input', runCheck);
      inp.addEventListener('blur', runCheck);
    };
    checkList('memTitle', 'memories', 'title', 'Карта памяти');
    checkList('ideaTitle', 'ideas', 'title', 'Город будущего');
  }

  // Admin JSON backup export button
  function initAdminBackupButton() {
    if (!/admin\.html/i.test(location.pathname)) return;
    if (document.getElementById('kmAdminBackupBtn')) return;
    const hdr = document.querySelector('.topbar, header, .admin-header') || document.body;
    const btn = document.createElement('button');
    btn.id = 'kmAdminBackupBtn';
    btn.type = 'button';
    btn.className = 'vovka-backup-btn';
    btn.textContent = '💾 Бэкап JSON';
    btn.title = 'Скачать резервную копию данных архива';
    btn.addEventListener('click', () => {
      const st = (typeof state === 'object' && state) ? state : JSON.parse(localStorage.getItem('kozlov_michurinsk_archive_v4') || '{}');
      const dump = {
        exportedAt: new Date().toISOString(),
        project: 'Города-Архивы: Козлов — Мичуринск',
        authors: ['Сухарев В. М.', 'Стародубов А. Н.'],
        support: 'gorodarhiv@mail.ru',
        memories: st.memories || [],
        crafts: st.crafts || [],
        ideas: st.ideas || [],
        dialogues: st.dialogues || []
      };
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `goroda-arhivy-backup-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    hdr.appendChild(btn);
  }

  // Cache refresh helper for GitHub Pages / Service Worker
  function initCacheRefreshButton() {
    const footerLinks = document.querySelector('.footer-links');
    if (!footerLinks || document.getElementById('kmRefreshCacheBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'kmRefreshCacheBtn';
    btn.type = 'button';
    btn.className = 'footer-link-btn';
    btn.textContent = 'Обновить кэш';
    btn.addEventListener('click', async () => {
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.update()));
        }
      } catch (_) {}
      location.reload();
    });
    footerLinks.appendChild(btn);
  }

  function openVovkaWithPrompt(userDisplayText, promptText, includeDraft) {
    const box = document.getElementById('vovkaBox');
    if (box && !box.classList.contains('open')) box.classList.add('open');
    if (typeof window._vovkaSend === 'function') {
      window._vovkaSend(userDisplayText, promptText, includeDraft);
    }
  }

  function injectGuideButtons() {
    const cards = document.querySelectorAll('.memory-card, [data-memory-id]');
    cards.forEach((card) => {
      if (card.querySelector('.vovka-guide-btn')) return;
      const title = (card.querySelector('h3, h4, .card-title, strong')?.textContent || 'точка на карте').trim();
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vovka-guide-btn';
      btn.textContent = '🧭 Спросить Вовку об этом месте';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openVovkaWithPrompt(
          `🧭 Экскурсия: «${title}»`,
          `Проведи короткую краеведческую экскурсию по точке «${title}» в Козлове — Мичуринске: исторический контекст, интересные факты и 2–3 соседние точки для прогулки.`,
          false
        );
      });
      card.appendChild(btn);
    });
  }

  function injectAdminModAssistant() {
    if (!/admin\.html/i.test(location.pathname)) return;
    const targets = document.querySelectorAll('#admPendingList .card, #moderationSection .card, .mod-card, [data-mod-item]');
    targets.forEach((el) => {
      if (el.querySelector('.vovka-mod-btn')) return;
      const text = (el.innerText || '').trim().slice(0, 1200);
      if (text.length < 20) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vovka-mod-btn';
      btn.textContent = '🛡 Проверить заявку Вовкой';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openVovkaWithPrompt(
          '🛡 Проверка заявки на модерации',
          `Проверь заявку перед публикацией на сайте «Города-Архивы»: отметь опечатки, несоответствие эпохи/даты, нехватку деталей и дай вердикт (одобрить / доработать).\n\nТекст заявки:\n${text}`,
          false
        );
      });
      el.appendChild(btn);
    });
  }

  function initDigestExport() {
    if (document.getElementById('vovkaDigestBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'vovkaDigestBtn';
    btn.type = 'button';
    btn.className = 'vovka-digest-btn';
    btn.style.display = 'none'; btn.textContent = '';
    btn.title = 'Скачать краеведческий дайджест / печатную версию раздела';
    btn.addEventListener('click', () => {
      const activeSection = document.querySelector('section:not(.hidden), main');
      const heading = (activeSection?.querySelector('h2, h1')?.textContent || document.title || 'Города-Архивы').trim();
      const cards = Array.from(document.querySelectorAll('.memory-card, .craft-card, .idea-card, .dialogue-card, .card')).slice(0, 12);
      const itemsHtml = cards.length
        ? cards.map(c => `<div style="border:1px solid #cbd5e1;border-radius:10px;padding:12px;margin-bottom:10px;page-break-inside:avoid;">${c.innerHTML}</div>`).join('')
        : `<p>${(activeSection?.innerText || '').slice(0, 3000)}</p>`;
      const w = window.open('', '_blank');
      if (!w) return;
      w.document.write(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Дайджест — ${heading}</title>
        <style>body{font-family:Georgia,serif;max-width:820px;margin:28px auto;color:#18201d;line-height:1.5;}h1{margin-bottom:4px;}button{display:none;}@media print{.no-print{display:none;}}</style></head><body>
        <div class="no-print" style="margin-bottom:16px;"><button onclick="window.print()" style="padding:8px 14px;font-size:14px;cursor:pointer;">Сохранить как PDF / Печать</button></div>
        <h1>Города-Архивы: Козлов — Мичуринск</h1>
        <div style="color:#5b665f;margin-bottom:16px;">Раздел: ${heading} · Авторы: В. М. Сухарев, А. Н. Стародубов · Почта: gorodarhiv@mail.ru</div>
        ${itemsHtml}
        </body></html>`);
      w.document.close();
    });
    document.body.appendChild(btn);
  }

  function initAboutModal() {
    if (document.getElementById('kmAboutModal')) return;
    const modal = document.createElement('div');
    modal.id = 'kmAboutModal';
    modal.className = 'km-about-modal hidden';
    modal.innerHTML = `
      <div class="km-about-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h2 style="margin:0;font-family:var(--font-serif,serif);">О проекте и методологии</h2>
          <button type="button" id="kmAboutClose" style="border:0;background:transparent;font-size:20px;cursor:pointer;">✕</button>
        </div>
        <p><strong>«Города-Архивы: Козлов — Мичуринск (2026–2045)»</strong> — цифровая краеведческая платформа, объединяющая 3D-карту памяти, семейные рукописи, ремёсла, городские инициативы и ИИ-помощника Вовку.</p>
        <p><strong>Автор проекта и главный разработчик:</strong> Сухарев Владислав Михайлович.<br><strong>Разработчик и соавтор платформы:</strong> Стародубов Андрей Никитович.</p>
        <p><strong>Контакты и поддержка:</strong> gorodarhiv@mail.ru</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
          <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('kmAboutModal').classList.add('hidden'); window.print();">Печать / PDF визитки</button>
          <a href="mailto:gorodarhiv@mail.ru" class="btn btn-outline btn-sm">Написать в поддержку</a>
        </div>
      </div>`;
    document.body.appendChild(modal);
    document.getElementById('kmAboutClose').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });

    const footerLinks = document.querySelector('.footer-links');
    if (footerLinks && !document.getElementById('openAboutBtn')) {
      const b = document.createElement('button');
      b.id = 'openAboutBtn';
      b.type = 'button';
      b.className = 'footer-link-btn';
      b.textContent = 'О проекте';
      b.addEventListener('click', () => modal.classList.remove('hidden'));
      footerLinks.prepend(b);
    }
  }

  function initVovka() {
    if (!document.body || document.getElementById('vovkaFab')) return;
    const fab = document.createElement('button');
    fab.id = 'vovkaFab';
    fab.type = 'button';
    fab.innerHTML = '<img src="vovka-ai-logo.png" alt="Вовка AI" class="vovka-fab-logo"><span>Вовка</span>';
    fab.title = 'Спросить ИИ-помощника Вовку';

    const box = document.createElement('div');
    box.id = 'vovkaBox';
    box.innerHTML = '<div class="vovka-hdr"><div class="vovka-hdr-title"><img src="vovka-ai-logo.png" alt="Вовка AI" class="vovka-hdr-logo"><strong>Вовка · ИИ-помощник</strong></div><button type="button" id="vovkaClose" style="border:0;background:transparent;color:#fff;font-size:18px;cursor:pointer;">✕</button></div>'
      + '<div class="vovka-msgs" id="vovkaMsgs"><div class="vovka-msg bot">Привет! Я Вовка — ИИ-помощник и экскурсовод сайта «Города-Архивы: Козлов — Мичуринск». Можно писать, проверять черновики, слушать ответы и диктовать голосом!</div></div>'
      + '<div class="vovka-quick"><button type="button" class="vovka-chip" id="vovkaCheckDraftBtn">✨ Проверить черновик</button><button type="button" class="vovka-chip" id="vovkaQuestBtn">🗺 Квесты</button><button type="button" class="vovka-chip" id="vovkaVoiceBtn">🎙 Голос</button></div>'
      + '<form class="vovka-form" id="vovkaForm"><input type="text" id="vovkaInput" placeholder="Вопрос или черновик..." autocomplete="off" /><button type="submit">→</button></form>';

    document.body.appendChild(fab);
    document.body.appendChild(box);

    function appendBotMessage(text, fillData) {
      const list = document.getElementById('vovkaMsgs');
      const bDiv = document.createElement('div');
      bDiv.className = 'vovka-msg bot';
      const txtSpan = document.createElement('div');
      txtSpan.textContent = text;
      bDiv.appendChild(txtSpan);

      const actions = document.createElement('div');
      actions.className = 'vovka-msg-actions';

      const ttsBtn = document.createElement('button');
      ttsBtn.type = 'button';
      ttsBtn.className = 'vovka-tts-btn';
      ttsBtn.textContent = '🔊 Озвучить';
      ttsBtn.addEventListener('click', () => speakText(text));
      actions.appendChild(ttsBtn);

      if (fillData && typeof fillData === 'object') {
        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.className = 'vovka-apply-btn';
        applyBtn.textContent = '✅ Подставить в форму';
        applyBtn.addEventListener('click', () => {
          const count = applyVovkaFormFill(fillData);
          applyBtn.textContent = count > 0 ? `✔ Подставлено: ${count}` : 'Откройте раздел';
          applyBtn.disabled = count > 0;
        });
        actions.appendChild(applyBtn);
      }

      bDiv.appendChild(actions);
      list.appendChild(bDiv);
      list.scrollTop = list.scrollHeight;
      return bDiv;
    }

    async function sendToVovka(userDisplayText, promptText, includeDraft) {
      const list = document.getElementById('vovkaMsgs');
      const uDiv = document.createElement('div'); uDiv.className = 'vovka-msg me'; uDiv.textContent = userDisplayText; list.appendChild(uDiv);
      const waitDiv = document.createElement('div'); waitDiv.className = 'vovka-msg bot'; waitDiv.textContent = 'Вовка думает...'; list.appendChild(waitDiv);
      list.scrollTop = list.scrollHeight;

      const draftObj = includeDraft ? collectPageDraftContext() : null;
      try {
        const rawReply = await askVovkaAI(promptText, draftObj);
        const { cleanText, fillData } = extractVovkaJson(rawReply);
        waitDiv.remove();
        const finalText = cleanText || rawReply;
        appendBotMessage(finalText, fillData);
        vovkaHistory.push({ role: 'user', text: userDisplayText }, { role: 'bot', text: finalText });
      } catch (_) {
        const fb = vovkaFallbackReply(promptText);
        waitDiv.remove();
        appendBotMessage(fb, null);
        vovkaHistory.push({ role: 'user', text: userDisplayText }, { role: 'bot', text: fb });
      }
    }

    window._vovkaSend = sendToVovka;

    fab.addEventListener('click', () => {
      if (typeof window._kmIsAllowedVovka === 'function' && !window._kmIsAllowedVovka()) { alert('Чат с ИИ-помощником Вовкой доступен только зарегистрированным пользователям.'); return; }
      box.classList.toggle('open');
      if (box.classList.contains('open')) document.getElementById('vovkaInput')?.focus();
    });
    document.getElementById('vovkaClose').addEventListener('click', () => box.classList.remove('open'));

    document.getElementById('vovkaCheckDraftBtn').addEventListener('click', () => {
      const draft = collectPageDraftContext();
      if (!draft) {
        sendToVovka('✨ Проверить черновик', 'Подскажи кратко, какие 4 раздела есть для публикаций и что подготовить для каждого.', false);
      } else {
        sendToVovka(`✨ Проверить черновик («${draft.section}»)`, `Проверь черновик для раздела «${draft.section}», исправь текст и дай JSON полей формы.`, true);
      }
    });

    document.getElementById('vovkaQuestBtn').addEventListener('click', () => {
      sendToVovka(
        '🗺 Маршруты и квесты',
        'Составь 3 интерактивных экскурсионных маршрута по Козлову — Мичуринску («Козлов купеческий», «Тропами И. В. Мичурина», «Культурный маршрут») с чек-листом точек и мини-вопросами.',
        false
      );
    });

    const voiceBtn = document.getElementById('vovkaVoiceBtn');
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec && voiceBtn) {
      const rec = new SpeechRec();
      rec.lang = 'ru-RU';
      rec.interimResults = false;
      voiceBtn.addEventListener('click', () => { voiceBtn.textContent = '🔴 Слушаю...'; rec.start(); });
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        voiceBtn.textContent = '🎙 Голос';
        if (transcript) sendToVovka(`🎙 ${transcript}`, transcript, true);
      };
      rec.onerror = () => { voiceBtn.textContent = '🎙 Голос'; };
      rec.onend = () => { voiceBtn.textContent = '🎙 Голос'; };
    } else if (voiceBtn) {
      voiceBtn.style.display = 'none';
    }

    document.getElementById('vovkaForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const inp = document.getElementById('vovkaInput');
      const val = (inp.value || '').trim();
      if (!val) return;
      inp.value = '';
      await sendToVovka(val, val, true);
    });
  }

  const start = () => {
    initVovka();
    /* digest removed */
    initAboutModal();
    initCacheRefreshButton();
    initAdminBackupButton();
    initDuplicateGuard();
    injectGuideButtons();
    injectAdminModAssistant();
    kmCheckMaintenance();
    setInterval(() => {
      kmCheckMaintenance();
      initDuplicateGuard();
      injectGuideButtons();
      injectAdminModAssistant();
    }, 3000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();


/* === v96: Пользовательские темы викторин, «Этот день в истории» и квест-маршруты === */
(function () {
  function getLiveSt() {
    try {
      if (typeof window._getArchiveState === 'function') {
        const s = window._getArchiveState();
        if (s && typeof s === 'object') return s;
      }
      return JSON.parse(localStorage.getItem('kozlov_michurinsk_archive_v4') || '{}');
    } catch (_) { return {}; }
  }

  function renderCustomQuizCards() {
    const grid = document.querySelector('.quiz-topics-grid, .quiz-grid');
    if (!grid || typeof window.KM_GET_QUIZ_TOPICS !== 'function') return;
    const defKeys = new Set(Object.keys(window.KM_DEFAULT_QUIZ_TOPICS || {}));
    const live = window.KM_GET_QUIZ_TOPICS(getLiveSt().siteContent || {});
    grid.querySelectorAll('.km-custom-quiz-card').forEach(el => el.remove());
    Object.keys(live).forEach(k => {
      if (defKeys.has(k)) return;
      const t = live[k];
      const card = document.createElement('div');
      card.className = 'quiz-topic-card km-custom-quiz-card';
      card.innerHTML = `<div class="qt-title">${(t.baseTitle || t.title).replace(/</g,'&lt;')}</div>`
        + `<div class="qt-desc" style="font-size:0.84rem;opacity:.8;margin:4px 0 8px;">Авторская викторина • ${t.questions.length} вопр.</div>`
        + `<button type="button" class="btn btn-primary btn-sm" onclick="window._openQuizModal && window._openQuizModal('${k.replace(/'/g,"\'")}')">Пройти тест</button>`;
      grid.appendChild(card);
    });
  }

  const HISTORY_EVENTS = [
    { md: '02-10', date: '10 февраля 1915', title: 'Родился Владимир Михайлович Зельдин', text: 'В Козлове родился будущий народный артист СССР, выходивший на сцену Театра Армии даже в 101 год.' },
    { md: '08-12', date: '12 августа 1881', title: 'Родился Александр Михайлович Герасимов', text: 'В купеческой семье Козлова родился будущий первый президент Академии художеств СССР и автор «Мокрой террасы».' },
    { md: '10-27', date: '27 октября 1855', title: 'Родился Иван Владимирович Мичурин', text: 'Выдающийся биолог-селекционер, подаривший миру свыше 300 сортов плодово-ягодных культур.' },
    { md: '11-04', date: '4 ноября 2003', title: 'Статус наукограда России', text: 'Мичуринск стал первым и единственным наукоградом Российской Федерации в сфере АПК.' },
    { md: '09-05', date: '5 сентября 1635', title: 'Основание крепости Козлов', text: 'По указу царя Михаила Фёдоровича на Белгородской черте заложили укреплённый форпост Козлов.' },
    { md: '12-30', date: 'Козлов — Мичуринск', title: 'Мост между эпохами (1635–2045)', text: 'Изучайте архивные снимки, сравнивайте «Было — Стало» и добавляйте свои истории на Карту памяти.' }
  ];

  function renderDayInHistory() {
    if (document.getElementById('kmDayHistoryCard')) return;
    const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (path !== 'index.html' && path !== '') return;
    const ba = document.getElementById('ovBaRange');
    const anchor = ba ? ba.closest('section, .card') : null;
    if (!anchor) return;
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const todayKey = `${mm}-${dd}`;
    const ev = HISTORY_EVENTS.find(e => e.md === todayKey)
      || HISTORY_EVENTS[now.getDate() % HISTORY_EVENTS.length];
    const card = document.createElement('div');
    card.id = 'kmDayHistoryCard';
    card.className = 'card';
    card.style.cssText = 'margin:16px 0;padding:16px 18px;border-left:4px solid var(--accent,#2f5d50);';
    card.innerHTML = `<div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--accent,#2f5d50);margin-bottom:4px;">Этот день в истории • ${ev.date}</div>`
      + `<div style="font-size:1.05rem;font-weight:800;margin-bottom:4px;">${ev.title}</div>`
      + `<div style="font-size:0.9rem;opacity:.88;line-height:1.45;">${ev.text}</div>`;
    anchor.insertAdjacentElement('afterend', card);
  }

  function renderQuestRoutes() {
    if (document.getElementById('kmQuestCard')) return;
    const path = (location.pathname.split('/').pop() || '').toLowerCase();
    if (path !== 'memory.html') return;
    const mapWrap = document.querySelector('#map, .map-container');
    if (!mapWrap) return;
    const QKEY = 'km_quest_done_v1';
    const done = (() => { try { return new Set(JSON.parse(localStorage.getItem(QKEY) || '[]')); } catch(_) { return new Set(); } })();
    const stops = [
      { id: 'q1', name: 'Боголюбский кафедральный собор', route: 'Купеческий Козлов' },
      { id: 'q2', name: 'Ильинская церковь (1781)', route: 'Купеческий Козлов' },
      { id: 'q3', name: 'Дом-музей И. В. Мичурина', route: 'Тропами Мичурина' },
      { id: 'q4', name: 'Музей-усадьба А. М. Герасимова', route: 'Культурный маршрут' },
      { id: 'q5', name: 'Мичуринский драматический театр', route: 'Культурный маршрут' }
    ];
    const card = document.createElement('div');
    card.id = 'kmQuestCard';
    card.className = 'card';
    card.style.cssText = 'margin:14px 0;padding:14px 16px;';
    const paint = () => {
      const n = stops.filter(s => done.has(s.id)).length;
      card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">`
        + `<strong>Прогулочный квест-маршрут</strong>`
        + `<span style="font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(47,93,80,.12);color:var(--accent,#2f5d50);">Пройдено: ${n}/${stops.length}</span>`
        + `</div>`
        + `<div style="display:flex;flex-wrap:wrap;gap:6px;">`
        + stops.map(s => {
            const on = done.has(s.id);
            return `<button type="button" data-qid="${s.id}" style="border:1px solid ${on ? '#16a34a' : 'var(--border,#cbd5e1)'};background:${on ? 'rgba(22,163,74,.14)' : 'transparent'};color:inherit;border-radius:999px;padding:6px 11px;font-size:12.5px;font-weight:600;cursor:pointer;">${on ? '✓ ' : '○ '}${s.name}</button>`;
          }).join('')
        + `</div>`;
      card.querySelectorAll('button[data-qid]').forEach(b => b.addEventListener('click', () => {
        const id = b.getAttribute('data-qid');
        done.has(id) ? done.delete(id) : done.add(id);
        try { localStorage.setItem(QKEY, JSON.stringify(Array.from(done))); } catch (_) {}
        paint();
      }));
    };
    paint();
    mapWrap.insertAdjacentElement('afterend', card);
  }

  function runV96() {
    renderCustomQuizCards();
    renderDayInHistory();
    renderQuestRoutes();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(runV96, 350));
  else setTimeout(runV96, 350);
  setInterval(renderCustomQuizCards, 2500);
})();

/* === KM_THEME_BFCACHE_SYNC === */
(function() {
  var _SUN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
  var _MOON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function readTheme() {
    try {
      return localStorage.getItem('kozlov_theme') || localStorage.getItem('km_theme_v1') || localStorage.getItem('ga_fast_chat_theme_v1') || 'light';
    } catch (_) { return 'light'; }
  }

  function applyThemeNow(isDark) {
    var val = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', val);
    document.documentElement.classList.toggle('dark', isDark);
    if (document.body) {
      document.body.classList.toggle('dark', isDark);
      document.body.classList.toggle('dark-theme', isDark);
    }
    var btn = document.getElementById('themeToggleBtn');
    if (btn) btn.innerHTML = isDark ? _SUN : _MOON;
    var chk = document.getElementById('profSetDark');
    if (chk) chk.checked = isDark;
  }

    if (!window.KM_SET_THEME) {
    window.KM_SET_THEME = function(isDark) { applyThemeNow(!!isDark); };
  }
  if (!window.KM_TOGGLE_THEME) {
    window.KM_TOGGLE_THEME = function() {
      applyThemeNow(!document.documentElement.classList.contains('dark'));
    };
  }
  applyThemeNow(readTheme() === 'dark');
})();
