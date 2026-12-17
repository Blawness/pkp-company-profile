import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/Accordion";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Reveal } from "@/components/animations/Reveal";
import { services, type ServiceId } from "@/lib/data/services";

type AccordionSection = {
  title: string;
  items: (string | { question: string; answer: string })[];
};

/** Satu layanan: pengantar, gambar, isi akordeon, dan dokumen. */
export function ServiceDetail({
  id,
  media,
  children,
}: {
  id: ServiceId;
  media: ReactNode;
  /** Isi tambahan selebar halaman, di antara pengantar dan rincian. */
  children?: ReactNode;
}) {
  const t = useTranslations("Services");
  const index = services.findIndex((s) => s.id === id) + 1;
  const sections = Object.entries(
    t.raw(`list.${id}.sections`) as Record<string, AccordionSection>,
  );
  const documents = t.raw(`list.${id}.documents`) as {
    items: string[];
    note?: string;
  };

  return (
    // Header 80 px + navigasi 58 px; scroll-padding html sudah 96 px.
    <div id={id} data-service className="scroll-mt-[42px]">
      <Section tone={index % 2 === 1 ? "paper" : "canvas"}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <SectionHead
              eyebrow={t("position", { index, total: services.length })}
              title={t(`list.${id}.title`)}
              lead={t(`list.${id}.description`)}
            />
            <Reveal delay={0.25} className="mt-8">
              <WhatsAppButton message={t(`list.${id}.whatsapp`)}>
                {t(`list.${id}.cta`)}
              </WhatsAppButton>
            </Reveal>
          </div>
          <div className="lg:col-span-7">{media}</div>
        </div>

        {children && <div className="mt-16 lg:mt-20">{children}</div>}

        <div className="mt-16 grid items-start gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <h3 className="font-display text-2xl">{t("scopeLabel")}</h3>
            <Accordion
              type="multiple"
              defaultValue={[sections[0][0]]}
              className="mt-6 border-t border-hairline"
            >
              {sections.map(([key, section]) => (
                <AccordionItem key={key} value={key}>
                  <AccordionTrigger>{section.title}</AccordionTrigger>
                  <AccordionContent>
                    <ul className="grid gap-4">
                      {section.items.map((item) =>
                        typeof item === "string" ? (
                          <li key={item} className="flex gap-4">
                            <span
                              aria-hidden
                              className="mt-4 h-px w-6 shrink-0 bg-brass"
                            />
                            <span>{item}</span>
                          </li>
                        ) : (
                          <li
                            key={item.question}
                            className="border-t border-hairline pt-6 first:border-0 first:pt-0"
                          >
                            <div className="font-semibold text-ink">
                              {item.question}
                            </div>
                            <p className="mt-2">{item.answer}</p>
                          </li>
                        ),
                      )}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="border border-hairline p-6 md:p-8 lg:col-span-5">
            <h3 className="font-display text-2xl text-balance">
              {t("documentsLabel")}
            </h3>
            <ul className="mt-6 grid gap-4 leading-7">
              {documents.items.map((item) => (
                <li key={item} className="flex gap-4">
                  <span
                    aria-hidden
                    className="mt-1.5 h-4 w-4 shrink-0 border-[1.5px] border-forest-700"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {documents.note && (
              <p className="mt-6 border-t border-hairline pt-5 text-sm leading-6 text-ink-muted">
                {documents.note}
              </p>
            )}
          </div>
        </div>
      </Section>
    </div>
  );
}
