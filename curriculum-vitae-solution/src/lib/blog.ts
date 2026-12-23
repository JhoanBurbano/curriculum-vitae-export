import { posts } from "@/data/posts";
import { postsEn } from "@/data/posts/en";
import type { BlogPost, BlogTopic } from "@/types/blog";
import type { Locale } from "@/lib/i18n";

export { formatPostDate, getReadingMinutes } from "@/lib/blog-format";

function source(lang: Locale): BlogPost[] {
  return lang === "en" ? postsEn : posts;
}

/** Posts publicados, del más reciente al más antiguo. */
export function getAllPosts(lang: Locale = "es"): BlogPost[] {
  return [...source(lang)].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function getPostBySlug(slug: string, lang: Locale = "es"): BlogPost | undefined {
  return source(lang).find((p) => p.slug === slug);
}

/** Temas presentes, con su conteo, ordenados por frecuencia. */
export function getTopicsInUse(lang: Locale = "es"): { topic: BlogTopic; count: number }[] {
  const counts = new Map<BlogTopic, number>();
  for (const p of source(lang)) for (const t of p.topics) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);
}

/** Relacionados: más temas en común primero, luego más reciente. Excluye el actual. */
export function getRelatedPosts(slug: string, limit = 2, lang: Locale = "es"): BlogPost[] {
  const current = getPostBySlug(slug, lang);
  if (!current) return [];
  return getAllPosts(lang)
    .filter((p) => p.slug !== slug)
    .map((p) => ({ post: p, shared: p.topics.filter((t) => current.topics.includes(t)).length }))
    .sort((a, b) => b.shared - a.shared || (a.post.date < b.post.date ? 1 : -1))
    .slice(0, limit)
    .map((s) => s.post);
}
