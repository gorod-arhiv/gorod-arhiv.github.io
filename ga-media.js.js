/* Свой голосовой плеер + расшифровка для всех <audio> на сайте */
(() => {
document.head.insertAdjacentHTML('beforeend', `<style>
.vp{display:block;width:260px;max-width:100%;box-sizing:border-box;margin:6px 0;padding:8px 10px;border-radius:16px;
 border:1px solid color-mix(in srgb,currentColor 22%,transparent);background:color-mix(in srgb,currentColor 7%,transparent);font-size:13px}
.vp-row{display:flex;align-items:center;gap:8px;flex-wrap:nowrap}
.vp button{font:inherit;color:inherit;background:color-mix(in srgb,currentColor 12%,transparent);border:0;border-radius:10px;padding:4px 8px;margin:0;cursor:pointer}
.vp .vp-play{width:38px;height:38px;flex:none;border-radius:50%;padding:0;font-size:16px}
.vp-wave{display:flex;align-items:center;gap:2px;height:28px;cursor:pointer;touch-action:none}
.vp-wave i{flex:1;background:currentColor;opacity:.3;border-radius:2px}
.vp-wave i.on{opacity:1}
.vp input[type=range]{flex:1;min-width:0;width:auto;padding:0;margin:0;accent-color:currentColor}
.vp-text{margin-top:6px;white-space:pre-wrap;line-height:1.4}
</style>`);

const BARS = 40;
const fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
const decode = async (src, rate) => {
  const data = await (await fetch(src)).arrayBuffer();
  return new OfflineAudioContext(1, 1, rate).decodeAudioData(data);
};

// Распознавание речи прямо в браузере (Whisper), без ключей и оплаты
let model;
const getModel = () => model ||= import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.1')
  .then(t => t.pipeline('automatic-speech-recognition', 'Xenova/whisper-base', { dtype: 'q8' }))
  .catch(e => { model = null; throw e; });

async function transcribe(src) {
  const key = 'vp:' + src.length + ':' + src.slice(-60);
  try { const saved = localStorage.getItem(key); if (saved) return saved; } catch (e) {}
  const buf = await decode(src, 16000);
  const run = await getModel();
  const res = await run(buf.getChannelData(0), { language: 'russian', task: 'transcribe', chunk_length_s: 30, stride_length_s: 5 });
  const text = res.text.trim();
  try { localStorage.setItem(key, text); } catch (e) {}
  return text;
}

function init(audio) {
  const src = audio.getAttribute('src');
  if (audio.dataset.vp || !src) return;
  audio.dataset.vp = 1;
  audio.controls = false;
  audio.style.display = 'none';
  const box = document.createElement('div');
  box.className = 'vp';
  box.innerHTML = `<div class="vp-row"><button type="button" class="vp-play" translate="no" aria-label="Слушать">▶</button>
    <div style="flex:1;min-width:0"><div class="vp-wave"></div><small class="vp-time notranslate" translate="no">0:00</small></div></div>
    <div class="vp-row"><button type="button" class="vp-speed notranslate" translate="no" aria-label="Скорость">1×</button>
    <span aria-hidden="true">🔊</span><input type="range" min="0" max="1" step="0.05" value="1" aria-label="Громкость">
    <button type="button" class="vp-tr">Текст</button></div><div class="vp-text" hidden></div>`;
  const $ = s => box.querySelector(s);
  const play = $('.vp-play'), wave = $('.vp-wave'), time = $('.vp-time'), speed = $('.vp-speed'), tr = $('.vp-tr'), out = $('.vp-text');
  audio.before(box);
  box.addEventListener('click', e => e.stopPropagation());

  const bars = Array.from({ length: BARS }, (_, i) => {
    const b = wave.appendChild(document.createElement('i'));
    b.style.height = 25 + Math.abs(Math.sin(i * 1.7)) * 70 + '%';
    return b;
  });
  let length = 0;
  const total = () => isFinite(audio.duration) && audio.duration ? audio.duration : length;
  const draw = () => {
    const p = total() ? audio.currentTime / total() : 0;
    bars.forEach((b, i) => b.classList.toggle('on', i / BARS < p));
    time.textContent = audio.currentTime ? fmt(audio.currentTime) + ' / ' + fmt(total()) : fmt(total());
  };
  decode(src, 44100).then(buf => {
    const ch = buf.getChannelData(0), n = Math.floor(ch.length / BARS);
    const peaks = bars.map((_, i) => { let s = 0; for (let j = i * n; j < (i + 1) * n; j++) s += ch[j] * ch[j]; return Math.sqrt(s / n); });
    const max = Math.max(...peaks) || 1;
    bars.forEach((b, i) => b.style.height = Math.max(12, peaks[i] / max * 100) + '%');
    length = buf.duration; draw();
  }).catch(() => {});

  play.onclick = () => audio.paused ? audio.play() : audio.pause();
  audio.addEventListener('play', () => play.textContent = '❚❚');
  audio.addEventListener('pause', () => play.textContent = '▶');
  ['timeupdate', 'loadedmetadata', 'ended'].forEach(e => audio.addEventListener(e, draw));

  const seek = e => {
    const r = wave.getBoundingClientRect();
    if (total()) audio.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * total();
    draw();
  };
  wave.onpointerdown = e => { wave.setPointerCapture(e.pointerId); seek(e); };
  wave.onpointermove = e => { if (wave.hasPointerCapture(e.pointerId)) seek(e); };

  const speeds = [1, 1.5, 2, 0.5]; let k = 0;
  speed.onclick = () => {
    k = (k + 1) % speeds.length;
    audio.playbackRate = audio.defaultPlaybackRate = speeds[k];
    speed.textContent = speeds[k] + '×';
  };
  $('input').oninput = e => audio.volume = +e.target.value;

  let done = false;
  tr.onclick = async () => {
    if (done) { out.hidden = !out.hidden; return; }
    tr.disabled = true; out.hidden = false;
    out.textContent = 'Распознаю… В первый раз это может занять несколько минут.';
    try { out.textContent = await transcribe(src) || 'Речь не распознана.'; done = true; }
    catch (e) { console.error(e); out.textContent = 'Не удалось распознать. Проверьте интернет и нажмите ещё раз.'; }
    tr.disabled = false;
  };
  draw();
}

document.addEventListener('play', e => {
  document.querySelectorAll('audio').forEach(a => a !== e.target && a.pause());
}, true);

const scan = () => document.querySelectorAll('audio').forEach(init);
new MutationObserver(scan).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
scan();
})();
