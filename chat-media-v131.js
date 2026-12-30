/* chat-media-v131.js — v131:
 * 1) Полноэкранный просмотр фото в стиле Telegram с кнопкой «Сохранить»
 * 2) Очередь прикрепления до 10 фото с предпросмотром и подписью перед отправкой
 */
(function () {
  'use strict';
  const MAX_PHOTOS = 10;
  let queuedFiles = []; // [{ file, url }]

  function injectStyles() {
    if (document.getElementById('kmChatMediaV131Css')) return;
    const s = document.createElement('style');
    s.id = 'kmChatMediaV131Css';
    s.textContent = `
      /* Telegram-style lightbox */
      #kmPhotoViewer {
        position: fixed; inset: 0; z-index: 2500;
        background: rgba(8, 12, 10, 0.94);
        backdrop-filter: blur(8px);
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
      }
      #kmPhotoViewer.hidden { display: none !important; }
      .km-pv-top {
        position: fixed; top: 0; left: 0; right: 0;
        display: flex; align-items: center; justify-content: space-between;
        padding: 12px 18px;
        background: linear-gradient(180deg, rgba(0,0,0,0.65), transparent);
        z-index: 2502;
      }
      .km-pv-actions { display: flex; gap: 10px; align-items: center; }
      .km-pv-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        height: 38px; padding: 0 14px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.22);
        background: rgba(255,255,255,0.12);
        color: #fff; font-weight: 700; font-size: 13px;
        cursor: pointer; text-decoration: none; font-family: inherit;
        transition: background .15s ease;
      }
      .km-pv-btn:hover { background: rgba(255,255,255,0.24); }
      .km-pv-btn.save { background: #2c5e3b; border-color: #3f8454; }
      .km-pv-btn.save:hover { background: #38754b; }
      .km-pv-img {
        max-width: 94vw; max-height: 86vh;
        object-fit: contain; border-radius: 10px;
        box-shadow: 0 18px 60px rgba(0,0,0,0.55);
        user-select: none;
      }
      /* Photo preview queue bar */
      #kmPhotoQueueBar {
        display: flex; align-items: center; gap: 8px;
        padding: 8px 12px;
        background: rgba(44, 94, 59, 0.08);
        border-top: 1px solid rgba(44, 94, 59, 0.25);
        overflow-x: auto;
      }
      #kmPhotoQueueBar.hidden { display: none !important; }
      .km-pq-count {
        font-size: 12px; font-weight: 800; color: #2c5e3b;
        white-space: nowrap; padding: 4px 8px;
        background: rgba(44,94,59,0.12); border-radius: 999px;
      }
      .km-pq-item {
        position: relative; flex: 0 0 auto;
        width: 56px; height: 56px; border-radius: 10px;
        overflow: hidden; border: 1.5px solid rgba(44,94,59,0.45);
        background: #141c17;
      }
      .km-pq-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .km-pq-rm {
        position: absolute; top: 2px; right: 2px;
        width: 18px; height: 18px; border-radius: 50%;
        border: none; background: rgba(0,0,0,0.72); color: #fff;
        font-size: 11px; line-height: 18px; text-align: center;
        cursor: pointer; padding: 0;
      }
      .km-pq-send {
        margin-left: auto; flex: 0 0 auto;
        height: 34px; padding: 0 12px; border-radius: 999px;
        border: none; background: #2c5e3b; color: #fff;
        font-weight: 700; font-size: 12.5px; cursor: pointer;
        font-family: inherit;
      }
      .km-pq-send:hover { background: #38754b; }
            #feed img, .feed img { cursor: zoom-in; }
      .km-album-grid {
        display: grid; gap: 3px; border-radius: 12px; overflow: hidden;
        margin-bottom: 4px; max-width: 320px;
      }
      .km-album-grid.c2 { grid-template-columns: repeat(2, 1fr); }
      .km-album-grid.c3 { grid-template-columns: repeat(3, 1fr); }
      .km-album-grid img {
        width: 100%; height: 118px; object-fit: cover; display: block;
        border-radius: 4px; cursor: zoom-in;
      }
      .km-album-grid.c2 img { height: 140px; }
    `;
    document.head.appendChild(s);
  }

  function showToast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#2c5e3b;color:#fff;padding:10px 16px;border-radius:999px;font-weight:700;font-size:13px;z-index:2600;box-shadow:0 8px 24px rgba(0,0,0,0.35);';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }

  function openViewer(src, filename) {
    let pv = document.getElementById('kmPhotoViewer');
    if (!pv) {
      pv = document.createElement('div');
      pv.id = 'kmPhotoViewer';
      pv.innerHTML = `
        <div class="km-pv-top">
          <div style="color:#fff;font-weight:700;font-size:13.5px;opacity:0.9;" id="kmPvName">Фото</div>
          <div class="km-pv-actions">
            <a class="km-pv-btn save" id="kmPvSave" download href="#">⬇ Сохранить</a>
            <button type="button" class="km-pv-btn" id="kmPvClose" title="Закрыть">✕</button>
          </div>
        </div>
        <img class="km-pv-img" id="kmPvImg" alt="Фото" />
      `;
      document.body.appendChild(pv);
      pv.querySelector('#kmPvClose').onclick = () => pv.classList.add('hidden');
      pv.addEventListener('click', (e) => { if (e.target === pv) pv.classList.add('hidden'); });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !pv.classList.contains('hidden')) pv.classList.add('hidden');
      });
    }
    const img = pv.querySelector('#kmPvImg');
    const save = pv.querySelector('#kmPvSave');
    const nm = pv.querySelector('#kmPvName');
    img.src = src;
    save.href = src;
    save.download = filename || 'photo.jpg';
    nm.textContent = filename || 'Фото';
    pv.classList.remove('hidden');
  }

  function bindLightbox() {
    document.addEventListener('click', (e) => {
      const img = e.target.closest && e.target.closest('#feed img, .feed img, .km-sm-grid img');
      if (!img) return;
      if (img.classList.contains('avatar') || img.closest('.avatar, .msg-avatar, .peer-av')) return;
      const src = img.currentSrc || img.src;
      if (!src) return;
      e.preventDefault();
      e.stopPropagation();
      const name = (img.getAttribute('alt') || img.dataset.name || 'photo.jpg').trim() || 'photo.jpg';
      openViewer(src, name);
    }, true);
  }

  function ensureQueueBar() {
    let bar = document.getElementById('kmPhotoQueueBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'kmPhotoQueueBar';
      bar.className = 'hidden';
      const composer = document.querySelector('.composer, #composer, .chat-input-bar, .input-bar');
      if (composer && composer.parentNode) {
        composer.parentNode.insertBefore(bar, composer);
      } else {
        const msgInput = document.getElementById('msgInput');
        if (msgInput && msgInput.parentNode && msgInput.parentNode.parentNode) {
          msgInput.parentNode.parentNode.insertBefore(bar, msgInput.parentNode);
        } else {
          document.body.appendChild(bar);
        }
      }
    }
    return bar;
  }

  function renderQueue() {
    const bar = ensureQueueBar();
    if (!queuedFiles.length) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    bar.classList.remove('hidden');
    bar.innerHTML = `<span class="km-pq-count">${queuedFiles.length}/${MAX_PHOTOS}</span>`
      + queuedFiles.map((q, idx) => `
          <div class="km-pq-item">
            <img src="${q.url}" alt="" />
            <button type="button" class="km-pq-rm" data-pq-rm="${idx}" title="Убрать">✕</button>
          </div>
        `).join('')
      + `<button type="button" class="km-pq-send" id="kmPqSendNow">Отправить (${queuedFiles.length})</button>`;

    bar.querySelectorAll('[data-pq-rm]').forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.pqRm);
        if (!isNaN(i) && queuedFiles[i]) {
          try { URL.revokeObjectURL(queuedFiles[i].url); } catch (_) {}
          queuedFiles.splice(i, 1);
          renderQueue();
        }
      };
    });
    const sendNow = bar.querySelector('#kmPqSendNow');
    if (sendNow) sendNow.onclick = () => flushQueue();
  }

  function flushQueue() {
    if (!queuedFiles.length) return;
    const msgInput = document.getElementById('msgInput');
    const caption = msgInput ? msgInput.value.trim() : '';
    const peerFn = typeof window.uidOf === 'function' ? window.uidOf : (p => p && (p.id || p.uid || ''));
    const items = queuedFiles.slice();
    queuedFiles = [];
    renderQueue();
    if (msgInput) msgInput.value = '';

    const ctx = typeof window._kmGetChatCtx === 'function' ? window._kmGetChatCtx() : {
      dialog_id: window.activeDialogId || '',
      from_id: window.myId || '',
      to_id: window.activePeer ? peerFn(window.activePeer) : ''
    };
    const sender = typeof window._kmChatSendBridge === 'function' ? window._kmChatSendBridge
      : (typeof window.sendMessage === 'function' ? window.sendMessage : null);

    if (!sender || !ctx.to_id) {
      showToast('Выберите чат перед отправкой фото');
      return;
    }

    items.forEach((q, idx) => {
      const f = q.file;
      const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().slice(0, 8);
      const isImg = f.type.startsWith('image/');
      const isAud = f.type.startsWith('audio/');
      const msg = {
        id: 'mf_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).slice(2, 6),
        dialog_id: ctx.dialog_id,
        from_id: ctx.from_id,
        to_id: ctx.to_id,
        text: idx === 0 ? caption : '',
        msg_type: isImg ? 'image' : (isAud ? 'voice' : 'file'),
        media_name: f.name,
        _localUrl: q.url,
        created_at: new Date().toISOString(),
        read: false,
        _pending: true
      };
      sender(msg, f, ext);
    });
  }

  function bindFileQueue() {
    const fileInput = document.getElementById('fileInput');
    if (!fileInput) return;
    fileInput.setAttribute('multiple', 'multiple');

    fileInput.addEventListener('change', (e) => {
      const files = Array.from(fileInput.files || []);
      if (!files.length) return;
      const images = files.filter(f => f.type.startsWith('image/'));
      if (!images.length) return; // non-images keep default flow

      e.stopImmediatePropagation();
      fileInput.value = '';

      let added = 0;
      for (const f of images) {
        if (queuedFiles.length >= MAX_PHOTOS) {
          showToast(`Максимум ${MAX_PHOTOS} фото за раз`);
          break;
        }
        if (f.size > 9.5 * 1024 * 1024) {
          showToast(`${f.name}: больше 9,5 МБ`);
          continue;
        }
        queuedFiles.push({ file: f, url: URL.createObjectURL(f) });
        added++;
      }
      if (added) {
        renderQueue();
        const msgInput = document.getElementById('msgInput');
        if (msgInput) msgInput.focus();
      }
    }, true);

    const sendBtn = document.getElementById('sendBtn');
    if (sendBtn) {
      sendBtn.addEventListener('click', (e) => {
        if (queuedFiles.length) {
          e.preventDefault();
          e.stopImmediatePropagation();
          flushQueue();
        }
      }, true);
    }

    const msgInput = document.getElementById('msgInput');
    if (msgInput) {
      msgInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && queuedFiles.length) {
          e.preventDefault();
          e.stopImmediatePropagation();
          flushQueue();
        }
      }, true);
    }
  }

  function groupPhotoAlbums() {
    const feed = document.getElementById('feed');
    if (!feed) return;
    const msgs = Array.from(feed.querySelectorAll('.msg'));
    let i = 0;
    while (i < msgs.length) {
      const m = msgs[i];
      if (m.dataset.kmAlbumDone) { i++; continue; }
      const imgs = m.querySelectorAll('img:not(.avatar):not(.msg-avatar)');
      if (imgs.length !== 1) { i++; continue; }
      const dir = m.classList.contains('out') ? 'out' : (m.classList.contains('in') ? 'in' : '');
      if (!dir) { i++; continue; }

      const group = [m];
      let j = i + 1;
      while (j < msgs.length && group.length < 10) {
        const next = msgs[j];
        if (next.dataset.kmAlbumDone) break;
        const ndir = next.classList.contains('out') ? 'out' : (next.classList.contains('in') ? 'in' : '');
        if (ndir !== dir) break;
        const nimgs = next.querySelectorAll('img:not(.avatar):not(.msg-avatar)');
        if (nimgs.length !== 1) break;
        // Stop grouping if this next bubble has its own non-empty text caption
        const ntxt = (next.querySelector('.msg-text')?.textContent || '').trim();
        if (ntxt) break;
        group.push(next);
        j++;
      }

      if (group.length >= 2) {
        const grid = document.createElement('div');
        grid.className = 'km-album-grid ' + (group.length <= 4 ? 'c2' : 'c3');
        group.forEach((el) => {
          const im = el.querySelector('img:not(.avatar):not(.msg-avatar)');
          if (im) grid.appendChild(im);
          el.dataset.kmAlbumDone = '1';
        });
        const firstImgWrap = m.querySelector('.msg-media, .media-wrap') || m.firstChild;
        if (firstImgWrap && firstImgWrap.parentNode === m) {
          m.insertBefore(grid, firstImgWrap);
        } else {
          m.prepend(grid);
        }
        // Hide the absorbed duplicate bubbles cleanly
        for (let k = 1; k < group.length; k++) {
          group[k].style.display = 'none';
        }
      }
      i = j;
    }
  }

  function observeAlbums() {
    const feed = document.getElementById('feed');
    if (!feed) return;
    groupPhotoAlbums();
    let raf = 0;
    const mo = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; groupPhotoAlbums(); });
    });
    mo.observe(feed, { childList: true, subtree: false });
  }

  function boot() {
    injectStyles();
    bindLightbox();
    bindFileQueue();
    observeAlbums();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
