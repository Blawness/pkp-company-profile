"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Penanda saat-terlihat untuk animasi CSS di `globals.css`.
 *
 * HTML dari server selalu dalam keadaan akhir. Setelah hidrasi, hanya elemen
 * yang masih di bawah lipatan yang disembunyikan (`data-reveal="wait"`), lalu
 * dijalankan sekali (`"play"`) ketika tergulir masuk. Yang sudah terlihat
 * dibiarkan, jadi tidak ada isi yang hilang sambil menunggu JavaScript.
 *
 * Atribut ditulis langsung ke DOM supaya gulir tidak memicu render React.
 */
export function useReveal<T extends Element>(enabled = true) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    el.setAttribute("data-reveal", "wait");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        el.setAttribute("data-reveal", "play");
        observer.disconnect();
      },
      // Batas atas sangat longgar: yang terlompati (tautan #id, tombol End)
      // ikut dijalankan, bukan tertinggal tersembunyi di atas layar.
      { rootMargin: "100000px 0px -60px 0px" },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      el.removeAttribute("data-reveal");
    };
  }, [enabled]);

  return ref;
}
