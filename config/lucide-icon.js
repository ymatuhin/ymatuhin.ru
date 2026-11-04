import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';

const require = createRequire(import.meta.url);
const iconsDir = path.join(path.dirname(require.resolve('lucide-static/package.json')), 'icons');
const svgBodyCache = new Map();

function readSvgBody(name) {
  if (!svgBodyCache.has(name)) {
    const file = path.join(iconsDir, `${name}.svg`);
    if (!/^[a-z0-9-]+$/.test(name) || !fs.existsSync(file)) {
      throw new Error(`lucideIcon: unknown icon "${name}"`);
    }
    const svg = fs.readFileSync(file, 'utf8');
    svgBodyCache.set(name, svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>')).trim());
  }
  return svgBodyCache.get(name);
}

// Inline Lucide icon named in post frontmatter or project data (`icon: ruler`); fails the build on a missing or misspelled name.
export function lucideIcon(name, className = 'item-icon') {
  if (!name) throw new Error('lucideIcon: item has no `icon`');
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${readSvgBody(name)}</svg>`;
}
