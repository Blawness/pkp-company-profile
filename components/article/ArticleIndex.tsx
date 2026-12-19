"use client";

import {
  Suspense,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  ArticleCard,
  type PostPreview,
} from "@/app/components/sections/ArticleCard";
import { ContourField } from "@/components/survey/ContourField";
import { Reveal } from "@/components/animations/Reveal";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/cn";

export type IndexPost = PostPreview & { categorySlug?: string };

/**
 * Indeks artikel dengan saringan kategori. Halamannya statis (di-cache CDN):
 * HTML awal memuat semua artikel, lalu `?kategori=` dibaca di browser dan
 * daftar disaring tanpa memuat ulang.
 */
export function ArticleIndex(props: Props) {
  return (
    <Suspense fallback={<ArticleIndexView {...props} requested={null} />}>
      <ArticleIndexFiltered {...props} />
    </Suspense>
  );
}

type Props = { posts: IndexPost[]; children: ReactNode };

function ArticleIndexFiltered(props: Props) {
  return (
    <ArticleIndexView
      {...props}
      requested={useSearchParams().get("kategori")}
    />
  );
}

function ArticleIndexView({
  posts,
  children,
  requested,
}: Props & { requested: string | null }) {
  const categories = [
    ...new Map(
      posts.flatMap((p) =>
        p.categorySlug && p.category ? [[p.categorySlug, p.category]] : [],
      ),
    ),
  ].sort(([, a], [, b]) => a.localeCompare(b, "id"));
  const active = categories.find(([slug]) => slug === requested)?.[0];
  const shown = active ? posts.filter((p) => p.categorySlug === active) : posts;
  const [lead, ...rest] = shown;

  const filters = [
    { slug: undefined, name: "Semua", count: posts.length },
    ...categories.map(([slug, name]) => ({
      slug,
      name,
      count: posts.filter((p) => p.categorySlug === slug).length,
    })),
  ];

  const filterInPlace = (event: MouseEvent<HTMLAnchorElement>) => {
    // Ctrl/Cmd/Shift-klik tetap membuka tab atau jendela baru.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    if (event.currentTarget.href !== window.location.href)
      window.history.pushState(null, "", event.currentTarget.href);
  };

  return (
    <>
      <section
        data-tone="forest"
        className="relative isolate overflow-hidden bg-forest-950 text-white"
      >
        <ContourField tone="forest" className="bg-white/10" />
        <div
          className={cn(
            "mx-auto max-w-[1200px] px-6 pt-32 md:px-10 md:pt-40",
            lead ? "pb-28 md:pb-40" : "pb-16 md:pb-20",
          )}
        >
          {children}

          {categories.length > 1 && (
            <nav
              aria-label="Saring artikel menurut kategori"
              className="enter mt-10 md:mt-14"
              style={{ "--delay": "240ms" } as CSSProperties}
            >
              <ul className="flex flex-wrap gap-2 md:gap-3">
                {filters.map(({ slug, name, count }) => (
                  <li key={name}>
                    <Link
                      href={slug ? `/artikel?kategori=${slug}` : "/artikel"}
                      scroll={false}
                      prefetch={false}
                      onClick={filterInPlace}
                      aria-current={slug === active ? "true" : undefined}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-2.5 border px-4 text-sm font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-marker focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950",
                        slug === active
                          ? "border-marker bg-marker text-forest-950"
                          : "border-white/25 text-white hover:border-white/70",
                      )}
                    >
                      {name}
                      <span
                        className={cn(
                          "font-mono text-xs",
                          slug === active
                            ? "text-forest-950/80"
                            : "text-white/65",
                        )}
                      >
                        {count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </section>

      <section
        aria-labelledby="daftar-artikel"
        className="bg-canvas pb-20 text-ink md:pb-28"
      >
        <h2 id="daftar-artikel" className="sr-only">
          Daftar artikel
        </h2>
        <p role="status" className="sr-only">
          {active
            ? `${shown.length} artikel dalam kategori ${lead.category}`
            : `${shown.length} artikel`}
        </p>

        <div
          // Daftar baru masuk dengan `.enter` setiap kali saringan berganti.
          key={active ?? "semua"}
          className="mx-auto max-w-[1200px] px-6 md:px-10"
        >
          {lead ? (
            <>
              <div
                className="enter relative -mt-16 md:-mt-24"
                style={{ "--delay": "80ms" } as CSSProperties}
              >
                <ArticleCard post={lead} featured />
              </div>
              {rest.length > 0 && (
                <ul className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 md:mt-20 lg:grid-cols-3">
                  {rest.map((post, i) => (
                    <li key={post._id}>
                      <Reveal delay={(i % 3) * 0.08} className="h-full">
                        <ArticleCard post={post} />
                      </Reveal>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="pt-16 text-base leading-8 text-ink-muted">
              Belum ada artikel yang terbit.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
