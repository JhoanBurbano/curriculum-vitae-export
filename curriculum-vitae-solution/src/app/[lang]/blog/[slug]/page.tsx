import type { Metadata } from "next";
import Link from "next/link";
import { ClarityTrackedAnchor } from "@/components/clarity-tracked-anchor";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { notFound } from "next/navigation";
import { PageMotion } from "@/providers/page-motion";
import { PostBody } from "@/components/blog/post-body";
import { PostCard } from "@/components/blog/post-card";
import { PostTracker } from "@/components/blog/post-tracker";
import { bookingHref } from "@/lib/booking";
import { SubscribeForm } from "@/components/blog/subscribe-form";
import { getCv, getSiteUrl } from "@/lib/cv";
import { formatPostDate, getAllPosts, getPostBySlug, getReadingMinutes, getRelatedPosts } from "@/lib/blog";
import { assertLocale, getDictionary, localizePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Badge } from "@/components/ui/badge";
import { JsonLdBreadcrumb } from "@/components/json-ld";

type Props = { params: Promise<{ lang: string; slug: string }> };

/**
 * Un slug que no existe no llega a renderizar la página: con `[lang]` como
 * layout raíz, un `notFound()` lanzado desde una página produce un documento de
 * error sin HTML (el 404 solo se pinta al hidratar). Como ruta no encontrada lo
 * sirve `app/global-not-found.tsx`, con HTML completo y status 404.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = assertLocale(rawLang);
  const post = getPostBySlug(slug, lang);
  if (!post) return { title: getDictionary(lang).post.metaFallback };
  return pageMetadata(lang, `/blog/${post.slug}`, {
    title: post.title,
    description: post.summary,
    type: "article",
    extra: { title: post.title, publishedTime: post.date, modifiedTime: post.updated ?? post.date },
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLocale(rawLang);
  const t = getDictionary(lang);
  const post = getPostBySlug(slug, lang);
  if (!post) notFound();

  const c = getCv(lang);
  const author = `${c.header.nameLine1} ${c.header.nameLine2}`.trim();
  const related = getRelatedPosts(post.slug, 2, lang);
  const postPath = localizePath(lang, `/blog/${post.slug}`);
  const cta = post.cta;
  const requestHref = localizePath(
    lang,
    `/request-service?${cta ? `service=${encodeURIComponent(cta.serviceId)}&` : ""}ref=post_${post.slug}`,
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { "@type": "Person", name: author, url: getSiteUrl() },
    keywords: post.topics.map((topic) => t.blog.topics[topic]),
    inLanguage: lang,
    mainEntityOfPage: `${getSiteUrl()}${postPath}`,
  };

  return (
    <PageMotion>
      <PostTracker slug={post.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <JsonLdBreadcrumb
        items={[
          { name: t.breadcrumb.home, path: localizePath(lang, "/") },
          { name: t.breadcrumb.blog, path: localizePath(lang, "/blog") },
          { name: post.title, path: postPath },
        ]}
      />

      <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <Link href={localizePath(lang, "/blog")} className="text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--accent-ink)]">
          {t.post.back}
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {post.topics.map((topic) => (
            <Badge key={topic} className="bg-[var(--surface)]">
              {t.blog.topics[topic]}
            </Badge>
          ))}
        </div>

        <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
          {post.title}
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-[var(--muted)]">{post.summary}</p>

        <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border)] pt-5 text-xs text-[var(--muted)]">
          <span className="font-semibold text-[var(--fg)]">{author}</span>
          <span aria-hidden>·</span>
          <time dateTime={post.date}>{formatPostDate(post.date, lang)}</time>
          <span aria-hidden>·</span>
          <span>{getReadingMinutes(post)} {t.post.minRead}</span>
          {post.updated && (
            <>
              <span aria-hidden>·</span>
              <span>{t.post.updated} {formatPostDate(post.updated, lang)}</span>
            </>
          )}
        </p>

        <aside className="mt-8 rounded-2xl border border-[var(--accent)]/30 bg-[var(--surface)] p-5 shadow-pack">
          <Eyebrow size="sm" weight="bold">{t.post.takeaway}</Eyebrow>
          <p className="mt-2 leading-relaxed text-[var(--fg)]">{post.takeaway}</p>
        </aside>

        <PostBody body={post.body} lang={lang} />

        {post.sources && post.sources.length > 0 && (
          <section className="mt-14 border-t border-[var(--border)] pt-8">
            <Eyebrow as="h2" size="sm" weight="bold" tone="muted">{t.post.sources}</Eyebrow>
            <ul className="mt-4 space-y-2">
              {post.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-[var(--muted)] underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline"
                  >
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-12 rounded-2xl border border-[var(--accent)]/30 bg-[var(--surface)] p-6 shadow-pack sm:p-8">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
            {cta?.title ?? t.post.ctaTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            {cta?.body ?? t.post.ctaBody}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ClarityTrackedLink
              clarityEventOnClick="post_cta_request_clicked"
              clarityTags={{ post_slug: post.slug, ...(cta ? { service_id: cta.serviceId } : {}) }}
              href={requestHref}
              className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-fg)] transition hover:brightness-110"
            >
              {t.post.ctaRequest}
            </ClarityTrackedLink>
            {c.header.bookingUrl && (
              <ClarityTrackedAnchor
                clarityEventOnClick="booking_clicked"
                clarityTags={{ booking_surface: "post", post_slug: post.slug }}
                href={bookingHref(c.header.bookingUrl, "post")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] px-6 py-3 text-sm font-semibold transition hover:border-[var(--accent)]"
              >
                {t.post.ctaBooking}
              </ClarityTrackedAnchor>
            )}
          </div>
        </section>

        <div className="mt-14">
          <SubscribeForm source={`post:${post.slug}`} />
        </div>

        {related.length > 0 && (
          <section className="mt-14 border-t border-[var(--border)] pt-10">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">{t.post.keepReading}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {related.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </section>
        )}
      </article>
    </PageMotion>
  );
}
