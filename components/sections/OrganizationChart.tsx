import type { OrgNode } from "@/lib/data/organization";
import { Reveal } from "@/components/animations/Reveal";

export type { OrgNode };

/** Titik ukur pada simpul garis. */
function Point() {
  return (
    <span
      aria-hidden="true"
      className="absolute -left-[5px] top-[19px] h-[11px] w-[11px] rounded-full border-2 border-forest-700 bg-canvas lg:-top-[5px]"
    />
  );
}

/**
 * Bagan organisasi yang dibaca seperti garis ukur: satu garis menghubungkan
 * semua divisi. Garisnya tegak di HP dan mendatar mulai `lg`.
 */
export function OrganizationChart({ data }: { data: OrgNode }) {
  const divisions = data.children ?? [];

  return (
    <div>
      <div className="font-display w-fit bg-forest-950 px-7 py-4 text-2xl text-white">
        {data.title}
        {data.name && (
          <div className="mt-1 font-sans text-sm text-white/75">
            {data.name}
          </div>
        )}
      </div>

      {divisions.length > 0 && (
        <ul className="ml-7 lg:flex lg:pt-12">
          {divisions.map((division, i) => (
            <li
              key={division.title}
              className="relative border-l border-forest-700/50 pl-7 pt-3 last:border-transparent lg:flex-1 lg:border-l-0 lg:border-t lg:pl-0 lg:pr-8 lg:pt-8"
            >
              {/* Garis turun: di HP sampai titik terakhir, di layar lebar dari kotak pimpinan. */}
              {i === divisions.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -left-px top-0 h-6 w-px bg-forest-700/50 lg:hidden"
                />
              )}
              {i === 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-12 left-0 hidden h-12 w-px bg-forest-700/50 lg:block"
                />
              )}
              <Point />
              <Reveal delay={i * 0.08} y={14}>
                <h3 className="font-display text-xl leading-snug text-balance">
                  {division.title}
                </h3>
                {division.children && (
                  <ul className="mt-3 grid gap-1 pb-8 text-base leading-7 text-ink-muted">
                    {division.children.map((role) => (
                      <li key={role.title}>{role.title}</li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
