/* Перевод сайта на другие языки (виджет GTranslate). Список языков можно менять. */
window.gtranslateSettings = {
  default_language: 'ru',
  native_language_names: true,
  detect_browser_language: true,
  wrapper_selector: '#ga-translate',
  languages: ('ru en af sq am ar hy az eu be bn bs bg ca ceb ny zh-CN zh-TW co hr cs da nl eo et tl fi fr fy gl ka de el gu ht ha haw iw hi hmn hu is ig id ga it ja jw kn kk km ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn my ne no ps fa pl pt pa ro sm gd sr st sn sd si sk sl so es su sw sv tg ta te th tr uk ur uz vi cy xh yi yo zu').split(' ')
};
(() => {
  document.body.insertAdjacentHTML('beforeend', '<div id="ga-translate" style="position:fixed;left:12px;bottom:84px;z-index:2500"></div>');
  const s = document.createElement('script');
  s.src = 'https://cdn.gtranslate.net/widgets/latest/dropdown.js';
  s.defer = true;
  document.body.appendChild(s);
})();
