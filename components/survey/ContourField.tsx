import { cn } from "@/lib/cn";

/**
 * Latar garis kontur, dekoratif. Mengisi leluhur terdekat yang `relative`;
 * beri leluhur itu `isolate` supaya garis jatuh di belakang isi.
 *
 * Garisnya satu berkas SVG (`/lapangan/kontur.svg`) yang dipakai sebagai mask,
 * jadi warnanya ikut `tone` dan HTML halaman tidak memuat data garis.
 */
export function ContourField({
  tone = "canvas",
  className,
}: {
  tone?: "canvas" | "forest";
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "contour-mask pointer-events-none absolute inset-0 -z-10",
        tone === "forest" ? "bg-white/15" : "bg-forest-950/15",
        className,
      )}
    />
  );
}
