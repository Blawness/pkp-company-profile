import { Link } from "@/i18n/routing";
import React from "react";
import Image from "next/image";
import { ArticleCover } from "@/components/article/ArticleCover";
import { cn } from "@/lib/cn";

/**
 * Portfolio card for the public list page. Reads from Postgres via
 * `lib/portfolios.ts` — the portfolio shape is flat (coverImageUrl
 * already resolved to an absolute URL). Projects without a cover get one
 * drawn from their slug. `featured` lays cover and text side by side.
 */
export type PortfolioCardData = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  year: string | null;
  tags: string[];
};

export const PortfolioCard: React.FC<{
  portfolio: PortfolioCardData;
  featured?: boolean;
}> = ({ portfolio, featured = false }) => (
  <article
    className={cn(
      "group relative has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-forest-700",
      featured && "grid border border-hairline bg-paper lg:grid-cols-12",
    )}
  >
    <div
      className={cn(
        "relative aspect-[3/2] overflow-hidden",
        featured && "lg:col-span-7 lg:aspect-auto lg:min-h-[26rem]",
      )}
    >
      <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-survey)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
        {portfolio.coverImageUrl ? (
          <Image
            src={portfolio.coverImageUrl}
            alt=""
            fill
            sizes={
              featured
                ? "(max-width: 1024px) 100vw, 700px"
                : "(max-width: 768px) 100vw, 50vw"
            }
            className="object-cover"
          />
        ) : (
          <ArticleCover slug={portfolio.slug} category="Pengukuran & Batas" />
        )}
      </div>
    </div>

    <div
      className={
        featured
          ? "flex flex-col justify-center p-6 sm:p-10 lg:col-span-5"
          : "pt-6"
      }
    >
      {(portfolio.year || portfolio.tags.length > 0) && (
        <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          {portfolio.year && (
            <span className="font-mono text-sm text-ink-muted">
              {portfolio.year}
            </span>
          )}
          {portfolio.tags.length > 0 && (
            <span className="eyebrow">{portfolio.tags.join(" · ")}</span>
          )}
        </div>
      )}
      <h3
        className={cn(
          "font-display text-pretty text-ink transition-colors group-hover:text-forest-700",
          featured ? "text-3xl leading-tight lg:text-4xl" : "text-2xl",
        )}
      >
        {/* Tautan di judul saja, bidang kliknya seluruh kartu. */}
        <Link
          href={`/portofolio/${portfolio.slug}`}
          className="no-underline outline-none after:absolute after:inset-0"
        >
          {portfolio.title}
        </Link>
      </h3>
      {portfolio.excerpt && (
        <p className="mt-3 max-w-[60ch] text-pretty text-base leading-7 text-ink-muted">
          {portfolio.excerpt}
        </p>
      )}
    </div>
  </article>
);
