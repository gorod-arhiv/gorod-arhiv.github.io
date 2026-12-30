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

/* === KM_STATUS_AVATARS_START === */
(function(){
  window.KM_STATUS_AVATARS = {
    banned: "data:image/webp;base64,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",
    frozen: "data:image/webp;base64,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"
  };
  window.KM_GET_STATUS_AVATAR = function(u) {
    if (!u || typeof u !== 'object') return '';
    var st = String(u.status || '').toLowerCase();
    if (st === 'banned') return window.KM_STATUS_AVATARS.banned;
    if (st === 'frozen' && Number(u.frozenUntil) > Date.now()) return window.KM_STATUS_AVATARS.frozen;
    return '';
  };
})();
/* === KM_STATUS_AVATARS_END === */
