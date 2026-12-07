# Данные проекта (публичные, секретных ключей здесь нет)

- Supabase URL: https://uubqwgkomrigtoaxfigx.supabase.co
- Supabase publishable key: sb_publishable_VyJin0DuAAkFVx7U2XhlQA_Nj8b6qKx
- GitHub репозиторий (создан, пустой, публичный): https://github.com/greg278974-maker/biznes-mir
- Будущий адрес игры (GitHub Pages): https://greg278974-maker.github.io/biznes-mir/
- Таблицы rooms и moves в Supabase уже созданы (SQL выполнен).

---

# Промпт 1 для Claude Code (этап 1: размещение на GitHub Pages)

Прочитай NETWORK.md и CLAUDE.md. Задача: этап 1, только размещение, игру не менять.

1. Создай config.js с window.BM_CONFIG = { SUPABASE_URL: "https://uubqwgkomrigtoaxfigx.supabase.co", SUPABASE_ANON_KEY: "sb_publishable_VyJin0DuAAkFVx7U2XhlQA_Nj8b6qKx" } и подключи его в index.html одним тегом script перед основным скриптом. Игра должна работать и без config.js.
2. Добавь README.md: как запустить локально и как обновлять сайт.
3. Инициализируй git в этой папке, добавь remote origin https://github.com/greg278974-maker/biznes-mir.git, ветка main. В .gitignore исключи screenshots/, _t.html, test*.html.
4. Сделай коммит и покажи команду git push. Сам пуш делать только если git уже авторизован; иначе остановись и скажи, что нужно выполнить gh auth login.
5. Ничего не читай целиком из index.html, работай через grep и точечные правки.

# Промпт 2 для Claude Code (этапы 2-3: комнаты и сетевая игра)

Прочитай NETWORK.md. Реализуй этапы 2 и 3: транспорт и комнаты, все действия через единый dispatch(action).

- Хост считает правила и ботов, гости шлют действия, хост пишет полный снимок в rooms.state, гости рисуют из него.
- Транспорт: сначала LocalTransport (BroadcastChannel) для теста в двух вкладках, затем SupabaseTransport (realtime по таблицам rooms и moves, используй BM_CONFIG).
- Меню: создать комнату (код из 4 символов), войти по коду, выбор места, имя игрока.
- Флаг NETWORK_ENABLED=false отключает всё сетевое (для сборки Яндекса).
- Проверка: две вкладки, один ход каждого игрока, все 0 ошибок в консоли. Покажи, что проверил.
