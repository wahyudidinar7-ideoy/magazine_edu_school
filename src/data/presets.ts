import {
  Article,
  Contribution,
  Edition,
  EditorialTeamMember,
  Magazine,
  MagazinePage,
  MediaItem,
  PageBlock,
  PageLayoutType,
  School,
  Section,
  TemplatePreset,
  WritingStyle,
} from "../types/magazine";

export const DEMO_IMAGES = {
  coverHero: "/src/assets/images/school_cover_hero_1796760948989.jpg",
  principalPortrait: "/src/assets/images/school_principal_portrait_1796760948311.jpg",
  literacyActivity: "/src/assets/images/school_activity_literacy_1796760948101.jpg",
  studentArtwork: "/src/assets/images/school_student_artwork_1796760947808.jpg",
  scienceAchievement: "/src/assets/images/school_science_achievement_1796760949556.jpg",
  campusAerial: "/src/assets/images/school_campus_aerial_1796760948290.jpg",
};

export const PAGE_COUNT_OPTIONS = [8, 12, 16, 20, 24, 32, 40, 48] as const;

export const MAGAZINE_THEMES = [
  "Majalah Profil Sekolah",
  "Majalah Pendidikan",
  "Majalah Kreativitas Anak",
  "Majalah Literasi",
  "Majalah Keagamaan",
  "Majalah Lingkungan Hidup",
  "Majalah Kegiatan Sekolah",
  "Majalah Budaya dan Kearifan Lokal",
  "Majalah Sains dan Teknologi",
  "Majalah Prestasi Sekolah",
  "Majalah Hari Besar Nasional",
  "Majalah Hari Besar Keagamaan",
  "Majalah Akhir Tahun Pelajaran",
  "Majalah Edisi Khusus",
] as const;

export const WRITING_STYLES: WritingStyle[] = [
  "Formal dan resmi",
  "Jurnalistik",
  "Edukatif",
  "Populer dan komunikatif",
  "Ceria dan ramah anak",
  "Inspiratif",
  "Sastra dan puitis",
];

export const LAYOUT_OPTIONS: {
  id: PageLayoutType;
  label: string;
  description: string;
  columns: 1 | 2 | 3;
}[] = [
  { id: "one-col", label: "Satu Kolom", description: "Artikel esai atau sambutan penuh", columns: 1 },
  { id: "two-col", label: "Dua Kolom", description: "Berita sekolah dan fitur editorial", columns: 2 },
  { id: "three-col", label: "Tiga Kolom", description: "Buletin padat informasi dan agenda", columns: 3 },
  { id: "full-image", label: "Full Image", description: "Foto dokumentasi satu halaman penuh", columns: 1 },
  { id: "photo-article", label: "Foto dan Artikel", description: "Komposisi foto utama dan naskah", columns: 2 },
  { id: "grid-photo", label: "Grid Foto", description: "Kolase empat foto kegiatan", columns: 2 },
  { id: "infographic", label: "Infografis", description: "Data program dan pencapaian sekolah", columns: 2 },
  { id: "timeline", label: "Timeline", description: "Linimasa kegiatan dan kalender", columns: 1 },
  { id: "interview", label: "Halaman Wawancara", description: "Profil narasumber dan tanya jawab", columns: 2 },
  { id: "gallery", label: "Halaman Galeri", description: "Pameran foto sekolah berketerangan", columns: 2 },
  { id: "student-work", label: "Halaman Karya Anak", description: "Puisi, cerpen, lukisan, dan komik", columns: 2 },
  { id: "cover-front", label: "Cover Depan", description: "Sampul utama majalah", columns: 1 },
  { id: "editorial-letter", label: "Salam Redaksi", description: "Sambutan kepala sekolah dan redaksi", columns: 2 },
  { id: "toc", label: "Daftar Isi", description: "Navigasi rubrik dan nomor halaman", columns: 2 },
  { id: "cover-back", label: "Cover Belakang", description: "Penutup, kontak, media sosial, QR", columns: 1 },
];

export const DEFAULT_RUBRIK_CATALOG: {
  rubrikType: string;
  title: string;
  description: string;
  suggestedLayout: PageLayoutType;
  accentColor: string;
  subtopics: string[];
}[] = [
  {
    rubrikType: "COVER DEPAN",
    title: "COVER DEPAN",
    description: "Nama, logo majalah, tema edisi, foto utama, headline unggulan, dan edisi terbit.",
    suggestedLayout: "cover-front",
    accentColor: "#1E3A8A",
    subtopics: ["Nama & Logo Majalah", "Tema Edisi", "Foto Utama", "Headline Unggulan"],
  },
  {
    rubrikType: "SALAM REDAKSI",
    title: "SALAM REDAKSI",
    description: "Sambutan kepala sekolah, pengantar tim redaksi, dan ucapan terima kasih.",
    suggestedLayout: "editorial-letter",
    accentColor: "#0F766E",
    subtopics: ["Sambutan Kepala Sekolah", "Pengantar Redaksi", "Ucapan Terima Kasih"],
  },
  {
    rubrikType: "DAFTAR ISI",
    title: "DAFTAR ISI",
    description: "Panduan judul rubrik, nomor halaman, serta ilustrasi pendukung edisi.",
    suggestedLayout: "toc",
    accentColor: "#334155",
    subtopics: ["Judul Rubrik", "Nomor Halaman", "Foto Pendukung"],
  },
  {
    rubrikType: "PROFIL SEKOLAH",
    title: "PROFIL SEKOLAH",
    description: "Sejarah singkat, visi-misi, profil guru, sarana prasarana, dan keunggulan sekolah.",
    suggestedLayout: "photo-article",
    accentColor: "#1D4ED8",
    subtopics: ["Sejarah Singkat", "Visi & Misi", "Sarana Prasarana", "Budaya Sekolah"],
  },
  {
    rubrikType: "BERITA SEKOLAH",
    title: "BERITA SEKOLAH",
    description: "Informasi terbaru, pengumuman penting, kunjungan tamu, kerja sama, dan prestasi.",
    suggestedLayout: "two-col",
    accentColor: "#B45309",
    subtopics: ["Informasi Terbaru", "Kunjungan Tamu", "Kerja Sama Sekolah"],
  },
  {
    rubrikType: "AKTIVITAS SEKOLAH",
    title: "AKTIVITAS SEKOLAH",
    description: "KBM, upacara, ekstrakurikuler, outbound, kunjungan edukatif, dan kegiatan sosial.",
    suggestedLayout: "grid-photo",
    accentColor: "#047857",
    subtopics: ["Kegiatan Belajar", "Ekstrakurikuler", "Kunjungan Edukatif"],
  },
  {
    rubrikType: "PROGRAM SEKOLAH",
    title: "PROGRAM SEKOLAH",
    description: "Program unggulan, pembiasaan, literasi numerasi, kesehatan, adiwiyata, dan bakat.",
    suggestedLayout: "infographic",
    accentColor: "#0369A1",
    subtopics: ["Program Literasi", "Program Karakter", "Program Lingkungan"],
  },
  {
    rubrikType: "KARYA PESERTA DIDIK",
    title: "KARYA PESERTA DIDIK",
    description: "Cerpen, puisi, pantun, lukisan, kaligrafi, komik edukasi, karya sains, dan cita-cita.",
    suggestedLayout: "student-work",
    accentColor: "#9A3412",
    subtopics: ["Cerpen & Puisi", "Lukisan & Kerajinan", "Karya Sains Anak"],
  },
  {
    rubrikType: "KARYA GURU",
    title: "KARYA GURU",
    description: "Artikel pendidikan, praktik baik pembelajaran, modul ajar, dan cerita inspiratif guru.",
    suggestedLayout: "two-col",
    accentColor: "#4338CA",
    subtopics: ["Praktik Baik", "Inovasi Pembelajaran", "Opini Pendidikan"],
  },
  {
    rubrikType: "PRESTASI DAN PENGHARGAAN",
    title: "PRESTASI DAN PENGHARGAAN",
    description: "Prestasi siswa, guru, sekolah pada lomba akademik maupun nonakademik.",
    suggestedLayout: "photo-article",
    accentColor: "#B45309",
    subtopics: ["Prestasi Akademik", "Prestasi Nonakademik", "Dokumentasi Juara"],
  },
  {
    rubrikType: "GALERI SEKOLAH",
    title: "GALERI SEKOLAH",
    description: "Foto kegiatan, foto kelas, foto guru, hasil karya, dan kolase fasilitas sekolah.",
    suggestedLayout: "gallery",
    accentColor: "#0F766E",
    subtopics: ["Kolase Kegiatan", "Foto Kelas", "Fasilitas Sekolah"],
  },
  {
    rubrikType: "RUBRIK EDUKASI",
    title: "RUBRIK EDUKASI",
    description: "Tips belajar, tips membaca, sains sederhana, kesehatan, karakter, dan teknologi ramah anak.",
    suggestedLayout: "three-col",
    accentColor: "#15803D",
    subtopics: ["Tips Belajar", "Sains Sederhana", "Teknologi Ramah Anak"],
  },
  {
    rubrikType: "RUBRIK LITERASI DAN RELIGI",
    title: "RUBRIK LITERASI DAN RELIGI",
    description: "Kisah teladan, cerita inspiratif, ayat/hadis pilihan, doa harian, dan kearifan lokal.",
    suggestedLayout: "one-col",
    accentColor: "#047857",
    subtopics: ["Kisah Teladan", "Pesan Moral", "Budaya & Kearifan Lokal"],
  },
  {
    rubrikType: "SUARA WARGA SEKOLAH",
    title: "SUARA WARGA SEKOLAH",
    description: "Wawancara siswa, guru, pendapat orang tua, pesan alumni, dan harapan warga sekolah.",
    suggestedLayout: "interview",
    accentColor: "#7C2D12",
    subtopics: ["Wawancara Siswa & Guru", "Pendapat Orang Tua", "Pesan Alumni"],
  },
  {
    rubrikType: "AGENDA DAN INFORMASI",
    title: "AGENDA DAN INFORMASI",
    description: "Kalender pendidikan, jadwal kegiatan, info pendaftaran siswa baru, dan kontak sekolah.",
    suggestedLayout: "timeline",
    accentColor: "#1E40AF",
    subtopics: ["Kalender Pendidikan", "Agenda Semester", "Info Pendaftaran"],
  },
  {
    rubrikType: "COVER BELAKANG",
    title: "COVER BELAKANG",
    description: "Foto penutup kampus, identitas lengkap sekolah, kontak, media sosial, dan QR Code.",
    suggestedLayout: "cover-back",
    accentColor: "#0F172A",
    subtopics: ["Identitas Sekolah", "Kontak & Medsos", "QR Code Website"],
  },
];

export const DEFAULT_TEMPLATES: Omit<TemplatePreset, "createdAt" | "updatedAt">[] = [
  {
    id: "tpl-modern-minimalis",
    ownerId: "system",
    name: "Modern Minimalis",
    description: "Tata letak bersih bergrid rapi dengan tipografi serif modern dan ruang putih lega.",
    styleKey: "modern-minimalis",
    primaryColor: "#0F172A",
    accentColor: "#1E40AF",
    paperColor: "#FFFFFF",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
  {
    id: "tpl-colorful-kids",
    ownerId: "system",
    name: "Colorful Kids Magazine",
    description: "Nuansa cerah ramah anak untuk PAUD/TK dan SD dengan aksen warna hangat dan ceria.",
    styleKey: "colorful-kids",
    primaryColor: "#9A3412",
    accentColor: "#D97706",
    paperColor: "#FFFDF7",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
  {
    id: "tpl-elegant-school",
    ownerId: "system",
    name: "Elegant School Magazine",
    description: "Gaya editorial klasik bernuansa kertas gading dengan garis pemisah halus dan berwibawa.",
    styleKey: "elegant-school",
    primaryColor: "#1C1917",
    accentColor: "#78350F",
    paperColor: "#FBF9F5",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
  {
    id: "tpl-educational",
    ownerId: "system",
    name: "Educational Magazine",
    description: "Desain akademik terstruktur untuk sajian artikel pendidikan, infografis, dan riset siswa.",
    styleKey: "educational",
    primaryColor: "#0F172A",
    accentColor: "#0369A1",
    paperColor: "#FFFFFF",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
  {
    id: "tpl-islamic-school",
    ownerId: "system",
    name: "Islamic School Magazine",
    description: "Palet zamrud dan krem hangat yang teduh untuk madrasah, pesantren, dan sekolah Islam.",
    styleKey: "islamic-school",
    primaryColor: "#064E3B",
    accentColor: "#047857",
    paperColor: "#FAFDFB",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
  {
    id: "tpl-nature-green",
    ownerId: "system",
    name: "Nature and Green School",
    description: "Tema sekolah Adiwiyata berpalet hijau hutan dan kertas alam yang sejuk dipandang.",
    styleKey: "nature-green",
    primaryColor: "#14532D",
    accentColor: "#15803D",
    paperColor: "#F9FBF9",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
  {
    id: "tpl-creative-art",
    ownerId: "system",
    name: "Creative Art Magazine",
    description: "Ekspresif untuk pameran karya seni rupa, sastra, fotografi, dan budaya lokal.",
    styleKey: "creative-art",
    primaryColor: "#312E81",
    accentColor: "#B45309",
    paperColor: "#FDFCF9",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
  {
    id: "tpl-professional-editorial",
    ownerId: "system",
    name: "Professional Editorial",
    description: "Standar majalah berita institusi pendidikan menengah atas dan kejuruan.",
    styleKey: "professional-editorial",
    primaryColor: "#111827",
    accentColor: "#991B1B",
    paperColor: "#FFFFFF",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
  {
    id: "tpl-premium-cartoon",
    ownerId: "system",
    name: "Premium 3D Cartoon",
    description: "Bingkai ilustratif dinamis dan blok sorotan kontras untuk edisi kreatif siswa.",
    styleKey: "premium-cartoon",
    primaryColor: "#1E293B",
    accentColor: "#0284C7",
    paperColor: "#F8FAFC",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
  {
    id: "tpl-youth-magazine",
    ownerId: "system",
    name: "Youth Magazine",
    description: "Gaya majalah remaja SMP/SMA yang segar, ringkas, dan komunikatif untuk OSIS & jurnalistik.",
    styleKey: "youth-magazine",
    primaryColor: "#0F172A",
    accentColor: "#0F766E",
    paperColor: "#FFFFFF",
    fontHeading: "Fraunces",
    fontBody: "Plus Jakarta Sans",
    isPublic: true,
  },
];

export function getTemplateByStyleKey(styleKey?: string): TemplatePreset {
  const found = DEFAULT_TEMPLATES.find(
    (t) => t.styleKey === styleKey || t.name === styleKey || t.id === styleKey
  );
  return (found || DEFAULT_TEMPLATES[0]) as TemplatePreset;
}

export function createBlocksForLayout(params: {
  layoutType: PageLayoutType;
  pageNumber: number;
  rubrikTitle: string;
  edition: Partial<Edition>;
  accentColor: string;
  primaryColor: string;
  tocLines?: string[];
}): PageBlock[] {
  const { layoutType, pageNumber, rubrikTitle, edition, accentColor, primaryColor, tocLines } = params;
  const uid = (suffix: string) => `blk-${pageNumber}-${suffix}-${Math.random().toString(36).slice(2, 6)}`;
  const schoolName = edition.schoolName || "Sekolah Nusantara";
  const magazineName = edition.magazineName || "Cakrawala Sekolah";

  switch (layoutType) {
    case "cover-front":
      return [
        {
          id: uid("bg"),
          type: "image",
          x: 0,
          y: 0,
          w: 100,
          h: 100,
          content: "",
          imageUrl: edition.coverImageUrl || DEMO_IMAGES.coverHero,
          caption: "Foto Sampul Utama",
        },
        {
          id: uid("band"),
          type: "ornament",
          x: 0,
          y: 0,
          w: 100,
          h: 22,
          content: "",
          bgColor: "rgba(15, 23, 42, 0.82)",
          shapeStyle: "box",
        },
        {
          id: uid("masthead"),
          type: "heading",
          x: 6,
          y: 4,
          w: 88,
          h: 10,
          content: magazineName.toUpperCase(),
          color: "#FFFFFF",
          fontSize: 30,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("meta"),
          type: "subheading",
          x: 6,
          y: 14,
          w: 88,
          h: 5,
          content: `${schoolName} · ${edition.editionNumber || "Edisi 01"} · ${edition.publishMonthYear || "2026"}`,
          color: "#E2E8F0",
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("headline-bg"),
          type: "ornament",
          x: 5,
          y: 66,
          w: 90,
          h: 28,
          content: "",
          bgColor: "rgba(15, 23, 42, 0.86)",
          shapeStyle: "box",
        },
        {
          id: uid("theme"),
          type: "heading",
          x: 8,
          y: 69,
          w: 84,
          h: 14,
          content: edition.mainTheme || "Sekolahku, Kreativitas dan Prestasi",
          color: "#FFFFFF",
          fontSize: 22,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("tagline"),
          type: "text",
          x: 8,
          y: 84,
          w: 84,
          h: 8,
          content: edition.tagline || "Kreativitas Sekolah dalam Setiap Lembaran",
          color: "#FDE68A",
          fontSize: 12,
          fontFamily: "sans",
          align: "left",
        },
      ];

    case "editorial-letter":
      return [
        {
          id: uid("kicker"),
          type: "subheading",
          x: 7,
          y: 8,
          w: 86,
          h: 4,
          content: rubrikTitle,
          color: accentColor,
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("h1"),
          type: "heading",
          x: 7,
          y: 12,
          w: 86,
          h: 10,
          content: "Menyalakan Obor Kreativitas dari Ruang Kelas",
          color: primaryColor,
          fontSize: 22,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("img"),
          type: "image",
          x: 7,
          y: 24,
          w: 32,
          h: 28,
          content: "",
          imageUrl: DEMO_IMAGES.principalPortrait,
          caption: `${edition.principalName || "Kepala Sekolah"}, Kepala ${schoolName}`,
        },
        {
          id: uid("sambutan"),
          type: "text",
          x: 42,
          y: 24,
          w: 51,
          h: 36,
          content:
            `Assalamu'alaikum warahmatullahi wabarakatuh, salam sejahtera untuk seluruh warga ${schoolName}.\n\n` +
            `Puji syukur ke hadirat Tuhan Yang Maha Esa, majalah sekolah ${magazineName} ${edition.editionNumber || "Edisi 01"} bertema "${edition.mainTheme || "Kreativitas dan Prestasi"}" hadir di hadapan Bapak/Ibu guru, orang tua, alumni, dan peserta didik tercinta.\n\n` +
            `Lembaran majalah ini bukan sekadar arsip kegiatan, melainkan panggung ekspresi bagi gagasan, karya sastra, inovasi sains, dan teladan karakter seluruh warga sekolah.`,
          color: "#1E293B",
          fontSize: 11,
          fontFamily: "sans",
          align: "justify",
          columns: 1,
        },
        {
          id: uid("box"),
          type: "fact-box",
          x: 7,
          y: 63,
          w: 86,
          h: 28,
          content:
            `Susunan Redaksi ${magazineName}\n` +
            `Penanggung Jawab: ${edition.publisherInCharge || edition.principalName || "Kepala Sekolah"}\n` +
            `Tim Redaksi: ${edition.editorialTeamSummary || "Dewan Guru, Pembina OSIS, dan Jurnalis Muda Sekolah"}\n` +
            `Ucapan Terima Kasih: Seluruh guru, tenaga kependidikan, komite sekolah, orang tua, dan siswa kontributor.`,
          color: "#0F172A",
          bgColor: "#F1F5F9",
          fontSize: 10,
          fontFamily: "sans",
          align: "left",
        },
      ];

    case "toc":
      return [
        {
          id: uid("kicker"),
          type: "subheading",
          x: 7,
          y: 8,
          w: 86,
          h: 4,
          content: "NAVIGASI EDISI",
          color: accentColor,
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("title"),
          type: "heading",
          x: 7,
          y: 12,
          w: 86,
          h: 9,
          content: "Daftar Isi Majalah",
          color: primaryColor,
          fontSize: 24,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("toc-items"),
          type: "toc-list",
          x: 7,
          y: 23,
          w: 54,
          h: 68,
          content:
            (tocLines && tocLines.length > 0
              ? tocLines.join("\n")
              : "01 | Cover Depan\n02 | Salam Redaksi\n03 | Daftar Isi\n04 | Profil Sekolah\n05 | Berita Sekolah\n06 | Aktivitas Sekolah"),
          color: "#1E293B",
          fontSize: 10,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("toc-photo"),
          type: "image",
          x: 64,
          y: 23,
          w: 29,
          h: 36,
          content: "",
          imageUrl: DEMO_IMAGES.literacyActivity,
          caption: "Suasana pojok literasi perpustakaan sekolah.",
        },
        {
          id: uid("toc-note"),
          type: "quote",
          x: 64,
          y: 63,
          w: 29,
          h: 26,
          content: `"Membaca adalah jendela dunia, menulis adalah jejak peradaban sekolah kita."`,
          color: primaryColor,
          bgColor: "#F8FAFC",
          fontSize: 11,
          fontFamily: "display",
          align: "left",
        },
      ];

    case "cover-back":
      return [
        {
          id: uid("back-bg"),
          type: "ornament",
          x: 0,
          y: 0,
          w: 100,
          h: 100,
          content: "",
          bgColor: primaryColor,
          shapeStyle: "box",
        },
        {
          id: uid("back-img"),
          type: "image",
          x: 8,
          y: 9,
          w: 84,
          h: 44,
          content: "",
          imageUrl: DEMO_IMAGES.campusAerial,
          caption: `Kampus ${schoolName}`,
        },
        {
          id: uid("back-title"),
          type: "heading",
          x: 8,
          y: 57,
          w: 84,
          h: 10,
          content: schoolName,
          color: "#FFFFFF",
          fontSize: 22,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("back-info"),
          type: "text",
          x: 8,
          y: 67,
          w: 58,
          h: 24,
          content:
            `${edition.schoolAddress || "Jl. Pendidikan Cendekia No. 12, Nusantara"}\n` +
            `Majalah: ${magazineName} · ${edition.editionNumber || "Edisi 01"}\n` +
            `Tahun Pelajaran: ${edition.academicYear || "2025/2026"}\n` +
            `Media Sosial: @${schoolName.toLowerCase().replace(/[^a-z0-9]/g, "")}.official`,
          color: "#E2E8F0",
          fontSize: 10,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("qr"),
          type: "qr-block",
          x: 70,
          y: 66,
          w: 22,
          h: 24,
          content: `https://sekolah.edu/${edition.shareSlug || "edisi-digital"}`,
          caption: "Pindai QR Edisi Digital",
          color: "#0F172A",
          bgColor: "#FFFFFF",
        },
      ];

    case "full-image":
      return [
        {
          id: uid("full-img"),
          type: "image",
          x: 6,
          y: 9,
          w: 88,
          h: 72,
          content: "",
          imageUrl: DEMO_IMAGES.campusAerial,
          caption: `Dokumentasi utama rubrik ${rubrikTitle}`,
        },
        {
          id: uid("cap"),
          type: "heading",
          x: 6,
          y: 83,
          w: 88,
          h: 8,
          content: `${rubrikTitle}: Merekam Jejak Kebersamaan`,
          color: primaryColor,
          fontSize: 15,
          fontFamily: "display",
          align: "left",
        },
      ];

    case "grid-photo":
    case "gallery":
      return [
        {
          id: uid("kicker"),
          type: "subheading",
          x: 7,
          y: 8,
          w: 86,
          h: 4,
          content: rubrikTitle,
          color: accentColor,
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("h1"),
          type: "heading",
          x: 7,
          y: 12,
          w: 86,
          h: 8,
          content: `Lensa Kegiatan ${schoolName}`,
          color: primaryColor,
          fontSize: 20,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("img1"),
          type: "image",
          x: 7,
          y: 22,
          w: 41,
          h: 30,
          content: "",
          imageUrl: DEMO_IMAGES.literacyActivity,
          caption: "Kegiatan literasi pagi bersama di perpustakaan.",
        },
        {
          id: uid("img2"),
          type: "image",
          x: 52,
          y: 22,
          w: 41,
          h: 30,
          content: "",
          imageUrl: DEMO_IMAGES.scienceAchievement,
          caption: "Pameran proyek sains dan robotika siswa.",
        },
        {
          id: uid("img3"),
          type: "image",
          x: 7,
          y: 57,
          w: 41,
          h: 30,
          content: "",
          imageUrl: DEMO_IMAGES.studentArtwork,
          caption: "Karya lukis dan kriya budaya kelas seni.",
        },
        {
          id: uid("img4"),
          type: "image",
          x: 52,
          y: 57,
          w: 41,
          h: 30,
          content: "",
          imageUrl: DEMO_IMAGES.campusAerial,
          caption: "Suasana asri halaman upacara sekolah.",
        },
      ];

    case "student-work":
      return [
        {
          id: uid("kicker"),
          type: "subheading",
          x: 7,
          y: 8,
          w: 86,
          h: 4,
          content: rubrikTitle,
          color: accentColor,
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("h1"),
          type: "heading",
          x: 7,
          y: 12,
          w: 86,
          h: 9,
          content: "Galeri Sastra & Imajinasi Peserta Didik",
          color: primaryColor,
          fontSize: 21,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("art"),
          type: "image",
          x: 7,
          y: 23,
          w: 86,
          h: 30,
          content: "",
          imageUrl: DEMO_IMAGES.studentArtwork,
          caption: "Karya lukis cat air dan motif batik kreasi siswa.",
        },
        {
          id: uid("poem"),
          type: "quote",
          x: 7,
          y: 57,
          w: 41,
          h: 33,
          content:
            "Puisi: Embun di Halaman Sekolah\n\n" +
            "Di bawah rindang beringin pagi,\n" +
            "buku terbuka menyambut mimpi.\n" +
            "Tinta kami menulis harapan,\n" +
            "untuk esok yang lebih gemilang.",
          color: primaryColor,
          bgColor: "#F8FAFC",
          fontSize: 11,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("story"),
          type: "text",
          x: 52,
          y: 57,
          w: 41,
          h: 33,
          content:
            "Cerpen Mini: Proyek Panel Surya Pertama Kami\n\n" +
            "Pagi itu kelompok kerja ilmiah berkumpul di selasar laboratorium. Meski percobaan pertama sempat gagal menyalakan pompa mini, kerja sama tim membuat kami menemukan sambungan kabel yang tepat.",
          color: "#1E293B",
          fontSize: 10,
          fontFamily: "sans",
          align: "justify",
          columns: 1,
        },
      ];

    case "three-col":
      return [
        {
          id: uid("kicker"),
          type: "subheading",
          x: 7,
          y: 8,
          w: 86,
          h: 4,
          content: rubrikTitle,
          color: accentColor,
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("h1"),
          type: "heading",
          x: 7,
          y: 12,
          w: 86,
          h: 9,
          content: `Sajian Ringkas & Tips Praktis: ${rubrikTitle}`,
          color: primaryColor,
          fontSize: 20,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("col3"),
          type: "text",
          x: 7,
          y: 24,
          w: 86,
          h: 66,
          content:
            "1. Kebiasaan Membaca 15 Menit\nMembaca buku nonpelajaran sebelum jam pertama membantu melatih fokus, memperkaya kosakata, dan menumbuhkan empati siswa.\n\n" +
            "2. Eksperimen Sains Ramah Lingkungan\nMemanfaatkan botol bekas sebagai sistem hidroponik sederhana mengajarkan konsep siklus air sekaligus kepedulian terhadap lingkungan sekolah.\n\n" +
            "3. Etika Digital Aman untuk Pelajar\nSelalu periksa kebenaran sumber berita sebelum membagikan informasi di grup kelas, dan jaga kesantunan berbahasa di ruang digital.",
          color: "#1E293B",
          fontSize: 10,
          fontFamily: "sans",
          align: "left",
          columns: 3,
        },
      ];

    case "infographic":
    case "timeline":
      return [
        {
          id: uid("kicker"),
          type: "subheading",
          x: 7,
          y: 8,
          w: 86,
          h: 4,
          content: rubrikTitle,
          color: accentColor,
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("h1"),
          type: "heading",
          x: 7,
          y: 12,
          w: 86,
          h: 9,
          content: layoutType === "timeline" ? "Kalender & Agenda Kegiatan Sekolah" : "Pilar Program Unggulan Sekolah",
          color: primaryColor,
          fontSize: 21,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("box1"),
          type: "fact-box",
          x: 7,
          y: 24,
          w: 41,
          h: 30,
          content: "Tahap 01 · Literasi & Numerasi\nGerakan membaca pagi, pojok baca kelas, serta klinik numerasi kreatif setiap hari Selasa dan Kamis.",
          color: "#0F172A",
          bgColor: "#F1F5F9",
          fontSize: 10,
        },
        {
          id: uid("box2"),
          type: "fact-box",
          x: 52,
          y: 24,
          w: 41,
          h: 30,
          content: "Tahap 02 · Sekolah Hijau & Sehat\nPemilahan sampah organik-anorganik, kebun apotek hidup, dan kantin sehat bebas plastik sekali pakai.",
          color: "#0F172A",
          bgColor: "#F1F5F9",
          fontSize: 10,
        },
        {
          id: uid("box3"),
          type: "fact-box",
          x: 7,
          y: 58,
          w: 41,
          h: 30,
          content: "Tahap 03 · Pengembangan Bakat\n14 ekstrakurikuler aktif mulai dari karya ilmiah remaja, jurnalistik, tari daerah, hingga pramuka.",
          color: "#0F172A",
          bgColor: "#F1F5F9",
          fontSize: 10,
        },
        {
          id: uid("box4"),
          type: "fact-box",
          x: 52,
          y: 58,
          w: 41,
          h: 30,
          content: "Tahap 04 · Informasi Pendaftaran & Kontak\nPenerimaan peserta didik baru dibuka secara terpadu melalui sekretariat sekolah dan portal resmi.",
          color: "#0F172A",
          bgColor: "#F1F5F9",
          fontSize: 10,
        },
      ];

    case "interview":
      return [
        {
          id: uid("kicker"),
          type: "subheading",
          x: 7,
          y: 8,
          w: 86,
          h: 4,
          content: rubrikTitle,
          color: accentColor,
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("h1"),
          type: "heading",
          x: 7,
          y: 12,
          w: 86,
          h: 9,
          content: "Bincang Hangat Warga Sekolah",
          color: primaryColor,
          fontSize: 22,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("q"),
          type: "quote",
          x: 7,
          y: 23,
          w: 86,
          h: 15,
          content: `"Lingkungan belajar yang suportif membuat siswa berani bertanya, mencoba hal baru, dan berkarya dengan percaya diri."`,
          color: primaryColor,
          bgColor: "#F8FAFC",
          fontSize: 13,
          fontFamily: "display",
          align: "center",
        },
        {
          id: uid("qa"),
          type: "text",
          x: 7,
          y: 41,
          w: 86,
          h: 49,
          content:
            "Redaksi: Apa pengalaman paling berkesan selama mengikuti kegiatan kreatif di sekolah semester ini?\n" +
            "Narasumber: Kami belajar bahwa setiap ide kecil bisa berkembang ketika guru memberi ruang diskusi dan teman-teman saling mendukung.\n\n" +
            "Redaksi: Apa harapan untuk edisi majalah dan program sekolah mendatang?\n" +
            "Narasumber: Semoga semakin banyak siswa, guru, orang tua, dan alumni yang menyumbangkan cerita inspiratif serta karya terbaiknya.",
          color: "#1E293B",
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
          columns: 2,
        },
      ];

    case "one-col":
      return [
        {
          id: uid("kicker"),
          type: "subheading",
          x: 7,
          y: 8,
          w: 86,
          h: 4,
          content: rubrikTitle,
          color: accentColor,
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("h1"),
          type: "heading",
          x: 7,
          y: 12,
          w: 86,
          h: 10,
          content: `Refleksi & Inspirasi: ${rubrikTitle}`,
          color: primaryColor,
          fontSize: 22,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("body"),
          type: "text",
          x: 7,
          y: 25,
          w: 86,
          h: 65,
          content:
            "Pendidikan bukan sekadar mengisi bejana pengetahuan, melainkan menyalakan api rasa ingin tahu, ketekunan, dan akhlak mulia.\n\n" +
            "Melalui kisah-kisah teladan, nilai kearifan lokal Nusantara, serta pembiasaan literasi yang hidup di lingkungan sekolah, setiap peserta didik diajak bertumbuh secara utuh.\n\n" +
            "Silakan sunting naskah halaman ini atau gunakan Penulis AI pada panel kanan untuk menyesuaikan cerita sesuai kebutuhan edisi sekolah Anda.",
          color: "#1E293B",
          fontSize: 11,
          fontFamily: "sans",
          align: "justify",
          columns: 1,
        },
      ];

    case "photo-article":
    case "two-col":
    default:
      return [
        {
          id: uid("kicker"),
          type: "subheading",
          x: 7,
          y: 8,
          w: 86,
          h: 4,
          content: rubrikTitle,
          color: accentColor,
          fontSize: 11,
          fontFamily: "sans",
          align: "left",
        },
        {
          id: uid("h1"),
          type: "heading",
          x: 7,
          y: 12,
          w: 86,
          h: 10,
          content: `Liputan Utama ${rubrikTitle}`,
          color: primaryColor,
          fontSize: 22,
          fontFamily: "display",
          align: "left",
        },
        {
          id: uid("img"),
          type: "image",
          x: 7,
          y: 24,
          w: 86,
          h: 32,
          content: "",
          imageUrl:
            rubrikTitle.includes("PRESTASI")
              ? DEMO_IMAGES.scienceAchievement
              : rubrikTitle.includes("PROFIL")
                ? DEMO_IMAGES.campusAerial
                : DEMO_IMAGES.literacyActivity,
          caption: `Dokumentasi kegiatan ${rubrikTitle} di ${schoolName}.`,
        },
        {
          id: uid("body"),
          type: "text",
          x: 7,
          y: 60,
          w: 86,
          h: 30,
          content:
            `${schoolName} terus menghadirkan ruang pembelajaran yang aktif, kolaboratif, dan bermakna. Melalui program pada rubrik ${rubrikTitle}, para guru dan peserta didik berkolaborasi merancang kegiatan yang menumbuhkan nalar kritis serta karakter positif.\n\n` +
            `Anda dapat mengklik blok teks ini untuk mengedit naskah secara langsung, mengganti foto dari Galeri Sekolah, atau meminta bantuan Penulis AI.`,
          color: "#1E293B",
          fontSize: 11,
          fontFamily: "sans",
          align: "justify",
          columns: 2,
        },
      ];
  }
}

export function buildDemoEditionBundle(ownerId: string, existingSchoolId?: string) {
  const schoolId = existingSchoolId || "smp-nusantara-cendekia";
  const magazineId = "mag-cakrawala-muda";
  const editionId = "ed-demo-16-kreativitas";

  const school: Omit<School, "createdAt" | "updatedAt"> = {
    id: schoolId,
    ownerId,
    name: "SMP Nusantara Cendekia",
    jenjang: "SMP/MTs",
    npsn: "20108845",
    address: "Jl. Taman Pendidikan No. 45, Yogyakarta",
    phone: "(0274) 551-890",
    email: "redaksi@smpnusantaracendekia.sch.id",
    website: "https://smpnusantaracendekia.sch.id",
    socialMedia: "@smpnusantaracendekia",
    principalName: "Drs. Hendra Wijaya, M.Pd.",
    logoUrl: DEMO_IMAGES.principalPortrait,
    tagline: "Kreativitas Sekolah dalam Setiap Lembaran",
    language: "id",
    isPublic: true,
  };

  const magazine: Omit<Magazine, "createdAt" | "updatedAt"> = {
    id: magazineId,
    schoolId,
    ownerId,
    title: "Majalah Cakrawala Muda",
    tagline: "Kreativitas Sekolah dalam Setiap Lembaran",
    logoUrl: DEMO_IMAGES.principalPortrait,
    defaultTemplateId: "tpl-elegant-school",
  };

  const edition: Omit<Edition, "createdAt" | "updatedAt"> = {
    id: editionId,
    magazineId,
    schoolId,
    ownerId,
    magazineName: "Cakrawala Muda",
    schoolName: school.name,
    schoolAddress: school.address,
    schoolLogoUrl: DEMO_IMAGES.principalPortrait,
    jenjang: "SMP/MTs",
    academicYear: "2025/2026",
    editionNumber: "Edisi 01 / Vol. IV",
    publishMonthYear: "Desember 2026",
    mainTheme: "Sekolahku, Kreativitas dan Prestasi",
    themeCategory: "Majalah Prestasi Sekolah",
    tagline: "Kreativitas Sekolah dalam Setiap Lembaran",
    principalName: "Drs. Hendra Wijaya, M.Pd.",
    publisherInCharge: "Dra. Ratna Sari Dewi (Waka Kesiswaan)",
    editorialTeamSummary: "Tim Jurnalis Muda OSIS, Pembina Literasi, dan Dewan Guru",
    pageCount: 16,
    paperSize: "A4",
    orientation: "portrait",
    colorMode: "color",
    marginMm: 15,
    bleedMm: 3,
    safeAreaMm: 10,
    autoPageNumber: true,
    showHeaderFooter: true,
    includeFrontBackCover: true,
    templateStyle: "elegant-school",
    language: "id",
    status: "published",
    coverImageUrl: DEMO_IMAGES.coverHero,
    shareSlug: "cakrawala-muda-edisi-01",
    isDemo: true,
  };

  const demoRubriks = DEFAULT_RUBRIK_CATALOG; // exact 16 sections, 1 page each = 16 pages!
  const sections: Omit<Section, "createdAt" | "updatedAt">[] = demoRubriks.map((r, idx) => ({
    id: `sec-demo-${idx + 1}`,
    editionId,
    schoolId,
    ownerId,
    title: r.title,
    rubrikType: r.rubrikType,
    description: r.description,
    orderIndex: idx,
    startPage: idx + 1,
    pageSpan: 1,
    accentColor: r.accentColor,
    status: "published",
  }));

  const tocLines = sections.map(
    (s) => `${String(s.startPage || 1).padStart(2, "0")} | ${s.title}`
  );

  const customTitles: Record<number, { heading: string; body: string; image?: string; caption?: string }> = {
    4: {
      heading: "Jejak Langkah SMP Nusantara Cendekia Menuju Sekolah Berkarakter",
      body:
        "Didirikan pada tahun 1998, SMP Nusantara Cendekia berkomitmen memadukan keunggulan akademik, literasi budaya, dan kepedulian lingkungan. Berdiri di atas lahan hijau seluas 1,2 hektar, sekolah ini dilengkapi perpustakaan digital, laboratorium IPA terpadu, studio seni budaya, dan taman edukasi.\n\n" +
        "Visi Sekolah: Terwujudnya generasi pembelajar sepanjang hayat yang berakhlak mulia, kreatif, tangguh, dan berwawasan global berbasis kearifan lokal.",
      image: DEMO_IMAGES.campusAerial,
      caption: "Halaman utama SMP Nusantara Cendekia saat upacara pagi.",
    },
    5: {
      heading: "Semarak Pekan Literasi & Kunjungan Komunitas Penulis Muda",
      body:
        "Selama lima hari berturut-turut, halaman perpustakaan menjadi pusat diskusi buku, lokakarya penulisan esai, dan pameran resensi karya siswa kelas VII hingga IX.\n\n" +
        "Selain peluncuran buletin kelas, sekolah menandatangani kerja sama pengayaan koleksi bacaan bersama Perpustakaan Daerah guna memperluas akses buku bermutu bagi 640 peserta didik.",
      image: DEMO_IMAGES.literacyActivity,
      caption: "Siswa berdiskusi dan menyusun naskah majalah dinding bersama pembina.",
    },
    9: {
      heading: "Pembelajaran Berbasis Proyek: Menghidupkan Nalar Kritis di Kelas",
      body:
        "Oleh: Siti Nurhaliza, S.Pd., M.Pd. (Guru IPA)\n\n" +
        "Ketika peserta didik diberi kesempatan merancang solusi atas masalah nyata di sekitar sekolah—seperti penyiraman tanaman otomatis berbasis panel surya mini—konsep fisika dan biologi tidak lagi terasa abstrak.\n\n" +
        "Guru berperan sebagai fasilitator pertanyaan pemantik, sementara siswa belajar menguji hipotesis, mencatat data secara jujur, dan mempresentasikan temuan dengan percaya diri.",
      image: DEMO_IMAGES.scienceAchievement,
      caption: "Pendampingan praktik baik proyek sains terpadu siswa.",
    },
    10: {
      heading: "Juara 1 Inovasi Sains & Robotika Tingkat Nasional 2026",
      body:
        "Tim Karya Ilmiah Remaja SMP Nusantara Cendekia berhasil meraih Juara 1 pada ajang pameran inovasi pelajar berkat prototipe 'Smart Garden Oto-Robotik Tenaga Surya'.\n\n" +
        "Alat ini mampu memantau kelembapan tanah secara otomatis dan mengatur penyiraman hemat energi menggunakan panel surya daur ulang.",
      image: DEMO_IMAGES.scienceAchievement,
      caption: "Bima Pratama dan Sari Rahmawati memamerkan prototipe Smart Garden.",
    },
    13: {
      heading: "Merawat Kejujuran dan Semangat Gotong Royong di Era Digital",
      body:
        "Ilmu tanpa adab bagaikan pelita tanpa minyak. Dalam tradisi pendidikan Nusantara, kepandaian selalu berjalan beriringan dengan kerendahan hati dan kepedulian kepada sesama.\n\n" +
        "Mari biasakan mengucapkan terima kasih, meminta izin saat mengutip karya teman, dan menjaga kehormatan diri baik di ruang kelas maupun di media sosial.",
    },
  };

  const pages: Omit<MagazinePage, "createdAt" | "updatedAt">[] = sections.map((sec, idx) => {
    const pageNumber = idx + 1;
    const preset = demoRubriks[idx];
    const blocks = createBlocksForLayout({
      layoutType: preset.suggestedLayout,
      pageNumber,
      rubrikTitle: sec.title,
      edition,
      accentColor: preset.accentColor,
      primaryColor: "#1C1917",
      tocLines,
    });

    const custom = customTitles[pageNumber];
    if (custom) {
      const hBlock = blocks.find((b) => b.type === "heading");
      if (hBlock) hBlock.content = custom.heading;
      const tBlock = blocks.find((b) => b.type === "text");
      if (tBlock) tBlock.content = custom.body;
      const iBlock = blocks.find((b) => b.type === "image");
      if (iBlock && custom.image) {
        iBlock.imageUrl = custom.image;
        if (custom.caption) iBlock.caption = custom.caption;
      }
    }

    return {
      id: `pg-demo-${String(pageNumber).padStart(2, "0")}`,
      editionId,
      sectionId: sec.id,
      schoolId,
      ownerId,
      pageNumber,
      rubrikTitle: sec.title,
      layoutType: preset.suggestedLayout,
      backgroundColor: pageNumber === 16 ? "#1C1917" : "#FBF9F5",
      accentColor: preset.accentColor,
      fontHeading: "Fraunces",
      fontBody: "Plus Jakarta Sans",
      columnsCount: preset.suggestedLayout === "three-col" ? 3 : 2,
      showPageNumber: pageNumber !== 1 && pageNumber !== 16,
      headerText: `${edition.magazineName} · ${sec.title}`,
      footerText: `${school.name} · ${edition.editionNumber}`,
      blocks,
      status: "published",
    };
  });

  const articles: Omit<Article, "createdAt" | "updatedAt">[] = [
    {
      id: "art-demo-1",
      editionId,
      sectionId: "sec-demo-5",
      schoolId,
      ownerId,
      title: "Semarak Pekan Literasi & Kunjungan Komunitas Penulis Muda",
      subtitle: "Ratusan siswa ikuti lokakarya jurnalistik dan bedah buku di perpustakaan sekolah.",
      rubrik: "BERITA SEKOLAH",
      authorName: "Raka Pratama (Tim Redaksi)",
      authorRole: "Penulis",
      style: "Jurnalistik",
      summary: "Pekan Literasi menghadirkan lokakarya penulisan esai serta pengayaan koleksi bacaan sekolah.",
      content: customTitles[5].body,
      imageUrl: DEMO_IMAGES.literacyActivity,
      imageCaption: customTitles[5].caption,
      factCheckPending: false,
      status: "published",
    },
    {
      id: "art-demo-2",
      editionId,
      sectionId: "sec-demo-9",
      schoolId,
      ownerId,
      title: "Pembelajaran Berbasis Proyek: Menghidupkan Nalar Kritis di Kelas",
      subtitle: "Praktik baik pengajaran IPA terpadu melalui proyek energi terbarukan siswa.",
      rubrik: "KARYA GURU",
      authorName: "Siti Nurhaliza, S.Pd., M.Pd.",
      authorRole: "Kontributor Guru",
      style: "Edukatif",
      summary: "Pendekatan berbasis proyek mendorong kolaborasi dan kejujuran ilmiah siswa.",
      content: customTitles[9].body,
      imageUrl: DEMO_IMAGES.scienceAchievement,
      imageCaption: customTitles[9].caption,
      factCheckPending: false,
      status: "published",
    },
    {
      id: "art-demo-3",
      editionId,
      sectionId: "sec-demo-10",
      schoolId,
      ownerId,
      title: "Juara 1 Inovasi Sains & Robotika Tingkat Nasional 2026",
      subtitle: "Prototipe Smart Garden bertenaga surya mengharumkan nama sekolah.",
      rubrik: "PRESTASI DAN PENGHARGAAN",
      authorName: "Dewi Anggraini",
      authorRole: "Editor",
      style: "Inspiratif",
      summary: "Tim KIR merancang sistem penyiraman otomatis hemat energi dari bahan ramah lingkungan.",
      content: customTitles[10].body,
      imageUrl: DEMO_IMAGES.scienceAchievement,
      imageCaption: customTitles[10].caption,
      factCheckPending: false,
      status: "published",
    },
  ];

  const contributions: Omit<Contribution, "createdAt" | "updatedAt">[] = [
    {
      id: "ctr-demo-1",
      schoolId,
      ownerId,
      contributorType: "peserta_didik",
      contributorName: "Nadia Kusuma",
      classOrSubject: "Kelas VIII-B",
      category: "Puisi",
      title: "Embun di Halaman Sekolah",
      content:
        "Di bawah rindang beringin pagi,\nbuku terbuka menyambut mimpi.\nTinta kami menulis harapan,\nuntuk esok yang lebih gemilang.",
      mediaUrl: DEMO_IMAGES.studentArtwork,
      editionId,
      status: "published",
    },
    {
      id: "ctr-demo-2",
      schoolId,
      ownerId,
      contributorType: "guru",
      contributorName: "Siti Nurhaliza, S.Pd., M.Pd.",
      classOrSubject: "Guru IPA",
      category: "Praktik Baik Pembelajaran",
      title: "Proyek Panel Surya Mini di Kelas VIII",
      content: customTitles[9].body,
      mediaUrl: DEMO_IMAGES.scienceAchievement,
      editionId,
      status: "published",
    },
  ];

  const media: Omit<MediaItem, "createdAt" | "updatedAt">[] = [
    {
      id: "med-demo-1",
      schoolId,
      ownerId,
      title: "Sampul Siswa Proyek Eko-Sains",
      category: "Sampul & Kegiatan",
      mediaType: "photo",
      url: DEMO_IMAGES.coverHero,
      caption: "Siswa berkolaborasi merangkai terrarium bertenaga surya di halaman sekolah.",
      photographer: "Ekskul Fotografi Sekolah",
      width: 1200,
      height: 1600,
      qualityScore: "high",
      isAiGenerated: false,
    },
    {
      id: "med-demo-2",
      schoolId,
      ownerId,
      title: "Potret Kepala Sekolah di Perpustakaan",
      category: "Profil & Pimpinan",
      mediaType: "photo",
      url: DEMO_IMAGES.principalPortrait,
      caption: "Drs. Hendra Wijaya, M.Pd., Kepala SMP Nusantara Cendekia.",
      photographer: "Humas Sekolah",
      width: 1024,
      height: 1024,
      qualityScore: "high",
      isAiGenerated: false,
    },
    {
      id: "med-demo-3",
      schoolId,
      ownerId,
      title: "Diskusi Literasi Perpustakaan",
      category: "Literasi & KBM",
      mediaType: "photo",
      url: DEMO_IMAGES.literacyActivity,
      caption: "Kegiatan membaca dan menyusun resensi buku bersama tim literasi.",
      photographer: "Tim Redaksi Siswa",
      width: 1400,
      height: 1050,
      qualityScore: "high",
      isAiGenerated: false,
    },
    {
      id: "med-demo-4",
      schoolId,
      ownerId,
      title: "Karya Lukis & Kriya Siswa",
      category: "Karya Peserta Didik",
      mediaType: "illustration",
      url: DEMO_IMAGES.studentArtwork,
      caption: "Koleksi lukisan cat air pemandangan Nusantara dan motif batik siswa.",
      photographer: "Sanggar Seni Sekolah",
      width: 1400,
      height: 1050,
      qualityScore: "high",
      isAiGenerated: false,
    },
    {
      id: "med-demo-5",
      schoolId,
      ownerId,
      title: "Juara Inovasi Smart Garden",
      category: "Prestasi",
      mediaType: "photo",
      url: DEMO_IMAGES.scienceAchievement,
      caption: "Presentasi prototipe Smart Garden bertenaga surya di pameran sains.",
      photographer: "Pembina KIR",
      width: 1400,
      height: 1050,
      qualityScore: "high",
      isAiGenerated: false,
    },
    {
      id: "med-demo-6",
      schoolId,
      ownerId,
      title: "Kampus Hijau Sekolah",
      category: "Fasilitas Sekolah",
      mediaType: "photo",
      url: DEMO_IMAGES.campusAerial,
      caption: "Panorama halaman upacara dan gedung kelas SMP Nusantara Cendekia.",
      photographer: "Humas Sekolah",
      width: 1600,
      height: 900,
      qualityScore: "high",
      isAiGenerated: false,
    },
  ];

  const teamMembers: Omit<EditorialTeamMember, "createdAt" | "updatedAt">[] = [
    {
      id: `${schoolId}_${ownerId}`,
      schoolId,
      ownerId,
      memberUid: ownerId,
      memberName: "Pengelola Utama Redaksi",
      role: "admin_sekolah",
      division: "Penanggung Jawab Penerbitan",
      status: "active",
    },
    {
      id: `${schoolId}_redaktur`,
      schoolId,
      ownerId,
      memberName: "Dewi Anggraini, S.Pd.",
      role: "pemimpin_redaksi",
      division: "Pimpinan Redaksi & Kurasi",
      status: "active",
    },
    {
      id: `${schoolId}_editor`,
      schoolId,
      ownerId,
      memberName: "Budi Santoso, M.Pd.",
      role: "editor",
      division: "Penyuntingan Bahasa & Tata Letak",
      status: "active",
    },
    {
      id: `${schoolId}_siswa1`,
      schoolId,
      ownerId,
      memberName: "Raka Pratama (VIII-A)",
      role: "kontributor_peserta_didik",
      division: "Jurnalis Muda OSIS",
      status: "active",
    },
  ];

  return {
    school,
    magazine,
    edition,
    sections,
    pages,
    articles,
    contributions,
    media,
    teamMembers,
  };
}
