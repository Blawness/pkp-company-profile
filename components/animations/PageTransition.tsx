"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Pudar singkat saat berpindah halaman. Muatan pertama tidak dianimasikan:
 * isinya harus terlihat dari HTML server tanpa menunggu hidrasi. Hanya opacity,
 * karena transform di pembungkus ini mematahkan elemen fixed di dalamnya.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [landing] = useState(pathname);

  return (
    <div
      key={pathname}
      className={pathname === landing ? undefined : "page-enter"}
    >
      {children}
    </div>
  );
}
