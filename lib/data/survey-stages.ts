import type { PhotoName } from "@/lib/data/photos";

export type SurveyStage = {
  title: string;
  /** Nama tahap seperti dipakai tim di lapangan. */
  term: string;
  body: string;
  points?: readonly string[];
  /** Cara membaca diagram pada tahap ini. */
  legend: string;
  photos?: readonly { name: PhotoName; caption: string }[];
};

/**
 * Enam tahap pengukuran menurut dokumentasi lapangan PKP, Desember 2026.
 * Ini urutan umum; di lapangan urutannya bisa berubah.
 */
export const surveyStages: readonly SurveyStage[] = [
  {
    title: "Merencanakan titik kontrol",
    term: "Perencanaan GCP/ICP",
    body: "Sebaran titik direncanakan lebih dulu supaya merata di seluruh area pekerjaan. Ada dua jenis titik, dengan tugas yang berbeda.",
    points: [
      "GCP (Ground Control Point): titik kontrol tanah",
      "ICP (Independent Check Point): titik uji ketelitian",
    ],
    legend:
      "Garis putus-putus: batas area pekerjaan. Silang: rencana GCP. Lingkaran: rencana ICP.",
  },
  {
    title: "Memasang premark",
    term: "Pemasangan GCP/ICP",
    body: "Setiap titik GCP dan ICP diberi premark, tanda silang merah di permukaan tanah yang mudah dikenali pada foto udara.",
    legend: "Silang merah: premark yang sudah terpasang di setiap titik.",
    photos: [
      { name: "premark-di-rerumputan", caption: "Premark di titik ukur" },
    ],
  },
  {
    title: "Mengamati koordinat titik",
    term: "Pengamatan titik GCP/ICP",
    body: "Koordinat setiap titik diamati dengan alat GNSS yang berdiri tepat di atas premark. Alat yang miring memengaruhi ketelitian hasil.",
    points: [
      "Gelembung nivo berada di tengah",
      "Tongkat tepat di atas premark",
      "Koordinat titik direkam",
    ],
    legend:
      "Garis tipis: sinyal satelit ke alat GNSS. Cincin: titik yang diamati.",
    photos: [
      { name: "pengamatan-gnss-premark", caption: "Pengamatan GNSS" },
      { name: "nivo-dan-kompas-tripod", caption: "Nivo dan kompas alat" },
    ],
  },
  {
    title: "Memotret lahan dari udara",
    term: "Pengambilan foto udara",
    body: "Area pekerjaan dipotret dari udara dengan jalur terbang yang saling bertampalan. Premark GCP dan ICP harus terlihat pada foto.",
    legend:
      "Garis kuning: jalur terbang. Kotak: bidikan foto yang saling bertampalan.",
  },
  {
    title: "Mengukur bidang tanah",
    term: "Pengukuran bidang",
    body: "Batas bidang ditelusuri langsung di lapangan. Hasilnya merekam posisi dan bentuk bidang sesuai kondisi lapangan.",
    points: [
      "Alat GNSS didirikan di setiap titik sudut",
      "Koordinat setiap titik direkam di tempat",
    ],
    legend: "T1 sampai T5: titik sudut bidang yang didatangi dan direkam.",
    photos: [
      {
        name: "menegakkan-tongkat-di-batas-lahan",
        caption: "Pengukuran di batas lahan",
      },
    ],
  },
  {
    title: "Mengolah data menjadi peta",
    term: "Pengolahan data",
    body: "Tim studio mengolah data lapangan dan foto udara menjadi peta, hasil akhir pekerjaan ini.",
    legend:
      "Bidang yang sama, kini di lembar peta dengan arah utara dan batang skala.",
  },
];
