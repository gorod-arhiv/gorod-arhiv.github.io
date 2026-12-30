/* chat-theme-v129.js — Настройки чата, обои, темы и персональный резерв в стиле Telegram для chat.html
 * Хранение: localStorage (km_chat_theme_v129) + экспорт/импорт резерва в JSON
 */
(function () {
  'use strict';
  const KEY = 'km_chat_theme_v129';

  const PRESETS = [
    { id: 'default', name: 'Классика', bg: '', accent: '#2c5e3b', outBg: '#2c5e3b', outFg: '#ffffff', inBg: '', preview: 'linear-gradient(135deg,#e9ede6,#d4e2d6)' },
    { id: 'forest', name: 'Лесной Козлов', bg: 'linear-gradient(160deg,#102319 0%,#1a3a2a 55%,#0e1d15 100%)', accent: '#2f6d4f', outBg: '#2f6d4f', outFg: '#ffffff', inBg: '#1d2d24', preview: 'linear-gradient(135deg,#102319,#2f6d4f)' },
    { id: 'orchard', name: 'Яблочный сад', bg: 'linear-gradient(160deg,#f3f7ee 0%,#dfecd2 55%,#f6f1e4 100%)', accent: '#3d6b35', outBg: '#3d6b35', outFg: '#ffffff', inBg: '#ffffff', preview: 'linear-gradient(135deg,#f3f7ee,#a8c994)' },
    { id: 'cathedral', name: 'Вечерний собор', bg: 'linear-gradient(160deg,#1f2836 0%,#30445e 50%,#4d3b2c 100%)', accent: '#3d6b8e', outBg: '#3d6b8e', outFg: '#ffffff', inBg: '#232f3f', preview: 'linear-gradient(135deg,#1f2836,#c88b4b)' },
    { id: 'archive', name: 'Тёплый архив', bg: 'linear-gradient(160deg,#f5efe2 0%,#e9ddc4 100%)', accent: '#6d4c2f', outBg: '#6d4c2f', outFg: '#ffffff', inBg: '#fffaf0', preview: 'linear-gradient(135deg,#f5efe2,#c6a87d)' },
    { id: 'night', name: 'Ночной Мичуринск', bg: 'radial-gradient(circle at 20% 20%,#24342d 0%,#121916 70%)', accent: '#3c7a57', outBg: '#3c7a57', outFg: '#ffffff', inBg: '#1e2824', preview: 'linear-gradient(135deg,#121916,#3c7a57)' }
  ];

  const ACCENTS = [
    { name: 'Хвойный', hex: '#2c5e3b' },
    { name: 'Изумруд', hex: '#2f6d4f' },
    { name: 'Морской', hex: '#2b6b84' },
    { name: 'Янтарный', hex: '#8b5a2b' },
    { name: 'Сливовый', hex: '#5d4375' },
    { name: 'Графит', hex: '#3b4b42' }
  ];

  const def = () => ({
    preset: 'default',
    customBg: '',
    accent: '#2c5e3b',
    fontSize: 15,
    radius: 17,
    nameColor: '#2c5e3b'
  });

  function load() {
    try {
      const r = localStorage.getItem(KEY);
      return r ? Object.assign(def(), JSON.parse(r)) : def();
    } catch (_) { return def(); }
  }
  function save(cfg) {
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (_) {}
  }

  let cfg = load();

  function injectCss() {
    if (document.getElementById('kmChatThemeV129Css')) return;
    const s = document.createElement('style');
    s.id = 'kmChatThemeV129Css';
    s.textContent = `
      #kmChatCfgBtn {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        height: 36px; padding: 0 11px; border-radius: 999px;
        border: 1px solid rgba(44,94,59,0.35); background: rgba(44,94,59,0.10);
        color: inherit; font-weight: 700; font-size: 13px; cursor: pointer;
        transition: background .15s ease, transform .12s ease; font-family: inherit;
      }
      #kmChatCfgBtn:hover { background: rgba(44,94,59,0.22); transform: translateY(-1px); }
      #kmChatCfgOverlay {
        position: fixed; inset: 0; z-index: 1400;
        background: rgba(10,16,12,0.62); backdrop-filter: blur(5px);
        display: flex; align-items: center; justify-content: center; padding: 14px;
      }
      #kmChatCfgOverlay.hidden { display: none !important; }
      .km-cc-box {
        width: 100%; max-width: 480px; max-height: 88vh; overflow-y: auto;
        background: var(--surface-solid, #ffffff); color: var(--ink, #1e2420);
        border: 1.5px solid var(--border, rgba(44,94,59,0.3));
        border-radius: 20px; padding: 18px; box-shadow: 0 24px 60px rgba(0,0,0,0.45);
      }
      body.dark-theme .km-cc-box, html[data-theme="dark"] .km-cc-box {
        background: #141e18; border-color: #2c4034; color: #eaf2ec;
      }
      .km-cc-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
      .km-cc-head h3 { margin: 0; font-size: 1.1rem; }
      .km-cc-sec {
        border: 1px solid rgba(128,128,128,0.2); border-radius: 14px;
        padding: 12px; margin-bottom: 12px; background: rgba(44,94,59,0.03);
      }
      .km-cc-sec-t { font-size: 12.5px; font-weight: 800; opacity: 0.82; margin-bottom: 8px; }
      .km-cc-preview {
        border-radius: 12px; padding: 12px; display: flex; flex-direction: column; gap: 8px;
        background-size: cover; background-position: center; border: 1px solid rgba(128,128,128,0.25);
        min-height: 112px; justify-content: center;
      }
      .km-cc-bub {
        max-width: 82%; padding: 8px 12px; font-weight: 500; box-shadow: 0 1px 4px rgba(0,0,0,0.14);
      }
      .km-cc-bub.in { align-self: flex-start; background: #fff; color: #1e2420; }
      .km-cc-bub.out { align-self: flex-end; color: #fff; }
      .km-cc-presets {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
      }
      .km-cc-pre {
        border: 2px solid transparent; border-radius: 12px; padding: 6px;
        cursor: pointer; text-align: center; background: rgba(128,128,128,0.08); color: inherit;
        font-size: 11.5px; font-weight: 700; font-family: inherit;
      }
      .km-cc-pre.active { border-color: #2c5e3b; }
      .km-cc-pre-swatch { height: 40px; border-radius: 8px; margin-bottom: 4px; }
      .km-cc-accents { display: flex; gap: 8px; flex-wrap: wrap; }
      .km-cc-dot {
        width: 28px; height: 28px; border-radius: 50%; border: 2px solid transparent;
        cursor: pointer; padding: 0;
      }
      .km-cc-dot.active { border-color: #fff; box-shadow: 0 0 0 2px #2c5e3b; }
      .km-cc-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        padding: 8px 12px; border-radius: 10px; border: 1px solid rgba(128,128,128,0.3);
        background: transparent; color: inherit; font-weight: 700; font-size: 12.5px;
        cursor: pointer; font-family: inherit;
      }
      .km-cc-btn.pri { background: #2c5e3b; border-color: #2c5e3b; color: #fff; }
      .km-cc-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
      .km-cc-range { width: 100%; accent-color: #2c5e3b; }
    `;
    document.head.appendChild(s);
  }

  function applyTheme() {
    let dyn = document.getElementById('kmChatThemeDynCss');
    if (!dyn) {
      dyn = document.createElement('style');
      dyn.id = 'kmChatThemeDynCss';
      document.head.appendChild(dyn);
    }
    const preset = PRESETS.find((p) => p.id === cfg.preset) || PRESETS[0];
    const bgCss = cfg.customBg
      ? `background-color: #141c17 !important; background-image: url("${cfg.customBg}") !important; background-size: cover !important; background-position: center center !important; background-repeat: no-repeat !important; background-attachment: fixed !important;`
      : (preset.bg ? `background: ${preset.bg} !important;` : '');
    const outBg = cfg.accent || preset.outBg || '#2c5e3b';
    const inBgCss = preset.inBg ? `background: ${preset.inBg} !important; color: ${preset.id === 'forest' || preset.id === 'cathedral' || preset.id === 'night' ? '#eaf2ec' : '#1e2420'} !important;` : '';

    dyn.textContent = `
      #feed, .feed, .messages, #messages, .chat-messages { ${bgCss} }
      .msg.out:not(.is-voice) { background: ${outBg} !important; color: #fff !important; }
      .msg.in:not(.is-voice) { ${inBgCss} }
      .msg .msg-text { font-size: ${Number(cfg.fontSize) || 15}px !important; }
      .msg { border-radius: ${Number(cfg.radius) || 17}px !important; }
      .msg.out { border-bottom-right-radius: 6px !important; }
      .msg.in { border-bottom-left-radius: 6px !important; }
      .msg-sender, .msg-author { color: ${cfg.nameColor || outBg} !important; }
    `;
  }

  function openModal() {
    let ov = document.getElementById('kmChatCfgOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'kmChatCfgOverlay';
      document.body.appendChild(ov);
    }
    ov.classList.remove('hidden');

    const render = () => {
      const preset = PRESETS.find((p) => p.id === cfg.preset) || PRESETS[0];
      const prevStyle = cfg.customBg
        ? `background-image:url('${cfg.customBg}');background-size:cover;background-position:center;`
        : (preset.bg ? `background:${preset.bg};` : 'background:linear-gradient(135deg,#e9ede6,#d4e2d6);');
      const isDarkPre = ['forest', 'cathedral', 'night'].includes(preset.id);

      ov.innerHTML = `<div class="km-cc-box">
        <div class="km-cc-head">
          <h3>⚙️ Настройки чата и обоев</h3>
          <button type="button" class="km-cc-btn" id="kmCcClose">✕</button>
        </div>

        <div class="km-cc-sec">
          <div class="km-cc-sec-t">Предпросмотр</div>
          <div class="km-cc-preview" style="${prevStyle}">
            <div class="km-cc-bub in" style="border-radius:${cfg.radius}px;font-size:${cfg.fontSize}px;${isDarkPre?'background:#1e2b24;color:#eaf2ec;':''}">
              <div style="font-size:11px;font-weight:800;color:${cfg.nameColor};margin-bottom:2px;">Козлов — Мичуринск</div>
              Доброе утро! Как вам новые обои?
            </div>
            <div class="km-cc-bub out" style="border-radius:${cfg.radius}px;font-size:${cfg.fontSize}px;background:${cfg.accent};">Отлично выглядят 👍</div>
          </div>
        </div>

        <div class="km-cc-sec">
          <div class="km-cc-sec-t">Обои и темы оформления</div>
          <div class="km-cc-presets" style="margin-bottom:10px;">
            ${PRESETS.map((p) => `
              <button type="button" class="km-cc-pre ${cfg.preset===p.id && !cfg.customBg?'active':''}" data-cc-pre="${p.id}">
                <div class="km-cc-pre-swatch" style="background:${p.preview};"></div>
                ${p.name}
              </button>
            `).join('')}
          </div>
          <div class="km-cc-row">
            <label class="km-cc-btn pri" style="cursor:pointer;">🖼️ Свои обои (фото)<input type="file" accept="image/*" id="kmCcFile" style="display:none;" /></label>
            <button type="button" class="km-cc-btn pri" id="kmCcSaveBtn">✓ Сохранить</button>
            ${cfg.customBg ? `<button type="button" class="km-cc-btn" id="kmCcClearBg">Убрать своё фото</button>` : ''}
          </div>
        </div>

        <div class="km-cc-sec">
          <div class="km-cc-sec-t">Цвет сообщений и имени</div>
          <div class="km-cc-accents">
            ${ACCENTS.map((a) => `<button type="button" class="km-cc-dot ${cfg.accent===a.hex?'active':''}" data-cc-acc="${a.hex}" title="${a.name}" style="background:${a.hex};"></button>`).join('')}
          </div>
        </div>

        <div class="km-cc-sec">
          <div class="km-cc-sec-t">Размер текста сообщений: <strong>${cfg.fontSize} px</strong></div>
          <input type="range" class="km-cc-range" id="kmCcFont" min="12" max="20" value="${cfg.fontSize}" />
          <div class="km-cc-sec-t" style="margin-top:10px;">Скругление углов блоков: <strong>${cfg.radius} px</strong></div>
          <input type="range" class="km-cc-range" id="kmCcRadius" min="6" max="24" value="${cfg.radius}" />
        </div>

        <div class="km-cc-sec">
          <div class="km-cc-sec-t">Персональный резерв (темы и обои)</div>
          <div class="km-cc-row">
            <button type="button" class="km-cc-btn" id="kmCcExport">💾 Сохранить резерв (JSON)</button>
            <label class="km-cc-btn" style="cursor:pointer;">📥 Загрузить резерв<input type="file" accept="application/json" id="kmCcImport" style="display:none;" /></label>
            <button type="button" class="km-cc-btn" id="kmCcReset">↺ Сбросить</button>
          </div>
        </div>
      </div>`;

      ov.querySelector('#kmCcClose').onclick = () => ov.classList.add('hidden');
      ov.onclick = (e) => { if (e.target === ov) ov.classList.add('hidden'); };

      ov.querySelectorAll('[data-cc-pre]').forEach((b) => {
        b.onclick = () => {
          cfg.preset = b.dataset.ccPre;
          cfg.customBg = '';
          const pr = PRESETS.find((x) => x.id === cfg.preset);
          if (pr) { cfg.accent = pr.accent; cfg.nameColor = pr.accent; }
          save(cfg); applyTheme(); render();
        };
      });
      ov.querySelectorAll('[data-cc-acc]').forEach((b) => {
        b.onclick = () => {
          cfg.accent = b.dataset.ccAcc;
          cfg.nameColor = b.dataset.ccAcc;
          save(cfg); applyTheme(); render();
        };
      });
      ov.querySelector('#kmCcFont').oninput = (e) => {
        cfg.fontSize = Number(e.target.value);
        save(cfg); applyTheme(); render();
      };
      ov.querySelector('#kmCcRadius').oninput = (e) => {
        cfg.radius = Number(e.target.value);
        save(cfg); applyTheme(); render();
      };
      ov.querySelector('#kmCcFile').onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          const img = new Image();
          img.onload = () => {
            const sc = Math.min(1, 1280 / img.width);
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * sc);
            c.height = Math.round(img.height * sc);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            cfg.customBg = c.toDataURL('image/webp', 0.78);
            save(cfg); applyTheme(); render();
          };
          img.src = r.result;
        };
        r.readAsDataURL(f);
      };
      const clr = ov.querySelector('#kmCcClearBg');
      if (clr) clr.onclick = () => { cfg.customBg = ''; save(cfg); applyTheme(); render(); };

      const saveBtn = ov.querySelector('#kmCcSaveBtn');
      if (saveBtn) {
        saveBtn.onclick = () => {
          save(cfg);
          applyTheme();
          ov.classList.add('hidden');
          const t = document.createElement('div');
          t.textContent = '✓ Обои и настройки чата сохранены';
          t.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#2c5e3b;color:#fff;padding:10px 16px;border-radius:999px;font-weight:700;font-size:13px;z-index:2000;box-shadow:0 8px 24px rgba(0,0,0,0.3);';
          document.body.appendChild(t);
          setTimeout(() => t.remove(), 2200);
        };
      }

      ov.querySelector('#kmCcExport').onclick = () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' }));
        a.download = `chat_theme_backup_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
      };
      ov.querySelector('#kmCcImport').onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          try {
            cfg = Object.assign(def(), JSON.parse(r.result));
            save(cfg); applyTheme(); render();
          } catch (_) { alert('Не удалось прочитать файл резерва.'); }
        };
        r.readAsText(f);
      };
      ov.querySelector('#kmCcReset').onclick = () => {
        cfg = def();
        save(cfg); applyTheme(); render();
      };
    };
    render();
  }

  function injectButton() {
    if (document.getElementById('kmChatCfgBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'kmChatCfgBtn';
    btn.title = 'Настройки чата, обои и темы';
    btn.innerHTML = '⚙️ <span>Настройки</span>';
    btn.onclick = openModal;

    const target = document.querySelector('.chat-head-actions, .chat-header-actions, .top-actions, .chat-head, header .actions, header');
    if (target) target.appendChild(btn);
    else {
      btn.style.cssText = 'position:fixed;top:12px;right:12px;z-index:900;';
      document.body.appendChild(btn);
    }
  }

  function boot() {
    injectCss();
    applyTheme();
    injectButton();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
