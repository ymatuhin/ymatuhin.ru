const notes = new Set([...document.querySelectorAll('[data-reactions]')].map(element => element.dataset.reactions));
const params = new URLSearchParams();
for (const note of notes) params.append('note', note);
if (document.querySelector('[data-comments]')) params.set('comments', '1');
const url = `/api/discussion?${params}`;

export const discussion = fetch(url).then(response => {
  if (!response.ok) throw new Error();
  return response.json();
}).catch(() => null);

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
