import Image from "next/image";
import { cn } from "@/lib/cn";
import { photos, type PhotoName } from "@/lib/data/photos";

/**
 * Foto lapangan. Tanpa `ratio` foto tampil utuh; dengan `ratio` dipotong
 * mengelilingi subjeknya. `fill` mengisi induk yang sudah berukuran.
 */
export function FieldPhoto({
  name,
  caption,
  ratio,
  fill = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  preload = false,
  className,
}: {
  name: PhotoName;
  caption?: string;
  /** Rasio CSS, misalnya "4 / 5". */
  ratio?: string;
  fill?: boolean;
  sizes?: string;
  /** Hanya untuk foto di atas lipatan. */
  preload?: boolean;
  className?: string;
}) {
  const photo = photos[name];
  const image = (
    <Image
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      className="object-cover"
      style={{ objectPosition: photo.focus }}
    />
  );

  if (fill) {
    return <div className={cn("absolute inset-0", className)}>{image}</div>;
  }

  return (
    <figure className={className}>
      <div
        className="relative overflow-hidden bg-forest-900"
        style={{ aspectRatio: ratio ?? `${photo.width} / ${photo.height}` }}
      >
        {image}
      </div>
      {caption && (
        <figcaption className="mt-3 text-sm leading-6 opacity-75">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
