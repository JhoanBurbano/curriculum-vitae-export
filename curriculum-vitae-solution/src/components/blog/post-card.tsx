"use client";

import Link from "next/link";
import { formatPostDate, getReadingMinutes } from "@/lib/blog-format";
import { localizePath } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/providers/locale-provider";
import { Badge } from "@/components/ui/badge";
import { TextLink } from "@/components/ui/text-link";
import type { BlogPost } from "@/types/blog";

/** Card de post. Mismo lenguaje que la card de proyecto: plano, borde 1px, el acento solo en el meta. */
export function PostCard({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  const locale = useLocale();
  const t = useDictionary().blog;
  const href = localizePath(locale, `/blog/${post.slug}`);
  return (
    <article
      className={`group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--accent)]/45 ${
        featured ? "sm:col-span-2" : ""
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {post.topics.map((topic) => (
          <Badge key={topic}>{t.topics[topic]}</Badge>
        ))}
        <span className="ml-auto text-xs text-[var(--muted)]">{formatPostDate(post.date, locale)}</span>
      </div>

      <h3
        className={`mt-4 font-[family-name:var(--font-display)] font-bold tracking-tight transition group-hover:text-[var(--accent-ink)] ${
          featured ? "text-2xl sm:text-3xl" : "text-xl"
        }`}
      >
        <Link href={href}>{post.title}</Link>
      </h3>

      <p className={`mt-3 flex-1 leading-relaxed text-[var(--muted)] ${featured ? "max-w-2xl text-base" : "text-sm"}`}>
        {post.summary}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <TextLink href={href} arrow>
          {t.read}
        </TextLink>
        <span className="text-xs text-[var(--muted)]">{getReadingMinutes(post)} {t.min}</span>
      </div>
    </article>
  );
}
