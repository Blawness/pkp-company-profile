"use client";

import * as React from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/cn";
import { company } from "@/lib/data/company";
import { useTranslations } from "next-intl";
import { ParcelDraw } from "@/components/survey/ParcelDraw";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

const NEEDS = ["sertifikat", "batas", "beli", "nama", "hgb", "lainnya"];

/** Kosong, atau 9 sampai 15 angka dengan pemisah bebas. */
const WHATSAPP_PATTERN = /^(\+?\d([\s.()-]*\d){8,14})?$/;

const labelClass = "block text-sm font-medium text-ink";

const inputClass = cn(
  "mt-2 h-12 w-full rounded-none border-0 border-b border-ink/50 bg-transparent text-base text-ink outline-none transition",
  "placeholder:text-ink-muted hover:border-ink",
  "focus:border-forest-700 focus:shadow-[inset_0_-2px_0_0_#1a5c42]",
  "aria-invalid:border-brass-ink aria-invalid:shadow-[inset_0_-1px_0_0_#7d5818]",
);

export function ContactForm() {
  const t = useTranslations("Contact.form");
  const tTopics = useTranslations("Contact.topics");
  const tButtons = useTranslations("Common.buttons");

  const ContactSchema = z.object({
    name: z.string().trim().min(2, t("validation.nameMin")),
    email: z.string().trim().email(t("validation.emailInvalid")),
    whatsapp: z
      .string()
      .trim()
      .regex(WHATSAPP_PATTERN, t("validation.whatsappInvalid")),
    kebutuhan: z.string(),
    message: z.string().trim().min(10, t("validation.messageMin")),
  });

  type ContactValues = z.infer<typeof ContactSchema>;

  // Without a Formspree endpoint the form still has to work for a visitor, so
  // it falls back to handing the composed message to their mail client. What it
  // must never do is print the missing env var name onto a public page.
  const formspreeId = process.env.NEXT_PUBLIC_FORMSPREE_ID;
  const action = formspreeId ? `https://formspree.io/f/${formspreeId}` : "";
  const usesMailto = !action;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
    reset,
  } = useForm<ContactValues>({
    resolver: zodResolver(ContactSchema),
    defaultValues: {
      name: "",
      email: "",
      whatsapp: "",
      kebutuhan: "",
      message: "",
    },
  });

  const [status, setStatus] = React.useState<"idle" | "success" | "error">(
    "idle",
  );

  // Form diganti panel sukses, jadi fokus dipindah ke sana agar terbaca.
  const successRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  async function onSubmit(values: ContactValues) {
    if (usesMailto) {
      const subject = encodeURIComponent(
        t("mailtoSubject", { name: values.name }),
      );
      const sender = [
        values.name,
        values.email,
        values.whatsapp,
        values.kebutuhan,
      ].filter(Boolean);
      const body = encodeURIComponent(
        `${values.message}\n\n---\n${sender.join("\n")}`,
      );
      window.location.href = `mailto:${company.contact.email}?subject=${subject}&body=${body}`;
      return;
    }

    try {
      setStatus("idle");
      const res = await fetch(action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          message: values.message,
          // Yang kosong tidak ikut terkirim.
          whatsapp: values.whatsapp || undefined,
          kebutuhan: values.kebutuhan || undefined,
        }),
      });

      if (!res.ok) throw new Error("Failed");
      setStatus("success");
      reset();
    } catch {
      setStatus("error");
    }
  }

  /** Atribut yang sama untuk setiap kontrol. */
  const control = (name: keyof ContactValues) => ({
    id: `contact-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    ...register(name),
  });

  const errorFor = (name: keyof ContactValues) =>
    errors[name] ? (
      <p
        id={`contact-${name}-error`}
        className="mt-2 flex gap-2 text-sm font-medium leading-6 text-brass-ink"
      >
        <span
          aria-hidden="true"
          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brass-ink text-xs font-bold text-white"
        >
          !
        </span>
        <span>{errors[name].message}</span>
      </p>
    ) : null;

  if (status === "success") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        className="scroll-mt-28 border border-hairline bg-canvas p-8 outline-none md:p-12"
      >
        <ParcelDraw
          trigger="load"
          detail={false}
          className="-ml-6 max-w-44 [&_text]:hidden"
        />
        <h3 className="font-display mt-6 text-2xl md:text-3xl">
          {t("success")}
        </h3>
        <p className="mt-3 max-w-[48ch] text-base leading-8 text-ink-muted">
          {t("successNext")}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <WhatsAppButton>{t("successWhatsapp")}</WhatsAppButton>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="min-h-11 text-sm font-semibold text-forest-700 underline decoration-forest-700/40 underline-offset-4 transition-colors hover:decoration-forest-700"
          >
            {t("sendAnother")}
          </button>
        </div>
      </div>
    );
  }

  return (
    // action dan method hanya terpakai bila JavaScript belum jalan; tanpa
    // method post, isian pengunjung akan muncul di alamat halaman.
    <form
      onSubmit={handleSubmit(onSubmit)}
      action={action || undefined}
      method="post"
      noValidate
      className="grid gap-x-10 gap-y-8 sm:grid-cols-2"
    >
      <div>
        <label htmlFor="contact-name" className={labelClass}>
          {t("name")}
        </label>
        <input
          {...control("name")}
          autoComplete="name"
          aria-required="true"
          className={inputClass}
          placeholder={t("namePlaceholder")}
        />
        {errorFor("name")}
      </div>

      <div>
        <label htmlFor="contact-email" className={labelClass}>
          {t("email")}
        </label>
        <input
          {...control("email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-required="true"
          className={inputClass}
          placeholder={t("emailPlaceholder")}
        />
        {errorFor("email")}
      </div>

      <div>
        <label htmlFor="contact-whatsapp" className={labelClass}>
          {t("whatsapp")}
        </label>
        <input
          {...control("whatsapp")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className={inputClass}
          placeholder={t("whatsappPlaceholder")}
        />
        {errorFor("whatsapp")}
      </div>

      <div>
        <label htmlFor="contact-kebutuhan" className={labelClass}>
          {t("need")}
        </label>
        <div className="relative">
          <select
            {...control("kebutuhan")}
            className={cn(inputClass, "appearance-none pr-8")}
          >
            <option value="">{t("needPlaceholder")}</option>
            {NEEDS.map((key) => (
              <option key={key}>{tTopics(`${key}.title`)}</option>
            ))}
          </select>
          <svg
            viewBox="0 0 12 8"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 right-1 w-3 stroke-ink"
          >
            <path d="M1 1.5 6 6.5 11 1.5" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="contact-message" className={labelClass}>
          {t("message")}
        </label>
        <textarea
          {...control("message")}
          autoComplete="off"
          aria-required="true"
          rows={5}
          className={cn(inputClass, "h-auto resize-y py-3 leading-7")}
          placeholder={t("messagePlaceholder")}
        />
        {errorFor("message")}
      </div>

      <div className="sm:col-span-2">
        <button
          disabled={isSubmitting}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-forest-950 px-10 text-[0.9375rem] font-semibold text-white transition-colors duration-300 hover:bg-forest-700 disabled:cursor-wait disabled:bg-ink-muted"
          type="submit"
        >
          {isSubmitting ? tButtons("sending") : tButtons("send")}
        </button>

        {usesMailto ? (
          <p className="mt-5 max-w-[56ch] text-sm leading-6 text-ink-muted">
            {t("missing")}
          </p>
        ) : null}

        {status === "error" ? (
          <div
            role="alert"
            className="mt-8 border-l-2 border-brass-ink bg-canvas p-6"
          >
            <p className="font-medium text-ink">{t("error")}</p>
            <p className="mt-1 text-sm leading-6 text-ink-muted">
              {t("errorNext")}
            </p>
            <WhatsAppButton
              size="sm"
              className="mt-5"
              message={t("errorMessage", {
                name: getValues("name"),
                message: getValues("message"),
              })}
            >
              {t("errorWhatsapp")}
            </WhatsAppButton>
          </div>
        ) : null}
      </div>
    </form>
  );
}
