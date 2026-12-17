/** Urutan dan id layanan. Id juga dipakai sebagai anchor `/layanan#id`. */
export const services = [
  { id: "konsultasi-hukum-pertanahan" },
  { id: "pengurusan-sertifikat-tanah" },
  { id: "pengukuran-lahan" },
] as const;

export type ServiceId = (typeof services)[number]["id"];
