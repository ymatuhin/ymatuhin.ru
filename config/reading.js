import { parseDocument, DomUtils } from 'htmlparser2';

export function adjacentPosts(posts, page) {
  // The posts collection is ordered newest first; previous means older.
  const index = posts.findIndex((post) => post.url === page.url);
  if (index < 0) return {};
  return { previous: posts[index + 1], next: posts[index - 1] };
}

// «1 ссылка», «3 ссылки», «11 ссылок»: forms = 'ссылка|ссылки|ссылок'
export function pluralRu(count, forms) {
  const [one, few, many] = forms.split('|');
  const n = Math.abs(count) % 100;
  if (n % 10 === 1 && n !== 11) return `${count} ${one}`;
  if (n % 10 >= 2 && n % 10 <= 4 && (n < 12 || n > 14)) return `${count} ${few}`;
  return `${count} ${many}`;
}

// Collect rendered links, including Markdown references, without fetching their targets.
export function readingResources(content, pageUrl, siteUrl) {
  const base = new URL(pageUrl, siteUrl);
  const document = parseDocument(String(content));
  const links = DomUtils.findAll((node) => node.name === 'a', document.children);
  const resources = [];
  const seen = new Set();
  for (const link of links) {
    let parent = link.parent;
    while (parent && !['pre', 'code', 'script', 'style', 'template'].includes(parent.name)) {
      parent = parent.parent;
    }
    if (parent) continue;
    const href = link.attribs.href?.trim();
    if (!href || href.startsWith('#')) continue;
    let target;
    try {
      target = new URL(href, base);
    } catch {
      continue;
    }
    if (!['http:', 'https:'].includes(target.protocol)) continue;
    if (target.origin === base.origin && target.pathname === base.pathname && target.search === base.search) continue;
    if (seen.has(target.href)) continue;
    seen.add(target.href);
    const image = DomUtils.findOne((node) => node.name === 'img', link.children);
    const title = DomUtils.textContent(link).replace(/\s+/g, ' ').trim()
      || link.attribs['aria-label'] || image?.attribs.alt || link.attribs.title || target.hostname;
    resources.push({
      title,
      url: href,
      host: target.hostname.replace(/^www\./, ''),
    });
  }
  return resources;
}

// Reuse the published block anchors; existing #bN links must keep working.
export function readingHeadings(content) {
  return [
    ...String(content).matchAll(
      /<div class="blk blk_h" id="([^"]+)">\s*<h([23])\b[^>]*>([\s\S]*?)<\/h\2>/g,
    ),
  ].map(([, id, level, text]) => ({
    id,
    level: Number(level),
    text: text.replace(/<[^>]*>/g, ''),
  }));
}

// Code blocks scroll sideways, so keyboard users need to focus them, with or without scripts.
// A one-line block wraps instead (.pre-wrap), so it needs no tab stop.
function focusableCode(content) {
  return content.replace(/<pre\b([^>]*)>([\s\S]*?)<\/pre>/g, (block, attrs, code) => {
    if (/\btabindex=/.test(attrs)) return block;
    const multiline = code.replace(/<[^>]*>/g, '').trimEnd().includes('\n');
    if (multiline) {
      return `<pre${attrs} tabindex="0" aria-label="Пример кода с горизонтальной прокруткой">${code}</pre>`;
    }
    const tag = /\bclass="/.test(attrs) ? attrs.replace(/\bclass="/, 'class="pre-wrap ') : `${attrs} class="pre-wrap"`;
    return `<pre${tag}>${code}</pre>`;
  });
}

export function readingContent(content) {
  // Responsive image candidates may report a density-adjusted intrinsic width.
  // Keep the authored width while still allowing CSS to shrink to the column.
  return focusableCode(String(content)).replace(/<img\b[^>]*>/g, (image) => {
    const width = image.match(/\bwidth=["'](\d+)["']/)?.[1];
    if (!width) return image;
    const declaration = `--image-width: ${width}px;`;
    if (/\bstyle=["']/.test(image)) {
      return image.replace(
        /\bstyle=(["'])(.*?)\1/,
        (_, quote, style) => `style=${quote}${style};${declaration}${quote}`,
      );
    }
    return image.replace('<img', `<img style="${declaration}"`);
  });
}

// A mini note is read in full inside lists. Its block anchors and section links belong to its
// own page: on a list several notes would repeat id="b1" and the links would point to the list.
export function listContent(content) {
  return readingContent(content)
    .replace(/(<div class="blk[^"]*") id="b\d+"/g, '$1')
    .replace(/<a class="heading-link" href="#[^"]*">([\s\S]*?)<\/a>/g, '$1');
}
