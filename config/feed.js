// Feed readers have no page to resolve against: make links and images in note HTML absolute.
export function absoluteUrls(html, base) {
  const resolve = (url) => {
    try {
      return new URL(url, base).href;
    } catch {
      return url;
    }
  };
  return String(html)
    .replace(/\b(href|src)="([^"]*)"/g, (_, attr, url) => `${attr}="${resolve(url)}"`)
    .replace(/\bsrcset="([^"]*)"/g, (_, candidates) => {
      const resolved = candidates.split(',').map((candidate) => {
        const [url, ...descriptors] = candidate.trim().split(/\s+/);
        return [resolve(url), ...descriptors].join(' ');
      });
      return `srcset="${resolved.join(', ')}"`;
    });
}
