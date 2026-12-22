import { toTagSlug } from './tag-utils.js';

const generalTags = new Set(['post', 'posts', 'all', 'archive', 'development', 'non-development', 'frontend', 'tools']);

function topics(tags) {
  return new Set((tags || []).map(toTagSlug).filter((tag) => tag && !generalTags.has(tag)));
}

export function buildRelatedPosts(allPosts, page, tags) {
  if (!page?.url || !allPosts) return [];
  const current = topics(tags);
  if (!current.size) return [];

  return allPosts
    .filter((post) => post.url !== page.url && !post.data.tags?.includes('archive'))
    .map((post) => {
      const shared = [...topics(post.data.tags)].filter((tag) => current.has(tag));
      return { post, score: shared.length };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.post.date - a.post.date)
    .slice(0, 3)
    .map(({ post }) => post);
}
