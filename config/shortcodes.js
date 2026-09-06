import Image from '@11ty/eleventy-img';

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

  const source = `./public/assets/img/${imageUrl}`;
  const extension = imageUrl.split('.').pop()?.toLowerCase();
  const formats = extension === 'svg' || extension === 'gif' ? ['auto'] : ['avif', 'webp', 'auto'];

  const metadata = await Image(source, {
    widths: ['366', '830', '1660', 'auto'],
    formats,
    outputDir: './.cache/eleventy-img/',
    urlPath: '/assets/img-optimized/',
  });

  const imageAttributes = {
    alt: imageAlt,
    sizes: imageLoading === 'eager' ? '(min-width: 926px) 830px, 366px' : 'auto',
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
