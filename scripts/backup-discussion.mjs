import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_OUTPUT = fileURLToPath(new URL('../public/discussion-backup.json', import.meta.url));
const DEFAULT_ENV_FILE = fileURLToPath(new URL('../.env', import.meta.url));
const DEFAULT_API_BASE = 'https://api.cloudflare.com/client/v4';

const REACTIONS_SQL = `
  SELECT note, j.key AS emoji, sum(j.value) AS total
  FROM reactions, json_each(counts) AS j
  GROUP BY note, j.key
  HAVING total > 0
  ORDER BY note, emoji
`;

const COMMENTS_SQL = `
  SELECT id, note, parent, depth, nickname, body, created
  FROM comments
  ORDER BY id
`;

async function queryD1({ apiBase, accountId, databaseId, apiToken }, sql) {
  const url = `${apiBase}/accounts/${encodeURIComponent(accountId)}/d1/database/${encodeURIComponent(databaseId)}/query`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sql }),
    signal: AbortSignal.timeout(30_000),
  });
  const payload = await response.json().catch(() => null);
  const statement = payload?.result?.[0];
  if (!response.ok || !payload?.success || !statement?.success || !Array.isArray(statement.results)) {
    const details = payload?.errors?.map((error) => error.message).filter(Boolean).join('; ');
    throw new Error(`D1 query failed (HTTP ${response.status})${details ? `: ${details}` : ''}`);
  }
  return statement.results;
}

export async function exportDiscussion(options) {
  const [reactionRows, commentRows] = await Promise.all([
    queryD1(options, REACTIONS_SQL),
    queryD1(options, COMMENTS_SQL),
  ]);
  return {
    reactions: reactionRows.map(({ note, emoji, total }) => ({
      note,
      emoji,
      total: Number(total),
    })),
    comments: commentRows.map(({ id, note, parent, depth, nickname, body, created }) => ({
      id: Number(id),
      note,
      parent: parent === null ? null : Number(parent),
      depth: Number(depth),
      nickname,
      body,
      created,
    })),
  };
}

async function main() {
  try {
    process.loadEnvFile?.(DEFAULT_ENV_FILE);
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }

  const required = ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_D1_DATABASE_ID'];
  const env = Object.fromEntries(required.map((name) => [name, process.env[name]?.trim() || '']));
  const missing = required.filter((name) => !env[name]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const outputPath = process.env.DISCUSSION_BACKUP_PATH || DEFAULT_OUTPUT;
  const data = await exportDiscussion({
    apiBase: (process.env.CLOUDFLARE_API_BASE || DEFAULT_API_BASE).replace(/\/+$/, ''),
    accountId: env.CLOUDFLARE_ACCOUNT_ID,
    databaseId: env.CLOUDFLARE_D1_DATABASE_ID,
    apiToken: env.CLOUDFLARE_API_TOKEN,
  });

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  console.log(
    `Saved ${data.reactions.length} reaction rows and ${data.comments.length} comments to ${outputPath}`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
