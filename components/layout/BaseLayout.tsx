import { NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  setRequestLocale,
  getTranslations,
} from "next-intl/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PageTransition } from "@/components/animations/PageTransition";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildOrganizationSchema,
  buildProfessionalServiceSchema,
} from "@/lib/seo/schema";
import { company } from "@/lib/data/company";
import { siteUrl } from "@/lib/seo/site";

interface BaseLayoutProps {
  children: React.ReactNode;
  locale: string;
}

export async function BaseLayout({ children, locale }: BaseLayoutProps) {
  // Enable static rendering
  setRequestLocale(locale);

  // Providing all messages to the client side
  const messages = await getMessages();
  const tCompany = await getTranslations("Company");

  const schemaData = {
    name: tCompany("name"),
    description: tCompany("description"),
    email: company.contact.email,
    phone: company.contact.phone,
    address: company.contact.address,
    mapsUrl: company.contact.mapsUrl,
  };

  const schemas = [
    buildOrganizationSchema(siteUrl, schemaData),
    buildProfessionalServiceSchema(siteUrl, schemaData),
  ];

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      <div className="min-h-dvh bg-canvas text-ink">
        <JsonLd data={schemas} />
        <a
          href="#isi"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-marker focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-forest-950"
        >
          Lewati ke isi
        </a>
        <Header />
        <div id="isi" tabIndex={-1} className="outline-none">
          <PageTransition>{children}</PageTransition>
        </div>
        <Footer />
      </div>
    </NextIntlClientProvider>
  );
}
