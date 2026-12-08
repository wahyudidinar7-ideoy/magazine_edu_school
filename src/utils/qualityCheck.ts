import { Edition, MagazinePage, MediaItem, Section } from "../types/magazine";

export interface QualityIssue {
  id: string;
  severity: "error" | "warning" | "info";
  category: "Halaman Kosong" | "Teks Terpotong" | "Gambar Pecah" | "Konsistensi Desain" | "Kelengkapan Rubrik";
  pageNumber?: number;
  message: string;
}

export function runEditionQualityCheck(params: {
  edition: Edition;
  pages: MagazinePage[];
  sections: Section[];
  media: MediaItem[];
}): QualityIssue[] {
  const { edition, pages, sections, media } = params;
  const issues: QualityIssue[] = [];

  // 1. Pemeriksaan halaman kosong & teks terpotong & gambar pecah
  pages.forEach((page) => {
    const visibleBlocks = page.blocks.filter((b) => b.type !== "ornament");
    if (visibleBlocks.length === 0) {
      issues.push({
        id: `empty-${page.id}`,
        severity: "error",
        category: "Halaman Kosong",
        pageNumber: page.pageNumber,
        message: `Halaman ${page.pageNumber} (${page.rubrikTitle || "Tanpa Rubrik"}) belum memiliki konten teks atau gambar.`,
      });
    }

    page.blocks.forEach((block) => {
      if (block.type === "text" || block.type === "quote" || block.type === "fact-box") {
        // Estimate capacity roughly based on box area
        const area = block.w * block.h;
        const estimatedCharLimit = Math.max(180, Math.round(area * 0.48));
        if (block.content.length > estimatedCharLimit) {
          issues.push({
            id: `overflow-${page.id}-${block.id}`,
            severity: "warning",
            category: "Teks Terpotong",
            pageNumber: page.pageNumber,
            message: `Halaman ${page.pageNumber}: teks pada kotak "${block.content.slice(0, 28)}..." berpotensi terpotong (${block.content.length} karakter, saran <= ${estimatedCharLimit}).`,
          });
        }
        if (block.content.includes("[PERLU VERIFIKASI EDITOR")) {
          issues.push({
            id: `fact-${page.id}-${block.id}`,
            severity: "error",
            category: "Kelengkapan Rubrik",
            pageNumber: page.pageNumber,
            message: `Halaman ${page.pageNumber}: masih terdapat penanda [PERLU VERIFIKASI EDITOR] yang harus diisi data asli.`,
          });
        }
      }

      if (block.type === "image") {
        if (!block.imageUrl) {
          issues.push({
            id: `noimg-${page.id}-${block.id}`,
            severity: "warning",
            category: "Gambar Pecah",
            pageNumber: page.pageNumber,
            message: `Halaman ${page.pageNumber}: slot foto belum terisi gambar.`,
          });
        } else {
          const matched = media.find((m) => m.url === block.imageUrl);
          if (matched && matched.qualityScore === "low") {
            issues.push({
              id: `lowres-${page.id}-${block.id}`,
              severity: "warning",
              category: "Gambar Pecah",
              pageNumber: page.pageNumber,
              message: `Halaman ${page.pageNumber}: foto "${matched.title}" beresolusi rendah dan berisiko pecah saat dicetak.`,
            });
          }
        }
      }
    });
  });

  // 2. Pemeriksaan konsistensi desain
  const fontSet = new Set(pages.map((p) => p.fontHeading || "Fraunces"));
  if (fontSet.size > 2) {
    issues.push({
      id: "consistency-font",
      severity: "warning",
      category: "Konsistensi Desain",
      message: `Terdapat ${fontSet.size} jenis font judul berbeda dalam satu edisi. Disarankan maksimal 1–2 font agar desain konsisten.`,
    });
  }

  // 3. Pemeriksaan kelengkapan rubrik inti
  const sectionTitles = sections.map((s) => s.title.toUpperCase());
  const requiredCore = ["COVER DEPAN", "SALAM REDAKSI", "DAFTAR ISI"];
  if (edition.includeFrontBackCover !== false) {
    requiredCore.push("COVER BELAKANG");
  }
  requiredCore.forEach((req) => {
    if (!sectionTitles.some((t) => t.includes(req))) {
      issues.push({
        id: `missing-rubrik-${req}`,
        severity: "warning",
        category: "Kelengkapan Rubrik",
        message: `Rubrik inti "${req}" belum tercantum dalam susunan edisi ini.`,
      });
    }
  });

  if (pages.length !== edition.pageCount) {
    issues.push({
      id: "page-count-mismatch",
      severity: "info",
      category: "Kelengkapan Rubrik",
      message: `Target edisi adalah ${edition.pageCount} halaman, saat ini tersedia ${pages.length} halaman.`,
    });
  }

  return issues;
}
