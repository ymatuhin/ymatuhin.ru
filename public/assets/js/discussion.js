const notes = new Set([...document.querySelectorAll('[data-reactions]')].map(element => element.dataset.reactions));
const commentsNote = document.querySelector('[data-comments]')?.dataset.comments;
if (commentsNote) notes.add(commentsNote);
const params = new URLSearchParams();
for (const note of notes) params.append('note', note);
if (commentsNote) params.set('comments', '1');
const url = `/api/discussion?${params}`;

async function loadFromApi() {
  const signal = globalThis.AbortSignal?.timeout?.(8000);
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error();
  const data = await response.json();
  if (!Array.isArray(data?.reactions) || (commentsNote && !Array.isArray(data.comments))) {
    throw new Error();
  }
  return data;
}

async function loadFromBackup() {
  const response = await fetch('/discussion-backup.json');
  if (!response.ok) throw new Error();
  const backup = await response.json();
  if (!Array.isArray(backup?.reactions) || !Array.isArray(backup?.comments)) throw new Error();
  const data = {
    readonly: true,
    reactions: backup.reactions
      .filter(row => notes.has(row.note))
      .map(({ note, emoji, total }) => ({ note, emoji, total, mine: 0 })),
  };
  if (commentsNote) {
    data.comments = backup.comments.filter(comment => comment.note === commentsNote);
  }
  return data;
}

export const discussion = loadFromApi()
  .catch(loadFromBackup)
  .catch(() => null);

export async function save(change) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(change),
    keepalive: true,
  });
  if (!response.ok) throw response;
  return response;
}
