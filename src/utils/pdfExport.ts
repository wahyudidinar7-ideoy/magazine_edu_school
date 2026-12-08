import { toJpeg, toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { Edition } from "../types/magazine";

export function getPaperDimensionsMm(edition: Partial<Edition>): { width: number; height: number } {
  const size = edition.paperSize || "A4";
  let w = 210;
  let h = 297;
  if (size === "A5") {
    w = 148;
    h = 210;
  } else if (size === "B5") {
    w = 176;
    h = 250;
  } else if (size === "Custom") {
    w = edition.customWidthMm || 210;
    h = edition.customHeightMm || 297;
  }
  if (edition.orientation === "landscape") {
    return { width: h, height: w };
  }
  return { width: w, height: h };
}

export async function exportMagazinePagesToPdf(params: {
  pageElements: HTMLElement[];
  edition: Edition;
  mode: "print" | "digital";
  onProgress?: (current: number, total: number) => void;
}) {
  const { pageElements, edition, mode, onProgress } = params;
  if (pageElements.length === 0) {
    throw new Error("Tidak ada halaman yang siap diekspor.");
  }

  const dims = getPaperDimensionsMm(edition);
  const orientation = dims.width > dims.height ? "landscape" : "portrait";
  const pdf = new jsPDF({
    orientation,
    unit: "mm",
    format: [dims.width, dims.height],
    compress: mode === "digital",
  });

  const pixelRatio = mode === "print" ? 2.2 : 1.3;

  for (let i = 0; i < pageElements.length; i++) {
    onProgress?.(i + 1, pageElements.length);
    const el = pageElements[i];
    const dataUrl =
      mode === "print"
        ? await toPng(el, { pixelRatio, cacheBust: true })
        : await toJpeg(el, { pixelRatio, quality: 0.86, cacheBust: true });

    if (i > 0) {
      pdf.addPage([dims.width, dims.height], orientation);
    }

    const format = mode === "print" ? "PNG" : "JPEG";
    pdf.addImage(dataUrl, format, 0, 0, dims.width, dims.height, undefined, mode === "digital" ? "FAST" : "NONE");
  }

  const safeSlug = (edition.magazineName || "majalah-sekolah")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const suffix = mode === "print" ? "cetak-hq" : "digital";
  pdf.save(`${safeSlug}-${suffix}.pdf`);
}

export async function exportSinglePageAsImage(params: {
  element: HTMLElement;
  filename: string;
}) {
  const dataUrl = await toPng(params.element, { pixelRatio: 2, cacheBust: true });
  const link = document.createElement("a");
  link.download = `${params.filename}.png`;
  link.href = dataUrl;
  link.click();
}
