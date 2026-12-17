import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { whatsappUrl } from "@/lib/data/contact";

const variants = {
  /** Di latar terang. */
  solid: "bg-forest-950 text-white hover:bg-forest-700",
  /** Di atas forest atau foto. */
  light: "bg-marker text-forest-950 hover:bg-white",
  /** Jalur kedua; warnanya mengikuti teks di sekitarnya. */
  outline: "border border-current/35 text-current hover:border-current",
};

const sizes = {
  md: "min-h-12 gap-3 px-7 text-[0.9375rem]",
  sm: "min-h-11 gap-2 px-5 text-sm",
};

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.89-9.89a9.82 9.82 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.88-9.89 9.88M20.46 3.49A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9a11.82 11.82 0 0 0-3.48-8.41" />
    </svg>
  );
}

/** Tombol chat WhatsApp. `message` mengisi pesan pembuka sesuai konteks. */
export function WhatsAppButton({
  message,
  variant = "solid",
  size = "md",
  className,
  children = "Konsultasi via WhatsApp",
}: {
  message?: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <a
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold transition-colors duration-300",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      <WhatsAppIcon className="h-[1.15em] w-[1.15em]" />
      <span>{children}</span>
    </a>
  );
}
