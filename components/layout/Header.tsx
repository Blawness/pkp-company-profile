"use client";

import * as React from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { company } from "@/lib/data/company";
import { whatsappUrl } from "@/lib/data/contact";
import { ContourField } from "@/components/survey/ContourField";
import { WhatsAppButton, WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/NavigationMenu";

const iconButton =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-marker";

function Wordmark() {
  return (
    <span className="flex items-center gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white p-1.5">
        <Image
          src="/logo-header.png"
          alt=""
          width={40}
          height={40}
          loading="eager"
          className="h-full w-auto object-contain"
        />
      </span>
      {/* Dua baris: satu baris penuh tidak pernah muat di layar 390 px. */}
      <span className="whitespace-nowrap text-xs font-semibold uppercase leading-[1.35] tracking-[0.08em] text-white sm:text-[13px] sm:tracking-[0.1em]">
        PT Presisi
        <br />
        Konsulindo Prima
      </span>
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  const t = useTranslations("Common.nav");

  // Transparent while it sits over the hero, solid once the page moves —
  // so the masthead reads as part of the hero, not a bar bolted on top.
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { href: "/", label: t("home") },
    { href: "/layanan", label: t("services") },
    { href: "/portofolio", label: t("portfolio") },
    { href: "/artikel", label: t("articles") },
    { href: "/tentang-kami", label: t("about") },
    { href: "/kontak", label: t("contact") },
  ] as const;

  // Halaman detail (/artikel/…) tetap menandai menu induknya.
  const currentFor = (href: string) => {
    if (pathname === href) return "page" as const;
    if (href !== "/" && pathname.startsWith(`${href}/`)) return "true" as const;
    return undefined;
  };

  return (
    <header
      data-tone="forest"
      className={cn(
        // Only colours animate. Animating height would relayout the whole
        // page on every scroll frame — the jank is not worth the shrink.
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ease-out noscript:bg-forest-950",
        scrolled
          ? "border-white/10 bg-forest-950"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-20 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-6 md:px-10">
        <Link
          href="/"
          aria-label={`${company.name}, ${t("home")}`}
          className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-marker"
        >
          <Wordmark />
        </Link>

        <div className="hidden items-center gap-5 lg:flex xl:gap-8">
          <NavigationMenu aria-label={t("menu")}>
            <NavigationMenuList className="gap-1 xl:gap-3">
              {navItems.map((item) => {
                const current = currentFor(item.href);

                return (
                  <NavigationMenuItem key={item.href}>
                    <NavigationMenuLink asChild active={Boolean(current)}>
                      <Link
                        href={item.href}
                        aria-current={current}
                        className={cn(
                          "relative block whitespace-nowrap py-3",
                          // Garis batas yang tergambar dari kiri.
                          "after:absolute after:inset-x-2 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-marker after:transition-transform after:duration-300",
                          current
                            ? "after:scale-x-100"
                            : "after:scale-x-0 hover:after:scale-x-100",
                        )}
                      >
                        {item.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                );
              })}
            </NavigationMenuList>
          </NavigationMenu>
          <WhatsAppButton variant="light" size="sm">
            WhatsApp
          </WhatsAppButton>
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat WhatsApp"
            className={cn(
              iconButton,
              "bg-marker text-forest-950 hover:bg-white max-[339px]:hidden",
            )}
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>
          <Dialog.Root>
            <Dialog.Trigger asChild>
              <button
                type="button"
                className={cn(
                  iconButton,
                  // Tanpa JavaScript panelnya tidak bisa dibuka; menu ada di footer.
                  "border border-white/40 text-white hover:border-white noscript:hidden",
                )}
                aria-label={t("openMenu")}
              >
                <Menu className="h-5 w-5" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              {/* Above the masthead's own z-50, or the header paints straight
                  through the panel and the menu opens underneath it. */}
              <Dialog.Overlay className="sheet-overlay fixed inset-0 z-[60] bg-forest-950/70" />
              <Dialog.Content
                data-tone="forest"
                className="sheet-panel fixed inset-y-0 right-0 z-[60] isolate flex w-full flex-col overflow-y-auto overscroll-contain bg-forest-950 text-white outline-none sm:max-w-md sm:border-l sm:border-white/15"
              >
                <ContourField tone="forest" className="bg-white/8" />
                <div className="flex h-20 shrink-0 items-center justify-between gap-4 px-5 sm:px-6">
                  <Wordmark />
                  <Dialog.Title className="sr-only">{t("menu")}</Dialog.Title>
                  <Dialog.Close
                    className={cn(
                      iconButton,
                      "border border-white/40 text-white hover:border-white",
                    )}
                    aria-label={t("closeMenu")}
                  >
                    <X className="h-5 w-5" />
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">
                  {t("mobileMenuDescription")}
                </Dialog.Description>

                <nav aria-label={t("menu")} className="px-5 pt-4 sm:px-6">
                  <ul className="border-t border-white/15">
                    {navItems.map((item) => {
                      const current = currentFor(item.href);

                      return (
                        <li
                          key={item.href}
                          className="border-b border-white/15"
                        >
                          <Dialog.Close asChild>
                            <Link
                              href={item.href}
                              aria-current={current}
                              className={cn(
                                "font-display flex min-h-14 items-center justify-between text-2xl outline-none transition-colors focus-visible:text-marker",
                                current ? "text-marker" : "hover:text-marker",
                              )}
                            >
                              {item.label}
                              {current && (
                                // Simbol titik ukur
                                <span
                                  aria-hidden
                                  className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-marker"
                                >
                                  <span className="h-1 w-1 rounded-full bg-marker" />
                                </span>
                              )}
                            </Link>
                          </Dialog.Close>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <div className="mt-auto px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-8 sm:px-6">
                  <WhatsAppButton variant="light" className="w-full" />
                  <a
                    href={company.contact.phoneHref}
                    className="mt-3 flex min-h-11 items-center justify-center text-sm text-white/80 transition-colors hover:text-white"
                  >
                    Telepon {company.contact.phone}
                  </a>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
