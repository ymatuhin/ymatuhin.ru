import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const root = fileURLToPath(new URL('..', import.meta.url));
const migration = await readFile(path.join(root, 'migrations/0001_discussion.sql'), 'utf8');

const db = new DatabaseSync(':memory:');
db.exec(migration);
db.prepare('INSERT INTO reactions (note, reader, counts) VALUES (?, ?, ?)').run(
  '/posts/b/',
  'reader-1',
  JSON.stringify({ like: 2, fire: 1 }),
);
db.prepare('INSERT INTO reactions (note, reader, counts) VALUES (?, ?, ?)').run(
  '/posts/b/',
  'reader-2',
  JSON.stringify({ like: 3, dislike: 0 }),
);
db.prepare('INSERT INTO reactions (note, reader, counts) VALUES (?, ?, ?)').run(
  '/posts/a/',
  'reader-1',
  JSON.stringify({ thinking: 1 }),
);
db.prepare(
  'INSERT INTO comments (id, note, parent, depth, nickname, body, created) VALUES (?, ?, ?, ?, ?, ?, ?)',
).run(1, '/posts/b/', null, 1, 'Алиса', 'Первый', '2026-01-01T10:00:00.000Z');
db.prepare(
  'INSERT INTO comments (id, note, parent, depth, nickname, body, created) VALUES (?, ?, ?, ?, ?, ?, ?)',
).run(2, '/posts/b/', 1, 2, 'Боб', 'Ответ', '2026-01-01T11:00:00.000Z');
db.prepare(
  'INSERT INTO comments (id, note, parent, depth, nickname, body, created) VALUES (?, ?, ?, ?, ?, ?, ?)',
).run(3, '/posts/a/', null, 1, 'Вера', 'Другая заметка', '2026-01-02T12:00:00.000Z');

let failRequests = false;
const server = http.createServer(async (req, res) => {
  assert.equal(req.headers.authorization, 'Bearer test-token');
  assert.equal(req.url, '/accounts/acc-1/d1/database/db-1/query');
  let raw = '';
  for await (const chunk of req) raw += chunk;
  if (failRequests) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, errors: [{ message: 'Invalid token' }], result: [] }));
    return;
  }
  const { sql } = JSON.parse(raw);
  const results = db.prepare(sql).all();
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ success: true, errors: [], result: [{ success: true, results }] }));
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'discussion-backup-'));
const outputPath = path.join(tmpDir, 'discussion-backup.json');

try {
  const env = {
    ...process.env,
    CLOUDFLARE_API_TOKEN: 'test-token',
    CLOUDFLARE_ACCOUNT_ID: 'acc-1',
    CLOUDFLARE_D1_DATABASE_ID: 'db-1',
    CLOUDFLARE_API_BASE: `http://127.0.0.1:${port}`,
    DISCUSSION_BACKUP_PATH: outputPath,
  };
  await execFileAsync(process.execPath, [path.join(root, 'scripts/backup-discussion.mjs')], { env });
  const firstExport = await readFile(outputPath, 'utf8');
  const backup = JSON.parse(firstExport);

  assert.deepEqual(backup, {
    reactions: [
      { note: '/posts/a/', emoji: 'thinking', total: 1 },
      { note: '/posts/b/', emoji: 'fire', total: 1 },
      { note: '/posts/b/', emoji: 'like', total: 5 },
    ],
    comments: [
      {
        id: 1,
        note: '/posts/b/',
        parent: null,
        depth: 1,
        nickname: 'Алиса',
        body: 'Первый',
        created: '2026-01-01T10:00:00.000Z',
      },
      {
        id: 2,
        note: '/posts/b/',
        parent: 1,
        depth: 2,
        nickname: 'Боб',
        body: 'Ответ',
        created: '2026-01-01T11:00:00.000Z',
      },
      {
        id: 3,
        note: '/posts/a/',
        parent: null,
        depth: 1,
        nickname: 'Вера',
        body: 'Другая заметка',
        created: '2026-01-02T12:00:00.000Z',
      },
    ],
  });
  assert.doesNotMatch(firstExport, /reader-1|reader-2/);

  // Re-export produces byte-for-byte identical output so git diff stays empty.
  await execFileAsync(process.execPath, [path.join(root, 'scripts/backup-discussion.mjs')], { env });
  assert.equal(await readFile(outputPath, 'utf8'), firstExport);

  // Failed D1 query exits non-zero and preserves the previous backup file.
  failRequests = true;
  await assert.rejects(
    execFileAsync(process.execPath, [path.join(root, 'scripts/backup-discussion.mjs')], { env }),
    /D1 query failed \(HTTP 403\): Invalid token/,
  );
  assert.equal(await readFile(outputPath, 'utf8'), firstExport);

  // Verify client discussion.js fallback logic across API/backup scenarios.
  const moduleUrl = pathToFileURL(path.join(root, 'public/assets/js/discussion.js')).href;
  let scenario = 0;
  async function loadClient({ reactionNotes, commentsNote, onFetch }) {
    globalThis.document = {
      querySelectorAll(selector) {
        if (selector === '[data-reactions]') {
          return reactionNotes.map((note) => ({ dataset: { reactions: note } }));
        }
        return [];
      },
      querySelector(selector) {
        if (selector === '[data-comments]' && commentsNote) {
          return { dataset: { comments: commentsNote } };
        }
        return null;
      },
    };
    globalThis.fetch = onFetch;
    const mod = await import(`${moduleUrl}?test=${++scenario}`);
    return mod.discussion;
  }

  // 1. Live API works -> backup is not requested.
  const fetchedLive = [];
  const liveData = await loadClient({
    reactionNotes: ['/posts/b/'],
    commentsNote: '/posts/b/',
    onFetch: async (url) => {
      fetchedLive.push(url);
      return new Response(
        JSON.stringify({
          reactions: [{ note: '/posts/b/', emoji: 'like', total: 5, mine: 2 }],
          comments: backup.comments.slice(0, 2),
          siteKey: 'live-key',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    },
  });
  assert.deepEqual(fetchedLive, ['/api/discussion?note=%2Fposts%2Fb%2F&comments=1']);
  assert.equal(liveData.siteKey, 'live-key');
  assert.equal(liveData.readonly, undefined);

  // 2. API returns 503 on post page -> falls back to static backup in readonly mode.
  const fallbackPost = await loadClient({
    reactionNotes: ['/posts/b/'],
    commentsNote: '/posts/b/',
    onFetch: async (url) => {
      if (url.startsWith('/api/discussion')) return new Response(null, { status: 503 });
      assert.equal(url, '/discussion-backup.json');
      return new Response(firstExport, { status: 200, headers: { 'Content-Type': 'application/json' } });
    },
  });
  assert.deepEqual(fallbackPost, {
    readonly: true,
    reactions: [
      { note: '/posts/b/', emoji: 'fire', total: 1, mine: 0 },
      { note: '/posts/b/', emoji: 'like', total: 5, mine: 0 },
    ],
    comments: backup.comments.slice(0, 2),
  });
  assert.equal(fallbackPost.siteKey, undefined);

  // 3. API returns HTML on list page -> falls back to static backup without comments.
  const fallbackList = await loadClient({
    reactionNotes: ['/posts/a/', '/posts/b/'],
    commentsNote: null,
    onFetch: async (url) => {
      if (url.startsWith('/api/discussion')) return new Response('<html>404</html>', { status: 200 });
      return new Response(firstExport, { status: 200, headers: { 'Content-Type': 'application/json' } });
    },
  });
  assert.deepEqual(fallbackList, {
    readonly: true,
    reactions: [
      { note: '/posts/a/', emoji: 'thinking', total: 1, mine: 0 },
      { note: '/posts/b/', emoji: 'fire', total: 1, mine: 0 },
      { note: '/posts/b/', emoji: 'like', total: 5, mine: 0 },
    ],
  });
  assert.equal('comments' in fallbackList, false);

  // 4. Both API and backup fail -> resolves to null.
  const failedBoth = await loadClient({
    reactionNotes: ['/posts/a/'],
    commentsNote: null,
    onFetch: async () => new Response(null, { status: 503 }),
  });
  assert.equal(failedBoth, null);

  console.log('Проверки бэкапа и фолбэка реакций и комментариев прошли.');
} finally {
  server.close();
  db.close();
  await rm(tmpDir, { recursive: true, force: true });
}
