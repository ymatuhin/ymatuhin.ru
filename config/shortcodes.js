import Image from '@11ty/eleventy-img';

async function optimizeMediaImage(url) {
  const source = `./public/assets/img/${url}`;
  const extension = url.split('.').pop()?.toLowerCase();
  const formats = extension === 'svg' || extension === 'gif' ? ['auto'] : ['avif', 'webp', 'auto'];

  return Image(source, {
    widths: ['366', '830', '1660', 'auto'],
    formats,
    outputDir: './.cache/eleventy-img/',
    urlPath: '/assets/img-optimized/',
  });
}

export async function mediaImageShortcode(
  url,
  alt,
  loading = 'lazy',
  caption = false,
  className = '',
) {
  const imageUrl = url;
  const imageAlt = (alt || '').toString();
  const imageLoading = loading === 'eager' ? 'eager' : 'lazy';

  if (!imageUrl) return '';

  const metadata = await optimizeMediaImage(imageUrl);

  // Not `sizes="auto"`: with CSS `inline-size: auto` the browser falls back to 300px,
  // so screenshots shrank and single-candidate images resolved to zero width.
  const imageAttributes = {
    alt: imageAlt,
    sizes: '(min-width: 50rem) 50rem, 100vw',
    loading: imageLoading,
    decoding: 'async',
  };

  if (imageLoading === 'eager') {
    imageAttributes.fetchpriority = 'high';
  }

  const captionText = typeof caption === 'string' ? caption : imageAlt;
  const captionHtml = caption ? `<figcaption>${captionText}</figcaption>` : '';
  const figureClass = className ? ` class="${className}"` : '';

  const imageHtml = Image.generateHTML(metadata, imageAttributes);
  const wrappedIfNeeded = imageHtml.startsWith('<picture') ? imageHtml : `<div>${imageHtml}</div>`;

  return `<figure${figureClass}>${wrappedIfNeeded}${captionHtml}</figure>`;
}

export async function cardImageShortcode(url, loading = 'lazy') {
  if (!url) return '';

  const metadata = await optimizeMediaImage(url);
  const imageAttributes = {
    alt: '',
    sizes: '(min-width: 50rem) 48rem, 100vw',
    loading: loading === 'eager' ? 'eager' : 'lazy',
    decoding: 'async',
  };

  return Image.generateHTML(metadata, imageAttributes);
}

// og:image / twitter:image / schema.org: один JPEG ≤1200px вместо сырого оригинала.
// AVIF/WebP краулеры соцсетей поддерживают нестабильно, поэтому только JPEG.
export async function ogImageFilter(path) {
  if (!path) return '';
  const source = `./public/assets/img/${path}`;
  const metadata = await Image(source, {
    widths: [1200],
    formats: ['jpeg'],
    outputDir: './.cache/eleventy-img/',
    urlPath: '/assets/img-optimized/',
    sharpJpegOptions: { quality: 82, mozjpeg: true },
  });
  return metadata.jpeg[0].url;
}
