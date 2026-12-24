# Yury Matuhin, frontend developer

Hi, it's my Eleventy powered website/blog — [ymatuhin.ru](https://ymatuhin.ru)

## Development

```bash
pnpm install
pnpm start   # dev server on http://localhost:8080
pnpm build   # production build to _site/
```

`design-variants/` holds design explorations for the site. It lives outside `src/` and never gets into the build.

## Заметки из Телеграма

[GitHub Actions](.github/workflows/sync-telegram.yml) каждый день в 04:17 UTC проверяет
[@yury_matuhin](https://t.me/s/yury_matuhin), коммитит новые заметки и отправляет их
в ветку по умолчанию. Запуск вручную доступен в Actions → Sync Telegram.
Локально `pnpm sync:telegram` (Node.js 24) создаёт заметки в `src/posts/`
и сохраняет фото в `public/assets/img/telegram/` без коммита.

Скрипт читает публичную страницу без токена. Он сохраняет текст, дату и ссылку на оригинал.
Фото загружаются в размере, доступном на публичной странице. Сообщения без текста, пересылки и отдельные ссылки на статьи
этого сайта пропускаются. Правки и удаления из канала не переносятся.
Если удалить файл на сайте, следующий импорт создаст его снова.

## Реакции и комментарии

Сайт собирается как раньше. Pages Functions обслуживает только `/api/discussion`.
Eleventy записывает в `/discussion.json` адреса опубликованных заметок и признак,
разрешены ли комментарии. При смене адреса заметки обнови поле `note` в обеих таблицах.

### Подключение Cloudflare Pages

1. Создай базу D1 и выполни в её консоли SQL из [первой миграции](migrations/0001_discussion.sql) один раз.
2. В Settings → Bindings проекта Pages добавь [привязку D1](https://developers.cloudflare.com/pages/functions/bindings/#d1-databases) с именем `DB`. Для Preview используй отдельную базу.
3. Создай виджет Turnstile для домена сайта. В Settings → Variables and Secrets добавь `TURNSTILE_SITE_KEY` как открытый текст и `TURNSTILE_SECRET` как секрет. Без ключей можно читать комментарии и ставить реакции. Для отправки комментария сервер [проверяет токен](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) и домен.
4. Для защиты от частых прямых запросов создай в зоне домена [правило Rate limiting](https://developers.cloudflare.com/waf/rate-limiting-rules/) с условием `(http.request.uri.path eq "/api/discussion")`. Начни с 30 запросов за 10 секунд с одного IP и блокировки на 10 секунд. Порог общий для читателей за одним IP. Правило зоны не распространяется на `*.pages.dev`.
5. После настройки нужен новый деплой Pages с папкой `functions` из репозитория.

Для модерации найди комментарий в D1 по адресу заметки и `id`. Удаление строки удаляет и ветку ответов. Чтобы оставить ответы, замени текст и ник у этой строки.

### Ежедневный бэкап и фолбэк

Workflow [.github/workflows/backup-discussion.yml](.github/workflows/backup-discussion.yml) раз в сутки запускает [scripts/backup-discussion.mjs](scripts/backup-discussion.mjs), выгружает агрегированные суммы реакций (без `reader`) и комментарии из D1 в [public/discussion-backup.json](public/discussion-backup.json) и коммитит файл в текущую ветку, только если данные изменились.

Для работы workflow добавь в Settings → Secrets and variables → Actions три секрета:

- `CLOUDFLARE_API_TOKEN` — API-токен Cloudflare с правом `D1:Read`;
- `CLOUDFLARE_ACCOUNT_ID` — идентификатор аккаунта Cloudflare;
- `CLOUDFLARE_D1_DATABASE_ID` — идентификатор production-базы D1.

Расписание `schedule` в GitHub Actions запускается только на ветке по умолчанию; на любой другой ветке бэкап можно проверить вручную через `workflow_dispatch`. Если `/api/discussion` недоступен или не отвечает, клиент подгружает `/discussion-backup.json` и показывает реакции и комментарии в режиме только для чтения.

### Локальная проверка

`pnpm start` обслуживает только статику. Для проверки API собери сайт и запусти Wrangler с [тестовыми ключами](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).

```bash
pnpm build
# Один раз для новой локальной базы
pnpm dlx wrangler@4 d1 execute DB --local --config wrangler.local.jsonc --file=migrations/0001_discussion.sql
pnpm dlx wrangler@4 pages dev _site --d1 DB=discussion --compatibility-date=2025-06-01 --port 8793 \
  --binding TURNSTILE_SITE_KEY=1x00000000000000000000AA \
  --binding TURNSTILE_SECRET=1x0000000000000000000000000000000AA
```

Открой http://localhost:8793. В другом терминале запусти `node scripts/check-discussion.mjs`.
Проверка оставляет тестовые комментарии в локальной базе. Для проверки Turnstile нужен интернет.
Скрипт бэкапа и клиентский фолбэк проверяются без сети и Wrangler командой `node scripts/check-discussion-backup.mjs`.
