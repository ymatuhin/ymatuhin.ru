# Yury Matuhin, frontend developer

Hi, it's my Eleventy powered website/blog — [ymatuhin.ru](https://ymatuhin.ru)

## Development

```bash
pnpm install
pnpm start   # dev server on http://localhost:8080
pnpm build   # production build to _site/
```

`design-variants/` holds design explorations for the site. It lives outside `src/` and never gets into the build.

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
