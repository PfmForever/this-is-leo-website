import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export const channelNames = { code: 'CODE', camera: 'CAMERA', drums: 'DRUMS' };

export async function getVisiblePosts() {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || data.status === 'published');
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.data.number.localeCompare(b.data.number));
}

export function readingMinutes(post: Post) {
  return Math.max(1, Math.ceil((post.body || '').replace(/[#*\[\]>`]/g, '').length / 300));
}
