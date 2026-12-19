import { use } from "react";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MaskedText } from "@/components/animations/MaskedText";
import { FrameReveal } from "@/components/animations/FrameReveal";
import { Reveal } from "@/components/animations/Reveal";
import { OrganizationChart } from "@/components/sections/OrganizationChart";
import { ContourField } from "@/components/survey/ContourField";
import { FieldPhoto } from "@/components/survey/FieldPhoto";
import { ParcelDraw } from "@/components/survey/ParcelDraw";
import { Button } from "@/components/ui/Button";
import { Rule } from "@/components/ui/Rule";
import { Section } from "@/components/ui/Section";
import { SectionHead } from "@/components/ui/SectionHead";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { company } from "@/lib/data/company";
import { organization } from "@/lib/data/organization";
import { services } from "@/lib/data/services";
import { buildAlternates, buildOpenGraph } from "@/lib/seo/site";
import { Link } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "tentang-kami"),
    openGraph: buildOpenGraph(locale, "tentang-kami", {
      title: t("title"),
      description: t("description"),
    }),
  };
}

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export default function TentangKamiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  // Tanpa ini next-intl membaca header dan halaman dirender tiap kunjungan.
  setRequestLocale(use(params).locale);

  const t = useTranslations("About");
  const tCompany = useTranslations("Company");
  const tServices = useTranslations("Services");
  const tButtons = useTranslations("Common.buttons");

  const steps = t.raw("approach.steps") as {
    title: string;
    description: string;
  }[];
  const mission = tCompany.raw("mission") as string[];
  const regions = t.raw("area.regions") as string[];

  return (
    <main>
      {/* Juru ukur berdiri di kiri foto, jadi teksnya di kanan. Sampai
          tablet foto turun ke bawah teks; tiang GNSS-nya tidak muat di kiri. */}
      <section
        data-tone="forest"
        className="relative isolate flex flex-col overflow-hidden bg-forest-950 text-white"
      >
        <div className="relative order-last aspect-square md:aspect-[16/9] lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto">
          <FieldPhoto
            name="membaca-data-gnss-lebar"
            fill
            preload
            sizes="(max-width: 768px) 180vw, 100vw"
            className="lg:max-xl:[&_img]:object-[60%_50%]!"
          />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-transparent from-25% via-forest-950/80 via-60% to-forest-950/95 lg:block" />
          <div className="absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-forest-950/85 to-transparent lg:block" />
        </div>

        <div className="mx-auto grid w-full max-w-[1200px] px-6 pb-12 pt-28 md:px-10 lg:min-h-[42rem] lg:grid-cols-12 lg:items-center lg:pb-20 lg:pt-36">
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="eyebrow enter text-white">{t("title")}</div>
            <MaskedText
              as="h1"
              trigger="mount"
              text={t("hero.title")}
              className="font-display text-display mt-5 text-balance"
            />
            <p
              className="enter mt-6 max-w-[46ch] text-pretty text-base leading-8 text-white/85"
              style={delay(250)}
            >
              {t("hero.subtitle")}
            </p>
            <div
              className="enter mt-9 flex flex-wrap items-center gap-x-8 gap-y-5"
              style={delay(350)}
            >
              <WhatsAppButton variant="light" />
              <Button href="/layanan" variant="link" tone="light">
                {tButtons("seeServices")}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Section tone="canvas">
        <div className="grid gap-14 md:grid-cols-12 md:items-center md:gap-x-10 lg:gap-16">
          <div className="md:col-span-7">
            <SectionHead
              eyebrow={t("profile.eyebrow")}
              title={tCompany("name")}
              lead={tCompany("description")}
            />
            <Reveal delay={0.1}>
              <dl className="mt-10 border-b border-hairline text-base leading-7">
                <ProfileRow label={t("profile.services")}>
                  <ul>
                    {services.map(({ id }) => (
                      <li key={id}>
                        <Link
                          href={`/layanan#${id}`}
                          className="inline-block py-1 underline decoration-forest-700/35 underline-offset-4 transition-colors hover:text-forest-700 hover:decoration-forest-700"
                        >
                          {tServices(`list.${id}.title`)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </ProfileRow>
                <ProfileRow label={t("profile.office")}>
                  {company.contact.address}
                </ProfileRow>
                <ProfileRow label={t("profile.hours")}>
                  {tCompany("operational.days")},{" "}
                  {tCompany("operational.hours")}
                </ProfileRow>
              </dl>
            </Reveal>
          </div>
          <FrameReveal className="aspect-[4/5] md:col-span-5">
            <FieldPhoto
              name="tim-ukur-menghadap-lahan"
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
            />
          </FrameReveal>
        </div>
      </Section>

      <Section tone="paper">
        <div className="grid gap-12 md:grid-cols-12 md:gap-x-10 lg:gap-16">
          <div className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <SectionHead
                eyebrow={t("approach.eyebrow")}
                title={t("approach.title")}
                lead={t("approach.lead")}
              />
              <FrameReveal className="mt-10 hidden aspect-[5/4] md:block">
                <FieldPhoto
                  name="mengukur-di-kebun-campuran"
                  fill
                  sizes="40vw"
                />
              </FrameReveal>
            </div>
          </div>
          <ol className="md:col-span-7">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="border-t border-hairline py-9 last:border-b md:py-12"
              >
                <Reveal className="grid gap-3 md:grid-cols-[4.5rem_1fr]">
                  <span className="font-mono text-sm leading-8 text-brass-ink">
                    {i + 1}/{steps.length}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl">{step.title}</h3>
                    <p className="mt-3 max-w-[56ch] text-pretty text-base leading-8 text-ink-muted">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section tone="forest" className="relative isolate overflow-hidden">
        <ContourField tone="forest" className="bg-white/8" />
        <Reveal y={12}>
          <h2 className="eyebrow">{t("visionMission.vision")}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="font-display text-h2 mt-6 max-w-[34ch] text-pretty">
            {tCompany("vision")}
          </p>
        </Reveal>

        <Rule accent className="mt-16" />
        <h2 className="eyebrow mt-10">{t("visionMission.mission")}</h2>
        <ul className="mt-8 grid gap-x-16 gap-y-8 md:grid-cols-2">
          {mission.map((item, i) => (
            <li key={item}>
              <Reveal
                delay={i * 0.06}
                className="grid grid-cols-[auto_1fr] gap-5"
              >
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-2.5 w-2.5 rounded-full border-2 border-marker"
                />
                <p className="max-w-[52ch] text-pretty text-base leading-8 text-white/85">
                  {item}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="canvas">
        <SectionHead
          eyebrow={t("organization.eyebrow")}
          title={t("organization.title")}
          lead={t("organization.lead")}
          className="mb-14"
        />
        <OrganizationChart data={organization} />
      </Section>

      <Section tone="paper">
        <h2 className="eyebrow">{t("area.eyebrow")}</h2>
        <ul className="mt-10 grid md:grid-cols-3">
          {regions.map((region, i) => (
            <li key={region} className="relative pb-8 md:pb-0 md:pt-10">
              <Rule className="absolute! inset-x-0 top-0 hidden md:block" />
              <span
                aria-hidden="true"
                className="absolute left-0 -top-[5px] hidden h-[11px] w-[11px] rounded-full border-2 border-forest-700 bg-paper md:block"
              />
              <MaskedText
                as="div"
                text={region}
                delay={i * 0.1}
                className="font-display text-display"
              />
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-12 gap-y-6 md:mt-12">
          <p className="max-w-[58ch] text-pretty text-base leading-8 text-ink-muted">
            {t("area.note")}
          </p>
          <Button href="/portofolio" variant="link">
            {t("area.link")}
          </Button>
        </div>
      </Section>

      <Section tone="canvas">
        <div className="grid gap-12 md:grid-cols-12 md:items-center">
          <div className="md:col-span-6">
            <MaskedText
              as="h2"
              text={t("closing.title")}
              className="font-display text-display text-balance"
            />
            <p className="mt-6 max-w-[46ch] text-pretty text-base leading-8 text-ink-muted">
              {t("closing.description")}
            </p>
            <WhatsAppButton className="mt-9" message={t("closing.message")} />
          </div>
          <ParcelDraw className="md:col-span-5 md:col-start-8" />
        </div>
      </Section>
    </main>
  );
}

function ProfileRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 border-t border-hairline py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
      <dt className="text-ink-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
