/* mobile-ux-v136.js — Нижняя мобильная навигация ТОЛЬКО для экранов <= 768px */
(function () {
  'use strict';
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === 'chat.html') {
    document.body.classList.add('km-chat-page');
    return; // В чате нижняя панель не перекрывает поле ввода
  }
  if (page === 'admin.html') return;

  function mountNav() {
    if (document.getElementById('kmMobileNav')) return;
    const nav = document.createElement('nav');
    nav.id = 'kmMobileNav';
    nav.setAttribute('aria-label', 'Мобильная навигация');
    const items = [
      { href: 'index.html', ico: '🏠', label: 'Главная' },
      { href: 'memory.html', ico: '📜', label: 'Память' },
      { href: 'chat.html', ico: '💬', label: 'Чаты' },
      { href: 'profile.html', ico: '👤', label: 'Кабинет' }
    ];
    nav.innerHTML = items.map(it => {
      const active = (page === it.href) || (page === '' && it.href === 'index.html');
      return `<a href="${it.href}" class="${active ? 'active' : ''}">
        <span class="mn-ico">${it.ico}</span>
        <span>${it.label}</span>
      </a>`;
    }).join('');
    document.body.appendChild(nav);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountNav);
  else mountNav();
})();
