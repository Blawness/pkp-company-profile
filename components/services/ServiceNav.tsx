"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/** Navigasi lengket antar layanan, menempel tepat di bawah header. */
export function ServiceNav({
  label,
  items,
}: {
  label: string;
  items: { id: string; title: string; short: string }[];
}) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setActive((prev) =>
            isIntersecting ? target.id : prev === target.id ? null : prev,
          );
        }
      },
      // Satu garis pada 45% tinggi layar, jadi paling banyak satu yang aktif.
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const el of document.querySelectorAll("[data-service]")) {
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label={label}
      data-tone="forest"
      className="sticky top-20 z-40 border-y border-white/15 bg-forest-950 text-white"
    >
      <ul className="mx-auto grid max-w-[1200px] grid-cols-3 px-3 sm:px-6 md:px-10">
        {items.map((item, i) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              className={cn(
                "relative flex h-14 items-center justify-center gap-3 text-sm font-medium outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-marker lg:justify-start",
                "after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:origin-left after:bg-marker after:transition-transform after:duration-300 lg:after:left-0 lg:after:right-8",
                active === item.id
                  ? "text-white after:scale-x-100"
                  : "text-white/75 after:scale-x-0",
              )}
            >
              <span aria-hidden className="font-mono text-marker max-sm:hidden">
                {i + 1}
              </span>
              <span className="lg:hidden">{item.short}</span>
              <span className="max-lg:hidden">{item.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
