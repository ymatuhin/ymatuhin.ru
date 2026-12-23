// Run against the local Pages server with a disposable D1 database and Turnstile test keys.
import assert from 'node:assert/strict';

const origin = 'http://localhost:8793';
const notes = await (await fetch(origin + '/discussion.json')).json();
const [note, other] = Object.keys(notes).filter(path => notes[path]);
const closed = Object.keys(notes).find(path => !notes[path]);
const endpoint = path => origin + '/api/discussion?' + new URLSearchParams({ note: path, comments: '1' });
const first = await fetch(endpoint(note));
assert.equal(first.status, 200);
assert.match(first.headers.get('cache-control'), /private/);
const cookie = first.headers.get('set-cookie').split(';')[0];

async function post(path, input, status) {
  const response = await fetch(endpoint(path), {
    method: 'POST',
    headers: { origin, cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ note: path, ...input }),
  });
  assert.equal(response.status, status);
  if (status === 201) return response.json();
}

const selection = { like: 8, fire: 2 };
const react = (previous, counts, status) => post(note, { type: 'reactions', previous, counts }, status);
await react({}, { like: 9, fire: 2 }, 400);
await react({}, { like: -1 }, 400);
await react({}, { unknown: 1 }, 400);
await react({}, selection, 204);
await react({}, { fire: 1 }, 409);
const read = async headers => (await fetch(endpoint(note), { headers })).json();
const mine = (await read({ cookie })).reactions.filter(row => row.mine);
assert.deepEqual(Object.fromEntries(mine.map(row => [row.emoji, row.mine])), selection);
assert.ok((await read({})).reactions.every(row => !row.mine));
await react(selection, { like: 1 }, 204);
await react({ like: 1 }, {}, 204);

const comment = { type: 'comment', nickname: 'Тест', body: '<b>Текст</b>', parent: null, token: 'XXXX.DUMMY.TOKEN.XXXX' };
await post(note, { ...comment, token: '' }, 400);
await post(note, { ...comment, body: '  ' }, 400);
if (closed) await post(closed, comment, 400);
await post('/missing/', comment, 404);
const root = await post(note, comment, 201);
await post(other, { ...comment, parent: root.id }, 400);
const reply = await post(note, { ...comment, parent: root.id }, 201);
const nested = await post(note, { ...comment, parent: reply.id }, 201);
await post(note, { ...comment, parent: nested.id }, 400);
assert.deepEqual((await read({ cookie })).comments.slice(-3), [root, reply, nested]);
console.log('Проверки реакций и комментариев прошли.');
