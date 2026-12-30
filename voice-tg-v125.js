/* voice-tg-v125.js — Улучшенные голосовые сообщения в стиле Telegram для chat.html
 * Добавляет:
 *  - Переключатель скорости (1× / 1.5× / 2×) с сохранением выбора
 *  - Автопереход к следующему голосовому сообщению после окончания текущего
 *  - Кнопку скачивания аудиофайла в каждом пузырьке
 *  - Компактную верхнюю полоску мини-плеера при прослушивании
 *  - Пульсирующую красную точку во время записи
 */
(function () {
  'use strict';
  const SPEED_KEY = 'km_voice_speed_v125';
  const SPEEDS = [1, 1.5, 2];
  let curSpeed = Number(localStorage.getItem(SPEED_KEY) || 1);
  if (!SPEEDS.includes(curSpeed)) curSpeed = 1;

  function injectCss() {
    if (document.getElementById('kmVoiceTgCss')) return;
    const s = document.createElement('style');
    s.id = 'kmVoiceTgCss';
    s.textContent = `
      .msg.is-voice { transition: transform .12s ease, box-shadow .15s ease; }
      .msg.is-voice:hover { box-shadow: 0 4px 14px rgba(0,0,0,0.16); }
      .msg.is-voice .waveform { cursor: pointer; align-items: center; }
      .msg.is-voice .wave-bar { border-radius: 99px; transition: opacity .12s ease, transform .12s ease; }
      .msg.is-voice .waveform:hover .wave-bar { opacity: 0.95; }
      .km-v-tools {
        display: inline-flex; align-items: center; gap: 5px; margin-left: 4px;
      }
      .km-v-speed {
        border: 0; background: rgba(255,255,255,0.22); color: #fff;
        font-size: 11px; font-weight: 800; padding: 3px 7px; border-radius: 999px;
        cursor: pointer; line-height: 1.2; font-family: inherit;
        transition: background .15s ease;
      }
      .km-v-speed:hover { background: rgba(255,255,255,0.34); }
      .km-v-dl {
        display: inline-flex; align-items: center; justify-content: center;
        width: 24px; height: 24px; border-radius: 50%;
        background: rgba(255,255,255,0.18); color: #fff; text-decoration: none;
        font-size: 12px; transition: background .15s ease;
      }
      .km-v-dl:hover { background: rgba(255,255,255,0.32); }
      #kmVoiceMiniBar {
        position: fixed; top: 58px; left: 50%; transform: translateX(-50%);
        z-index: 900; display: flex; align-items: center; gap: 10px;
        padding: 7px 14px; border-radius: 999px;
        background: rgba(23, 34, 28, 0.94); color: #fff; font-size: 12.5px; font-weight: 700;
        box-shadow: 0 8px 24px rgba(0,0,0,0.32); backdrop-filter: blur(8px);
      }
      #kmVoiceMiniBar.hidden { display: none !important; }
      #kmVoiceMiniBar button {
        border: 0; background: rgba(255,255,255,0.18); color: #fff;
        border-radius: 999px; padding: 3px 9px; font-size: 11.5px; font-weight: 700; cursor: pointer;
      }
      @keyframes kmRecPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.55); }
        50% { box-shadow: 0 0 0 8px rgba(220, 38, 38, 0); }
      }
      .rec-active, .is-recording { animation: kmRecPulse 1.2s infinite; }
    `;
    document.head.appendChild(s);
  }

  function applySpeedAll(rate) {
    curSpeed = rate;
    localStorage.setItem(SPEED_KEY, String(rate));
    document.querySelectorAll('.km-v-speed').forEach((b) => { b.textContent = rate + '×'; });
    const miniSpd = document.getElementById('kmMiniSpeed');
    if (miniSpd) miniSpd.textContent = rate + '×';
    if (window._kmActiveVoiceAudio) {
      try { window._kmActiveVoiceAudio.playbackRate = rate; } catch (_) {}
    }
    document.querySelectorAll('audio').forEach((a) => {
      try { a.playbackRate = rate; } catch (_) {}
    });
  }

  function cycleSpeed() {
    const idx = SPEEDS.indexOf(curSpeed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    applySpeedAll(next);
  }

  function ensureMiniBar() {
    let bar = document.getElementById('kmVoiceMiniBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'kmVoiceMiniBar';
      bar.className = 'hidden';
      bar.innerHTML = `<span>🎧 Голосовое сообщение</span>
        <button type="button" id="kmMiniSpeed">${curSpeed}×</button>
        <button type="button" id="kmMiniClose">✕</button>`;
      document.body.appendChild(bar);
      bar.querySelector('#kmMiniSpeed').onclick = cycleSpeed;
      bar.querySelector('#kmMiniClose').onclick = () => {
        bar.classList.add('hidden');
        document.querySelectorAll('audio').forEach((a) => { try { a.pause(); } catch (_) {} });
      };
    }
    return bar;
  }

  function enhanceBubble(el) {
    if (!el || el.dataset.kmTgVoice === '1') return;
    el.dataset.kmTgVoice = '1';
    const row = el.querySelector('.voice-row');
    const playBtn = el.querySelector('.voice-play');
    if (!row || !playBtn) return;
    const src = playBtn.getAttribute('data-src') || '';

    const tools = document.createElement('div');
    tools.className = 'km-v-tools';

    const spdBtn = document.createElement('button');
    spdBtn.type = 'button';
    spdBtn.className = 'km-v-speed';
    spdBtn.title = 'Скорость воспроизведения';
    spdBtn.textContent = curSpeed + '×';
    spdBtn.onclick = (e) => { e.stopPropagation(); cycleSpeed(); };
    tools.appendChild(spdBtn);

    if (src) {
      const dl = document.createElement('a');
      dl.className = 'km-v-dl';
      dl.href = src;
      dl.download = 'voice_message.webm';
      dl.title = 'Скачать голосовое';
      dl.textContent = '⬇';
      dl.onclick = (e) => e.stopPropagation();
      tools.appendChild(dl);
    }

    row.appendChild(tools);

    playBtn.addEventListener('click', () => {
      const bar = ensureMiniBar();
      bar.classList.remove('hidden');
      setTimeout(() => {
        if (window.activeAudio) {
          window._kmActiveVoiceAudio = window.activeAudio;
          try { window.activeAudio.playbackRate = curSpeed; } catch (_) {}
          if (!window.activeAudio._kmAutoNextWired) {
            window.activeAudio._kmAutoNextWired = true;
            window.activeAudio.addEventListener('ended', () => {
              const all = Array.from(document.querySelectorAll('.msg.is-voice .voice-play'));
              const curIdx = all.indexOf(playBtn);
              if (curIdx >= 0 && curIdx + 1 < all.length) {
                setTimeout(() => all[curIdx + 1].click(), 250);
              } else {
                bar.classList.add('hidden');
              }
            });
          }
        }
      }, 60);
    });
  }

  function scan() {
    document.querySelectorAll('.msg.is-voice').forEach(enhanceBubble);
  }

  function boot() {
    injectCss();
    ensureMiniBar();
    scan();
    const obs = new MutationObserver(() => scan());
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
