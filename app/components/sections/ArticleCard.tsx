import { Link } from "@/i18n/routing";
import React from "react";
import Image from "next/image";
import { ArticleCover } from "@/components/article/ArticleCover";
import { formatArticleDate } from "@/components/article/format-date";
import { cn } from "@/lib/cn";

/**
 * Article card for the public index, the home page and "artikel terkait".
 * Articles without a cover image get one drawn from their slug and category.
 * `featured` lays cover and text side by side on a wide paper panel.
 */
export type PostPreview = {
  _id: string;
  title?: string;
  slug?: { current?: string };
  excerpt?: string;
  publishedAt?: string;
  category?: string;
  coverImageUrl?: string;
  coverImage?: { asset?: { url?: string } };
};

export const ArticleCard: React.FC<{
  post: PostPreview;
  featured?: boolean;
}> = ({ post, featured = false }) => {
  const slug = post.slug?.current ?? "";
  // Accept either a flat `coverImageUrl` (from Drizzle) or the legacy
  // nested `coverImage.asset.url` shape (kept for backward compat).
  const imageUrl = post.coverImageUrl ?? post.coverImage?.asset?.url;
  const published = post.publishedAt
    ? formatArticleDate(post.publishedAt)
    : null;

  return (
    <article
      className={cn(
        "group relative has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-forest-700",
        featured
          ? "grid border border-hairline bg-paper bg-clip-padding lg:grid-cols-12"
          : "flex h-full flex-col",
      )}
    >
      <div
        className={cn(
          "relative aspect-[8/5] overflow-hidden",
          featured
            ? "lg:col-span-7 lg:aspect-auto lg:min-h-[26rem]"
            : "border border-hairline",
        )}
      >
        <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-survey)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes={
                featured
                  ? "(max-width: 1024px) 100vw, 700px"
                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
              }
              className="object-cover"
            />
          ) : (
            <ArticleCover slug={slug} category={post.category} />
          )}
        </div>
      </div>

      <div
        className={
          featured
            ? "flex flex-col justify-center p-6 sm:p-10 lg:col-span-5"
            : "pt-5"
        }
      >
        {(post.category || published) && (
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            {post.category && <div className="eyebrow">{post.category}</div>}
            {published && (
              <time
                dateTime={post.publishedAt}
                className="font-mono text-xs text-ink-muted"
              >
                {published}
              </time>
            )}
          </div>
        )}
        <h3
          className={cn(
            "font-display text-pretty text-ink transition-colors group-hover:text-forest-700",
            featured
              ? "mt-4 text-3xl leading-[1.18] lg:text-4xl lg:leading-[1.15]"
              : "mt-3 text-2xl leading-[1.25]",
          )}
        >
          {/* Tautan di judul saja, bidang kliknya seluruh kartu. */}
          <Link
            href={`/artikel/${slug}`}
            className="no-underline outline-none after:absolute after:inset-0"
          >
            {post.title}
          </Link>
        </h3>
        {post.excerpt && (
          <p
            className={cn(
              "text-pretty text-ink-muted",
              featured
                ? "mt-5 text-base leading-8"
                : "mt-3 line-clamp-3 text-[0.9375rem] leading-7",
            )}
          >
            {post.excerpt}
          </p>
        )}
        {featured && (
          <span
            aria-hidden
            className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-forest-700"
          >
            Baca artikel
            <span className="transition-transform duration-500 ease-out group-hover:translate-x-1.5">
              →
            </span>
          </span>
        )}
      </div>
    </article>
  );
};
