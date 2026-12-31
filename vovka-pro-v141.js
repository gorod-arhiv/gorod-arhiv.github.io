/* vovka-pro-v141.js — Расширение Вовки ИИ (v141):
 *  - 4 режима общения (Экскурсовод / Репетитор / Историк / Детский)
 *  - Память диалога (localStorage) + «Новый диалог» + копирование ответа
 *  - Мини-викторина прямо в чате Вовки (3 вопроса с оценкой)
 *  - Поиск по пользовательскому контенту (метки, идеи, ремёсла, уроки) и кастомной базе знаний
 *  - Умные карточки-ссылки по разделам сайта + кнопки-подсказки под ответами
 *  - Понимание опечаток и синонимов + оценка ответов 👍 / 👎
 *  - Голосовой ввод (Web Speech API ru-RU) + прогресс изученных тем / XP
 *  - Редактор базы знаний Вовки и статистика 👍/👎 в admin.html
 */
(function () {
  'use strict';

  const HIST_KEY = 'km_vovka_history_v141';
  const UNANS_KEY = 'km_vovka_unanswered_v142';
  let _extKb = null;
  async function loadExtKb() {
    if (_extKb) return _extKb;
    try {
      const r = await fetch('vovka-kb.json?v=142');
      if (r.ok) _extKb = await r.json();
    } catch (_) {}
    if (!Array.isArray(_extKb)) _extKb = [];
    return _extKb;
  }

  async function searchWiki(q) {
    try {
      const clean = q.replace(/^(кто такой|что такое|расскажи про|расскажи о|где находится|когда)\s+/i, '').trim();
      if (clean.length < 3) return null;
      const sRes = await fetch('https://ru.wikipedia.org/w/api.php?action=opensearch&limit=1&format=json&origin=*&search=' + encodeURIComponent(clean));
      if (!sRes.ok) return null;
      const arr = await sRes.json();
      const title = arr && arr[1] && arr[1][0];
      if (!title) return null;
      const pRes = await fetch('https://ru.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title));
      if (!pRes.ok) return null;
      const sum = await pRes.json();
      if (!sum || !sum.extract) return null;
      return { title: sum.title || title, text: sum.extract, url: (sum.content_urls && sum.content_urls.desktop && sum.content_urls.desktop.page) || '' };
    } catch (_) { return null; }
  }

  const PAGE_CTX = {
    'memory.html': 'Вы на Карте памяти — спросите про любую улицу, храм, эпоху или маршрут!',
    'students.html': 'Вы в кабинете ученика — помогу с планом доклада, датами или запущу викторину.',
    'teachers.html': 'Вы в кабинете преподавателя — помогу с критериями оценки, идеями урока или тестом.',
    'crafts.html': 'Вы в разделе «Ремёсла и смыслы» — спросите про промыслы и рецепты Козлова.',
    'podvig.html': 'Вы в разделе «Подвиг народа» — спросите про Мичуринск в годы Великой Отечественной войны.',
    'future.html': 'Вы в «Конструкторе будущего» — обсудим проекты развития города до 2045 года.',
    'dialogue.html': 'Вы в «Диалоге поколений» — помогу с вопросами для интервью.',
    'chat.html': 'Вы в чатах — спросите про функции платформы или любые факты о городе.'
  };

  function logUnanswered(q) {
    const list = jget(UNANS_KEY, []);
    if (!q || list.some(x => x.q === q)) return;
    list.unshift({ q, at: new Date().toLocaleDateString('ru-RU') });
    if (list.length > 60) list.length = 60;
    jset(UNANS_KEY, list);
  }

  const ROLE_KEY = 'km_vovka_role_v141';
  const KB_KEY = 'km_vovka_custom_kb_v141';
  const FB_KEY = 'km_vovka_feedback_v141';
  const PROG_KEY = 'km_vovka_progress_v141';

  const ROLES = [
    { id: 'guide', label: '🧭 Гид', hint: 'расскажу как на прогулке и подскажу, куда свернуть дальше' },
    { id: 'tutor', label: '👩‍🏫 Репетитор', hint: 'помогу с планом доклада, проверю черновик и задам вопрос' },
    { id: 'archivist', label: '📜 Историк', hint: 'отвечу точно, кратко и с датами' },
    { id: 'kids', label: '🌱 Детям', hint: 'объясню просто, интересно и с мини-загадками' }
  ];

  const TYPOS = [
    ['мечурин', 'мичурин'], ['мичюрин', 'мичурин'], ['зелдин', 'зельдин'],
    ['гирасимов', 'герасимов'], ['боголюпск', 'боголюбск'], ['боголюбс', 'боголюбский'],
    ['казел', 'козлов'], ['казлов', 'козлов'], ['накоград', 'наукоград'],
    ['антоновк', 'антоновка'], ['ильинск', 'ильинская'], ['бирькин', 'биркин']
  ];

  const SITE_LINKS = [
    { keys: ['карт', 'памят', 'маршрут', 'аудиогид', 'улиц', 'собор', 'церк'], href: 'memory.html', label: '🗺 Открыть Карту памяти' },
    { keys: ['войн', 'вов', 'подвиг', 'фронтов', 'герой', 'мемориал', '1941', '1945'], href: 'podvig.html', label: '🎖 Раздел «Подвиг народа»' },
    { keys: ['ремесл', 'промысл', 'рецепт', 'вышивк', 'гончар', 'варень', 'пирог'], href: 'crafts.html', label: '🧵 Ремёсла и смыслы' },
    { keys: ['будущ', '2045', 'иде', 'капсул', 'проект'], href: 'future.html', label: '🚀 Конструктор будущего' },
    { keys: ['ученик', 'доклад', 'тест', 'карточк'], href: 'students.html', label: '🎓 Кабинет ученика' },
    { keys: ['учител', 'журнал', 'рубрикатор', 'класс'], href: 'teachers.html', label: '👩‍🏫 Кабинет преподавателя' },
    { keys: ['диалог', 'поколен', 'интервью', 'вопрос'], href: 'dialogue.html', label: '💬 Диалог поколений' },
    { keys: ['чат', 'сообщ', 'друзь', 'обои'], href: 'chat.html', label: '💭 Открыть чаты' }
  ];

  const QUIZ_BANK = [
    { q: 'В каком году была основана крепость Козлов?', opts: ['1635', '1703', '1866', '1932'], ok: 0 },
    { q: 'Кто построил Боголюбский кафедральный собор?', opts: ['В. Баженов', 'К. Тон', 'М. Казаков', 'Ф. Шехтель'], ok: 1 },
    { q: 'В каком году Козлов был переименован в Мичуринск?', opts: ['1917', '1925', '1932', '1945'], ok: 2 },
    { q: 'Сколько примерно сортов вывел И. В. Мичурин?', opts: ['Около 30', 'Около 100', 'Более 300', 'Около 15'], ok: 2 },
    { q: 'Какое историческое название носила улица Советская?', opts: ['Панская', 'Московская', 'Набережная', 'Монастырская'], ok: 1 },
    { q: 'В каком году Мичуринск получил статус Наукограда РФ?', opts: ['1995', '2003', '2012', '2020'], ok: 1 },
    { q: 'Какая река протекает через Мичуринск?', opts: ['Цна', 'Лесной Воронеж', 'Ока', 'Хопёр'], ok: 1 },
    { q: 'В каком фильме дебютировал и прославился В. М. Зельдин (1941)?', opts: ['«Карнавальная ночь»', '«Свинарка и пастух»', '«31 июня»', '«Дядя Ваня»'], ok: 1 }
  ];

  const jget = (k, d) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch (_) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  function normQuery(raw) {
    let q = String(raw || '').toLowerCase().trim();
    for (const [bad, good] of TYPOS) {
      if (q.includes(bad)) q = q.replace(new RegExp(bad, 'g'), good);
    }
    return q;
  }

  function injectCss() {
    if (document.getElementById('kmVovkaProCss')) return;
    const s = document.createElement('style');
    s.id = 'kmVovkaProCss';
    s.textContent = `
      .vp-bar {
        display: flex; gap: 4px; flex-wrap: nowrap; overflow-x: auto;
        padding: 6px 10px; background: rgba(44,94,59,0.08);
        border-bottom: 1px solid rgba(44,94,59,0.18); scrollbar-width: none;
      }
      .vp-bar::-webkit-scrollbar { display: none; }
      .vp-role {
        flex: 0 0 auto; border: 1px solid rgba(44,94,59,0.28);
        background: transparent; color: inherit; border-radius: 999px;
        padding: 3px 9px; font-size: 11px; font-weight: 700; cursor: pointer;
        font-family: inherit;
      }
      .vp-role.active { background: #2c5e3b; color: #fff; border-color: #2c5e3b; }
      .vp-meta {
        display: flex; justify-content: space-between; align-items: center;
        padding: 4px 10px; font-size: 11px; opacity: 0.85;
        border-bottom: 1px solid rgba(128,128,128,0.14);
      }
      .vp-mini-btn {
        border: none; background: rgba(44,94,59,0.12); color: inherit;
        border-radius: 999px; padding: 2px 8px; font-size: 11px; font-weight: 700;
        cursor: pointer; font-family: inherit;
      }
      .vp-actions {
        display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px;
        padding-top: 5px; border-top: 1px dashed rgba(128,128,128,0.22);
      }
      .vp-act {
        border: 1px solid rgba(44,94,59,0.3); background: rgba(44,94,59,0.08);
        color: inherit; border-radius: 999px; padding: 2px 7px; font-size: 11px;
        cursor: pointer; text-decoration: none; font-family: inherit;
      }
      .vp-act:hover { background: rgba(44,94,59,0.18); }
      .vp-quiz-card {
        background: rgba(44,94,59,0.08); border: 1px solid rgba(44,94,59,0.28);
        border-radius: 12px; padding: 10px; margin-top: 6px;
      }
      .vp-quiz-opt {
        display: block; width: 100%; text-align: left; margin-top: 5px;
        padding: 6px 10px; border-radius: 8px; border: 1px solid rgba(44,94,59,0.3);
        background: rgba(255,255,255,0.65); color: #1e2420; cursor: pointer;
        font-size: 12.5px; font-weight: 600; font-family: inherit;
      }
      .vp-quiz-opt.ok { background: #d4edda; border-color: #2c5e3b; color: #155724; }
      .vp-quiz-opt.bad { background: #f8d7da; border-color: #c33; color: #721c24; }
    `;
    document.head.appendChild(s);
  }

  function searchExtraSources(raw) {
    const q = normQuery(raw);
    const hits = [];
    // 1. Custom admin KB
    const ckb = jget(KB_KEY, []);
    ckb.forEach(item => {
      const keys = (item.keys || '').toLowerCase().split(/[,;]+/).map(s => s.trim()).filter(Boolean);
      const hay = ((item.title || '') + ' ' + (item.text || '')).toLowerCase();
      if (keys.some(k => k && q.includes(k)) || (q.length >= 4 && hay.includes(q))) {
        hits.push(`${item.title}: ${item.text}`);
      }
    });
    // 2. User-generated memories, ideas, crafts from cache
    try {
      const st = jget('archive_store_cache_v1', {});
      const pools = [
        ...(Array.isArray(st.memories) ? st.memories.map(m => ({ label: 'Метка памяти', t: m.title || m.name, d: m.story || m.desc || m.text })) : []),
        ...(Array.isArray(st.ideas) ? st.ideas.map(m => ({ label: 'Идея будущего', t: m.title || m.name, d: m.desc || m.text })) : []),
        ...(Array.isArray(st.crafts) ? st.crafts.map(m => ({ label: 'Ремёсла', t: m.title || m.name, d: m.desc || m.text })) : [])
      ];
      pools.forEach(p => {
        const txt = ((p.t || '') + ' ' + (p.d || '')).toLowerCase();
        if (q.length >= 4 && txt.includes(q)) {
          hits.push(`[${p.label}] ${p.t}: ${String(p.d || '').slice(0, 180)}`);
        }
      });
    } catch (_) {}
    return hits.slice(0, 2);
  }

  function saveHistory(msgsEl) {
    if (!msgsEl) return;
    const rows = Array.from(msgsEl.querySelectorAll('.vovka-msg')).slice(-24).map(el => ({
      cls: el.classList.contains('user') ? 'user' : 'bot',
      text: el.dataset.rawText || el.innerText.split('\n\n📋')[0].trim()
    }));
    jset(HIST_KEY, rows);
  }

  function trackTopic(q) {
    const p = jget(PROG_KEY, { count: 0, topics: [] });
    const key = normQuery(q).slice(0, 24);
    if (key.length >= 3 && !p.topics.includes(key)) {
      p.topics.push(key);
      p.count = p.topics.length;
      jset(PROG_KEY, p);
      const badge = document.getElementById('vpXpBadge');
      if (badge) badge.textContent = `Темы: ${p.count} · ${p.count * 10} XP`;
    }
  }

  function decorateBotMsg(el, lastQuery) {
    if (!el || el.dataset.vpDone) return;
    el.dataset.vpDone = '1';
    const rawText = el.textContent.trim();
    el.dataset.rawText = rawText;

    const act = document.createElement('div');
    act.className = 'vp-actions';

    // Copy button
    const cp = document.createElement('button');
    cp.type = 'button'; cp.className = 'vp-act'; cp.textContent = '📋 Копия';
    cp.onclick = () => { navigator.clipboard?.writeText(rawText).catch(() => {}); cp.textContent = '✓ Скоп.'; setTimeout(() => cp.textContent = '📋 Копия', 1400); };
    act.appendChild(cp);

    // Feedback 👍 / 👎
    const fb = (vote) => {
      const list = jget(FB_KEY, []);
      list.unshift({ q: lastQuery || '', a: rawText.slice(0, 120), vote, at: new Date().toLocaleDateString('ru-RU') });
      if (list.length > 100) list.length = 100;
      jset(FB_KEY, list);
      up.disabled = true; dn.disabled = true;
      up.textContent = vote === 'up' ? '👍 Спасибо!' : '👍';
      dn.textContent = vote === 'down' ? '👎 Учтём' : '👎';
    };
    const up = document.createElement('button'); up.type = 'button'; up.className = 'vp-act'; up.textContent = '👍'; up.onclick = () => fb('up');
    const dn = document.createElement('button'); dn.type = 'button'; dn.className = 'vp-act'; dn.textContent = '👎'; dn.onclick = () => fb('down');
    act.appendChild(up); act.appendChild(dn);

    // Contextual site link card
    const nq = normQuery((lastQuery || '') + ' ' + rawText);
    const linkMatch = SITE_LINKS.find(l => l.keys.some(k => nq.includes(k)));
    if (linkMatch) {
      const a = document.createElement('a');
      a.className = 'vp-act'; a.href = linkMatch.href; a.textContent = linkMatch.label;
      act.appendChild(a);
    }

    // Quick follow-up chip
    const fu = document.createElement('button');
    fu.type = 'button'; fu.className = 'vp-act'; fu.textContent = '✨ План доклада';
    fu.onclick = () => {
      const inp = document.getElementById('vovkaInput');
      const form = document.getElementById('vovkaForm');
      if (inp && form) { inp.value = 'Составь план доклада: ' + (lastQuery || 'Козлов — Мичуринск'); form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }
    };
    act.appendChild(fu);

    el.appendChild(act);
  }

  function startQuiz(msgsEl) {
    const qs = QUIZ_BANK.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    let idx = 0, score = 0;

    const showQ = () => {
      const wrap = document.createElement('div');
      wrap.className = 'vovka-msg bot';
      wrap.dataset.vpDone = '1';
      if (idx >= qs.length) {
        wrap.innerHTML = `<strong>🎯 Итог викторины: ${score}/${qs.length}</strong><br>${score === qs.length ? 'Отличный результат — вы настоящий знаток Козлова и Мичуринска!' : 'Хорошая попытка! Спросите меня о любой теме, чтобы подготовиться лучше.'}`;
        msgsEl.appendChild(wrap);
        msgsEl.scrollTop = msgsEl.scrollHeight;
        return;
      }
      const item = qs[idx];
      wrap.innerHTML = `<strong>Вопрос ${idx + 1}/${qs.length}:</strong> ${esc(item.q)}<div class="vp-quiz-card">
        ${item.opts.map((o, oi) => `<button type="button" class="vp-quiz-opt" data-qo="${oi}">${esc(o)}</button>`).join('')}
      </div>`;
      msgsEl.appendChild(wrap);
      msgsEl.scrollTop = msgsEl.scrollHeight;
      wrap.querySelectorAll('[data-qo]').forEach(btn => {
        btn.onclick = () => {
          const pick = Number(btn.dataset.qo);
          wrap.querySelectorAll('[data-qo]').forEach(b => b.disabled = true);
          if (pick === item.ok) { btn.classList.add('ok'); score++; }
          else { btn.classList.add('bad'); const good = wrap.querySelector(`[data-qo="${item.ok}"]`); if (good) good.classList.add('ok'); }
          idx++;
          setTimeout(showQ, 550);
        };
      });
    };
    showQ();
  }

  function enhanceVovkaWidget() {
    const msgsEl = document.getElementById('vovkaMsgs');
    const hdr = document.querySelector('.vovka-hdr');
    const quick = document.querySelector('.vovka-quick');
    const inp = document.getElementById('vovkaInput');
    const form = document.getElementById('vovkaForm');
    if (!msgsEl || !hdr || document.getElementById('vpRoleBar')) return;

    let activeRole = localStorage.getItem(ROLE_KEY) || 'guide';
    let lastQuery = '';

    // Role bar
    const roleBar = document.createElement('div');
    roleBar.className = 'vp-bar'; roleBar.id = 'vpRoleBar';
    roleBar.innerHTML = ROLES.map(r => `<button type="button" class="vp-role ${activeRole===r.id?'active':''}" data-vr="${r.id}">${r.label}</button>`).join('');
    hdr.insertAdjacentElement('afterend', roleBar);

    roleBar.querySelectorAll('[data-vr]').forEach(b => {
      b.onclick = () => {
        activeRole = b.dataset.vr;
        localStorage.setItem(ROLE_KEY, activeRole);
        roleBar.querySelectorAll('[data-vr]').forEach(x => x.classList.toggle('active', x.dataset.vr === activeRole));
      };
    });

    // Meta bar: XP progress + New chat
    const prog = jget(PROG_KEY, { count: 0, topics: [] });
    const meta = document.createElement('div');
    meta.className = 'vp-meta';
    meta.innerHTML = `<span id="vpXpBadge">Темы: ${prog.count} · ${prog.count * 10} XP</span><button type="button" class="vp-mini-btn" id="vpNewChat">↺ Новый диалог</button>`;
    roleBar.insertAdjacentElement('afterend', meta);
    meta.querySelector('#vpNewChat').onclick = () => {
      localStorage.removeItem(HIST_KEY);
      msgsEl.innerHTML = '<div class="vovka-msg bot">Начали новый диалог! Выберите режим сверху или спросите о Козлове — Мичуринске.</div>';
    };

    // Quick quiz chip
    if (quick && !document.getElementById('vpQuizBtn')) {
      const qb = document.createElement('button');
      qb.type = 'button'; qb.className = 'vovka-chip'; qb.id = 'vpQuizBtn';
      qb.textContent = '🎯 Викторина';
      qb.onclick = () => startQuiz(msgsEl);
      quick.appendChild(qb);
      const fb = document.createElement('button');
      fb.type = 'button'; fb.className = 'vovka-chip'; fb.id = 'vpFactBtn';
      fb.textContent = '📅 Факт дня';
      fb.onclick = async () => {
        const kb = await loadExtKb();
        if (!kb.length) return;
        const dayIdx = Math.floor(Date.now() / 86400000) % kb.length;
        const item = kb[dayIdx];
        const d = document.createElement('div');
        d.className = 'vovka-msg bot';
        d.innerHTML = `<strong>📅 Факт дня — ${esc(item.title)}</strong><br>${esc(item.text)}`;
        msgsEl.appendChild(d);
        decorateBotMsg(d, item.title);
        saveHistory(msgsEl);
        msgsEl.scrollTop = msgsEl.scrollHeight;
      };
      quick.appendChild(fb);
    }
    // Page context hint
    const pg = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (PAGE_CTX[pg] && !msgsEl.dataset.vpCtxShown) {
      msgsEl.dataset.vpCtxShown = '1';
      const ctx = document.createElement('div');
      ctx.style.cssText = 'font-size:11.5px;opacity:0.78;padding:4px 8px;margin-bottom:6px;border-radius:8px;background:rgba(44,94,59,0.08);';
      ctx.textContent = '💡 ' + PAGE_CTX[pg];
      msgsEl.prepend(ctx);
    }

    // Restore chat history
    const hist = jget(HIST_KEY, []);
    if (hist.length > 1) {
      msgsEl.innerHTML = '';
      hist.forEach(h => {
        const d = document.createElement('div');
        d.className = 'vovka-msg ' + (h.cls === 'user' ? 'user' : 'bot');
        d.textContent = h.text;
        msgsEl.appendChild(d);
        if (h.cls === 'bot') decorateBotMsg(d, '');
      });
    }

    // Intercept form submit to search 105-entry vovka-kb.json, custom KB, user content & Wikipedia fallback
    if (form && inp) {
      form.addEventListener('submit', () => {
        const q = inp.value.trim();
        if (!q) return;
        lastQuery = q;
        trackTopic(q);
        const nq = normQuery(q);
        const extras = searchExtraSources(q);
        (async () => {
          const kb = await loadExtKb();
          const tokens = nq.split(/[^а-яёa-z0-9-]+/).filter(t => t.length >= 3);
          const scored = [];
          kb.forEach(item => {
            let sc = 0;
            const keys = String(item.keys || '').toLowerCase().split(/[,;]+/).map(s => s.trim()).filter(Boolean);
            keys.forEach(k => { if (nq.includes(k)) sc += k.includes(' ') ? 5 : 3; });
            if (!sc && tokens.length) {
              const hay = (item.title + ' ' + item.text).toLowerCase();
              tokens.forEach(t => { if (hay.includes(t)) sc += 1; });
            }
            if (sc > 0) scored.push({ item, sc });
          });
          scored.sort((a, b) => b.sc - a.sc);
          const kbHits = scored.slice(0, 2).map(s => `${s.item.title}: ${s.item.text}`);
          const allHits = [...extras, ...kbHits];

          if (allHits.length) {
            setTimeout(() => {
              const d = document.createElement('div');
              d.className = 'vovka-msg bot';
              d.textContent = '📚 Из большой энциклопедии Вовки:\n' + allHits.slice(0, 2).join('\n\n');
              msgsEl.appendChild(d);
              decorateBotMsg(d, q);
              saveHistory(msgsEl);
              msgsEl.scrollTop = msgsEl.scrollHeight;
            }, 850);
          } else {
            logUnanswered(q);
            const wiki = await searchWiki(q);
            if (wiki) {
              const d = document.createElement('div');
              d.className = 'vovka-msg bot';
              d.innerHTML = `🌐 <strong>Из Википедии — ${esc(wiki.title)}:</strong><br>${esc(wiki.text)}${wiki.url ? `<br><a href="${esc(wiki.url)}" target="_blank" rel="noopener" style="color:#2c5e3b;font-weight:700;">Читать полностью →</a>` : ''}`;
              msgsEl.appendChild(d);
              decorateBotMsg(d, q);
              saveHistory(msgsEl);
              msgsEl.scrollTop = msgsEl.scrollHeight;
            }
          }
        })();
      }, true);
    }

    // Voice input (Web Speech API ru-RU)
    const vBtn = document.getElementById('vovkaVoiceBtn');
    if (vBtn && inp) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        vBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          try {
            const rec = new SR();
            rec.lang = 'ru-RU'; rec.interimResults = false;
            vBtn.textContent = '🔴 Слушаю...';
            rec.onresult = (ev) => { inp.value = ev.results[0][0].transcript; };
            rec.onend = () => { vBtn.textContent = '🎙 Голос'; };
            rec.onerror = () => { vBtn.textContent = '🎙 Голос'; };
            rec.start();
          } catch (_) { vBtn.textContent = '🎙 Голос'; }
        }, true);
      }
    }

    // Observe new bot messages to add copy/👍/👎/links & persist history
    const mo = new MutationObserver(() => {
      msgsEl.querySelectorAll('.vovka-msg.bot').forEach(m => {
        if (!m.dataset.vpDone) decorateBotMsg(m, lastQuery);
      });
      saveHistory(msgsEl);
    });
    mo.observe(msgsEl, { childList: true });
  }

  function mountAdminPanel() {
    const page = (location.pathname.split('/').pop() || '').toLowerCase();
    if (page !== 'admin.html' || document.getElementById('kmVovkaAdminPanel')) return;
    const panel = document.createElement('div');
    panel.id = 'kmVovkaAdminPanel';
    panel.style.cssText = 'max-width:980px;margin:20px auto;padding:18px;border-radius:16px;border:1.5px solid rgba(44,94,59,0.35);background:var(--surface-solid,#fff);color:var(--ink,#1e2420);box-shadow:0 8px 28px rgba(0,0,0,0.08);';

    const draw = () => {
      const ckb = jget(KB_KEY, []);
      const fb = jget(FB_KEY, []);
      const upN = fb.filter(x => x.vote === 'up').length;
      const dnN = fb.filter(x => x.vote === 'down').length;
      panel.innerHTML = `
        <h3 style="margin:0 0 10px;">🤖 Управление базой знаний Вовки ИИ</h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;font-size:13px;">
          <span>Своих статей: <strong>${ckb.length}</strong></span>
          <span>Оценки ответов: <strong>👍 ${upN}</strong> / <strong>👎 ${dnN}</strong></span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <input id="vaTitle" placeholder="Заголовок статьи" style="padding:8px;border-radius:8px;border:1px solid rgba(128,128,128,.35);" />
          <input id="vaKeys" placeholder="Ключевые слова через запятую" style="padding:8px;border-radius:8px;border:1px solid rgba(128,128,128,.35);" />
        </div>
        <textarea id="vaText" rows="2" placeholder="Текст ответа Вовки..." style="width:100%;padding:8px;border-radius:8px;border:1px solid rgba(128,128,128,.35);margin-bottom:8px;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" id="vaAdd" style="padding:8px 14px;border-radius:999px;border:none;background:#2c5e3b;color:#fff;font-weight:700;cursor:pointer;">+ Добавить статью Вовке</button>
          <button type="button" id="vaExport" style="padding:8px 12px;border-radius:999px;border:1px solid #2c5e3b;background:transparent;color:inherit;font-weight:700;cursor:pointer;">⬇ Экспорт JSON</button>
          <label style="padding:8px 12px;border-radius:999px;border:1px solid #2c5e3b;cursor:pointer;font-weight:700;">📥 Импорт JSON<input type="file" accept="application/json" id="vaImport" style="display:none;" /></label>
          <button type="button" id="vaSyncSb" style="padding:8px 12px;border-radius:999px;border:1px solid #2c5e3b;background:rgba(44,94,59,0.12);color:inherit;font-weight:700;cursor:pointer;">☁ Сохранить в Supabase</button>
        </div>
        <div style="margin-top:12px;display:flex;flex-direction:column;gap:6px;">
          ${ckb.map((x, i) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:8px;border-radius:10px;border:1px solid rgba(128,128,128,.2);font-size:13px;">
            <div><strong>${esc(x.title)}</strong> <span style="opacity:.7;">(${esc(x.keys)})</span><br>${esc(x.text)}</div>
            <button type="button" data-va-del="${i}" style="border:none;background:none;color:#c33;cursor:pointer;">✕</button>
          </div>`).join('')}
        </div>
      `;
      panel.querySelector('#vaAdd').onclick = () => {
        const title = panel.querySelector('#vaTitle').value.trim();
        const keys = panel.querySelector('#vaKeys').value.trim();
        const text = panel.querySelector('#vaText').value.trim();
        if (!title || !text) return;
        ckb.unshift({ title, keys, text });
        jset(KB_KEY, ckb);
        draw();
      };
      panel.querySelectorAll('[data-va-del]').forEach(b => {
        b.onclick = () => { ckb.splice(Number(b.dataset.vaDel), 1); jset(KB_KEY, ckb); draw(); };
      });
      panel.querySelector('#vaExport').onclick = () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(ckb, null, 2)], { type: 'application/json' }));
        a.download = 'vovka_custom_kb.json'; a.click();
      };
      panel.querySelector('#vaImport').onchange = (e) => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          try {
            const arr = JSON.parse(r.result);
            if (Array.isArray(arr)) { jset(KB_KEY, [...arr, ...ckb]); draw(); }
          } catch (_) { alert('Ошибка чтения JSON'); }
        };
        r.readAsText(f);
      };
      panel.querySelector('#vaSyncSb').onclick = async () => {
        try {
          const st = jget('archive_store_cache_v1', {});
          if (!st.siteContent) st.siteContent = {};
          st.siteContent.vovkaKb = ckb;
          jset('archive_store_cache_v1', st);
          const SB_URL = 'https://aafhxlhfbvqtxkmbbwyu.supabase.co';
          const SB_KEY = 'sb_publishable_MWxbACBMtHvZqOHCTazbbw_3UkJugnx';
          const res = await fetch(`${SB_URL}/rest/v1/archive_store?id=eq.main`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY },
            body: JSON.stringify({ data: st })
          });
          alert(res.ok ? 'База знаний Вовки сохранена в Supabase!' : 'Не удалось синхронизировать с Supabase.');
        } catch (_) { alert('Ошибка сети при синхронизации.'); }
      };
      // Unanswered log
      const unans = jget(UNANS_KEY, []);
      if (unans.length) {
        const ul = document.createElement('div');
        ul.style.cssText = 'margin-top:14px;padding-top:10px;border-top:1px solid rgba(128,128,128,.25);font-size:12.5px;';
        ul.innerHTML = `<strong>❓ Неотвеченные вопросы (${unans.length}):</strong> ` + unans.slice(0, 12).map(x => `<span style="display:inline-block;margin:3px;padding:2px 8px;border-radius:999px;background:rgba(195,51,51,0.1);">${esc(x.q)}</span>`).join('');
        panel.appendChild(ul);
      }
    };
    draw();
    document.body.appendChild(panel);
  }

  function boot() {
    injectCss();
    mountAdminPanel();
    let tries = 0;
    const t = setInterval(() => {
      enhanceVovkaWidget();
      if (document.getElementById('vpRoleBar') || ++tries > 20) clearInterval(t);
    }, 350);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
