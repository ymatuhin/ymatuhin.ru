# Minimalism variants — rework

Date: 2026-11-09. The four reference studies were rebuilt on the existing home and note pages.

## What changed

- Every direction keeps the full intro, archive, footer and previous/next note navigation; content is no longer hidden just to make a layout work.
- The shared markup is restyled rather than replaced: Mono is a dated single-column archive, Benji is a quiet identity + writing column at home and adds a sticky article index in the left margin on notes, Matt is an editorial front page with descriptions and a serif reading face, Denis is a dark compact index with mono labels.
- Benji follows the reference's split: the home page has no rail and puts the year in the left margin of the writing list; a note keeps the same narrow column but gains a left rail with the «Заметки» back link, the article title after scrolling and a live section index. The rail becomes static above the note below 1080 px.
- The comparison panel moved from a fixed overlay into a compact container above the page. It is collapsed by default, remembers its state, and does not cover the content. Keys `1`–`4` switch directions.
- Cyrillic is set in system UI type; Matt uses a Cyrillic-capable serif stack. No external fonts were added.
- The note page now ends with previous/next navigation and the shared footer in all four directions.

## Compare

```sh
pnpm start
```

Open `/` or `/posts/list_http_static_servers/` (a long note with many sections). The variant is kept in `?design=mono|benji|matt|denis` and in local storage. The toolbar links keep the selected direction.

## Checks

- `shots/report.json` — 24 screenshots at 1440, 390 and 320 px, no page errors or horizontal overflow.
- `checks.cjs` — 80 page/width/direction combinations over home, article, mini note and long article; no overflow or script errors.
- `interactions.cjs` — switching, URL/local-storage persistence, collapse state, keyboard shortcuts and links between home and the sample note.

Screenshots: `shots/<design>-<home|post>-<width>.png`.
