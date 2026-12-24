import { minify } from 'html-minifier-terser';
import Typograf from 'typograf';
import { parseDocument, DomUtils } from 'htmlparser2';
import site from './site.js';

// Первая локаль — основная: от неё зависят кавычки («» для ru, “” для en) и правила тире
const typografOptions = {
  htmlEntity: { type: 'name', onlyInvisible: true },
  enableRule: ['common/nbsp/afterNumber'],
  disableRule: ['common/symbols/cf', 'ru/other/phone-number'],
};
const typografByLang = {
  ru: new Typograf({ ...typografOptions, locale: ['ru', 'en-US'] }),
  en: new Typograf({ ...typografOptions, locale: ['en-US', 'ru'] }),
};

function detectPageLang(html) {
  const lang = html.match(/<html\b[^>]*\blang\s*=\s*["']?([a-z]{2})/i)?.[1]?.toLowerCase();
  return lang && typografByLang[lang] ? lang : 'ru';
}

export function applyTypography(content) {
  if (!this.outputPath || !this.outputPath.endsWith('.html')) return content;
  return typografByLang[detectPageLang(content)].execute(content);
}

export function addExternalLinkSecurityAttrs(content) {
  if (!this.outputPath || !this.outputPath.endsWith('.html')) return content;

  return content.replaceAll(/<a\b[^>]*>/gi, (openTag) => {
    const href = openTag.match(/\bhref\s*=\s*(['"])(.*?)\1/i)?.[2]?.trim() || '';
    const isExternalHttpLink = /^https?:\/\//i.test(href) || href.startsWith('//');
    if (!isExternalHttpLink) return openTag;

    const withTarget = /\btarget\s*=/i.test(openTag)
      ? openTag.replace(/\btarget\s*=\s*(['"])(.*?)\1/i, 'target="_blank"')
      : openTag.replace(/>$/, ' target="_blank">');

    const existingRel = withTarget.match(/\brel\s*=\s*(['"])(.*?)\1/i)?.[2] || '';
    const relValues = new Set(existingRel.split(/\s+/).filter(Boolean));
    relValues.add('noopener');
    relValues.add('noreferrer');
    const rel = [...relValues].join(' ');

    return /\brel\s*=/i.test(withTarget)
      ? withTarget.replace(/\brel\s*=\s*(['"])(.*?)\1/i, `rel="${rel}"`)
      : withTarget.replace(/>$/, ` rel="${rel}">`);
  });
}

const graphemeSegmenter = new Intl.Segmenter();

function trailingGraphemeRange(rawText) {
  const trimmed = rawText.replace(/(?:\s|&nbsp;|&#160;|&#xa0;)+$/i, '');
  if (!trimmed) return null;
  const entity = trimmed.match(/&(?:#\d+|#x[\da-f]+|[a-z][\da-z]+);$/i);
  const length = entity ? entity[0].length : [...graphemeSegmenter.segment(trimmed)].at(-1).segment.length;
  return { start: trimmed.length - length, end: trimmed.length };
}

export function addExternalLinkArrows(content) {
  if (!this.outputPath?.endsWith('.html')) return content;
  const ownHost = new URL(site.url).hostname.replace(/^www\./, '');
  const doc = parseDocument(content, { withStartIndices: true, withEndIndices: true });
  const links = DomUtils.findAll((node) => node.name === 'a' && node.attribs.href, doc.children);
  // Wrap the last grapheme with the ::after arrow inside white-space: nowrap so the inline-block
  // arrow cannot wrap onto a line on its own; fall back to an empty span after nested tags.
  const fallbackArrow = '&#8288;<span class="external-arrow" aria-hidden="true"></span>';
  const patches = [];
  for (const link of links) {
    let target;
    try { target = new URL(link.attribs.href, site.url); } catch { continue; }
    if (!['http:', 'https:'].includes(target.protocol) || target.hostname.replace(/^www\./, '') === ownHost) continue;
    if (DomUtils.findOne((node) => node.attribs?.class?.split(/\s+/).includes('external-arrow'), link.children)) continue;
    // Links and lists that are external by context opt out with data-no-external-arrow.
    let ancestor = link;
    while (ancestor && !(ancestor.attribs && 'data-no-external-arrow' in ancestor.attribs)) ancestor = ancestor.parent;
    if (ancestor) continue;
    // Patch the original source so scripts, code examples and SVG markup stay intact.
    const close = content.slice(link.startIndex, link.endIndex + 1).match(/<\/a\s*>$/i);
    if (!close) continue;
    const lastChild = link.children.at(-1);
    const tail = lastChild?.type === 'text' && lastChild.startIndex != null && lastChild.endIndex != null
      ? trailingGraphemeRange(content.slice(lastChild.startIndex, lastChild.endIndex + 1))
      : null;
    if (tail) {
      const start = lastChild.startIndex + tail.start;
      const end = lastChild.startIndex + tail.end;
      patches.push({ start, end, html: `<span class="external-arrow">${content.slice(start, end)}</span>` });
    } else {
      const index = link.endIndex + 1 - close[0].length;
      patches.push({ start: index, end: index, html: fallbackArrow });
    }
  }
  for (const { start, end, html } of patches.sort((a, b) => b.start - a.start)) {
    content = content.slice(0, start) + html + content.slice(end);
  }
  return content;
}

export async function minifyHtmlAndInlineCss(content) {
  if (!this.outputPath || !this.outputPath.endsWith('.html')) return content;

  return minify(content, {
    collapseWhitespace: true,
    conservativeCollapse: false,
    removeComments: true,
    removeRedundantAttributes: true,
    removeScriptTypeAttributes: true,
    removeStyleLinkTypeAttributes: true,
    useShortDoctype: true,
    sortAttributes: true,
    sortClassName: true,
    minifyCSS: true,
    minifyJS: true,
    continueOnParseError: true,
  });
}
