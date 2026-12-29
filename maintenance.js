(function () {
    // Текст заглушки
    var MAINTENANCE_MESSAGE = 'Извините сайт находится в технической работе,ожидайте восстановления работы и ждите возобновления';

    // Если включён режим техработ в localStorage — перекрываем всю страницу
    if (localStorage.getItem('site_maintenance_mode') === 'on') {
        document.addEventListener('DOMContentLoaded', function () {
            document.title = 'Технические работы';
            document.body.innerHTML =
                '<div style="' +
                    'font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Arial, sans-serif;' +
                    'background: #f4f6f9;' +
                    'color: #1f2937;' +
                    'display: flex;' +
                    'align-items: center;' +
                    'justify-content: center;' +
                    'min-height: 100vh;' +
                    'margin: 0;' +
                    'padding: 20px;' +
                    'text-align: center;' +
                    'box-sizing: border-box;' +
                '">' +
                    '<div style="' +
                        'background: #ffffff;' +
                        'max-width: 560px;' +
                        'width: 100%;' +
                        'padding: 40px 30px;' +
                        'border-radius: 16px;' +
                        'box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);' +
                    '">' +
                        '<div style="font-size: 52px; margin-bottom: 18px;">🛠️</div>' +
                        '<h1 style="font-size: 24px; margin: 0 0 14px; color: #111827;">Технические работы</h1>' +
                        '<p style="font-size: 16px; line-height: 1.6; color: #4b5563; margin: 0;">' +
                            MAINTENANCE_MESSAGE +
                        '</p>' +
                    '</div>' +
                '</div>';
        });
    }
})();
