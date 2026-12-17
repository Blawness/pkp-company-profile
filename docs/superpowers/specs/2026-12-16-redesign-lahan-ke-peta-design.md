# Redesign situs publik PKP: "Dari lahan ke peta"

Tanggal: 2026-12-16. Status: dikerjakan di branch `feat/redesign-lahan-ke-peta`, belum disetujui untuk tayang.

## Tujuan

Calon klien (pemilik tanah, pembeli, pelaku usaha) dalam 10 detik paham PKP mengerjakan apa, percaya karena melihat pekerjaan lapangan yang nyata, lalu menghubungi lewat WhatsApp. Situs sekarang rapi tetapi generik: foto stok kantor, tanpa bukti, halaman artikel dan portofolio kosong.

## Konsep

Animasi menceritakan pekerjaan PKP yang sebenarnya: titik ukur muncul di lahan, garis batas tergambar, bidang menjadi peta. Semua gerak berasal dari kosakata survei (titik, garis, kontur, grid, premark silang), bukan efek hias umum.

Dilarang: foto stok orang kantor, gradien ungu/biru, glassmorphism, partikel, kartu bershadow membulat, emoji sebagai ikon, angka atau testimoni karangan, klaim "pasti", "dijamin", "nomor 1".

## Bahasa visual

- Warna tetap token yang ada (forest, canvas, paper, ink, hairline) ditambah `--color-marker: #eeb216` (kuning brand; hanya di atas forest atau sebagai bentuk, bukan teks di latar terang) dan `--color-premark: #d6322b` (merah premark, hanya untuk tanda silang GCP).
- `--color-brass` dipakai sebagai teks kecil di latar terang gagal kontras (3,7:1). Teks kecil di latar terang memakai `--color-brass-ink: #7d5818`; di latar forest memakai `--color-marker`.
- Tipografi tetap: Source Serif 4 untuk judul, Geist untuk isi, Geist Mono untuk label ukur (T1, GCP 2, tahap 3/6).
- Bentuk: siku, hairline 1px, tanpa shadow. Tombol CTA boleh pill.
- Foto: hanya foto lapangan PKP (lihat Aset). Cap lokasi GPS WAJIB terpotong atau tidak terlihat: koordinat, nama jalan, dan nama desa adalah data lahan klien. Sebut lokasi hanya "Bandung, Jawa Barat".

## Aturan gerak

- Memakai CSS saja (framer-motion dilepas karena tidak lagi dipakai). Tidak menambah dependensi.
- Hanya `transform`, `opacity`, `stroke-dashoffset`/`pathLength`, `clip-path`.
- `prefers-reduced-motion`: semua konten langsung tampil dalam keadaan akhir.
- Konten di atas lipatan harus terlihat di HTML tanpa JavaScript (jangan `opacity:0` yang menunggu hidrasi untuk H1, subjudul, CTA, foto hero). Animasi masuk di hero memakai CSS keyframes.
- Durasi masuk 400–700 ms, easing `cubic-bezier(.22,1,.36,1)`. Tidak ada gerak berulang tanpa henti kecuali satu denyut halus pada titik aktif.
- Anggaran: Lighthouse mobile ≥ 90, CLS < 0,05, tidak ada scroll horizontal pada 360 px.

## Komponen bersama (dibuat di tahap fondasi)

| Berkas                                | Fungsi                                                                                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/data/contact.ts`                 | `whatsappUrl(message?)` memakai nomor 6285117120014 dan pesan pembuka bawaan; `instagramUrl`                                                            |
| `components/ui/WhatsAppButton.tsx`    | Tombol WA; varian `solid`, `light`, `outline`; prop `message`                                                                                           |
| `components/layout/Header.tsx`        | Header lengket memuat tombol WA di semua lebar layar. Tombol mengambang di HP dibatalkan: ia menutupi isi dan CTA WA lain di hampir setiap posisi gulir |
| `components/survey/ContourField.tsx`  | Latar garis kontur SVG statis, `tone`, dekoratif (`aria-hidden`)                                                                                        |
| `components/survey/ParcelDraw.tsx`    | Bidang T1–T5: titik muncul berurutan, garis tergambar, isian memudar masuk. `progress` (0–1, opsional) atau otomatis saat terlihat                      |
| `components/survey/FieldPhoto.tsx`    | `next/image` dengan `name` dari `lib/data/photos.ts`, keterangan opsional                                                                               |
| `lib/data/photos.ts`                  | Daftar foto lapangan: `src`, `width`, `height`, `alt`                                                                                                   |
| `components/article/ArticleCover.tsx` | Sampul artikel dari kode (motif survei per kategori, deterministik dari slug), tanpa gambar luar                                                        |

Primitif lama (`Section`, `SectionHead`, `Button`, `Reveal`, `MaskedText`, `FrameReveal`) dipakai ulang; diperbaiki bila perlu, tidak diduplikasi.

## Halaman

**Beranda**

1. Hero: foto lapangan penuh, judul "Urusan tanah butuh presisi.", subjudul konkret tentang apa yang dikerjakan, CTA WhatsApp dan "Lihat layanan". `ParcelDraw` tergambar di atas lahan pada foto.
2. Pemilih situasi: "Apa yang sedang Anda hadapi?" Lima pilihan (tanah belum bersertifikat; batas tidak jelas; mau beli tanah; nama di dokumen berbeda; HGB mendekati habis). Tiap pilihan menampilkan langkah awal, dokumen yang disiapkan, layanan terkait, dan tombol WA dengan pesan sesuai situasi. Pola tab yang bisa dipakai keyboard.
3. Cerita gulir "Dari lahan ke peta": enam tahap nyata (perencanaan GCP/ICP, pemasangan premark, pengamatan GNSS, foto udara, pengukuran bidang, pengolahan data). Diagram SVG lengket yang berubah mengikuti tahap, berdampingan dengan teks dan foto asli. Di HP menjadi daftar vertikal dengan diagram per tahap. Tanpa JS tetap terbaca sebagai daftar enam tahap.
4. Tiga layanan sebagai baris besar yang menuju `/layanan#id`.
5. Tiga artikel terbaru; bagian ini hilang bila belum ada artikel terbit.
6. Ajakan penutup: "Urusan tanah butuh presisi, bukan hanya basa-basi."
   Visi dan misi pindah sepenuhnya ke Tentang Kami.

**Layanan**: navigasi lengket antar tiga layanan, tiap layanan dengan isi akordeon (tetap ada di HTML), dokumen yang umum disiapkan, dan CTA WA per layanan. Isi hukum yang ada tidak diubah maknanya.

**Tentang Kami**: foto tim ukur, cara kerja, visi dan misi, struktur organisasi termasuk Divisi Pengukuran & Survei (ada di `docs/company-knowledge.md`), wilayah layanan Jakarta, Bali, Lombok (dari bio IG resmi).

**Portofolio**: selama tabel kosong, tampilkan dokumentasi lapangan nyata "Pengukuran lahan di Bandung, Jawa Barat, Desember 2026" sebagai galeri enam tahap, bukan "belum tersedia". Data dari CMS tampil di atasnya bila ada.

**Kontak**: WhatsApp sebagai jalur utama, lalu form, telepon, email, alamat.

**Artikel**: indeks dengan saringan kategori dan sampul dari kode; detail dengan daftar isi, bilah kemajuan baca, kotak dasar hukum, catatan edukasi umum, artikel terkait, CTA WA sesuai topik, dan tautan ke post IG asal.

## Artikel dari Instagram

Sumber: post edukasi @presisikonsulindoprima. Disimpan di `content/articles/<slug>.json`:

```json
{
  "slug": "",
  "title": "",
  "excerpt": "",
  "category": "",
  "metaTitle": "",
  "metaDescription": "",
  "instagram": ["https://www.instagram.com/p/<kode>/"],
  "instagramDate": "YYYY-MM-DD",
  "html": "<p>…</p>",
  "legalRefs": [
    {
      "ref": "",
      "status": "terverifikasi|perlu_verifikasi",
      "source": "URL resmi atau null"
    }
  ],
  "reviewNotes": ["hal yang harus diputuskan reviewer legal"]
}
```

Kategori: `Sertipikat & Hak`, `Jual Beli Tanah`, `Pengukuran & Batas`, `Regulasi`, `Pajak & Biaya`.

Aturan isi:

- Bahasa Indonesia lugas untuk pemilik tanah awam, sapaan "Anda", 600–1.000 kata, tanpa gaya meme dari caption. Istilah "sertipikat" dipakai konsisten, juga di seluruh teks situs; judul dan deskripsi untuk mesin pencari tetap memakai "sertifikat" sampai PKP memutuskan.
- Fakta hanya dari slide/caption atau sumber resmi yang benar-benar dibuka. Nomor pasal tidak boleh dikarang. Klaim yang tidak bisa dipastikan ditandai `perlu_verifikasi`, tidak disamarkan.
- Bila isi post IG salah atau saling bertentangan, artikel memakai yang benar menurut sumber resmi dan perbedaannya dicatat di `reviewNotes`.
- Tidak menyebut tarif PKP. Angka resmi pemerintah boleh bila ada sumbernya.
- `html` hanya memakai `p h2 h3 ul ol li strong em blockquote a table thead tbody tr th td`. Tidak memuat H1, kotak kontak, atau daftar dasar hukum (halaman yang menampilkannya).

Status: semua artikel masuk CMS sebagai **draft**. Terbit hanya setelah reviewer legal menyetujui, sesuai alur Board.

## Di luar cakupan

Mengubah admin-kit, skema database, penyimpanan gambar, bahasa Inggris, dan data kredensial.
