import { Link } from "@/i18n/routing";
import { company } from "@/lib/data/company";
import {
  instagramHandle,
  instagramUrl,
  whatsappDisplay,
  whatsappUrl,
} from "@/lib/data/contact";
import { credentials } from "@/lib/data/credentials";
import { ContourField } from "@/components/survey/ContourField";
import { useTranslations } from "next-intl";

export function Footer() {
  const tCommon = useTranslations("Common");
  const tCompany = useTranslations("Company");
  const tFooter = useTranslations("Common.footer");

  const menuItems = [
    { href: "/", label: tCommon("nav.home") },
    { href: "/layanan", label: tCommon("nav.services") },
    { href: "/tentang-kami", label: tCommon("nav.about") },
    { href: "/portofolio", label: tCommon("nav.portfolio") },
    { href: "/artikel", label: tCommon("nav.articles") },
    { href: "/kontak", label: tCommon("nav.contact") },
  ];

  return (
    <footer
      data-tone="forest"
      className="relative isolate overflow-hidden border-t border-white/10 bg-forest-950 text-white"
    >
      <ContourField tone="forest" className="bg-white/8" />
      <div className="mx-auto max-w-[1200px] px-6 py-20 md:px-10 md:py-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="font-display text-2xl leading-snug">
              {tCompany("name")}
            </div>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/70">
              {tFooter("description")}
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="eyebrow">{tFooter("menu")}</div>
            <div className="mt-5 grid gap-1 text-sm">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  className="w-fit py-1.5 text-white/70 transition hover:text-white"
                  href={item.href}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="md:col-span-4">
            <div className="eyebrow">{tFooter("contact")}</div>
            <div className="mt-5 grid gap-1 text-sm text-white/70">
              <a
                className="w-fit py-1.5 transition hover:text-white"
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp {whatsappDisplay}
              </a>
              <a
                className="w-fit py-1.5 transition hover:text-white"
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram {instagramHandle}
              </a>
              <a
                className="w-fit py-1.5 transition hover:text-white"
                href={`mailto:${company.contact.email}`}
              >
                {company.contact.email}
              </a>
              <a
                className="w-fit py-1.5 transition hover:text-white"
                href={company.contact.phoneHref}
              >
                {company.contact.phone}
              </a>
              <div className="py-1.5 leading-7">{company.contact.address}</div>
              <a
                className="mt-2 w-fit border-b border-white/40 py-1 text-white transition hover:border-white"
                href={company.contact.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Maps
              </a>
            </div>

            {credentials.enabled && credentials.legalEntities.length > 0 && (
              <dl className="mt-8 grid gap-2 text-xs text-white/60">
                {credentials.legalEntities.map((entity) => (
                  <div key={entity.label} className="flex gap-2">
                    <dt className="uppercase tracking-[0.14em]">
                      {entity.label}
                    </dt>
                    <dd>{entity.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-[1200px] px-6 py-6 text-xs text-white/60 md:px-10">
          {tFooter("rights", { year: new Date().getFullYear() })}
        </div>
      </div>
    </footer>
  );
}
