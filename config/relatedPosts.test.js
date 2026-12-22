import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRelatedPosts } from './relatedPosts.js';

test('recommendations require a specific topic and prefer more matches over recency', () => {
  const post = (url, date, ...tags) => ({ url, date, data: { tags } });
  const current = post('/current/', 5, 'development', 'frontend', 'css', 'javascript');
  const broad = post('/broad/', 4, 'frontend', 'development');
  const outdated = post('/old/', 3, 'archive', 'css', 'javascript');
  const partial = post('/partial/', 2, 'CSS');
  const closest = post('/closest/', 1, 'css', 'javascript');
  const posts = [current, broad, outdated, partial, closest];
  assert.deepEqual(buildRelatedPosts(posts, current, current.data.tags), [closest, partial]);
  assert.deepEqual(buildRelatedPosts(posts, broad, broad.data.tags), []);
});
