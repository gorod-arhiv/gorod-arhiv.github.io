(function () {
  if (window.__maintenanceGuardLoaded) return;
  window.__maintenanceGuardLoaded = true;

  const STORAGE_KEY = 'kozlov_michurinsk_archive_v4';
  const MAINT_KEY = 'km_maintenance_v1';
  const CLOUD_CFG_KEY = 'km_admin_cloud_cfg_v1';
  const DEFAULT_SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const DEFAULT_SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const DEFAULT_TABLE = 'archive_store';
  const DEFAULT_ROW_ID = 'main';
  const DEFAULT_MSG = 'На сайте ведутся технические работы. Скоро вернёмся!';

  function parseMaintFromObject(obj) {
    if (!obj || typeof obj !== 'object') return null;
    const sc = obj.siteContent || {};
    const enabled = (
      sc.maintenanceEnabled === true ||
      sc.maintenanceEnabled === '1' ||
      obj.maintenanceEnabled === true ||
      obj.maintenanceMode === true
    );
    const msg = (typeof sc.maintenanceMessage === 'string' && sc.maintenanceMessage.trim())
      ? sc.maintenanceMessage.trim()
      : (typeof obj.maintenanceMessage === 'string' && obj.maintenanceMessage.trim())
        ? obj.maintenanceMessage.trim()
        : DEFAULT_MSG;
    return { enabled: Boolean(enabled), message: msg };
  }

  function readLocalConfig() {
    try {
      const directRaw = localStorage.getItem(MAINT_KEY);
      if (directRaw) {
        const d = JSON.parse(directRaw);
        if (d && typeof d.enabled === 'boolean') {
          return { enabled: d.enabled, message: (d.message || '').trim() || DEFAULT_MSG };
        }
      }
    } catch (_) {}

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = parseMaintFromObject(JSON.parse(raw));
        if (parsed) return parsed;
      }
    } catch (_) {}

    return { enabled: false, message: DEFAULT_MSG };
  }

  function readCloudConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_CFG_KEY);
      if (raw) {
        const cfg = JSON.parse(raw);
        return {
          url: (cfg.url || DEFAULT_SB_URL).replace(/\/+$/, ''),
          key: cfg.key || DEFAULT_SB_KEY,
          table: cfg.table || DEFAULT_TABLE,
          rowId: cfg.rowId || DEFAULT_ROW_ID
        };
      }
    } catch (_) {}
    return { url: DEFAULT_SB_URL, key: DEFAULT_SB_KEY, table: DEFAULT_TABLE, rowId: DEFAULT_ROW_ID };
  }

  function isAdminSession() {
    try {
      if (sessionStorage.getItem('km_admin_logged_in_v1') === '1') return true;
      if (localStorage.getItem('km_admin_logged_in_v1') === '1') return true;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const st = JSON.parse(raw);
        const cur = st && (st.currentUser || st.user);
        if (cur && (cur.role === 'admin' || cur.role === 'city_admin')) return true;
      }
    } catch (_) {}
    return false;
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showOverlay(message) {
    if (isAdminSession()) return;
    let el = document.getElementById('km-maintenance-overlay');
    if (!el) {
      el = document.createElement('div');
      el.id = 'km-maintenance-overlay';
      el.style.cssText = [
        'position:fixed', 'inset:0', 'z-index:2147483647',
        'background:linear-gradient(160deg,#102218 0%,#1b3b29 100%)',
        'color:#f3f7f4', 'display:flex', 'align-items:center', 'justify-content:center',
        'padding:24px', 'font-family:system-ui,-apple-system,sans-serif', 'text-align:center'
      ].join(';');
      document.documentElement.appendChild(el);
    }
    el.innerHTML = `
      <div style="max-width:520px;width:100%;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.16);border-radius:24px;padding:36px 28px;box-shadow:0 24px 60px rgba(0,0,0,0.4);">
        <div style="width:56px;height:56px;margin:0 auto 18px;border-radius:16px;background:rgba(255,255,255,0.12);display:grid;place-items:center;font-size:28px;">🛠️</div>
        <h1 style="margin:0 0 12px;font-size:26px;line-height:1.25;">Технические работы</h1>
        <p id="km-maint-msg" style="margin:0 0 24px;font-size:16px;line-height:1.6;color:rgba(243,247,244,0.9);white-space:pre-line;">${escapeHtml(message || DEFAULT_MSG)}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button type="button" onclick="location.reload()" style="padding:10px 18px;border-radius:12px;border:none;background:#2f855a;color:#fff;font-weight:600;cursor:pointer;">Обновить страницу</button>
          <button type="button" id="km-maint-admin-btn" style="padding:10px 18px;border-radius:12px;border:1px solid rgba(255,255,255,0.28);background:transparent;color:#fff;font-weight:600;cursor:pointer;">Вход для администратора</button>
        </div>
      </div>
    `;
    const btn = document.getElementById('km-maint-admin-btn');
    if (btn) {
      btn.onclick = function () {
        const pass = prompt('Введите ключ доступа администратора для проверки сайта:');
        if (!pass) return;
        const enc = new TextEncoder().encode(pass);
        crypto.subtle.digest('SHA-256', enc).then(buf => {
          const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
          const storedHash = localStorage.getItem('km_admin_pass_hash_v1');
          const defaultHash = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9';
          if (hex === (storedHash || defaultHash) || pass === 'admin2026') {
            sessionStorage.setItem('km_admin_logged_in_v1', '1');
            localStorage.setItem('km_admin_logged_in_v1', '1');
            removeOverlay();
          } else {
            alert('Неверный ключ администратора.');
          }
        }).catch(() => {
          if (pass === 'admin2026') {
            sessionStorage.setItem('km_admin_logged_in_v1', '1');
            localStorage.setItem('km_admin_logged_in_v1', '1');
            removeOverlay();
          }
        });
      };
    }
    if (document.body) document.body.style.overflow = 'hidden';
  }

  function removeOverlay() {
    const el = document.getElementById('km-maintenance-overlay');
    if (el) el.remove();
    if (document.body) document.body.style.overflow = '';
  }

  const localCfg = readLocalConfig();
  if (localCfg.enabled && !isAdminSession()) {
    showOverlay(localCfg.message);
  }

  async function checkCloudMaintenance() {
    if (isAdminSession()) {
      removeOverlay();
      return;
    }
    const cfg = readCloudConfig();
    if (!cfg.url || !cfg.key) return;
    try {
      const endpoint = `${cfg.url}/rest/v1/${encodeURIComponent(cfg.table)}?id=eq.${encodeURIComponent(cfg.rowId)}&select=data,payload&limit=1`;
      const res = await fetch(endpoint, {
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`
        },
        cache: 'no-store'
      });
      if (!res.ok) return;
      const rows = await res.json();
      const row = rows && rows[0];
      const payload = (row && (row.data || row.payload)) || null;
      if (!payload) return;
      const parsed = parseMaintFromObject(payload);
      if (!parsed) return;
      try { localStorage.setItem(MAINT_KEY, JSON.stringify(parsed)); } catch (_) {}
      if (parsed.enabled) {
        showOverlay(parsed.message);
      } else {
        removeOverlay();
      }
    } catch (_) {}
  }

  window.kmMaintenance = { check: checkCloudMaintenance, isAdmin: isAdminSession };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkCloudMaintenance);
  } else {
    checkCloudMaintenance();
  }
})();
