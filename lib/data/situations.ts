import type { ServiceId } from "@/lib/data/services";

export type SituationId =
  | "belum-bersertifikat"
  | "batas-tidak-jelas"
  | "mau-beli"
  | "nama-berbeda"
  | "hgb-habis";

export type Situation = {
  id: SituationId;
  /** Kalimat pengunjung, jadi label tab sekaligus judul panel. */
  title: string;
  lead: string;
  steps: string[];
  documents: string[];
  serviceId: ServiceId;
  /** Pesan pembuka WhatsApp. */
  message: string;
};

/**
 * Isi hukumnya sengaja umum dan mengikuti `Services` di messages/id.json.
 * Jangan menambah nomor pasal, tenggat, atau biaya di sini tanpa reviewer legal.
 */
export const situations: Situation[] = [
  {
    id: "belum-bersertifikat",
    title: "Tanah saya belum bersertipikat",
    lead: "Yang ada baru bukti perolehan atau surat lama. Mulailah dari riwayat tanahnya, lalu siapkan bidangnya untuk diukur.",
    steps: [
      "Kumpulkan semua bukti perolehan, dari pemilik lama sampai ke Anda.",
      "Pastikan batas bidang bisa ditunjukkan di lapangan.",
      "Daftarkan ke kantor pertanahan. Setelah itu ada pengukuran, pengumuman data, lalu penerbitan sertipikat.",
    ],
    documents: [
      "KTP dan KK",
      "Bukti perolehan tanah, misalnya Akta Jual Beli",
      "Bukti pembayaran PBB tahun terakhir",
      "Surat pernyataan penguasaan fisik bidang tanah",
    ],
    serviceId: "pengurusan-sertifikat-tanah",
    message:
      "Halo PKP, tanah saya belum bersertipikat. Apa yang perlu saya siapkan lebih dulu?",
  },
  {
    id: "batas-tidak-jelas",
    title: "Batas tanah saya tidak jelas",
    lead: "Patok hilang, pagar bergeser, atau luas di dokumen terasa berbeda. Kumpulkan datanya dulu sebelum memindahkan apa pun.",
    steps: [
      "Foto patok, pagar, dan tanda batas yang masih ada. Jangan digeser.",
      "Bandingkan bentuk dan luasnya dengan gambar di dokumen tanah.",
      "Ukur bidangnya, dengan batas yang ditunjukkan oleh pihak terkait.",
    ],
    documents: [
      "Dokumen kepemilikan atau alas hak, jika ada",
      "Identitas pemohon atau pihak terkait",
      "Informasi lokasi dan batas yang Anda ketahui",
    ],
    serviceId: "pengukuran-lahan",
    message:
      "Halo PKP, batas tanah saya tidak jelas. Apa langkah awal untuk pengukurannya?",
  },
  {
    id: "mau-beli",
    title: "Saya mau membeli tanah",
    lead: "Cocokkan tiga hal sebelum membayar: siapa pemiliknya, apa catatan haknya, dan seperti apa bidangnya di lapangan.",
    steps: [
      "Cocokkan nama di sertipikat dengan identitas penjual.",
      "Minta pengecekan sertipikat di kantor pertanahan.",
      "Datangi lokasinya. Periksa batas, akses jalan, dan siapa yang menempatinya.",
    ],
    documents: [
      "Salinan sertipikat atau alas hak dari penjual",
      "Identitas penjual",
      "Bukti pembayaran PBB",
      "Lokasi bidang dan batas yang ditunjukkan penjual",
    ],
    serviceId: "konsultasi-hukum-pertanahan",
    message:
      "Halo PKP, saya berencana membeli tanah. Apa saja yang perlu diperiksa sebelum membayar?",
  },
  {
    id: "nama-berbeda",
    title: "Nama di dokumen berbeda",
    lead: "Salah ejaan, ganti nama, dan sertipikat yang masih atas nama orang lain adalah tiga hal berbeda. Penanganannya juga berbeda.",
    steps: [
      "Jajarkan semua dokumen, lalu tandai nama yang berbeda.",
      "Cari penyebabnya: salah tulis, ganti nama, atau peralihan hak yang belum diurus.",
      "Tanyakan bukti yang diminta kantor pertanahan sebelum membuat surat apa pun.",
    ],
    documents: [
      "Sertipikat atau bukti kepemilikan lama",
      "KTP dan KK",
      "Dokumen yang memuat kedua nama, misalnya akta kelahiran atau ijazah",
    ],
    serviceId: "konsultasi-hukum-pertanahan",
    message:
      "Halo PKP, nama di dokumen tanah saya berbeda dengan KTP. Apa yang sebaiknya saya lakukan?",
  },
  {
    id: "hgb-habis",
    title: "HGB saya mendekati habis",
    lead: "Hak Guna Bangunan punya masa berlaku. Siapkan permohonannya sebelum tanggal berakhir, jangan menunggu haknya habis.",
    steps: [
      "Catat tanggal berakhir yang tertulis di sertipikat.",
      "Pastikan HGB berdiri di atas tanah negara, hak pengelolaan, atau hak milik. Jalurnya berbeda.",
      "Cocokkan nama, batas, dan penggunaan tanah dengan keadaan sekarang.",
    ],
    documents: [
      "Sertipikat HGB",
      "Identitas pemegang hak, atau dokumen perusahaan bila atas nama badan hukum",
      "Bukti pembayaran PBB tahun terakhir",
    ],
    serviceId: "pengurusan-sertifikat-tanah",
    message:
      "Halo PKP, masa berlaku HGB saya mendekati habis. Apa yang perlu saya siapkan?",
  },
];
