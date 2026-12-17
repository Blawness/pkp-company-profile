export type FieldPhotoData = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** `object-position` yang menjaga subjek tetap terlihat saat foto dipotong. */
  focus: string;
};

/**
 * Foto lapangan PKP, Bandung, Jawa Barat, Desember 2026.
 *
 * Cap GPS (koordinat, nama jalan, nama desa) sudah dipotong dari berkasnya
 * karena itu data lahan klien. Jangan menaruh foto asli bercap di `public/`.
 */
export const photos = {
  "tim-ukur-menghadap-lahan": {
    src: "/lapangan/tim-ukur-menghadap-lahan.jpg",
    width: 720,
    height: 1280,
    alt: "Dua anggota tim ukur PKP menghadap kebun jagung, salah satunya memegang tongkat penerima GNSS",
    focus: "60% 70%",
  },
  "gnss-di-atas-premark-lebar": {
    src: "/lapangan/gnss-di-atas-premark-lebar.jpg",
    width: 1600,
    height: 806,
    alt: "Penerima GNSS di atas tripod berdiri tepat di tengah premark merah, juru ukur mencatat data di sampingnya",
    focus: "58% 60%",
  },
  "gnss-di-atas-premark": {
    src: "/lapangan/gnss-di-atas-premark.jpg",
    width: 660,
    height: 746,
    alt: "Juru ukur mencatat data di samping penerima GNSS yang berdiri di atas premark merah",
    focus: "55% 60%",
  },
  "membaca-data-gnss-lebar": {
    src: "/lapangan/membaca-data-gnss-lebar.jpg",
    width: 1600,
    height: 806,
    alt: "Juru ukur bertopi membaca alat kontrol di samping penerima GNSS, berlatar rumpun bambu",
    focus: "32% 50%",
  },
  "pengamatan-gnss-premark": {
    src: "/lapangan/pengamatan-gnss-premark.jpg",
    width: 765,
    height: 956,
    alt: "Juru ukur memantau pengamatan GNSS lewat ponsel di titik premark merah di tengah rerumputan",
    focus: "55% 55%",
  },
  "premark-di-rerumputan": {
    src: "/lapangan/premark-di-rerumputan.jpg",
    width: 765,
    height: 920,
    alt: "Premark silang merah terpasang di rerumputan dengan tripod GNSS di titik tengahnya",
    focus: "65% 85%",
  },
  "nivo-dan-kompas-tripod": {
    src: "/lapangan/nivo-dan-kompas-tripod.jpg",
    width: 1200,
    height: 1200,
    alt: "Nivo kotak dan kompas pada tongkat ukur, gelembung nivo berada di tengah lingkaran",
    focus: "48% 68%",
  },
  "menegakkan-tongkat-di-batas-lahan": {
    src: "/lapangan/menegakkan-tongkat-di-batas-lahan.jpg",
    width: 762,
    height: 1036,
    alt: "Juru ukur berlutut menegakkan tongkat GNSS di pagar batas kebun jagung",
    focus: "55% 65%",
  },
  "mengukur-di-kebun-campuran": {
    src: "/lapangan/mengukur-di-kebun-campuran.jpg",
    width: 660,
    height: 990,
    alt: "Juru ukur menegakkan tongkat GNSS di antara pohon pisang pada lereng kebun",
    focus: "42% 45%",
  },
} satisfies Record<string, FieldPhotoData>;

export type PhotoName = keyof typeof photos;
