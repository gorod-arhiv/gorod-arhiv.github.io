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
