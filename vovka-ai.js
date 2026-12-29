(function () {
  if (window.__vovkaInitialized) return;
  window.__vovkaInitialized = true;

  const STORAGE_KEY = 'vovka_ai_history_v1';

  const KNOWLEDGE = [
    {
      keys: ['кто ты', 'как тебя зовут', 'вовка', 'что ты умеешь', 'помощь', 'помоги', 'привет', 'здравствуй', 'хай', 'hello', 'start'],
      reply: 'Привет! Я **Вовка** — встроенный ИИ-помощник проекта «Города-архивы: Козлов — Мичуринск». Могу подсказать, как устроен сайт, как добавить запись в «Карту памяти», «Ремёсла» или «Диалог», рассказать об истории Козлова и Мичуринска, а также помочь с профилем и дипломами.'
    },
    {
      keys: ['сайт', 'проект', 'города-архивы', 'о проекте', 'зачем', 'цель'],
      reply: 'Проект **«Города-архивы»** создан для сохранения исторической памяти города Козлова (нынешнего Мичуринска), архивных материалов, городских ремёсел и диалога поколений. На сайте есть разделы: «Карта памяти», «Ремёсла», «Диалог», «Будущее», «Подвиг», а также страницы для школьников, студентов и преподавателей.'
    },
    {
      keys: ['добавить', 'запись', 'воспоминание', 'материал', 'фото', 'опубликовать', 'как добавить'],
      reply: 'Чтобы добавить свой материал или воспоминание:\n1. Перейдите в нужный раздел («Карта памяти», «Ремёсла» или «Диалог»).\n2. Войдите в свой **Профиль**.\n3. Нажмите кнопку добавления записи, прикрепите фото или текст и отправьте.'
    },
    {
      keys: ['карта', 'память', 'memory', 'маршрут', 'координаты', 'точки'],
      reply: 'Раздел **«Карта памяти»** (`memory.html`) объединяет исторические точки Козлова — Мичуринска на интерактивной карте. Там можно изучать архивные места и добавлять собственные воспоминания.'
    },
    {
      keys: ['ремесла', 'ремёсла', 'мастер', 'crafts', 'промысел'],
      reply: 'Раздел **«Ремёсла»** (`crafts.html`) посвящён традиционным городским промыслам, мастерам и ремесленным традициям Козлова и Мичуринска.'
    },
    {
      keys: ['диалог', 'dialogue', 'поколений', 'интервью'],
      reply: 'Раздел **«Диалог»** (`dialogue.html`) — это пространство для общения поколений, историй жителей и совместного обсуждения прошлого и будущего города.'
    },
    {
      keys: ['будущее', 'future', 'кластер', 'развитие', 'проект будущего'],
      reply: 'Раздел **«Будущее»** (`future.html`) посвящён перспективам развития Мичуринска и современным инициативам сохранения наследия.'
    },
    {
      keys: ['подвиг', 'podvig', 'герой', 'война', 'победа', 'ветеран'],
      reply: 'Раздел **«Подвиг»** (`podvig.html`) хранит память о героях, участниках событий и трудовом подвиге жителей города.'
    },
    {
      keys: ['козлов', 'мичуринск', 'история', 'основан', 'год', '1635', 'мичурин'],
      reply: 'Современный **Мичуринск** был основан в **1635 году** как город-крепость **Козлов** на Белгородской засечной черте. В **1932 году** город был переименован в Мичуринск в честь выдающегося биолога и селекционера Ивана Владимировича Мичурина.'
    },
    {
      keys: ['диплом', 'сертификат', 'награда', 'pdf', 'png', 'qr'],
      reply: 'На сайте можно получить именной диплом участника с автоматической подстановкой ФИО из профиля, уникальным номером формата `ГА-2026-...`, QR-кодом проверки подлинности и экспортом в PDF или PNG.'
    },
    {
      keys: ['чат', 'chat', 'написать', 'сообщение', 'связаться', 'автор', 'почта', 'email'],
      reply: 'Связаться с участниками можно в разделе **«Чат»** (`chat.html`), а с авторами проекта — через кнопку «Написать автору» или по электронной почте в нижней части сайта.'
    },
    {
      keys: ['профиль', 'аккаунт', 'войти', 'вход', 'регистрация', 'аватар', 'profile'],
      reply: 'В разделе **«Профиль»** (`profile.html`) можно войти в аккаунт, настроить личные данные, загрузить собственный аватар и управлять своими записями.'
    },
    {
      keys: ['школьник', 'студент', 'преподаватель', 'учитель', 'students', 'teachers', 'мичгау'],
      reply: 'Для учебных участников есть отдельные страницы: **«Студентам»** (`students.html`) и **«Преподавателям»** (`teachers.html`), а также концепция проекта от МичГАУ (автор концепции — Сухарев В. М.).'
    },
    {
      keys: ['спасибо', 'благодарю', 'круто', 'молодец', 'класс'],
      reply: 'Всегда пожалуйста! Если появятся ещё вопросы по сайту или истории Козлова — Мичуринска, просто напиши мне — Вовке.'
    },
    {
      keys: ['пока', 'до свидания', 'выход'],
      reply: 'До встречи! Буду рад помочь снова.'
    }
  ];

  const FALLBACK_REPLIES = [
    'Интересный вопрос! Пока я работаю в локальном режиме на базе знаний «Города-архивы» и лучше всего разбираюсь в разделах сайта, добавлении записей, профиле, дипломах и истории Козлова — Мичуринска. Попробуй спросить об этом!',
    'Я запомнил твой вопрос, но в текущей локальной базе пока нет точного ответа. Можешь спросить про «Карту памяти», «Ремёсла», «Диалог», историю Мичуринска или как связаться с авторами проекта.'
  ];

  function getReply(text) {
    const clean = (text || '').toLowerCase().trim();
    if (!clean) return 'Напиши что-нибудь, и я отвечу!';

    let best = null;
    let bestScore = 0;

    for (const item of KNOWLEDGE) {
      let score = 0;
      for (const kw of item.keys) {
        if (clean.includes(kw)) {
          score += kw.length >= 5 ? 3 : 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }

    if (best && bestScore > 0) return best.reply;
    return FALLBACK_REPLIES[Math.floor(Math.random() * FALLBACK_REPLIES.length)];
  }

  function formatText(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(0,0,0,0.08);padding:1px 4px;border-radius:4px;font-size:0.9em;">$1</code>')
      .replace(/\n/g, '<br>');
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [
      {
        role: 'bot',
        text: 'Привет! Я **Вовка** — твой ИИ-помощник по сайту «Города-архивы». Спроси меня о разделах проекта, истории Козлова — Мичуринска или как добавить свою запись.'
      }
    ];
  }

  function saveHistory(hist) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(hist.slice(-30)));
    } catch (e) {}
  }

  const style = document.createElement('style');
  style.textContent = `
    #vovka-fab {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 9998;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 12px 18px;
      border: none;
      border-radius: 999px;
      background: linear-gradient(135deg, #1f5e3b, #2c7a4e);
      color: #fff;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(20, 60, 38, 0.32);
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    #vovka-fab:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(20, 60, 38, 0.4); }
    #vovka-panel {
      position: fixed;
      right: 20px;
      bottom: 80px;
      z-index: 9999;
      width: min(360px, calc(100vw - 24px));
      height: min(500px, calc(100vh - 110px));
      display: flex;
      flex-direction: column;
      background: #ffffff;
      color: #17211b;
      border: 1px solid #d7e0d7;
      border-radius: 20px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18);
      overflow: hidden;
      font-family: system-ui, -apple-system, sans-serif;
      transition: opacity 0.2s ease, transform 0.2s ease;
    }
    #vovka-panel.vovka-hidden { display: none; }
    body.dark #vovka-panel {
      background: #17221c;
      color: #eaf2ec;
      border-color: #2a3b31;
    }
    .vovka-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      background: linear-gradient(135deg, #1f5e3b, #2c7a4e);
      color: #fff;
    }
    .vovka-title { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 15px; }
    .vovka-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: grid; place-items: center; font-weight: 800; font-size: 15px;
    }
    .vovka-sub { font-size: 11px; opacity: 0.85; font-weight: 400; }
    .vovka-close {
      background: transparent; border: none; color: #fff;
      font-size: 22px; line-height: 1; cursor: pointer; padding: 2px 6px;
    }
    .vovka-messages {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: #f5f7f5;
    }
    body.dark .vovka-messages { background: #0f1612; }
    .vovka-msg {
      max-width: 85%;
      padding: 9px 13px;
      border-radius: 14px;
      font-size: 14px;
      line-height: 1.45;
      word-wrap: break-word;
    }
    .vovka-msg.bot {
      align-self: flex-start;
      background: #ffffff;
      color: #17211b;
      border: 1px solid #e1e8e1;
      border-bottom-left-radius: 4px;
    }
    body.dark .vovka-msg.bot {
      background: #1e2c24;
      color: #eaf2ec;
      border-color: #2a3b31;
    }
    .vovka-msg.user {
      align-self: flex-end;
      background: #1f5e3b;
      color: #ffffff;
      border-bottom-right-radius: 4px;
    }
    .vovka-quick {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      padding: 8px 12px;
      border-top: 1px solid #e5ece5;
      background: #fff;
    }
    body.dark .vovka-quick { background: #17221c; border-color: #2a3b31; }
    .vovka-chip {
      border: 1px solid #cbd8cb;
      background: #f2f7f3;
      color: #1f5e3b;
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 12px;
      cursor: pointer;
    }
    body.dark .vovka-chip { background: #1e2c24; color: #a7d7b8; border-color: #354c3e; }
    .vovka-form {
      display: flex;
      gap: 8px;
      padding: 10px 12px;
      border-top: 1px solid #e5ece5;
      background: #fff;
    }
    body.dark .vovka-form { background: #17221c; border-color: #2a3b31; }
    #vovka-input {
      flex: 1;
      border: 1px solid #cbd8cb;
      border-radius: 12px;
      padding: 8px 12px;
      font-size: 14px;
      outline: none;
      background: #fff;
      color: #17211b;
    }
    body.dark #vovka-input { background: #0f1612; color: #eaf2ec; border-color: #2a3b31; }
    #vovka-send {
      border: none;
      border-radius: 12px;
      padding: 8px 14px;
      background: #1f5e3b;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
    #vovka-send:hover { background: #15432a; }
    @media (max-width: 480px) {
      #vovka-fab { right: 14px; bottom: 14px; padding: 10px 14px; font-size: 14px; }
      #vovka-panel { right: 12px; bottom: 70px; width: calc(100vw - 24px); height: min(460px, calc(100vh - 96px)); }
    }
  `;
  document.head.appendChild(style);

  const fab = document.createElement('button');
  fab.id = 'vovka-fab';
  fab.type = 'button';
  fab.innerHTML = '<span>🤖</span><span>Вовка ИИ</span>';

  const panel = document.createElement('div');
  panel.id = 'vovka-panel';
  panel.className = 'vovka-hidden';
  panel.innerHTML = `
    <div class="vovka-header">
      <div class="vovka-title">
        <div class="vovka-avatar">В</div>
        <div>
          <div>Вовка</div>
          <div class="vovka-sub">ИИ-помощник · онлайн</div>
        </div>
      </div>
      <button type="button" class="vovka-close" aria-label="Закрыть">&times;</button>
    </div>
    <div class="vovka-messages" id="vovka-messages"></div>
    <div class="vovka-quick">
      <button type="button" class="vovka-chip" data-q="О проекте">О проекте</button>
      <button type="button" class="vovka-chip" data-q="Как добавить запись">Как добавить запись</button>
      <button type="button" class="vovka-chip" data-q="История Козлова">История Козлова</button>
    </div>
    <form class="vovka-form" id="vovka-form">
      <input type="text" id="vovka-input" placeholder="Спроси Вовку..." autocomplete="off" />
      <button type="submit" id="vovka-send">➤</button>
    </form>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  const messagesEl = panel.querySelector('#vovka-messages');
  const formEl = panel.querySelector('#vovka-form');
  const inputEl = panel.querySelector('#vovka-input');
  const closeBtn = panel.querySelector('.vovka-close');

  let history = loadHistory();

  function render() {
    messagesEl.innerHTML = '';
    for (const msg of history) {
      const div = document.createElement('div');
      div.className = 'vovka-msg ' + msg.role;
      div.innerHTML = formatText(msg.text);
      messagesEl.appendChild(div);
    }
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function sendUserMessage(text) {
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    history.push({ role: 'user', text: trimmed });
    render();
    inputEl.value = '';

    const typing = document.createElement('div');
    typing.className = 'vovka-msg bot';
    typing.textContent = 'Вовка печатает...';
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    setTimeout(() => {
      const reply = getReply(trimmed);
      history.push({ role: 'bot', text: reply });
      saveHistory(history);
      render();
    }, 350);
  }

  fab.addEventListener('click', () => {
    panel.classList.toggle('vovka-hidden');
    if (!panel.classList.contains('vovka-hidden')) {
      render();
      setTimeout(() => inputEl.focus(), 50);
    }
  });

  closeBtn.addEventListener('click', () => panel.classList.add('vovka-hidden'));

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    sendUserMessage(inputEl.value);
  });

  panel.querySelectorAll('.vovka-chip').forEach((btn) => {
    btn.addEventListener('click', () => sendUserMessage(btn.dataset.q));
  });

  render();
})();
