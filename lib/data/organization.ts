export type OrgNode = {
  title: string;
  name?: string;
  children?: OrgNode[];
};

/** Sumber: docs/company-knowledge.md, bagian Struktur Organisasi. */
export const organization: OrgNode = {
  title: "Direktur Utama",
  children: [
    {
      title: "Divisi Legal & Kepatuhan",
      children: [
        { title: "Legal Officer" },
        { title: "Dokumentasi & Administrasi" },
      ],
    },
    {
      title: "Divisi Sertifikasi & Perizinan",
      children: [
        { title: "Pengurusan Sertipikat" },
        { title: "Perizinan KKPR/LSD" },
      ],
    },
    {
      title: "Divisi Pengukuran & Survei",
      children: [{ title: "Surveyor" }, { title: "Teknisi Pengukuran" }],
    },
    {
      title: "Divisi Layanan Klien",
      children: [{ title: "Customer Support" }, { title: "Quality Assurance" }],
    },
  ],
};
