import { minify } from 'html-minifier-terser';
import Typograf from 'typograf';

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
