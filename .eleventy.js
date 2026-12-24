import fs from 'fs';
import { createHash } from 'node:crypto';
import markdownIt from 'markdown-it';
import markdownItAttrs from 'markdown-it-attrs';
import syntaxHighlight from '@11ty/eleventy-plugin-syntaxhighlight';
import { cardImageShortcode, mediaImageShortcode, ogImageFilter } from './config/shortcodes.js';
import {
  buildArchivePostsCollection,
  buildFreshPostsCollection,
  buildFrontmatterRedirectsCollection,
  buildPostsCollection,
  buildPostTypesCollection,
  buildTagPagesCollection,
  buildTagsCollection,
} from './config/collections.js';
import {
  addExternalLinkSecurityAttrs,
  addExternalLinkArrows,
  applyTypography,
  minifyHtmlAndInlineCss,
} from './config/transforms.js';
import { buildRelatedPosts } from './config/relatedPosts.js';
import { lucideIcon } from './config/lucide-icon.js';
import { toTagLabel, toTagSlug } from './config/tag-utils.js';
import { blockAnchorsPlugin } from './config/markdown-block-anchors.js';
import siteData from './config/site.js';
import { readingHeadings, readingContent, readingResources, listContent, adjacentPosts, pluralRu } from './config/reading.js';
import { absoluteUrls } from './config/feed.js';

export default function (eleventyConfig) {
  // Preprocessors
  eleventyConfig.addPreprocessor('drafts', '*', (data, content) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === 'build') return false;
  });

  // Global data
  eleventyConfig.addGlobalData('site', siteData);
  const commentsVersion = createHash('sha256').update(fs.readFileSync('public/assets/js/comments.js')).digest('hex').slice(0, 12);
  eleventyConfig.addGlobalData('commentsVersion', commentsVersion);

  // Bundles
  eleventyConfig.addBundle('css');
  eleventyConfig.addBundle('html');

  // Markdown
  const mdOptions = { html: true, breaks: false, linkify: false };
  const md = markdownIt(mdOptions).use(markdownItAttrs).use(blockAnchorsPlugin);
  eleventyConfig.setLibrary('md', md);

  // Plugins
  eleventyConfig.addPlugin(syntaxHighlight);

  // Filters
  eleventyConfig.addFilter('tagSlug', toTagSlug);
  eleventyConfig.addFilter('tagLabel', toTagLabel);
  eleventyConfig.addFilter('relatedPosts', buildRelatedPosts);
  eleventyConfig.addFilter('readingHeadings', readingHeadings);
  eleventyConfig.addFilter('readingContent', readingContent);
  eleventyConfig.addFilter('readingResources', readingResources);
  eleventyConfig.addFilter('listContent', listContent);
  eleventyConfig.addFilter('absoluteUrls', absoluteUrls);
  eleventyConfig.addFilter('adjacentPosts', adjacentPosts);
  eleventyConfig.addFilter('pluralRu', pluralRu);
  eleventyConfig.addFilter('lucideIcon', lucideIcon);
  eleventyConfig.addAsyncFilter('ogImage', ogImageFilter);
  eleventyConfig.addFilter('json', (value) => JSON.stringify(value));
  // Markdown из фронтматтера (upd и т.п.); без env.layout якоря блоков не ставятся
  eleventyConfig.addFilter('markdown', (value) => (value ? md.render(String(value)) : ''));
  eleventyConfig.addFilter('dateISO', (date) => new Date(date).toISOString().slice(0, 10));
  // Full timestamp in UTC; Liquid's `date` formats in the build machine's time zone.
  eleventyConfig.addFilter('dateTimeISO', (date) => new Date(date).toISOString().replace(/\.\d{3}Z$/, 'Z'));
  eleventyConfig.addFilter('dateNum', (date) => {
    const d = new Date(date);
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    return `${dd}.${mm}.${d.getUTCFullYear()}`;
  });
  eleventyConfig.addFilter('dateRu', (date, withYear = false) => {
    const d = new Date(date);
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const base = `${d.getUTCDate()} ${months[d.getUTCMonth()]}`;
    return withYear ? `${base} ${d.getUTCFullYear()}` : base;
  });

  // Shortcodes
  eleventyConfig.addAsyncShortcode('mediaImage', mediaImageShortcode);
  eleventyConfig.addAsyncShortcode('cardImage', cardImageShortcode);
  // Passthrough copy
  eleventyConfig.addPassthroughCopy({ public: '/' });
  // Копируем после сборки: passthrough стартует до того, как шорткод сгенерирует картинки
  // `directories.output` honours `--output`; the deprecated `dir.output` always points to _site.
  eleventyConfig.on('eleventy.after', ({ directories }) => {
    const from = './.cache/eleventy-img';
    if (!fs.existsSync(from)) return;
    fs.cpSync(from, `${directories.output}assets/img-optimized`, { recursive: true });
  });

  // Collections
  eleventyConfig.addCollection('posts', buildPostsCollection);
  eleventyConfig.addCollection('freshPosts', buildFreshPostsCollection);
  eleventyConfig.addCollection('archivePosts', buildArchivePostsCollection);
  eleventyConfig.addCollection('tags', buildTagsCollection);
  eleventyConfig.addCollection('postTypes', buildPostTypesCollection);
  eleventyConfig.addCollection('tagPages', buildTagPagesCollection);
  eleventyConfig.addCollection('redirects', buildFrontmatterRedirectsCollection);

  // Transforms
  eleventyConfig.addTransform('apply-typography', applyTypography);
  eleventyConfig.addTransform('add-external-link-security-attrs', addExternalLinkSecurityAttrs);
  eleventyConfig.addTransform('add-external-link-arrows', addExternalLinkArrows);
  eleventyConfig.addTransform('minify-html-and-inline-css', minifyHtmlAndInlineCss);

  return {
    templateFormats: ['md', 'html', 'liquid', 'njk'],
    dir: {
      input: 'src',
      includes: 'includes',
      layouts: 'layouts',
      data: 'data',
      output: '_site',
    },
  };
}
