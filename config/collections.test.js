import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildFrontmatterRedirectsCollection } from './collections.js';

const emptySite = { getAll: () => [], getFilteredByGlob: () => [] };

test('removed topic and project lists redirect to the closest existing pages', () => {
  const redirects = buildFrontmatterRedirectsCollection(emptySite);
  const target = (from) => redirects.find((redirect) => redirect.from === from)?.to;
  assert.equal(target('/tags/'), '/posts/');
  assert.equal(target('/tag/'), '/posts/');
  assert.equal(target('/projects/'), '/about/');
});
