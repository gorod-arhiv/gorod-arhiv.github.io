/* === Города-архивы: единый защитный слой v81 (техработы GA-/US-, бан, доступ к Вовке, гостевой режим) === */
(function () {
  if (window.__KM_SITE_GUARD_V81__) return;
  window.__KM_SITE_GUARD_V81__ = true;

  const STORAGE_KEY = 'kozlov_michurinsk_archive_v4';
  const SESSION_KEY = 'km_current_user_id_v1';
  const SESSION_PHONE_KEY = 'km_session_phone_v1';
  const SESSION_EMAIL_KEY = 'km_session_email_v1';
  const SESSION_USER_KEY = 'km_session_user_v1';
  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';

  const isAdminPage = /\/admin\.html(\?|$|#)/i.test(location.pathname + location.search);
  if (isAdminPage) return;

  function normPhone(p) {
    const d = String(p || '').replace(/\D+/g, '');
    return d.length === 11 && (d[0] === '8' || d[0] === '7') ? '7' + d.slice(1) : d;
  }

  function readLocalState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (_) { return {}; }
  }

  function resolveCurrentUser(st) {
    const users = (st && Array.isArray(st.users)) ? st.users.filter(Boolean) : [];
    const sid = String(localStorage.getItem(SESSION_KEY) || '').trim();
    const sph = normPhone(localStorage.getItem(SESSION_PHONE_KEY) || '');
    const sem = String(localStorage.getItem(SESSION_EMAIL_KEY) || '').trim().toLowerCase();
    let snap = null;
    try { snap = JSON.parse(localStorage.getItem(SESSION_USER_KEY) || 'null'); } catch (_) {}

    if (!sid && !sph && !sem && !snap) return null;

    const findMatch = (u) => {
      if (!u) return false;
      const uids = [u.id, u.userId, u.userCode, u.seqId].filter(Boolean).map(x => String(x).trim().toLowerCase());
      if (sid && uids.includes(sid.toLowerCase())) return true;
      if (sem && sem !== '—' && String(u.email || '').trim().toLowerCase() === sem) return true;
      if (sph && u.phone && normPhone(u.phone) === sph) return true;
      if (snap) {
        const sids = [snap.id, snap.userId, snap.userCode, snap.seqId].filter(Boolean).map(x => String(x).trim().toLowerCase());
        if (sids.some(k => uids.includes(k))) return true;
        if (snap.email && String(u.email || '').trim().toLowerCase() === String(snap.email).trim().toLowerCase()) return true;
        if (snap.phone && normPhone(u.phone) === normPhone(snap.phone)) return true;
      }
      return false;
    };

    const matched = users.find(findMatch);
    if (matched) return matched;
    return snap || null;
  }

  function userDisplayId(u) {
    if (!u) return '';
    return String(u.userId || u.userCode || u.seqId || u.id || '').trim();
  }

  function isGAUser(u) {
    if (!u) return false;
    const code = userDisplayId(u).toUpperCase();
    if (code.startsWith('GA-')) return true;
    const r = String(u.role || '').toLowerCase().trim();
    const vt = String(u.verifyType || '').toLowerCase().trim();
    if (['admin', 'city_admin', 'teacher'].includes(r) || ['admin', 'city_admin', 'teacher'].includes(vt)) {
      // Only allow non-US or explicit staff without forced US override
      return !code.startsWith('US-');
    }
    return false;
  }

  function isBannedUser(u) {
    if (!u) return false;
    if (userDisplayId(u).toUpperCase() === 'GA-ADMIN') return false;
    const st = String(u.status || '').toLowerCase().trim();
    return st === 'banned' || u.banned === true || u.blocked === true;
  }

  function clearSessionAndReload() {
    try {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_PHONE_KEY);
      localStorage.removeItem(SESSION_EMAIL_KEY);
      localStorage.removeItem(SESSION_USER_KEY);
    } catch (_) {}
    location.href = './index.html';
  }

  function ensureStyles() {
    if (document.getElementById('kmSiteGuardStyles')) return;
    const s = document.createElement('style');
    s.id = 'kmSiteGuardStyles';
    s.textContent = `
      #kmGuardOverlay {
        position: fixed; inset: 0; z-index: 2147483000;
        display: flex; align-items: center; justify-content: center;
        padding: 20px; text-align: center;
        background: rgba(15, 23, 20, 0.94);
        backdrop-filter: blur(8px);
        color: #f4f7f5; font-family: system-ui, -apple-system, sans-serif;
      }
      #kmGuardOverlay.km-hidden { display: none !important; }
      #kmGuardOverlay .km-gov-card {
        max-width: 520px; width: 100%; padding: 34px 28px;
        border-radius: 22px; background: #18231f;
        border: 1px solid rgba(255,255,255,0.14);
        box-shadow: 0 24px 60px rgba(0,0,0,0.45);
      }
      #kmGuardOverlay h2 { margin: 0 0 12px; font-size: 1.55rem; font-weight: 800; color: #fff; }
      #kmGuardOverlay p { margin: 0 0 14px; font-size: 0.98rem; line-height: 1.55; color: #d8e2dd; }
      #kmGuardOverlay .km-gov-meta { font-size: 0.84rem; color: #9eb2a8; margin-bottom: 18px; }
      #kmGuardOverlay .km-gov-btn {
        display: inline-block; padding: 10px 18px; border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.25); background: #2f5d50;
        color: #fff; font-weight: 700; font-size: 0.9rem; cursor: pointer;
        text-decoration: none; margin: 4px;
      }
      #kmGuardOverlay .km-gov-btn.secondary { background: transparent; color: #e2ebe6; }
      #kmGuardBanner {
        position: fixed; top: 0; left: 0; right: 0; z-index: 2147482000;
        padding: 6px 14px; text-align: center;
        background: #b91c1c; color: #fff; font-size: 0.8rem; font-weight: 700;
        font-family: system-ui, -apple-system, sans-serif;
        box-shadow: 0 2px 10px rgba(0,0,0,0.25);
      }
      body.km-vovka-locked #vovkaFab,
      body.km-vovka-locked #vovkaBox,
      body.km-guard-locked #vovkaFab,
      body.km-guard-locked #vovkaBox {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
      /* Keep auth modal reachable above maintenance overlay when GA- admin needs to sign in */
      body.km-maint-login-open #authModal { z-index: 2147483500 !important; }
      body.km-maint-login-open #kmGuardOverlay { display: none !important; }
    `;
    (document.head || document.documentElement).appendChild(s);
  }

  function showOverlay(opts) {
    ensureStyles();
    if (!document.body) return;
    let ov = document.getElementById('kmGuardOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'kmGuardOverlay';
      document.body.appendChild(ov);
    }
    const btnsHtml = (opts.buttons || []).map(b =>
      `<button type="button" class="km-gov-btn ${b.secondary ? 'secondary' : ''}" data-km-gbtn="${b.id}">${b.label}</button>`
    ).join('');
    ov.classList.remove('km-hidden');
    ov.innerHTML = `
      <div class="km-gov-card">
        <h2>${opts.title}</h2>
        <p>${opts.message}</p>
        ${opts.meta ? `<div class="km-gov-meta">${opts.meta}</div>` : ''}
        <div>${btnsHtml}</div>
      </div>
    `;
    ov.querySelectorAll('[data-km-gbtn]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-km-gbtn');
        if (id === 'logout') clearSessionAndReload();
        else if (id === 'login') {
          const authBtn = document.getElementById('authOpenBtn');
          if (authBtn) {
            document.body.classList.add('km-maint-login-open');
            authBtn.click();
          } else {
            location.href = './index.html?openAuth=1';
          }
        }
      });
    });
    document.body.classList.add('km-guard-locked');
    document.documentElement.classList.add('km-modal-open');
  }

  function hideOverlay() {
    const ov = document.getElementById('kmGuardOverlay');
    if (ov) ov.remove();
    const oldOv = document.getElementById('kmMaintOverlay');
    if (oldOv) oldOv.remove();
    if (document.body) {
      document.body.classList.remove('km-guard-locked');
      document.body.classList.remove('km-maint-login-open');
    }
    if (!document.querySelector('.modal-backdrop:not(.hidden), .modal:not(.hidden).open')) {
      document.documentElement.classList.remove('km-modal-open');
    }
  }

  function setMaintBanner(show, text) {
    ensureStyles();
    let bn = document.getElementById('kmGuardBanner');
    const oldBn = document.getElementById('kmMaintAdminBanner');
    if (oldBn) oldBn.remove();
    if (!show || !document.body) {
      if (bn) bn.remove();
      return;
    }
    if (!bn) {
      bn = document.createElement('div');
      bn.id = 'kmGuardBanner';
      document.body.appendChild(bn);
    }
    bn.textContent = text;
  }

  function escHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function applyGuards(st) {
    ensureStyles();
    if (!document.body) return;
    const stateObj = st || readLocalState();
    const u = resolveCurrentUser(stateObj);
    const banned = isBannedUser(u);
    const maint = stateObj && stateObj.siteContent && stateObj.siteContent.maintenance;
    const maintOn = Boolean(maint && maint.enabled);
    const gaOk = isGAUser(u);
    const uid = userDisplayId(u);

    // 1. Vovka AI: ONLY logged-in, non-banned users (and not blocked by maintenance)
    const allowVovka = Boolean(u) && !banned && (!maintOn || gaOk);
    document.body.classList.toggle('km-vovka-locked', !allowVovka);
    if (!allowVovka) {
      const vbox = document.getElementById('vovkaBox');
      if (vbox) vbox.classList.remove('open');
    }

    // 2. If user is BANNED — block EVERYTHING everywhere
    if (banned) {
      setMaintBanner(false);
      showOverlay({
        title: 'Аккаунт заблокирован',
        message: 'Доступ к платформе «Города-архивы» для вашего аккаунта ограничен администратором.',
        meta: (u && u.banReason ? 'Причина: ' + escHtml(u.banReason) + '<br/>' : '') + (uid ? 'ID: ' + escHtml(uid) : ''),
        buttons: [{ id: 'logout', label: 'Выйти из аккаунта', secondary: true }]
      });
      return;
    }

    // 3. If MAINTENANCE mode is ON
    if (maintOn) {
      if (gaOk) {
        hideOverlay();
        setMaintBanner(true, 'Режим техработ активен — пользователи с ID US- и гости видят заглушку. Вы работаете с полным доступом (' + (uid || 'GA-') + ').');
        return;
      }
      // If user opened auth modal to sign in as GA- admin, let them complete sign-in
      const authModal = document.getElementById('authModal');
      if (document.body.classList.contains('km-maint-login-open') && authModal && !authModal.classList.contains('hidden')) {
        return;
      }
      document.body.classList.remove('km-maint-login-open');
      setMaintBanner(false);
      const customMsg = (maint && maint.message) ? String(maint.message) : 'На сайте проводятся технические работы. Скоро вернёмся!';
      const btns = u
        ? [{ id: 'logout', label: 'Выйти из аккаунта', secondary: true }]
        : [{ id: 'login', label: 'Вход для администрации (GA-)' }];
      const meta = u
        ? `Вы вошли как ${escHtml(u.fio || u.name || 'пользователь')} (ID: ${escHtml(uid || 'US-')}). Во время техработ доступ открыт только для аккаунтов с ID GA-.`
        : 'Во время технических работ доступ открыт только для администрации с ID GA-.';
      showOverlay({
        title: 'Технические работы',
        message: escHtml(customMsg),
        meta,
        buttons: btns
      });
      return;
    }

    // 4. Normal mode
    setMaintBanner(false);
    hideOverlay();
  }

  async function pullAndCheck() {
    applyGuards(readLocalState());
    try {
      const res = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY },
        cache: 'no-store'
      });
      if (!res.ok) return;
      const rows = await res.json();
      if (rows && rows[0] && rows[0].data && typeof rows[0].data === 'object') {
        const remote = rows[0].data;
        try {
          const cur = readLocalState();
          // Preserve local verificationRequests union so nothing disappears
          const merged = Object.assign({}, cur, remote);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          applyGuards(merged);
        } catch (_) {
          applyGuards(remote);
        }
      }
    } catch (_) {}
  }

  // Block guests & banned users from navigating to chat/profile or performing actions on standalone pages
  document.addEventListener('click', (e) => {
    const u = resolveCurrentUser(readLocalState());
    const banned = isBannedUser(u);
    if (banned && !e.target.closest('#kmGuardOverlay')) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (!u) {
      const a = e.target.closest('a[href]');
      if (a) {
        const href = String(a.getAttribute('href') || '');
        if (/(^|\/)(chat|profile)\.html(\?|$|#)/i.test(href)) {
          e.preventDefault();
          e.stopPropagation();
          alert('Войдите или зарегистрируйтесь, чтобы открыть этот раздел.');
          return;
        }
      }
      if (e.target.closest('#vovkaFab, #vovkaBox')) {
        e.preventDefault();
        e.stopPropagation();
        alert('Чат с ИИ-помощником Вовкой доступен только зарегистрированным пользователям.');
      }
    }
  }, true);

  document.addEventListener('submit', (e) => {
    const u = resolveCurrentUser(readLocalState());
    if (isBannedUser(u)) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (!u && e.target.closest('#vovkaBox')) {
      e.preventDefault();
      e.stopPropagation();
      alert('Чат с ИИ-помощником Вовкой доступен только зарегистрированным пользователям.');
    }
  }, true);

  window._kmSiteGuardCheck = () => applyGuards(readLocalState());
  window._kmIsAllowedVovka = () => {
    const st = readLocalState();
    const u = resolveCurrentUser(st);
    const maint = st && st.siteContent && st.siteContent.maintenance;
    if (!u || isBannedUser(u)) return false;
    if (maint && maint.enabled && !isGAUser(u)) return false;
    return true;
  };
  window._kmIsGAUser = isGAUser;
  window._kmIsBannedUser = isBannedUser;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', pullAndCheck);
  } else {
    pullAndCheck();
  }
  setInterval(() => { if (!document.hidden) pullAndCheck(); }, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pullAndCheck(); });
  window.addEventListener('storage', () => applyGuards(readLocalState()));
})();


/* === VK-Style Notifications Center (v84) === */
(function() {
  if (window.__KM_NOTIF_V84__) return;
  window.__KM_NOTIF_V84__ = true;

  const STORAGE_KEY = 'kozlov_michurinsk_archive_v4';
  const SESSION_KEY = 'km_current_user_id_v1';
  const SESSION_PHONE_KEY = 'km_session_phone_v1';
  const SESSION_EMAIL_KEY = 'km_session_email_v1';
  const SESSION_USER_KEY = 'km_session_user_v1';
  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const isAdminPage = /\/admin\.html(\?|$|#)/i.test(location.pathname + location.search);

  let filterMode = 'all';

  function normPhone(p) {
    const d = String(p || '').replace(/\D+/g, '');
    return d.length === 11 && (d[0] === '8' || d[0] === '7') ? '7' + d.slice(1) : d;
  }
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function readSt() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function saveSt(st) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (_) {}
  }
  function userKeys(u) {
    if (!u) return [];
    const arr = [u.id, u.userId, u.userCode, u.seqId, u.email, normPhone(u.phone)].filter(Boolean);
    return Array.from(new Set(arr.map(x => String(x).trim().toLowerCase()).filter(Boolean)));
  }
  function getMe(st) {
    const users = (st && Array.isArray(st.users)) ? st.users.filter(Boolean) : [];
    const sid = String(localStorage.getItem(SESSION_KEY) || '').trim().toLowerCase();
    const sph = normPhone(localStorage.getItem(SESSION_PHONE_KEY) || '');
    const sem = String(localStorage.getItem(SESSION_EMAIL_KEY) || '').trim().toLowerCase();
    let snap = null;
    try { snap = JSON.parse(localStorage.getItem(SESSION_USER_KEY) || 'null'); } catch (_) {}
    if (!sid && !sph && !sem && !snap) return null;
    const found = users.find(u => {
      const ks = userKeys(u);
      if (sid && ks.includes(sid)) return true;
      if (sem && sem !== '—' && ks.includes(sem)) return true;
      if (sph && ks.includes(sph)) return true;
      if (snap) {
        const sk = userKeys(snap);
        if (sk.some(k => ks.includes(k))) return true;
      }
      return false;
    });
    return found || snap || null;
  }
  function fmtRel(ts) {
    const diff = Math.max(0, Math.floor((Date.now() - Number(ts || 0)) / 1000));
    if (diff < 45) return 'только что';
    if (diff < 3600) return Math.floor(diff / 60) + ' мин назад';
    if (diff < 86400) return Math.floor(diff / 3600) + ' ч назад';
    const d = new Date(Number(ts || 0));
    return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + ' в ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  const TYPE_META = {
    verify:  { bg: '#2563eb', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' },
    like:    { bg: '#e11d48', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M12 21s-7-4.5-9.2-8.4C1.2 9.6 2.8 5.5 6.8 5.5c2 0 3.6 1.1 5.2 2.8 1.6-1.7 3.2-2.8 5.2-2.8 4 0 5.6 4.1 4 7.1C19 16.5 12 21 12 21z"/></svg>' },
    comment: { bg: '#0ea5e9', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' },
    message: { bg: '#16a34a', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><polyline points="22,6 12,13 2,6"/></svg>' },
    friend:  { bg: '#7c3aed', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>' },
    badge:   { bg: '#d97706', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 7.1-1.01L12 2z"/></svg>' },
    system:  { bg: '#475569', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>' }
  };

  function ensureUI() {
    if (isAdminPage || !document.body) return;
    if (!document.getElementById('kmNotifStyles')) {
      const s = document.createElement('style');
      s.id = 'kmNotifStyles';
      s.textContent = `
        #kmNotifFab {
          position: fixed; left: 18px; bottom: 18px; z-index: 9800;
          width: 48px; height: 48px; border-radius: 50%;
          border: 1px solid var(--border, rgba(0,0,0,0.12));
          background: var(--surface, #ffffff); color: var(--ink, #1e2420);
          box-shadow: 0 8px 24px rgba(0,0,0,0.18);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: transform .15s ease;
        }
        body.dark #kmNotifFab, body.dark-theme #kmNotifFab {
          background: #1b2722; color: #f0f5f2; border-color: rgba(255,255,255,0.14);
        }
        #kmNotifFab:hover { transform: scale(1.06); }
        #kmNotifBadge {
          position: absolute; top: -4px; right: -4px;
          min-width: 20px; height: 20px; padding: 0 5px;
          border-radius: 999px; background: #dc2626; color: #fff;
          font-size: 11px; font-weight: 800; line-height: 20px; text-align: center;
          border: 2px solid #fff; box-sizing: border-box;
        }
        #kmNotifBadge.hidden { display: none !important; }
        #kmNotifPanel {
          position: fixed; left: 18px; bottom: 76px; z-index: 9810;
          width: 350px; max-width: calc(100vw - 32px); max-height: 480px;
          border-radius: 18px; overflow: hidden;
          background: var(--surface, #ffffff); color: var(--ink, #18201d);
          border: 1px solid var(--border, #d8dfd9);
          box-shadow: 0 18px 46px rgba(0,0,0,0.24);
          display: none; flex-direction: column;
          font-family: system-ui, -apple-system, sans-serif;
        }
        body.dark #kmNotifPanel, body.dark-theme #kmNotifPanel {
          background: #16211d; color: #edf3ef; border-color: rgba(255,255,255,0.12);
        }
        #kmNotifPanel.open { display: flex; }
        .km-np-head {
          padding: 12px 14px; display: flex; align-items: center; justify-content: space-between;
          border-bottom: 1px solid var(--border, #e2e8e4); gap: 8px;
        }
        .km-np-head strong { font-size: 15px; }
        .km-np-actions { display: flex; gap: 6px; }
        .km-np-btn {
          border: 0; background: transparent; color: #2f5d50; font-size: 12px; font-weight: 700;
          cursor: pointer; padding: 3px 6px; border-radius: 6px;
        }
        body.dark .km-np-btn, body.dark-theme .km-np-btn { color: #7cd4aa; }
        .km-np-btn:hover { background: rgba(47,93,80,0.1); }
        .km-np-tabs { display: flex; gap: 6px; padding: 8px 12px; border-bottom: 1px solid var(--border, #e2e8e4); }
        .km-np-tab {
          border: 1px solid var(--border, #d1d9d4); background: transparent; color: inherit;
          border-radius: 999px; padding: 4px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
        }
        .km-np-tab.active { background: #2f5d50; border-color: #2f5d50; color: #fff; }
        .km-np-list { overflow-y: auto; max-height: 360px; padding: 4px 0; }
        .km-np-item {
          display: flex; gap: 10px; align-items: flex-start; padding: 10px 14px;
          border-bottom: 1px solid rgba(128,128,128,0.12); cursor: pointer;
          text-decoration: none; color: inherit; transition: background .12s;
        }
        .km-np-item:hover { background: rgba(47,93,80,0.07); }
        .km-np-item.unread { background: rgba(37,99,235,0.08); }
        .km-np-ico {
          width: 34px; height: 34px; border-radius: 50%; flex: 0 0 34px;
          display: flex; align-items: center; justify-content: center;
        }
        .km-np-body { flex: 1; min-width: 0; }
        .km-np-title { font-size: 13px; font-weight: 700; line-height: 1.3; }
        .km-np-txt { font-size: 12.5px; opacity: .85; line-height: 1.35; margin-top: 2px; word-break: break-word; }
        .km-np-time { font-size: 11px; opacity: .6; margin-top: 4px; }
        .km-np-dot { width: 8px; height: 8px; border-radius: 50%; background: #2563eb; flex: 0 0 8px; margin-top: 6px; }
        .km-np-empty { padding: 28px 16px; text-align: center; font-size: 13px; opacity: .7; }
        body.km-vovka-locked #kmNotifFab, body.km-vovka-locked #kmNotifPanel,
        body.km-guard-locked #kmNotifFab, body.km-guard-locked #kmNotifPanel {
          display: none !important;
        }
      `;
      (document.head || document.documentElement).appendChild(s);
    }

    if (!document.getElementById('kmNotifFab')) {
      const fab = document.createElement('button');
      fab.id = 'kmNotifFab';
      fab.type = 'button';
      fab.title = 'Уведомления';
      fab.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg><span id="kmNotifBadge" class="hidden">0</span>';
      fab.addEventListener('click', (e) => {
        e.stopPropagation();
        const pan = document.getElementById('kmNotifPanel');
        if (pan) {
          pan.classList.toggle('open');
          if (pan.classList.contains('open')) renderList();
        }
      });
      document.body.appendChild(fab);
    }

    if (!document.getElementById('kmNotifPanel')) {
      const pan = document.createElement('div');
      pan.id = 'kmNotifPanel';
      pan.innerHTML = `
        <div class="km-np-head">
          <strong>Уведомления</strong>
          <div class="km-np-actions">
            <button type="button" class="km-np-btn" id="kmNotifReadAll">Прочитать все</button>
            <button type="button" class="km-np-btn" id="kmNotifClearAll" style="color:#dc2626;">Очистить</button>
          </div>
        </div>
        <div class="km-np-tabs">
          <button type="button" class="km-np-tab active" data-nf="all">Все</button>
          <button type="button" class="km-np-tab" data-nf="unread">Непрочитанные</button>
        </div>
        <div class="km-np-list" id="kmNotifList"></div>
      `;
      pan.addEventListener('click', (e) => e.stopPropagation());
      document.body.appendChild(pan);

      pan.querySelectorAll('[data-nf]').forEach(btn => {
        btn.addEventListener('click', () => {
          filterMode = btn.getAttribute('data-nf');
          pan.querySelectorAll('[data-nf]').forEach(b => b.classList.toggle('active', b === btn));
          renderList();
        });
      });
      document.getElementById('kmNotifReadAll').addEventListener('click', async () => {
        await markMyNotifs(true, false);
      });
      document.getElementById('kmNotifClearAll').addEventListener('click', async () => {
        await markMyNotifs(false, true);
      });
      document.addEventListener('click', () => pan.classList.remove('open'));
    }
  }

  function myNotifs(st) {
    const me = getMe(st);
    if (!me) return [];
    const ks = new Set(userKeys(me));
    const all = Array.isArray(st.notifications) ? st.notifications : [];
    return all
      .filter(n => n && Array.isArray(n.toKeys) && n.toKeys.some(k => ks.has(String(k || '').trim().toLowerCase())))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  function updateBadge() {
    const badge = document.getElementById('kmNotifBadge');
    if (!badge) return;
    const list = myNotifs(readSt());
    const unread = list.filter(n => !n.read).length;
    badge.textContent = unread > 99 ? '99+' : String(unread);
    badge.classList.toggle('hidden', unread === 0);
  }

  function renderList() {
    const wrap = document.getElementById('kmNotifList');
    if (!wrap) return;
    const all = myNotifs(readSt());
    const list = filterMode === 'unread' ? all.filter(n => !n.read) : all;
    if (!list.length) {
      wrap.innerHTML = '<div class="km-np-empty">' + (filterMode === 'unread' ? 'Нет непрочитанных уведомлений.' : 'Уведомлений пока нет.') + '</div>';
      return;
    }
    wrap.innerHTML = list.slice(0, 60).map(n => {
      const m = TYPE_META[n.type] || TYPE_META.system;
      return `<div class="km-np-item${n.read ? '' : ' unread'}" data-nid="${esc(n.id)}" data-nlink="${esc(n.link || '')}">
        <div class="km-np-ico" style="background:${m.bg};">${m.icon}</div>
        <div class="km-np-body">
          <div class="km-np-title">${esc(n.title || 'Уведомление')}</div>
          ${n.text ? `<div class="km-np-txt">${esc(n.text)}</div>` : ''}
          <div class="km-np-time">${fmtRel(n.createdAt)}</div>
        </div>
        ${n.read ? '' : '<div class="km-np-dot"></div>'}
      </div>`;
    }).join('');
    wrap.querySelectorAll('.km-np-item').forEach(el => {
      el.addEventListener('click', async () => {
        const nid = el.getAttribute('data-nid');
        const link = el.getAttribute('data-nlink');
        await markSingleRead(nid);
        if (link) location.href = link;
      });
    });
  }

  async function patchCloudNotifs(mutator) {
    try {
      const g = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY },
        cache: 'no-store'
      });
      let payload = readSt();
      if (g.ok) {
        const rows = await g.json();
        if (rows && rows[0] && rows[0].data && typeof rows[0].data === 'object') payload = rows[0].data;
      }
      if (!Array.isArray(payload.notifications)) payload.notifications = [];
      mutator(payload);
      if (payload.notifications.length > 250) payload.notifications = payload.notifications.slice(0, 250);
      saveSt(payload);
      await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main`, {
        method: 'PATCH',
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ data: payload, updated_at: new Date().toISOString() })
      });
      updateBadge();
      if (document.getElementById('kmNotifPanel')?.classList.contains('open')) renderList();
    } catch (_) {}
  }

  async function markSingleRead(nid) {
    if (!nid) return;
    await patchCloudNotifs((payload) => {
      const item = payload.notifications.find(n => n && n.id === nid);
      if (item) item.read = true;
    });
  }

  async function markMyNotifs(readAll, clearAll) {
    const me = getMe(readSt());
    if (!me) return;
    const ks = new Set(userKeys(me));
    await patchCloudNotifs((payload) => {
      if (clearAll) {
        payload.notifications = payload.notifications.filter(n => !n || !Array.isArray(n.toKeys) || !n.toKeys.some(k => ks.has(String(k || '').trim().toLowerCase())));
      } else if (readAll) {
        payload.notifications.forEach(n => {
          if (n && Array.isArray(n.toKeys) && n.toKeys.some(k => ks.has(String(k || '').trim().toLowerCase()))) n.read = true;
        });
      }
    });
  }

  // Public helper callable from core.js, profile.html, chat.html, admin.html
  window._kmPushNotification = async function(opts) {
    if (!opts || !Array.isArray(opts.toKeys) || !opts.toKeys.length) return;
    const cleanKeys = Array.from(new Set(opts.toKeys.map(k => String(k || '').trim().toLowerCase()).filter(Boolean)));
    if (!cleanKeys.length) return;
    const n = {
      id: 'nt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      toKeys: cleanKeys,
      type: String(opts.type || 'system'),
      title: String(opts.title || 'Уведомление').slice(0, 120),
      text: String(opts.text || '').slice(0, 260),
      link: String(opts.link || ''),
      fromName: String(opts.fromName || ''),
      read: false,
      createdAt: Date.now()
    };
    await patchCloudNotifs((payload) => {
      payload.notifications.unshift(n);
    });
  };

  window._kmRefreshNotifications = function() {
    ensureUI();
    updateBadge();
    if (document.getElementById('kmNotifPanel')?.classList.contains('open')) renderList();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { ensureUI(); updateBadge(); });
  } else {
    ensureUI(); updateBadge();
  }
  setInterval(() => { if (!document.hidden) updateBadge(); }, 5000);
})();


/* === Dual Mobile / Desktop View Mode (v90) === */
(function() {
  if (window.__KM_MOBILE_MODE_V90__) return;
  window.__KM_MOBILE_MODE_V90__ = true;
  if (/\/admin\.html(\?|$|#)/i.test(location.pathname + location.search)) return;

  const MODE_KEY = 'km_view_mode_v1'; // 'auto' | 'mobile' | 'desktop'

  function isDevicePhone() {
    const ua = navigator.userAgent || '';
    const phoneUA = /Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    const narrow = window.innerWidth <= 820;
    return narrow || (phoneUA && window.innerWidth <= 960);
  }

  function applyViewMode() {
    if (!document.body) return;
    const saved = localStorage.getItem(MODE_KEY) || 'auto';
    const useMobile = saved === 'mobile' ? true : (saved === 'desktop' ? false : isDevicePhone());
    document.body.classList.toggle('km-mobile-view', useMobile);
    document.body.classList.toggle('km-desktop-view', !useMobile);

    // Sync active chat dialog flag so mobile bottom bar hides during typing
    const chatApp = document.querySelector('.chat-app');
    const inDlg = Boolean(chatApp && chatApp.classList.contains('chat-open'));
    document.body.classList.toggle('km-in-chat-dialog', inDlg);

    const btn = document.getElementById('kmViewModeSwitch');
    if (btn) {
      btn.textContent = useMobile ? 'Версия для ПК' : 'Мобильная версия';
      btn.title = useMobile ? 'Переключить на полную версию для компьютера' : 'Переключить на удобную версию для телефона';
    }
  }

  function setDrawerOpen(open) {
    const bd = document.getElementById('kmMobileDrawerBd');
    const dr = document.getElementById('kmMobileDrawer');
    if (bd) bd.classList.toggle('open', Boolean(open));
    if (dr) dr.classList.toggle('open', Boolean(open));
  }

  function centerActiveNavTab() {
    if (!document.body || !document.body.classList.contains('km-mobile-view')) return;
    const nav = document.querySelector('.nav-tabs');
    if (!nav) return;
    const active = nav.querySelector('.active, [aria-current="page"]');
    if (active && typeof active.scrollIntoView === 'function') {
      try { active.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' }); } catch (_) {}
    }
  }

  function ensureMobileTabBar() {
    if (!document.body || document.getElementById('kmMobileTabBar')) return;
    const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const isAct = (f) => (path === f || (f === 'index.html' && path === '')) ? ' active' : '';
    const bar = document.createElement('nav');
    bar.id = 'kmMobileTabBar';
    bar.setAttribute('aria-label', 'Мобильная навигация');
    bar.innerHTML = `
      <a class="km-mtb-item${isAct('index.html')}" href="./index.html">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 10v10h14V10"/></svg>
        <span>Обзор</span>
      </a>
      <a class="km-mtb-item${isAct('memory.html')}" href="./memory.html">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        <span>Карта</span>
      </a>
      <a class="km-mtb-item${isAct('chat.html')}" href="./chat.html">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span>Чат</span>
      </a>
      <a class="km-mtb-item${isAct('profile.html')}" href="./profile.html">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span>Профиль</span>
      </a>
      <button type="button" class="km-mtb-item" id="kmMtbMenuBtn" aria-label="Все разделы">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
        <span>Меню</span>
        <span class="km-mtb-badge hidden" id="kmMtbNotifBadge">0</span>
      </button>
    `;
    document.body.appendChild(bar);

    // Slide-up drawer with all 9 sections + notifications + theme + desktop toggle
    const bd = document.createElement('div');
    bd.id = 'kmMobileDrawerBd';
    const dr = document.createElement('div');
    dr.id = 'kmMobileDrawer';
    dr.setAttribute('role', 'dialog');
    dr.setAttribute('aria-label', 'Разделы сайта');
    dr.innerHTML = `
      <div class="km-md-grab"></div>
      <div class="km-md-head">
        <div class="km-md-title">Разделы платформы</div>
        <button type="button" class="km-md-close" id="kmMdClose" aria-label="Закрыть">✕</button>
      </div>
      <div class="km-md-grid">
        <a class="km-md-link${isAct('index.html')}" href="./index.html">Обзор</a>
        <a class="km-md-link${isAct('memory.html')}" href="./memory.html">Карта памяти</a>
        <a class="km-md-link${isAct('crafts.html')}" href="./crafts.html">Ремёсла и смыслы</a>
        <a class="km-md-link${isAct('future.html')}" href="./future.html">Конструктор будущего</a>
        <a class="km-md-link${isAct('dialogue.html')}" href="./dialogue.html">Диалог поколений</a>
        <a class="km-md-link${isAct('chat.html')}" href="./chat.html">Чат</a>
        <a class="km-md-link${isAct('students.html')}" href="./students.html">Ученикам</a>
        <a class="km-md-link${isAct('teachers.html')}" href="./teachers.html">Преподавателям</a>
        <a class="km-md-link full${isAct('podvig.html')}" href="./podvig.html">Подвиг народа</a>
      </div>
      <div class="km-md-actions">
        <button type="button" class="km-md-act" id="kmMdNotifBtn">
          <span>События</span>
          <span class="km-md-act-badge hidden" id="kmMdNotifBadge">0</span>
        </button>
        <button type="button" class="km-md-act" id="kmMdThemeBtn">
          <span>Тема</span>
        </button>
        <button type="button" class="km-md-act" id="kmMdDesktopBtn">
          <span>ПК-версия</span>
        </button>
      </div>
    `;
    document.body.appendChild(bd);
    document.body.appendChild(dr);

    bar.querySelector('#kmMtbMenuBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const pan = document.getElementById('kmNotifPanel');
      if (pan) pan.classList.remove('open');
      setDrawerOpen(!dr.classList.contains('open'));
    });
    bd.addEventListener('click', () => setDrawerOpen(false));
    dr.querySelector('#kmMdClose').addEventListener('click', () => setDrawerOpen(false));
    dr.querySelector('#kmMdNotifBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      setDrawerOpen(false);
      if (typeof window._kmRefreshNotifications === 'function') window._kmRefreshNotifications();
      const pan = document.getElementById('kmNotifPanel');
      if (pan) pan.classList.toggle('open');
    });
    dr.querySelector('#kmMdThemeBtn').addEventListener('click', () => {
      const t = document.getElementById('themeToggleBtn');
      if (t) t.click();
    });
    dr.querySelector('#kmMdDesktopBtn').addEventListener('click', () => {
      setDrawerOpen(false);
      localStorage.setItem(MODE_KEY, 'desktop');
      applyViewMode();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    });

    setInterval(() => {
      const src = document.getElementById('kmNotifBadge');
      const dst1 = document.getElementById('kmMtbNotifBadge');
      const dst2 = document.getElementById('kmMdNotifBadge');
      if (!src) return;
      const txt = src.textContent || '0';
      const hid = src.classList.contains('hidden') || txt === '0';
      if (dst1) { dst1.textContent = txt; dst1.classList.toggle('hidden', hid); }
      if (dst2) { dst2.textContent = txt; dst2.classList.toggle('hidden', hid); }
    }, 1500);

    setTimeout(centerActiveNavTab, 180);
  }

  function ensureFooterToggle() {
    if (document.getElementById('kmViewModeSwitch')) return;
    const footer = document.querySelector('.footer-links, footer');
    if (!footer) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'kmViewModeSwitch';
    b.className = 'km-view-mode-btn';
    b.addEventListener('click', () => {
      const isMob = document.body.classList.contains('km-mobile-view');
      localStorage.setItem(MODE_KEY, isMob ? 'desktop' : 'mobile');
      applyViewMode();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    footer.appendChild(b);
    applyViewMode();
  }

  function init() {
    ensureMobileTabBar();
    ensureFooterToggle();
    applyViewMode();
    const chatApp = document.querySelector('.chat-app');
    if (chatApp && typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => applyViewMode());
      mo.observe(chatApp, { attributes: true, attributeFilter: ['class'] });
    }
  }

  window.addEventListener('resize', applyViewMode);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
