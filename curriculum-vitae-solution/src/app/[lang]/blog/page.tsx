import type { Metadata } from "next";
import Link from "next/link";
import { PageMotion } from "@/providers/page-motion";
import { BlogIndex } from "@/components/blog/blog-index";
import { SubscribeForm } from "@/components/blog/subscribe-form";
import { getAllPosts, getTopicsInUse } from "@/lib/blog";
import { Eyebrow } from "@/components/ui/eyebrow";
import { assertLocale, getDictionary, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).blog;
  const meta = pageMetadata(lang, "/blog", { title: t.metaTitle, description: t.metaDescription });
  // El feed RSS es uno solo, en español.
  return { ...meta, alternates: { ...meta.alternates, types: { "application/rss+xml": "/blog/rss.xml" } } };
}

export default async function BlogPage({ params }: Props) {
  const lang: Locale = assertLocale((await params).lang);
  const t = getDictionary(lang).blog;
  const posts = getAllPosts(lang);
  const topics = getTopicsInUse(lang);

  return (
    <PageMotion>
      <div className="border-b border-[var(--border)] bg-[var(--surface)]/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            {t.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
            {t.introBefore}
            <span className="text-[var(--fg)]">{t.introHighlight}</span>
            {t.introAfter}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/blog/rss.xml"
              className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              {t.rss}
            </Link>
            <p className="text-sm text-[var(--muted)]">
              {posts.length} {posts.length === 1 ? t.publication : t.publications}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <BlogIndex posts={posts} topics={topics} />
        <div className="mt-16">
          <SubscribeForm source="blog-index" />
        </div>
      </div>
    </PageMotion>
  );
}
