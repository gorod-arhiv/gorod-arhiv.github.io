/* max-auth-v143.js — Вход и регистрация через бота MAX (6-значный код через Supabase Edge Function max-auth) */
(function () {
  'use strict';

  const MAX_AUTH_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co/functions/v1/max-auth';
  const BOT_USER_KEY = 'km_max_bot_username';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';

  function injectCss() {
    if (document.getElementById('kmMaxAuthCss')) return;
    const s = document.createElement('style');
    s.id = 'kmMaxAuthCss';
    s.textContent = `
      .km-max-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 7px;
        padding: 10px 16px; border-radius: 999px;
        border: 1.5px solid #4c6ef5; background: linear-gradient(135deg,#3b5bdb,#5f3dc4);
        color: #fff; font-weight: 700; font-size: 13.5px; cursor: pointer;
        font-family: inherit; transition: transform .12s ease, opacity .15s ease;
        margin-top: 8px; width: 100%; max-width: 320px;
      }
      .km-max-btn:hover { transform: translateY(-1px); opacity: 0.94; }
      #kmMaxModal {
        position: fixed; inset: 0; z-index: 2600;
        background: rgba(10, 16, 12, 0.65); backdrop-filter: blur(5px);
        display: flex; align-items: center; justify-content: center; padding: 14px;
      }
      #kmMaxModal.hidden { display: none !important; }
      .km-max-box {
        width: 100%; max-width: 410px; border-radius: 20px; padding: 20px;
        background: var(--surface-solid, #fff); color: var(--ink, #1e2420);
        border: 1.5px solid rgba(76,110,245,0.4); box-shadow: 0 24px 60px rgba(0,0,0,0.45);
      }
      body.dark-theme .km-max-box, html[data-theme="dark"] .km-max-box {
        background: #141e18; color: #eaf2ec; border-color: rgba(95,61,196,0.6);
      }
      .km-max-inp {
        width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 10px;
        border: 1.5px solid rgba(128,128,128,0.35); background: transparent;
        color: inherit; font-size: 16px; text-align: center; letter-spacing: 3px; font-weight: 800;
      }
    `;
    document.head.appendChild(s);
  }

  function makeSessionId() {
    return 'mx_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function openMaxModal() {
    let ov = document.getElementById('kmMaxModal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'kmMaxModal';
      document.body.appendChild(ov);
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.classList.add('hidden'); });
    }
    const botUser = (localStorage.getItem(BOT_USER_KEY) || '').trim().replace(/^@/, '');
    const sid = makeSessionId();
    const deepLink = botUser ? `https://max.ru/${encodeURIComponent(botUser)}?start=${encodeURIComponent(sid)}` : '';

    ov.classList.remove('hidden');
    ov.innerHTML = `<div class="km-max-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="margin:0;font-size:1.1rem;">Вход и регистрация через MAX</h3>
        <button type="button" id="kmMaxClose" style="border:none;background:none;color:inherit;font-size:18px;cursor:pointer;">✕</button>
      </div>
      ${botUser ? `
        <p style="font-size:13px;opacity:.85;margin:0 0 10px;">
          1. Откройте бота <strong>@${botUser}</strong> в MAX и нажмите «Старт».<br>
          2. Введите 6-значный код, который он пришлёт:
        </p>
        <a href="${deepLink}" target="_blank" rel="noopener" class="km-max-btn" style="text-decoration:none;max-width:100%;margin-bottom:12px;">Открыть бота в MAX →</a>
      ` : `
        <p style="font-size:12.5px;opacity:.85;margin:0 0 8px;">Укажите никнейм вашего бота MAX (без <code>@</code>), чтобы сформировать ссылку:</p>
        <div style="display:flex;gap:6px;margin-bottom:12px;">
          <input id="kmMaxBotInp" placeholder="se12345_bot" style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font-size:14px;" />
          <button type="button" id="kmMaxBotSave" style="padding:8px 12px;border-radius:10px;border:none;background:#2c5e3b;color:#fff;font-weight:700;cursor:pointer;">OK</button>
        </div>
      `}
      <div style="font-size:12px;opacity:.75;margin-bottom:6px;">Код сессии (если бот попросит вручную): <strong>${sid}</strong></div>
      <input class="km-max-inp" id="kmMaxCode" maxlength="6" inputmode="numeric" placeholder="000000" />
      <button type="button" id="kmMaxVerify" class="km-max-btn" style="max-width:100%;margin-top:10px;background:#2c5e3b;border-color:#2c5e3b;">✓ Подтвердить и войти</button>
      <div id="kmMaxMsg" style="font-size:12.5px;margin-top:8px;text-align:center;"></div>
    </div>`;

    ov.querySelector('#kmMaxClose').onclick = () => ov.classList.add('hidden');
    const bs = ov.querySelector('#kmMaxBotSave');
    if (bs) bs.onclick = () => {
      const v = (ov.querySelector('#kmMaxBotInp').value || '').trim().replace(/^@/, '');
      if (v) { localStorage.setItem(BOT_USER_KEY, v); openMaxModal(); }
    };

    ov.querySelector('#kmMaxVerify').onclick = async () => {
      const code = (ov.querySelector('#kmMaxCode').value || '').trim();
      const msg = ov.querySelector('#kmMaxMsg');
      if (code.length < 4) { msg.style.color = '#c33'; msg.textContent = 'Введите 6-значный код из MAX'; return; }
      msg.style.color = 'inherit'; msg.textContent = 'Проверяем код...';
      try {
        const res = await fetch(MAX_AUTH_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY },
          body: JSON.stringify({ action: 'verify', session_id: sid, code })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          msg.style.color = '#c33';
          msg.textContent = data.error || 'Код неверный или функция max-auth ещё не развёрнута.';
          return;
        }
        try {
          localStorage.setItem('km_max_user', JSON.stringify(data.user || {}));
        } catch (_) {}
        msg.style.color = '#2c5e3b';
        msg.textContent = `Успешно! Добро пожаловать, ${(data.user && data.user.name) || 'участник'}.`;
        setTimeout(() => { ov.classList.add('hidden'); location.reload(); }, 900);
      } catch (_) {
        msg.style.color = '#c33';
        msg.textContent = 'Ошибка соединения с сервером.';
      }
    };
  }

  function injectButtons() {
    // Inject next to any Telegram auth button inside modals/forms
    const tgBtns = document.querySelectorAll('#regTgBtn, #tgAuthBtn, .tg-auth-btn, [data-tg-auth], button[id*="tgLogin" i], a[href*="t.me/"]');
    tgBtns.forEach((el) => {
      const parent = el.parentElement;
      if (!parent || parent.querySelector('.km-max-btn-injected, #regMaxBtn')) return;
      const text = (el.textContent || '').toLowerCase();
      if (!text.includes('telegram') && !text.includes('телеграм') && !text.includes('tg')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'km-max-btn km-max-btn-injected';
      btn.innerHTML = '💜 Войти через MAX';
      btn.onclick = (e) => { e.preventDefault(); openMaxModal(); };
      el.insertAdjacentElement('afterend', btn);
    });
  }

  function boot() {
    injectCss();
    injectButtons();
    window._kmOpenMaxAuth = openMaxModal;
    const mo = new MutationObserver(() => injectButtons());
    mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
