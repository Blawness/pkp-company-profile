/**
 * Posisi cerita (0 sampai jumlah tahap) dari letak judul tiap tahap terhadap
 * layar. Satu tahap selesai digambar ketika judulnya sampai di 48% tinggi
 * layar, lalu gambarnya diam selama teksnya dibaca.
 */
export function storyProgress(tops: readonly number[], viewport: number) {
  const start = viewport * 0.88;
  const end = viewport * 0.48;
  return tops.reduce(
    (sum, top) => sum + Math.min(1, Math.max(0, (start - top) / (start - end))),
    0,
  );
}
