import reading from '../../src/data/reading.json';
import { notifyComment } from './telegram.js';

const emojis = reading.reactions.map(({ id }) => id);
const error = (status) => new Response(null, { status });

function validCounts(counts) {
  if (!counts || typeof counts !== 'object' || Array.isArray(counts)) return false;
  let total = 0;
  for (const [id, count] of Object.entries(counts)) {
    if (!emojis.includes(id) || !Number.isInteger(count) || count < 0) return false;
    total += count;
  }
  return total <= 10;
}

async function read(env, url, reader) {
  const notes = url.searchParams.getAll('note');
  if (!notes.length || notes.length > 50 || notes.some(note => !note.startsWith('/'))) return error(400);
  const reactions = await env.DB.prepare(`
    SELECT note, j.key AS emoji, sum(j.value) AS total,
      sum(CASE WHEN reader = ? THEN j.value ELSE 0 END) AS mine
    FROM reactions, json_each(counts) AS j
    WHERE note IN (SELECT value FROM json_each(?))
    GROUP BY note, j.key
  `).bind(reader, JSON.stringify(notes)).all();

  const data = { reactions: reactions.results };
  if (notes.length === 1 && url.searchParams.has('comments')) {
    const comments = await env.DB.prepare(`
      SELECT id, parent, depth, nickname, body, created FROM comments WHERE note = ? ORDER BY id
    `).bind(notes[0]).all();
    data.comments = comments.results;
    if (env.TURNSTILE_SECRET) data.siteKey = env.TURNSTILE_SITE_KEY;
  }
  return Response.json(data, { headers: { 'Cache-Control': 'private, max-age=60', Vary: 'Cookie' } });
}

async function addComment({ env, waitUntil }, note, input, hostname) {
  const { parent, token } = input;
  const nickname = typeof input.nickname === 'string' && input.nickname.trim();
  const body = typeof input.body === 'string' && input.body.trim();
  if (!nickname || nickname.length > 40 || !body || body.length > 5000 ||
      (parent !== null && !Number.isSafeInteger(parent)) ||
      !token || typeof token !== 'string' || token.length > 2048) return error(400);
  if (!env.TURNSTILE_SECRET || !env.TURNSTILE_SITE_KEY) return error(503);
  const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }),
  });
  const result = await verification.json();
  const localTest = hostname === 'localhost' && result.metadata?.result_with_testing_key;
  if (!result.success || (!localTest && result.hostname !== hostname)) return error(403);

  // Check the parent and depth in the same statement that inserts the reply.
  const comment = await env.DB.prepare(`
    INSERT INTO comments (note, parent, depth, nickname, body)
    SELECT ?1, ?2, coalesce(p.depth, 0) + 1, ?3, ?4
    FROM (SELECT 1) LEFT JOIN comments p ON p.id = ?2
    WHERE ?2 IS NULL OR (p.note = ?1 AND p.depth < 3 AND p.nickname != '')
    RETURNING id, parent, depth, nickname, body, created
  `).bind(note, parent, nickname, body).first();
  if (!comment) return error(400);
  waitUntil(notifyComment(env, note, comment));
  return Response.json(comment, { status: 201 });
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const reader = request.headers.get('Cookie')?.match(/(?:^|; *)__Host-reader=([a-f0-9-]{36})(?:;|$)/)?.[1];
  if (request.method === 'GET') {
    const id = reader || crypto.randomUUID();
    const response = await read(env, url, id);
    if (!reader && response.ok) {
      response.headers.set('Set-Cookie', `__Host-reader=${id}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000`);
    }
    return response;
  }

  if (request.method !== 'POST') return error(405);
  if (request.headers.get('Origin') !== url.origin || request.headers.get('Content-Type') !== 'application/json') return error(403);
  if (Number(request.headers.get('Content-Length') ?? Infinity) > 40000) return error(413);
  const input = await request.json().catch(() => null);
  const note = input?.note;
  if (typeof note !== 'string' || !url.searchParams.getAll('note').includes(note)) return error(400);
  const notes = await (await env.ASSETS.fetch(new URL('/discussion.json', url))).json();
  if (!Object.hasOwn(notes, note)) return error(404);
  if (input.type === 'comment' && notes[note]) return addComment(context, note, input, url.hostname);
  if (input.type !== 'reactions' || !reader || !validCounts(input.counts) || !validCounts(input.previous)) return error(400);

  // Compare the previous selection atomically so a stale tab cannot overwrite another one.
  const counts = serialize(input.counts);
  const previous = serialize(input.previous);
  let statement;
  if (counts === '{}') {
    statement = env.DB.prepare('DELETE FROM reactions WHERE note = ? AND reader = ? AND counts = ?')
      .bind(note, reader, previous);
  } else if (previous === '{}') {
    statement = env.DB.prepare('INSERT OR IGNORE INTO reactions (note, reader, counts) VALUES (?, ?, ?)')
      .bind(note, reader, counts);
  } else {
    statement = env.DB.prepare('UPDATE reactions SET counts = ? WHERE note = ? AND reader = ? AND counts = ?')
      .bind(counts, note, reader, previous);
  }
  const { meta } = await statement.run();
  return new Response(null, { status: meta.changes ? 204 : 409 });
}

function serialize(counts) {
  return JSON.stringify(Object.fromEntries(emojis.filter(id => counts[id]).map(id => [id, counts[id]])));
}
