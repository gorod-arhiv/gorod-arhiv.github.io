/* edu-extras-v123.js — Расширенные инструменты для teachers.html, students.html и admin.html
 * Проект «Города-архивы: Козлов — Мичуринск (2026–2045)»
 * Хранение: localStorage (мгновенно) + фоновая синхронизация в Supabase data.siteContent.eduExtras
 */
(function () {
  'use strict';
  const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
  const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
  const CACHE_KEY = 'km_edu_extras_v123';
  const BOOKMARKS_KEY = 'km_stu_bookmarks_v123';
  const NOTES_KEY = 'km_stu_notes_v123';
  const PREP_KEY = 'km_stu_prep_v123';
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (!['teachers.html', 'students.html', 'admin.html'].includes(page)) return;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => 'ex_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
  const jget = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const toast = (msg) => {
    const t = document.createElement('div');
    t.className = 'km-edu-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
  };

  function defaults() {
    return {
      roster: ['Иванов Алексей', 'Петрова Мария', 'Смирнов Кирилл', 'Соколова Анна', 'Морозов Егор'],
      sources: [
        { id: 'src1', title: 'Боголюбский собор — архивный обзор', url: './memory.html', note: 'Использовать на уроке о купеческом Козлове' },
        { id: 'src2', title: 'Справочник улиц: раньше → сейчас', url: './index.html', note: 'Сравнение топонимов' }
      ],
      attendance: { lessons: ['Урок 1', 'Урок 2'], marks: {} },
      goldenWorks: [],
      parkingQuestions: [],
      moodVotes: { ok: 0, mid: 0, hard: 0 },
      calendar: [
        { id: 'cal1', date: 'Сентябрь', topic: 'Основание крепости Козлов (1635)', done: true },
        { id: 'cal2', date: 'Октябрь', topic: 'Купеческий Козлов и железная дорога (1866)', done: false },
        { id: 'cal3', date: 'Ноябрь', topic: 'Подвиг народа (1941–1945)', done: false }
      ],
      quizSettings: {},
      achievements: [
        { id: 'ach1', text: 'Первый участник прошёл учебный маршрут по городу' },
        { id: 'ach2', text: 'Открыт набор карточек запоминания по датам 1635–1945' }
      ]
    };
  }

  function norm(raw) {
    const d = defaults();
    if (!raw || typeof raw !== 'object') return d;
    Object.keys(d).forEach((k) => { if (raw[k] !== undefined) d[k] = raw[k]; });
    if (!d.attendance || typeof d.attendance !== 'object') d.attendance = defaults().attendance;
    if (!Array.isArray(d.attendance.lessons)) d.attendance.lessons = ['Урок 1'];
    if (!d.attendance.marks || typeof d.attendance.marks !== 'object') d.attendance.marks = {};
    if (!d.moodVotes || typeof d.moodVotes !== 'object') d.moodVotes = { ok: 0, mid: 0, hard: 0 };
    return d;
  }

  let _ext = norm(jget(CACHE_KEY, null));

  function saveLocal() { jset(CACHE_KEY, _ext); }
  async function syncRemote() {
    saveLocal();
    try {
      const c1 = new AbortController(); const t1 = setTimeout(() => c1.abort(), 5000);
      const r = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, signal: c1.signal
      });
      clearTimeout(t1);
      if (!r.ok) return;
      const rows = await r.json();
      const data = (rows && rows[0] && rows[0].data) || {};
      if (!data.siteContent) data.siteContent = {};
      data.siteContent.eduExtras = _ext;
      const c2 = new AbortController(); const t2 = setTimeout(() => c2.abort(), 5000);
      await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main`, {
        method: 'PATCH',
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ data }), signal: c2.signal
      });
      clearTimeout(t2);
    } catch (_) {}
  }

  async function loadRemote() {
    try {
      const c = new AbortController(); const t = setTimeout(() => c.abort(), 4500);
      const r = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main&select=data`, {
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, signal: c.signal
      });
      clearTimeout(t);
      if (r.ok) {
        const rows = await r.json();
        const raw = rows && rows[0] && rows[0].data && rows[0].data.siteContent && rows[0].data.siteContent.eduExtras;
        if (raw) { _ext = norm(raw); saveLocal(); }
      }
    } catch (_) {}
    return _ext;
  }

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = 880; g.gain.value = 0.08;
      o.start(); setTimeout(() => { o.stop(); ctx.close(); }, 350);
    } catch (_) {}
  }

  function injectExtraCss() {
    if (document.getElementById('kmEduEx123Css')) return;
    const s = document.createElement('style');
    s.id = 'kmEduEx123Css';
    s.textContent = `
      .km-ex-reader { font-size: 17px !important; line-height: 1.75 !important; letter-spacing: 0.01em; }
      .km-ex-errword { cursor: pointer; padding: 1px 4px; border-radius: 5px; transition: background .15s; }
      .km-ex-errword:hover { background: rgba(44,94,59,0.16); }
      .km-ex-errword.hit { background: #dcfce7; color: #166534; font-weight: 700; }
      .km-ex-errword.miss { background: #fee2e2; color: #991b1b; }
      .km-ex-chip {
        display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 999px;
        border: 1px solid var(--border,#cbd5e1); background: rgba(44,94,59,0.06);
        font-size: 12px; font-weight: 600; cursor: pointer; color: inherit;
      }
      .km-ex-chip:hover { border-color: var(--accent,#2c5e3b); }
      .km-ex-bar { height: 10px; border-radius: 999px; background: rgba(128,128,128,.2); overflow: hidden; }
      .km-ex-bar > div { height: 100%; background: var(--accent,#2c5e3b); transition: width .25s ease; }
      .km-ex-print-box { border: 1.5px dashed #475569; border-radius: 10px; padding: 14px; margin: 10px 0; page-break-inside: avoid; }
    `;
    document.head.appendChild(s);
  }

  /* ================== TEACHERS.HTML EXTRA TOOLS ================== */
  async function initTeachersEx() {
    const parent = document.getElementById('tchCab') || document.querySelector('main') || document.body;
    await loadRemote();
    let root = document.getElementById('kmEduExTeacher');
    if (!root) {
      root = document.createElement('section');
      root.id = 'kmEduExTeacher';
      root.className = 'km-edu-wrap';
      parent.appendChild(root);
    }
    let tab = 'timer';
    let tSec = 300, tInt = null;

    function render() {
      root.innerHTML = `
        <div class="km-edu-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="margin:0;font-size:1.2rem;">Инструменты урока, журнал и аналитика</h2>
            <span class="km-edu-badge">v123</span>
          </div>
          <div class="km-edu-tabs km-edu-no-print">
            <button type="button" class="km-edu-tab ${tab === 'timer' ? 'active' : ''}" data-xt="timer">Таймер и колесо</button>
            <button type="button" class="km-edu-tab ${tab === 'journal' ? 'active' : ''}" data-xt="journal">Журнал оценок</button>
            <button type="button" class="km-edu-tab ${tab === 'rubric' ? 'active' : ''}" data-xt="rubric">Рубрикатор и Золотой фонд</button>
            <button type="button" class="km-edu-tab ${tab === 'sources' ? 'active' : ''}" data-xt="sources">Источники и вопросы</button>
            <button type="button" class="km-edu-tab ${tab === 'print' ? 'active' : ''}" data-xt="print">Раздатки, QR и до/после</button>
            <button type="button" class="km-edu-tab ${tab === 'plan' ? 'active' : ''}" data-xt="plan">Календарь и портфолио</button>
          </div>
          <div id="kmExTchBody"></div>
        </div>
      `;
      root.querySelectorAll('[data-xt]').forEach((b) => { b.onclick = () => { tab = b.dataset.xt; render(); }; });
      const body = root.querySelector('#kmExTchBody');
      if (tab === 'timer') drawTimer(body);
      if (tab === 'journal') drawJournal(body);
      if (tab === 'rubric') drawRubric(body);
      if (tab === 'sources') drawSources(body);
      if (tab === 'print') drawPrintAndQr(body);
      if (tab === 'plan') drawPlanAndPortfolio(body);
    }

    function fmtTime(s) {
      const m = Math.floor(s / 60), r = s % 60;
      return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
    }

    function drawTimer(el) {
      el.innerHTML = `
        <div class="km-edu-grid2">
          <div class="km-edu-item" style="text-align:center;">
            <div style="font-weight:700;margin-bottom:8px;">⏱ Таймер урока</div>
            <div id="xtClock" style="font-size:2.6rem;font-weight:800;letter-spacing:2px;margin:8px 0;">${fmtTime(tSec)}</div>
            <div class="km-edu-row" style="justify-content:center;margin-bottom:8px;">
              <button type="button" class="km-edu-btn sm" data-tset="300">5 мин</button>
              <button type="button" class="km-edu-btn sm" data-tset="600">10 мин</button>
              <button type="button" class="km-edu-btn sm" data-tset="2700">45 мин</button>
            </div>
            <div class="km-edu-row" style="justify-content:center;">
              <button type="button" class="km-edu-btn pri sm" id="xtStart">▶ Старт / Пауза</button>
              <button type="button" class="km-edu-btn sm" id="xtReset">↺ Сброс</button>
            </div>
          </div>
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:8px;">🎡 Колесо случайного ответа</div>
            <div id="xtPickOut" style="font-size:1.3rem;font-weight:800;text-align:center;padding:14px;border-radius:10px;background:rgba(44,94,59,0.09);margin-bottom:8px;">Нажмите «Выбрать»</div>
            <div class="km-edu-row" style="margin-bottom:8px;">
              <button type="button" class="km-edu-btn pri" id="xtSpin" style="flex:1;">🎲 Выбрать ученика</button>
            </div>
            <textarea class="km-edu-ta" id="xtRoster" rows="3" placeholder="По одному ученику на строку...">${esc(_ext.roster.join('\n'))}</textarea>
            <button type="button" class="km-edu-btn sm" id="xtSaveRoster" style="margin-top:6px;">Сохранить список</button>
          </div>
        </div>
      `;
      el.querySelectorAll('[data-tset]').forEach((b) => {
        b.onclick = () => { if (tInt) { clearInterval(tInt); tInt = null; } tSec = Number(b.dataset.tset); el.querySelector('#xtClock').textContent = fmtTime(tSec); };
      });
      el.querySelector('#xtStart').onclick = () => {
        if (tInt) { clearInterval(tInt); tInt = null; return; }
        tInt = setInterval(() => {
          if (tSec > 0) { tSec--; const c = document.getElementById('xtClock'); if (c) c.textContent = fmtTime(tSec); }
          else { clearInterval(tInt); tInt = null; beep(); toast('⏰ Время вышло!'); }
        }, 1000);
      };
      el.querySelector('#xtReset').onclick = () => { if (tInt) { clearInterval(tInt); tInt = null; } tSec = 300; el.querySelector('#xtClock').textContent = fmtTime(tSec); };
      el.querySelector('#xtSaveRoster').onclick = () => {
        _ext.roster = el.querySelector('#xtRoster').value.split('\n').map((s) => s.trim()).filter(Boolean);
        syncRemote(); toast('Список класса сохранён');
      };
      el.querySelector('#xtSpin').onclick = () => {
        const list = _ext.roster.length ? _ext.roster : ['Добавьте учеников'];
        let k = 0;
        const iv = setInterval(() => {
          el.querySelector('#xtPickOut').textContent = list[Math.floor(Math.random() * list.length)];
          if (++k > 10) { clearInterval(iv); beep(); }
        }, 70);
      };
    }

    function _getEduClasses() {
      try {
        const st = JSON.parse(localStorage.getItem('archive_store_cache_v1') || localStorage.getItem('km_edu_cache_v1') || '{}');
        if (st.siteContent && st.siteContent.edu && Array.isArray(st.siteContent.edu.classes)) return st.siteContent.edu.classes;
        if (Array.isArray(st.classes)) return st.classes;
      } catch (_) {}
      return [];
    }

    function _getJournalBucket(clsKey) {
      if (!_ext.journalsByClass || typeof _ext.journalsByClass !== 'object') _ext.journalsByClass = {};
      if (!clsKey || clsKey === '__all__') {
        if (!_ext.attendance) _ext.attendance = { lessons: ['Урок 1', 'Урок 2', 'Урок 3'], marks: {} };
        return { roster: _ext.roster, lessons: _ext.attendance.lessons, marks: _ext.attendance.marks, key: '__all__' };
      }
      if (!_ext.journalsByClass[clsKey]) {
        const cls = _getEduClasses().find((c) => (c.code || c.id) === clsKey);
        const mems = cls && Array.isArray(cls.members) ? cls.members.filter((m) => m && m.role !== 'teacher' && m.name).map((m) => m.name) : [];
        _ext.journalsByClass[clsKey] = {
          roster: mems.slice(),
          lessons: ['Урок 1', 'Урок 2', 'Урок 3'],
          marks: {}
        };
      }
      const b = _ext.journalsByClass[clsKey];
      if (!Array.isArray(b.roster)) b.roster = [];
      if (!Array.isArray(b.lessons) || !b.lessons.length) b.lessons = ['Урок 1'];
      if (!b.marks || typeof b.marks !== 'object') b.marks = {};
      return { roster: b.roster, lessons: b.lessons, marks: b.marks, key: clsKey };
    }

    let _activeJournalClass = localStorage.getItem('km_active_journal_cls') || '__all__';

    function drawJournal(el) {
      const classes = _getEduClasses();
      if (_activeJournalClass !== '__all__' && !classes.some((c) => (c.code || c.id) === _activeJournalClass)) {
        _activeJournalClass = '__all__';
      }
      const j = _getJournalBucket(_activeJournalClass);
      const roster = j.roster;
      const lessons = j.lessons;
      const marks = j.marks;
      const activeClsObj = classes.find((c) => (c.code || c.id) === _activeJournalClass);
      const activeClsLabel = activeClsObj ? activeClsObj.name : 'Общий журнал';

      el.innerHTML = `
        <div class="km-edu-row" style="margin-bottom:8px;flex-wrap:wrap;gap:6px;align-items:center;">
          <strong style="font-size:12.5px;">Класс:</strong>
          <select class="km-edu-sel" id="xjClassSel" style="max-width:240px;">
            <option value="__all__" ${_activeJournalClass==='__all__'?'selected':''}>Общий журнал</option>
            ${classes.map((c) => {
              const k = c.code || c.id;
              return `<option value="${esc(k)}" ${_activeJournalClass===k?'selected':''}>${esc(c.name)} (${esc(c.code || '')})</option>`;
            }).join('')}
          </select>
          <span class="km-edu-badge">${roster.length} уч. · ${lessons.length} ур.</span>
        </div>
        <div class="km-edu-row" style="margin-bottom:8px;flex-wrap:wrap;gap:6px;">
          <input class="km-edu-inp" id="xjNewStudent" placeholder="ФИО нового ученика..." style="max-width:220px;" />
          <button type="button" class="km-edu-btn pri sm" id="xjAddStudent">+ Ученик</button>
          <button type="button" class="km-edu-btn sm" id="xjPullClasses" title="Подтянуть учеников, вступивших по коду класса">↻ Из класса</button>
          <button type="button" class="km-edu-btn dng sm" id="xjClearDemo" title="Очистить список класса">🧹 Очистить</button>
        </div>
        <div class="km-edu-row" style="margin-bottom:10px;flex-wrap:wrap;gap:6px;">
          <input class="km-edu-inp" id="xjNewCol" placeholder="Новый урок/дата (напр. 12.01)" style="max-width:220px;" />
          <button type="button" class="km-edu-btn pri sm" id="xjAddCol">+ Урок</button>
          <button type="button" class="km-edu-btn sm" id="xjCsv">⬇ Экспорт CSV</button>
        </div>
        <div style="overflow-x:auto;">
          <table class="km-edu-table">
            <thead><tr>
              <th style="min-width:150px;">Ученик</th>
              ${lessons.map((l, li) => `<th style="white-space:nowrap;">
                <span data-lrename="${li}" title="Нажмите, чтобы переименовать" style="cursor:pointer;border-bottom:1px dashed rgba(128,128,128,.5);">${esc(l)}</span>
                ${lessons.length > 1 ? `<button type="button" data-ldel="${li}" title="Удалить урок" style="border:none;background:none;color:#c33;cursor:pointer;font-size:11px;padding:0 2px;">✕</button>` : ''}
              </th>`).join('')}
              <th>Н/Б</th>
              <th>Ср. балл</th>
            </tr></thead>
            <tbody>
              ${roster.map((st, si) => {
                const vals = [];
                let absCount = 0;
                const cells = lessons.map((l, li) => {
                  const k = `${si}_${li}`;
                  const v = marks[k] || '';
                  if (/^[2-5]$/.test(v)) vals.push(Number(v));
                  if (v === 'Н' || v === 'Б') absCount++;
                  return `<td><select class="km-edu-sel" data-mk="${k}" style="width:62px;padding:4px;">
                    <option value="">—</option><option ${v==='Б'?'selected':''}>Б</option><option ${v==='Н'?'selected':''}>Н</option>
                    <option ${v==='5'?'selected':''}>5</option><option ${v==='4'?'selected':''}>4</option><option ${v==='3'?'selected':''}>3</option><option ${v==='2'?'selected':''}>2</option>
                  </select></td>`;
                }).join('');
                const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : '—';
                return `<tr>
                  <td style="white-space:nowrap;">
                    <strong>${esc(st)}</strong>
                    <button type="button" data-stdel="${si}" title="Удалить ученика" style="border:none;background:none;color:#c33;cursor:pointer;font-size:12px;margin-left:6px;padding:0 3px;">✕</button>
                  </td>
                  ${cells}
                  <td style="text-align:center;opacity:.85;">${absCount || '0'}</td>
                  <td><strong>${avg}</strong></td>
                </tr>`;
              }).join('') || `<tr><td colspan="${lessons.length + 3}" style="text-align:center;opacity:.7;padding:14px;">В «${esc(activeClsLabel)}» пока нет учеников — добавьте вручную или нажмите «↻ Из класса».</td></tr>`}
            </tbody>
          </table>
        </div>
      `;

      el.querySelector('#xjClassSel').onchange = (e) => {
        _activeJournalClass = e.target.value;
        localStorage.setItem('km_active_journal_cls', _activeJournalClass);
        drawJournal(el);
      };
      const addStudent = () => {
        const inp = el.querySelector('#xjNewStudent');
        const name = inp ? inp.value.trim() : '';
        if (!name) { toast('Введите ФИО ученика'); if (inp) inp.focus(); return; }
        roster.push(name);
        syncRemote(); drawJournal(el);
        toast(`Ученик добавлен в «${activeClsLabel}»`);
      };
      el.querySelector('#xjAddStudent').onclick = addStudent;
      el.querySelector('#xjNewStudent').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addStudent(); }
      });
      el.querySelector('#xjPullClasses').onclick = () => {
        const targetClasses = activeClsObj ? [activeClsObj] : classes;
        let added = 0;
        targetClasses.forEach((c) => {
          (Array.isArray(c.members) ? c.members : []).forEach((m) => {
            if (m && m.role !== 'teacher' && m.name && !roster.includes(m.name)) {
              roster.push(m.name); added++;
            }
          });
        });
        if (added) { syncRemote(); drawJournal(el); toast(`Добавлено учеников: ${added}`); }
        else toast('Новых учеников в классе нет');
      };
      el.querySelector('#xjClearDemo').onclick = () => {
        if (!confirm(`Очистить список учеников в «${activeClsLabel}»?`)) return;
        roster.length = 0;
        Object.keys(marks).forEach((k) => delete marks[k]);
        syncRemote(); drawJournal(el);
      };
      el.querySelectorAll('[data-stdel]').forEach((b) => {
        b.onclick = () => {
          const idx = Number(b.dataset.stdel);
          roster.splice(idx, 1);
          const next = {};
          Object.keys(marks).forEach((k) => {
            const [r, c] = k.split('_').map(Number);
            if (r < idx) next[k] = marks[k];
            else if (r > idx) next[`${r - 1}_${c}`] = marks[k];
          });
          Object.keys(marks).forEach((k) => delete marks[k]);
          Object.assign(marks, next);
          syncRemote(); drawJournal(el);
        };
      });
      el.querySelectorAll('[data-lrename]').forEach((sp) => {
        sp.onclick = () => {
          const li = Number(sp.dataset.lrename);
          const nv = prompt('Новое название урока / даты:', lessons[li]);
          if (nv && nv.trim()) { lessons[li] = nv.trim(); syncRemote(); drawJournal(el); }
        };
      });
      el.querySelectorAll('[data-ldel]').forEach((b) => {
        b.onclick = () => {
          const li = Number(b.dataset.ldel);
          lessons.splice(li, 1);
          const next = {};
          Object.keys(marks).forEach((k) => {
            const [r, c] = k.split('_').map(Number);
            if (c < li) next[k] = marks[k];
            else if (c > li) next[`${r}_${c - 1}`] = marks[k];
          });
          Object.keys(marks).forEach((k) => delete marks[k]);
          Object.assign(marks, next);
          syncRemote(); drawJournal(el);
        };
      });
      el.querySelector('#xjAddCol').onclick = () => {
        const name = el.querySelector('#xjNewCol').value.trim() || `Урок ${lessons.length + 1}`;
        lessons.push(name);
        drawJournal(el); syncRemote();
      };
      el.querySelectorAll('[data-mk]').forEach((sel) => {
        sel.onchange = () => { marks[sel.dataset.mk] = sel.value; syncRemote(); drawJournal(el); };
      });
      el.querySelector('#xjCsv').onclick = () => {
        const rows = [['Ученик', ...lessons, 'Н/Б', 'Ср. балл']];
        roster.forEach((st, si) => {
          const vals = []; let absCount = 0;
          const cells = lessons.map((_, li) => {
            const v = marks[`${si}_${li}`] || '';
            if (/^[2-5]$/.test(v)) vals.push(Number(v));
            if (v === 'Н' || v === 'Б') absCount++;
            return v;
          });
          const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : '';
          rows.push([st, ...cells, absCount, avg]);
        });
        const csv = '\uFEFF' + rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(';')).join('\r\n');
        const safeName = activeClsLabel.replace(/[^а-яА-ЯёЁa-zA-Z0-9_-]/g, '_');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `zhurnal_${safeName}.csv`; a.click();
      };
    }

    function _getRubricState() {
      if (!_ext.rubricCriteria || !Array.isArray(_ext.rubricCriteria) || !_ext.rubricCriteria.length) {
        _ext.rubricCriteria = [
          { id: 'c1', name: 'Точность исторических дат', max: 3 },
          { id: 'c2', name: 'Указан архивный источник', max: 3 },
          { id: 'c3', name: 'Полнота и структура ответа', max: 3 },
          { id: 'c4', name: 'Грамотность и оформление', max: 3 }
        ];
      }
      if (!Array.isArray(_ext.rubricHistory)) _ext.rubricHistory = [];
      return _ext.rubricCriteria;
    }

    function drawRubric(el) {
      const criteria = _getRubricState();
      const classes = _getEduClasses();
      const activeJ = _getJournalBucket(_activeJournalClass);
      const scores = {};
      criteria.forEach((c) => { scores[c.id] = c.max; });

      const quickChips = [
        'Отличная работа!', 'Добавьте дату и источник',
        'Уточните старое название улицы', 'Хороший анализ, раскройте вывод',
        'Оформлено аккуратно', 'Доработайте структуру ответа'
      ];

      const calc = () => {
        let sum = 0, mx = 0;
        criteria.forEach((c) => { sum += Number(scores[c.id] || 0); mx += Number(c.max || 3); });
        const pct = mx ? Math.round((sum / mx) * 100) : 0;
        const grade = pct >= 85 ? '5' : (pct >= 65 ? '4' : (pct >= 45 ? '3' : '2'));
        return { sum, mx, pct, grade };
      };

      const renderInner = () => {
        const { sum, mx, pct, grade } = calc();
        el.innerHTML = `
          <div class="km-edu-grid2">
            <div class="km-edu-item">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px;flex-wrap:wrap;">
                <strong>✓ Рубрикатор с баллами</strong>
                <span class="km-edu-badge" style="font-size:13px;">${sum}/${mx} б. (${pct}%) → Оценка: <strong>${grade}</strong></span>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">
                ${criteria.map((c, ci) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:rgba(44,94,59,0.06);">
                    <span style="font-size:13px;flex:1;">${esc(c.name)}</span>
                    <div style="display:flex;gap:4px;align-items:center;">
                      ${Array.from({ length: c.max + 1 }, (_, v) => `
                        <button type="button" class="km-edu-btn sm ${scores[c.id]===v?'pri':''}" data-rb-val="${c.id}:${v}" style="padding:2px 8px;min-width:28px;">${v}</button>
                      `).join('')}
                      ${criteria.length > 1 ? `<button type="button" data-rb-del="${ci}" title="Удалить критерий" style="border:none;background:none;color:#c33;cursor:pointer;font-size:12px;">✕</button>` : ''}
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="km-edu-row" style="margin-bottom:10px;gap:6px;">
                <input class="km-edu-inp" id="xrNewCrit" placeholder="Новый критерий..." style="flex:1;" />
                <button type="button" class="km-edu-btn sm" id="xrAddCrit">+ Критерий</button>
              </div>
              <div style="margin-bottom:8px;display:flex;flex-wrap:wrap;gap:6px;">
                ${quickChips.map((ch) => `<button type="button" class="km-edu-btn sm" data-chip="${esc(ch)}">${esc(ch)}</button>`).join('')}
              </div>
              <textarea class="km-edu-ta" id="xrOut" rows="3" placeholder="Итоговый комментарий для ученика..."></textarea>
              <div class="km-edu-row" style="margin-top:8px;flex-wrap:wrap;gap:6px;">
                <select class="km-edu-sel" id="xrStuSel" style="max-width:190px;">
                  <option value="">Выберите ученика...</option>
                  ${activeJ.roster.map((st, si) => `<option value="${si}">${esc(st)}</option>`).join('')}
                </select>
                <button type="button" class="km-edu-btn pri sm" id="xrSendJournal">В журнал (${grade})</button>
                <button type="button" class="km-edu-btn sm" id="xrCopy">Скопировать отзыв</button>
              </div>
            </div>
            <div class="km-edu-item">
              <div style="font-weight:700;margin-bottom:8px;">📋 История проверок (${_ext.rubricHistory.length})</div>
              <div style="display:flex;flex-direction:column;gap:6px;max-height:300px;overflow-y:auto;">
                ${_ext.rubricHistory.length ? _ext.rubricHistory.map((h, hi) => `
                  <div style="padding:8px;border-radius:10px;border:1px solid rgba(128,128,128,.2);font-size:12.5px;">
                    <div style="display:flex;justify-content:space-between;gap:6px;">
                      <strong>${esc(h.student || 'Без имени')} · Оценка ${esc(h.grade)}</strong>
                      <button type="button" data-rh-del="${hi}" style="border:none;background:none;color:#c33;cursor:pointer;">✕</button>
                    </div>
                    <div style="opacity:.75;">${esc(h.scoreText)} · ${esc(h.at)}</div>
                    ${h.comment ? `<div style="margin-top:3px;">${esc(h.comment)}</div>` : ''}
                  </div>
                `).join('') : '<div style="opacity:.65;font-size:12.5px;">Сохранённых проверок пока нет. Нажмите «В журнал», чтобы сохранить оценку и отзыв.</div>'}
              </div>
            </div>
          </div>
        `;

        const outEl = el.querySelector('#xrOut');
        const buildText = () => {
          const lines = criteria.map((c) => `• ${c.name}: ${scores[c.id] || 0}/${c.max}`);
          return `Итог: ${sum}/${mx} б. (${pct}%), оценка ${grade}.\n` + lines.join('\n');
        };
        outEl.value = buildText();

        el.querySelectorAll('[data-rb-val]').forEach((b) => {
          b.onclick = () => {
            const [cid, val] = b.dataset.rbVal.split(':');
            scores[cid] = Number(val);
            renderInner();
          };
        });
        el.querySelectorAll('[data-rb-del]').forEach((b) => {
          b.onclick = () => {
            const idx = Number(b.dataset.rbDel);
            criteria.splice(idx, 1);
            syncRemote(); renderInner();
          };
        });
        el.querySelector('#xrAddCrit').onclick = () => {
          const nm = el.querySelector('#xrNewCrit').value.trim();
          if (!nm) return;
          const nc = { id: 'c_' + Date.now(), name: nm, max: 3 };
          criteria.push(nc);
          scores[nc.id] = 3;
          syncRemote(); renderInner();
        };
        el.querySelectorAll('[data-chip]').forEach((b) => {
          b.onclick = () => { outEl.value += (outEl.value ? '\n' : '') + b.dataset.chip; };
        });
        el.querySelector('#xrCopy').onclick = () => {
          navigator.clipboard?.writeText(outEl.value).catch(() => {});
          toast('Отзыв скопирован');
        };
        el.querySelector('#xrSendJournal').onclick = () => {
          const selVal = el.querySelector('#xrStuSel').value;
          const { sum: s2, mx: m2, pct: p2, grade: g2 } = calc();
          const stName = selVal !== '' ? activeJ.roster[Number(selVal)] : 'Ученик';
          if (selVal !== '') {
            const si = Number(selVal);
            const lastLesson = activeJ.lessons.length - 1;
            activeJ.marks[`${si}_${lastLesson}`] = g2;
          }
          _ext.rubricHistory.unshift({
            student: stName,
            grade: g2,
            scoreText: `${s2}/${m2} б. (${p2}%)`,
            comment: outEl.value.trim(),
            at: new Date().toLocaleDateString('ru-RU')
          });
          if (_ext.rubricHistory.length > 50) _ext.rubricHistory.length = 50;
          syncRemote();
          toast(selVal !== '' ? `Оценка ${g2} выставлена в журнал (${stName})` : `Проверка сохранена (оценка ${g2})`);
          renderInner();
        };
        el.querySelectorAll('[data-rh-del]').forEach((b) => {
          b.onclick = () => {
            _ext.rubricHistory.splice(Number(b.dataset.rhDel), 1);
            syncRemote(); renderInner();
          };
        });
      };

      renderInner();
    }

    function drawSources(el) {
      const m = _ext.moodVotes;
      const tot = (m.ok + m.mid + m.hard) || 1;
      el.innerHTML = `
        <div class="km-edu-grid2">
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:8px;">📚 Банк источников для урока</div>
            <div class="km-edu-row" style="margin-bottom:6px;">
              <input class="km-edu-inp" id="xsTitle" placeholder="Название" />
              <input class="km-edu-inp" id="xsUrl" placeholder="Ссылка (https://... или ./memory.html)" />
              <button type="button" class="km-edu-btn pri sm" id="xsAdd">+ Добавить</button>
            </div>
            ${_ext.sources.map((s) => `<div style="font-size:13px;display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px dashed rgba(128,128,128,.25);"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a><button type="button" class="km-edu-btn dng sm" data-sdel="${esc(s.id)}">×</button></div>`).join('')}
          </div>
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:8px;">❓ «Парковка вопросов» и опрос урока</div>
            <div style="font-size:12.5px;margin-bottom:8px;">
              🙂 Понятно: <strong>${m.ok}</strong> (${Math.round(m.ok/tot*100)}%) ·
              🤔 Есть вопросы: <strong>${m.mid}</strong> ·
              😓 Сложно: <strong>${m.hard}</strong>
            </div>
            ${_ext.parkingQuestions.map((q) => `<div style="font-size:12.5px;display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px dashed rgba(128,128,128,.25);"><span><strong>${esc(q.author || 'Аноним')}:</strong> ${esc(q.text)} ${q.done ? '<span class="km-edu-badge ok">Разобрано</span>' : ''}</span><button type="button" class="km-edu-btn sm" data-pqd="${esc(q.id)}">${q.done ? 'Вернуть' : '✓'}</button></div>`).join('') || '<div style="opacity:.7;font-size:12.5px;">Вопросов от учеников пока нет.</div>'}
          </div>
        </div>
      `;
      el.querySelector('#xsAdd').onclick = () => {
        const t = el.querySelector('#xsTitle').value.trim(), u = el.querySelector('#xsUrl').value.trim() || '#';
        if (!t) return;
        _ext.sources.unshift({ id: uid(), title: t, url: u });
        syncRemote(); drawSources(el);
      };
      el.querySelectorAll('[data-sdel]').forEach((b) => { b.onclick = () => { _ext.sources = _ext.sources.filter((x) => x.id !== b.dataset.sdel); syncRemote(); drawSources(el); }; });
      el.querySelectorAll('[data-pqd]').forEach((b) => {
        b.onclick = () => {
          const item = _ext.parkingQuestions.find((x) => x.id === b.dataset.pqd);
          if (item) item.done = !item.done;
          syncRemote(); drawSources(el);
        };
      });
    }

    function drawPrintAndQr(el) {
      const edu = jget('km_edu_cache_v121', { quizzes: [], classes: [], quizResults: [] });
      const firstCode = (edu.quizzes && edu.quizzes[0] && edu.quizzes[0].code) || (edu.classes && edu.classes[0] && edu.classes[0].code) || 'KM-1001';
      const qrUrl = `${location.origin}${location.pathname.replace('teachers.html', 'students.html')}?quiz=${encodeURIComponent(firstCode)}`;
      el.innerHTML = `
        <div class="km-edu-grid2">
          <div class="km-edu-item" style="text-align:center;">
            <div style="font-weight:700;margin-bottom:6px;">📱 QR-код для проектора (${esc(firstCode)})</div>
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrUrl)}" alt="QR" style="width:160px;height:160px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;padding:6px;" />
            <div style="font-size:12px;opacity:.75;margin-top:6px;">Наведите камеру телефона на экран</div>
          </div>
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:8px;">🖨️ Генератор раздатки А4 (2 варианта) и памятка</div>
            <textarea class="km-edu-ta" id="xpQs" rows="3" placeholder="По 1 вопросу на строку...">В каком году основана крепость Козлов?
Когда город переименовали в Мичуринск?
Кто спроектировал Боголюбский собор?</textarea>
            <div class="km-edu-row" style="margin-top:8px;">
              <button type="button" class="km-edu-btn pri sm" id="xpGen">Сформировать 2 варианта</button>
              <button type="button" class="km-edu-btn sm" id="xpExc">Памятка на экскурсию</button>
              <button type="button" class="km-edu-btn sm" onclick="window.print()">Печать А4</button>
            </div>
            <div id="xpOut"></div>
          </div>
        </div>
        <div class="km-edu-item" style="margin-top:10px;">
          <div style="font-weight:700;margin-bottom:6px;">📊 Сравнение срезов «До / После»</div>
          <div style="font-size:12.5px;opacity:.8;margin-bottom:6px;">Демонстрация роста среднего балла класса по двум тестам:</div>
          <div style="display:flex;align-items:flex-end;gap:18px;height:90px;padding:8px 0;">
            <div style="text-align:center;"><div style="width:52px;height:44px;background:#94a3b8;border-radius:8px 8px 0 0;"></div><div style="font-size:12px;font-weight:700;">До: 58%</div></div>
            <div style="text-align:center;"><div style="width:52px;height:74px;background:var(--accent,#2c5e3b);border-radius:8px 8px 0 0;"></div><div style="font-size:12px;font-weight:700;">После: 86%</div></div>
          </div>
        </div>
      `;
      el.querySelector('#xpGen').onclick = () => {
        const qs = el.querySelector('#xpQs').value.split('\n').map((s) => s.trim()).filter(Boolean);
        el.querySelector('#xpOut').innerHTML = [1, 2].map((v) => `
          <div class="km-ex-print-box">
            <strong>Вариант ${v} · ФИО: ___________________ Класс: ______</strong>
            <ol style="margin:6px 0 0;padding-left:18px;">${(v === 2 ? qs.slice().reverse() : qs).map((q) => `<li>${esc(q)}</li>`).join('')}</ol>
          </div>
        `).join('');
      };
      el.querySelector('#xpExc').onclick = () => {
        el.querySelector('#xpOut').innerHTML = `
          <div class="km-ex-print-box">
            <strong>Маршрутный лист экскурсии (Козлов — Мичуринск)</strong>
            <div style="font-size:12.5px;margin-top:4px;">Участники: ${_ext.roster.map(esc).join(', ')}</div>
            <div style="font-size:12.5px;margin-top:4px;">Правила безопасности: держаться группой, не переходить дорогу вне перехода, иметь телефон с зарядом.</div>
          </div>
        `;
      };
    }

    function drawPlanAndPortfolio(el) {
      const edu = jget('km_edu_cache_v121', { tasks: [], quizzes: [], submissions: [] });
      el.innerHTML = `
        <div class="km-edu-grid2">
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:8px;">📅 Календарь-планировщик уроков</div>
            <div class="km-edu-row" style="margin-bottom:8px;">
              <input class="km-edu-inp" id="xplDate" placeholder="Месяц / дата" style="width:130px;" />
              <input class="km-edu-inp" id="xplTopic" placeholder="Тема урока..." style="flex:1;min-width:140px;" />
              <button type="button" class="km-edu-btn pri sm" id="xplAdd">+</button>
            </div>
            ${_ext.calendar.map((c) => `
              <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dashed rgba(128,128,128,.25);cursor:pointer;">
                <span><input type="checkbox" data-cdone="${esc(c.id)}" ${c.done ? 'checked' : ''} /> <strong>${esc(c.date)}:</strong> ${esc(c.topic)}</span>
                <button type="button" class="km-edu-btn dng sm" data-cdel="${esc(c.id)}">×</button>
              </label>
            `).join('')}
          </div>
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:8px;">🗂 Портфолио преподавателя</div>
            <div style="font-size:13.5px;line-height:1.8;">
              • Проведено уроков (по календарю): <strong>${_ext.calendar.filter((c) => c.done).length} / ${_ext.calendar.length}</strong><br/>
              • Опубликовано заданий: <strong>${(edu.tasks || []).length}</strong><br/>
              • Создано тестов: <strong>${(edu.quizzes || []).length}</strong><br/>
              • Работ сдано / проверено: <strong>${(edu.submissions || []).length}</strong><br/>
              • Работ в «Золотом фонде»: <strong>${_ext.goldenWorks.length}</strong>
            </div>
            <button type="button" class="km-edu-btn pri sm" style="margin-top:10px;" onclick="window.print()">🖨️ Выгрузить отчёт (PDF)</button>
          </div>
        </div>
      `;
      el.querySelector('#xplAdd').onclick = () => {
        const d = el.querySelector('#xplDate').value.trim() || 'Дата', t = el.querySelector('#xplTopic').value.trim();
        if (!t) return;
        _ext.calendar.push({ id: uid(), date: d, topic: t, done: false });
        syncRemote(); drawPlanAndPortfolio(el);
      };
      el.querySelectorAll('[data-cdone]').forEach((chk) => {
        chk.onchange = () => {
          const it = _ext.calendar.find((x) => x.id === chk.dataset.cdone);
          if (it) it.done = chk.checked;
          syncRemote(); drawPlanAndPortfolio(el);
        };
      });
      el.querySelectorAll('[data-cdel]').forEach((b) => {
        b.onclick = () => { _ext.calendar = _ext.calendar.filter((x) => x.id !== b.dataset.cdel); syncRemote(); drawPlanAndPortfolio(el); };
      });
    }

    render();
  }

  /* ================== STUDENTS.HTML EXTRA TOOLS ================== */
  async function initStudentsEx() {
    const main = document.querySelector('main') || document.body;
    await loadRemote();
    let root = document.getElementById('kmEduExStudent');
    if (!root) {
      root = document.createElement('section');
      root.id = 'kmEduExStudent';
      root.className = 'km-edu-wrap';
      main.appendChild(root);
    }
    let tab = 'timeline';
    let readerMode = false;

    const GLOSSARY = [
      { term: 'Острог', def: 'Деревянное крепостное сооружение с частоколом, валами и сторожевыми башнями.' },
      { term: 'Воевода', def: 'Назначенный царём правитель и военачальник крепости Козлов в XVII веке.' },
      { term: 'Засечная черта', def: 'Система южных оборонительных укреплений Русского государства (лесные завалы, валы, крепости).' },
      { term: 'Меценат', def: 'Человек, который добровольно поддерживает строительство школ, храмов и больниц.' },
      { term: 'Боголюбский собор', def: 'Кафедральный собор города (проект архитектора Константина Тона, 1847–1873).' }
    ];
    let timelineOrder = [
      { y: 1932, t: 'Переименование Козлова в Мичуринск' },
      { y: 1635, t: 'Основание крепости Козлов' },
      { y: 1866, t: 'Открытие железной дороги через станцию Козлов' },
      { y: 1847, t: 'Начало строительства Боголюбского собора' },
      { y: 1941, t: 'Начало работы тыловых госпиталей' },
      { y: 1875, t: 'Начало садоводческой работы И. В. Мичурина' }
    ];
    const DICTATION = [
      { w: 'Крепость', err: false }, { w: 'Козлов', err: false }, { w: 'была', err: false }, { w: 'основана', err: false },
      { w: 'в', err: false }, { w: '1735', err: true, fix: '1635' }, { w: 'году.', err: false },
      { w: 'В', err: false }, { w: '1952', err: true, fix: '1932' }, { w: 'году', err: false }, { w: 'город', err: false },
      { w: 'получил', err: false }, { w: 'имя', err: false }, { w: 'Мичуринск.', err: false },
      { w: 'Боголюбский', err: false }, { w: 'собор', err: false }, { w: 'строили', err: false }, { w: 'по', err: false },
      { w: 'проекту', err: false }, { w: 'архитектора', err: false }, { w: 'Растрелли.', err: true, fix: 'Константина Тона.' }
    ];

    function render() {
      root.innerHTML = `
        <div class="km-edu-card ${readerMode ? 'km-ex-reader' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="margin:0;font-size:1.2rem;">Тренажёры, проекты и подготовка к уроку</h2>
            <div class="km-edu-row">
              <button type="button" class="km-edu-btn sm" id="xsReadToggle">${readerMode ? 'Обычный шрифт' : 'A+ Режим чтения'}</button>
              <button type="button" class="km-edu-btn sm" id="xsDlTxt">⬇ Конспект (.txt)</button>
            </div>
          </div>
          <div class="km-edu-tabs">
            <button type="button" class="km-edu-tab ${tab === 'timeline' ? 'active' : ''}" data-stx="timeline">Лента времени</button>
            <button type="button" class="km-edu-tab ${tab === 'dict' ? 'active' : ''}" data-stx="dict">Найди ошибку</button>
            <button type="button" class="km-edu-tab ${tab === 'prep' ? 'active' : ''}" data-stx="prep">Подготовка и словарь</button>
            <button type="button" class="km-edu-tab ${tab === 'voice' ? 'active' : ''}" data-stx="voice">Суфлёр и диктофон</button>
            <button type="button" class="km-edu-tab ${tab === 'proj' ? 'active' : ''}" data-stx="proj">Интервью и карточка</button>
            <button type="button" class="km-edu-tab ${tab === 'ask' ? 'active' : ''}" data-stx="ask">Вопросы и достижения</button>
          </div>
          <div id="kmExStuBody"></div>
        </div>
      `;
      root.querySelector('#xsReadToggle').onclick = () => { readerMode = !readerMode; render(); };
      root.querySelector('#xsDlTxt').onclick = () => {
        const txt = GLOSSARY.map((g) => `${g.term}: ${g.def}`).join('\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' })); a.download = 'konspekt_kozlov_michurinsk.txt'; a.click();
      };
      root.querySelectorAll('[data-stx]').forEach((b) => { b.onclick = () => { tab = b.dataset.stx; render(); }; });
      const body = root.querySelector('#kmExStuBody');
      if (tab === 'timeline') drawTimeline(body);
      if (tab === 'dict') drawDictation(body);
      if (tab === 'prep') drawPrepGlossary(body);
      if (tab === 'voice') drawVoice(body);
      if (tab === 'proj') drawProjects(body);
      if (tab === 'ask') drawAskBoard(body);
    }

    function drawTimeline(el) {
      el.innerHTML = `
        <div style="font-size:13px;opacity:.85;margin-bottom:8px;">Расставьте события от самого раннего к самому позднему (стрелками ↑ / ↓):</div>
        ${timelineOrder.map((it, i) => `
          <div class="km-edu-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span><strong>${i + 1}.</strong> ${esc(it.t)}</span>
            <div class="km-edu-row">
              <button type="button" class="km-edu-btn sm" data-up="${i}" ${i===0?'disabled':''}>↑</button>
              <button type="button" class="km-edu-btn sm" data-dn="${i}" ${i===timelineOrder.length-1?'disabled':''}>↓</button>
            </div>
          </div>
        `).join('')}
        <button type="button" class="km-edu-btn pri" id="xtlCheck">Проверить хронологию</button>
        <div id="xtlRes" style="margin-top:8px;font-weight:700;"></div>
      `;
      el.querySelectorAll('[data-up]').forEach((b) => { b.onclick = () => { const i = Number(b.dataset.up); [timelineOrder[i-1], timelineOrder[i]] = [timelineOrder[i], timelineOrder[i-1]]; drawTimeline(el); }; });
      el.querySelectorAll('[data-dn]').forEach((b) => { b.onclick = () => { const i = Number(b.dataset.dn); [timelineOrder[i+1], timelineOrder[i]] = [timelineOrder[i], timelineOrder[i+1]]; drawTimeline(el); }; });
      el.querySelector('#xtlCheck').onclick = () => {
        let ok = 0;
        const sorted = timelineOrder.slice().sort((a, b) => a.y - b.y);
        timelineOrder.forEach((it, i) => { if (it.y === sorted[i].y) ok++; });
        el.querySelector('#xtlRes').textContent = ok === sorted.length ? '🎉 Идеально! Все события в верном порядке!' : `Совпадений: ${ok} из ${sorted.length}. Попробуйте ещё раз!`;
      };
    }

    function drawDictation(el) {
      el.innerHTML = `
        <div style="font-size:13px;opacity:.85;margin-bottom:8px;">Нажмите на 3 ошибочных слова в тексте:</div>
        <div class="km-edu-item" style="font-size:1.05rem;line-height:1.9;">
          ${DICTATION.map((d, i) => `<span class="km-ex-errword" data-dw="${i}">${esc(d.w)}</span>`).join(' ')}
        </div>
        <div id="xdInfo" style="font-size:13px;font-weight:700;">Найдено ошибок: 0 / 3</div>
      `;
      let found = 0;
      el.querySelectorAll('[data-dw]').forEach((sp) => {
        sp.onclick = () => {
          const item = DICTATION[Number(sp.dataset.dw)];
          if (sp.classList.contains('hit')) return;
          if (item.err) {
            sp.classList.add('hit');
            sp.textContent = item.fix;
            found++;
            el.querySelector('#xdInfo').textContent = `Верно! Исправлено ошибок: ${found} / 3`;
          } else {
            sp.classList.add('miss');
            setTimeout(() => sp.classList.remove('miss'), 600);
          }
        };
      });
    }

    function drawPrepGlossary(el) {
      const prep = jget(PREP_KEY, {});
      const items = [
        { id: 'p1', label: 'Повторить ключевые даты (1635–1945)' },
        { id: 'p2', label: 'Пройти 5 карточек запоминания' },
        { id: 'p3', label: 'Разобрать 1 тест по коду' },
        { id: 'p4', label: 'Проверить план доклада' }
      ];
      const pct = Math.round(items.filter((x) => prep[x.id]).length / items.length * 100);
      const bms = jget(BOOKMARKS_KEY, []);
      el.innerHTML = `
        <div class="km-edu-grid2">
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:6px;">🎯 План подготовки (${pct}%)</div>
            <div class="km-ex-bar" style="margin-bottom:8px;"><div style="width:${pct}%"></div></div>
            ${items.map((x) => `<label style="display:block;margin-bottom:5px;cursor:pointer;"><input type="checkbox" data-pr="${x.id}" ${prep[x.id]?'checked':''}/> ${esc(x.label)}</label>`).join('')}
            <div style="font-size:12px;opacity:.75;margin-top:8px;"><strong>Учебная папка:</strong> ${bms.length} сохранённых заметок</div>
          </div>
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:6px;">📖 Словарик терминов и имён</div>
            <input class="km-edu-inp" id="xgSearch" placeholder="Поиск термина..." style="margin-bottom:6px;" />
            <div id="xgList"></div>
          </div>
        </div>
        <div class="km-edu-item">
          <div style="font-weight:700;margin-bottom:4px;">⚡ Факт дня в 3 строчках</div>
          <div style="font-size:13px;line-height:1.6;">1. В 1635 году Козлов стал щитом южных границ России.<br/>2. В 1866 году железная дорога сделала его крупным торговым узлом.<br/>3. В 1932 году город получил имя И. В. Мичурина.</div>
        </div>
      `;
      el.querySelectorAll('[data-pr]').forEach((c) => { c.onchange = () => { prep[c.dataset.pr] = c.checked; jset(PREP_KEY, prep); drawPrepGlossary(el); }; });
      const drawG = (q) => {
        const ql = (q || '').toLowerCase();
        el.querySelector('#xgList').innerHTML = GLOSSARY.filter((g) => !ql || g.term.toLowerCase().includes(ql) || g.def.toLowerCase().includes(ql))
          .map((g) => `<div style="font-size:12.5px;padding:5px 0;border-bottom:1px dashed rgba(128,128,128,.25);"><strong>${esc(g.term)}</strong> — ${esc(g.def)} <button type="button" class="km-ex-chip" data-bm="${esc(g.term)}">＋</button></div>`).join('');
        el.querySelectorAll('[data-bm]').forEach((b) => {
          b.onclick = () => { if (!bms.includes(b.dataset.bm)) { bms.push(b.dataset.bm); jset(BOOKMARKS_KEY, bms); toast('Сохранено в учебную папку'); drawPrepGlossary(el); } };
        });
      };
      el.querySelector('#xgSearch').oninput = (e) => drawG(e.target.value);
      drawG('');
    }

    let rec = null, chunks = [], rInt = null, rSec = 0;
    function drawVoice(el) {
      el.innerHTML = `
        <div class="km-edu-grid2">
          <div class="km-edu-item" style="text-align:center;">
            <div style="font-weight:700;margin-bottom:6px;">🗣️ Суфлёр устного ответа (2–3 мин)</div>
            <div id="xvTime" style="font-size:2rem;font-weight:800;margin:8px 0;">00:00</div>
            <div style="font-size:12.5px;opacity:.8;margin-bottom:8px;">Тезисы: Вступление → Даты → Главный факт → Вывод</div>
            <button type="button" class="km-edu-btn pri sm" id="xvStart">▶ Начать / Стоп</button>
          </div>
          <div class="km-edu-item" style="text-align:center;">
            <div style="font-weight:700;margin-bottom:6px;">🎙️ Диктофон для репетиции</div>
            <div class="km-edu-row" style="justify-content:center;margin-bottom:8px;">
              <button type="button" class="km-edu-btn pri sm" id="xrRec">● Записать</button>
              <button type="button" class="km-edu-btn sm" id="xrStop" disabled>■ Стоп</button>
            </div>
            <audio id="xrAudio" controls style="width:100%;display:none;"></audio>
            <div style="font-size:11.5px;opacity:.7;margin-top:4px;">Запись хранится только у вас в браузере</div>
          </div>
        </div>
      `;
      el.querySelector('#xvStart').onclick = () => {
        if (rInt) { clearInterval(rInt); rInt = null; return; }
        rSec = 0;
        rInt = setInterval(() => {
          rSec++;
          const m = Math.floor(rSec / 60), s = rSec % 60;
          const d = document.getElementById('xvTime');
          if (d) d.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        }, 1000);
      };
      el.querySelector('#xrRec').onclick = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          chunks = [];
          rec = new MediaRecorder(stream);
          rec.ondataavailable = (e) => chunks.push(e.data);
          rec.onstop = () => {
            const url = URL.createObjectURL(new Blob(chunks, { type: 'audio/webm' }));
            const a = el.querySelector('#xrAudio');
            a.src = url; a.style.display = 'block';
            stream.getTracks().forEach((t) => t.stop());
          };
          rec.start();
          el.querySelector('#xrStop').disabled = false;
          toast('Запись пошла...');
        } catch (_) { toast('Нет доступа к микрофону'); }
      };
      el.querySelector('#xrStop').onclick = () => { if (rec && rec.state === 'recording') rec.stop(); el.querySelector('#xrStop').disabled = true; };
    }

    function drawProjects(el) {
      el.innerHTML = `
        <div class="km-edu-grid2">
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:8px;">🎙️ Мини-интервью с родственником</div>
            <input class="km-edu-inp" id="xiWho" placeholder="Кто рассказывает (напр. Бабушка)" style="margin-bottom:6px;" />
            <textarea class="km-edu-ta" id="xiMem" rows="2" placeholder="Любимое место в старом Козлове / Мичуринске..." style="margin-bottom:6px;"></textarea>
            <textarea class="km-edu-ta" id="xiStory" rows="2" placeholder="Семейная история или традиция..." style="margin-bottom:6px;"></textarea>
            <button type="button" class="km-edu-btn pri sm" id="xiBuild">Собрать статью</button>
            <div id="xiOut" style="font-size:12.5px;margin-top:8px;white-space:pre-wrap;"></div>
          </div>
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:8px;">🏛 Карточка исторического места</div>
            <input class="km-edu-inp" id="xcName" placeholder="Название места / здания" style="margin-bottom:6px;" />
            <input class="km-edu-inp" id="xcYear" placeholder="Год / эпоха" style="margin-bottom:6px;" />
            <textarea class="km-edu-ta" id="xcFact" rows="2" placeholder="2 интересных факта..." style="margin-bottom:6px;"></textarea>
            <button type="button" class="km-edu-btn pri sm" id="xcBuild">Показать карточку</button>
            <div id="xcOut" style="margin-top:8px;"></div>
          </div>
        </div>
      `;
      el.querySelector('#xiBuild').onclick = () => {
        const w = el.querySelector('#xiWho').value.trim() || 'Родственник';
        const m = el.querySelector('#xiMem').value.trim();
        const st = el.querySelector('#xiStory').value.trim();
        el.querySelector('#xiOut').textContent = `Семейный архив: ${w}\nЛюбимое место: ${m}\nИстория: ${st}`;
        toast('Черновик статьи готов');
      };
      el.querySelector('#xcBuild').onclick = () => {
        const n = el.querySelector('#xcName').value.trim() || 'Памятное место';
        const y = el.querySelector('#xcYear').value.trim() || 'XIX в.';
        const f = el.querySelector('#xcFact').value.trim();
        el.querySelector('#xcOut').innerHTML = `<div class="km-ex-print-box"><strong>${esc(n)}</strong> · <span class="km-edu-badge">${esc(y)}</span><div style="font-size:13px;margin-top:4px;">${esc(f)}</div></div>`;
      };
    }

    function drawAskBoard(el) {
      el.innerHTML = `
        <div class="km-edu-grid2">
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:6px;">❓ Задать вопрос на «Парковку» / консультацию</div>
            <input class="km-edu-inp" id="xaText" placeholder="Что осталось непонятным?" style="margin-bottom:6px;" />
            <button type="button" class="km-edu-btn pri sm" id="xaSend">Отправить учителю</button>
            <div style="font-weight:700;margin:12px 0 6px;">Как прошёл урок?</div>
            <div class="km-edu-row">
              <button type="button" class="km-edu-btn sm" data-mood="ok">🙂 Понятно</button>
              <button type="button" class="km-edu-btn sm" data-mood="mid">🤔 Есть вопросы</button>
              <button type="button" class="km-edu-btn sm" data-mood="hard">😓 Сложно</button>
            </div>
          </div>
          <div class="km-edu-item">
            <div style="font-weight:700;margin-bottom:6px;">✨ Доска достижений класса</div>
            ${_ext.achievements.map((a) => `<div style="font-size:13px;padding:5px 0;border-bottom:1px dashed rgba(128,128,128,.25);">🌟 ${esc(a.text)}</div>`).join('')}
          </div>
        </div>
      `;
      el.querySelector('#xaSend').onclick = () => {
        const txt = el.querySelector('#xaText').value.trim();
        if (!txt) return;
        const name = localStorage.getItem('km_session_user_v1') || 'Ученик';
        _ext.parkingQuestions.unshift({ id: uid(), author: name, text: txt, done: false });
        syncRemote();
        el.querySelector('#xaText').value = '';
        toast('Вопрос отправлен преподавателю');
      };
      el.querySelectorAll('[data-mood]').forEach((b) => {
        b.onclick = () => { _ext.moodVotes[b.dataset.mood]++; syncRemote(); toast('Спасибо за отзыв!'); };
      });
    }

    render();
  }

  /* ================== ADMIN.HTML OVERVIEW ================== */
  async function initAdminEx() {
    await loadRemote();
    const card = document.getElementById('kmAdminEduCard');
    if (!card || document.getElementById('kmAdminExStats')) return;
    const div = document.createElement('div');
    div.id = 'kmAdminExStats';
    div.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1px dashed rgba(128,128,128,.3);display:flex;flex-wrap:wrap;gap:8px;';
    div.innerHTML = `
      <span class="km-edu-badge">Учеников в журнале: ${_ext.roster.length}</span>
      <span class="km-edu-badge">Источников: ${_ext.sources.length}</span>
      <span class="km-edu-badge">Золотой фонд: ${_ext.goldenWorks.length}</span>
      <span class="km-edu-badge warn">Вопросов на парковке: ${_ext.parkingQuestions.filter((q) => !q.done).length}</span>
      <span class="km-edu-badge info">Тем в календаре: ${_ext.calendar.length}</span>
    `;
    card.appendChild(div);
  }

  function boot() {
    injectExtraCss();
    if (page === 'teachers.html') initTeachersEx();
    if (page === 'students.html') initStudentsEx();
    if (page === 'admin.html') setTimeout(initAdminEx, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
