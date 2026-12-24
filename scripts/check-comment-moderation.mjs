import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { registerHooks } from 'node:module';
import { onRequestPost } from '../functions/api/telegram.js';

// Wrangler 3 requires a plain JSON import. Node requires the JSON type attribute.
const hooks = registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('/reading.json')) context.importAttributes = { type: 'json' };
    return nextLoad(url, context);
  },
});
const { onRequest } = await import('../functions/api/discussion.js');
hooks.deregister();

const db = new DatabaseSync(':memory:');
db.exec(readFileSync('migrations/0001_discussion.sql', 'utf8'));
const env = {
  DB: {
    batch: statements => statements.map(statement => statement.run()),
    prepare(sql) {
      const statement = db.prepare(sql);
      return { bind: (...args) => ({ first: () => statement.get(...args), run: () => statement.run(...args) }) };
    },
  },
  ASSETS: { fetch: () => Response.json({ '/note/': true }) },
  TURNSTILE_SECRET: 'test',
  TURNSTILE_SITE_KEY: 'test',
  TELEGRAM_CHAT_ID: '123',
  TELEGRAM_BOT_TOKEN: 'test',
  TELEGRAM_WEBHOOK_SECRET: 'secret',
};

const calls = [];
globalThis.fetch = async (url, options) => {
  if (url.includes('/turnstile/')) return Response.json({ success: true, hostname: 'ymatuhin.ru' });
  calls.push({ method: url.split('/').pop(), ...JSON.parse(options.body) });
  return Response.json({ ok: true });
};

async function post(parent, body) {
  const request = new Request('https://ymatuhin.ru/api/discussion?note=/note/', {
    method: 'POST',
    headers: { Origin: 'https://ymatuhin.ru', 'Content-Type': 'application/json', 'Content-Length': '12000' },
    body: JSON.stringify({ type: 'comment', note: '/note/', nickname: 'Юра', body, token: 'test', parent }),
  });
  let pending;
  const response = await onRequest({ env, request, waitUntil(task) { pending = task; } });
  await pending;
  return response.status;
}

assert.equal(await post(null, 'Текст'), 201);
assert.equal(await post(1, 'Я'.repeat(5000)), 201);
assert.equal(calls[0].method, 'sendMessage');
assert.equal(calls[0].chat_id, '123');
assert.ok(calls[0].text.includes('https://ymatuhin.ru/note/\n\nЮра\nТекст'));
assert.equal(calls[1].text.length, 4096);

async function click(markup, data, user = 123, secret = 'secret') {
  const message = { chat: { type: 'private', id: 123 }, message_id: 42, reply_markup: markup };
  const request = new Request('https://ymatuhin.ru/api/telegram', {
    method: 'POST',
    headers: { 'X-Telegram-Bot-Api-Secret-Token': secret },
    body: JSON.stringify({ callback_query: { id: 'query', from: { id: user }, data, message } }),
  });
  return (await onRequestPost({ env, request })).status;
}

const initial = calls[0].reply_markup;
assert.equal(await click(initial, 'confirm:1'), 204);
assert.equal(await click(initial, 'delete:1'), 200);
const confirmation = calls.at(-1).reply_markup;
assert.equal(await click(confirmation, 'confirm:1', 123, 'wrong'), 403);
assert.equal(await click(confirmation, 'confirm:1', 456), 204);
assert.equal(await click(confirmation, 'cancel:1'), 200);
assert.deepEqual(calls.at(-1).reply_markup, initial);
const root = () => db.prepare('SELECT * FROM comments WHERE id = 1').get();
assert.equal(root().body, 'Текст');
assert.equal(await click(initial, 'delete:1'), 200);
assert.equal(await click(calls.at(-1).reply_markup, 'confirm:1'), 200);
assert.equal(calls.at(-1).method, 'editMessageText');
assert.equal(root().nickname, '');
assert.equal(root().body, 'Комментарий удалён');
assert.equal(db.prepare('SELECT body FROM comments WHERE parent = 1').get().body, 'Я'.repeat(5000));
assert.equal(await post(1, 'Поздний ответ'), 400);
assert.equal(calls.filter(call => call.method === 'sendMessage').length, 2);
async function remove(id, markup) {
  assert.equal(await click(markup, `delete:${id}`), 200);
  assert.equal(await click(calls.at(-1).reply_markup, `confirm:${id}`), 200);
}

assert.equal(await post(2, 'Вложенный ответ'), 201);
const nested = calls.at(-1).reply_markup;
await remove(2, calls[1].reply_markup);
assert.equal(db.prepare('SELECT count(*) AS total FROM comments').get().total, 3);
await remove(3, nested);
assert.equal(db.prepare('SELECT count(*) AS total FROM comments').get().total, 0);

assert.equal(await post(null, 'Без ответов'), 201);
await remove(4, calls.at(-1).reply_markup);
assert.equal(db.prepare('SELECT count(*) AS total FROM comments').get().total, 0);
assert.equal(await post(null, 'Родитель'), 201);
const parent = calls.at(-1).reply_markup;
assert.equal(await post(5, 'Первый ответ'), 201);
const first = calls.at(-1).reply_markup;
assert.equal(await post(5, 'Второй ответ'), 201);
await remove(5, parent);
await remove(6, first);
assert.deepEqual(db.prepare('SELECT body FROM comments ORDER BY id').all().map(row => row.body),
  ['Комментарий удалён', 'Второй ответ']);
console.log('Проверки уведомлений и удаления комментариев прошли.');
