import React, { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, PenTool, Printer } from "lucide-react";
import { Edition, MagazinePage, WORKFLOW_STATUS_LABELS } from "../types/magazine";
import { exportMagazinePagesToPdf } from "../utils/pdfExport";
import { PageCanvas } from "./PageCanvas";

interface DigitalLibraryViewProps {
  editions: Edition[];
  pages: MagazinePage[];
  selectedEditionId: string | null;
  isAuthenticated?: boolean;
  onSelectEdition: (editionId: string) => void;
  onOpenEditor?: (editionId: string, pageId?: string) => void;
  onCopyShareLink?: (edition: Edition) => void;
}

export const DigitalLibraryView: React.FC<DigitalLibraryViewProps> = ({
  editions,
  pages,
  selectedEditionId,
  isAuthenticated = false,
  onSelectEdition,
  onOpenEditor,
}) => {
  const activeEdition = useMemo(
    () => editions.find((e) => e.id === selectedEditionId) || editions[0] || null,
    [editions, selectedEditionId]
  );

  const editionPages = useMemo(
    () =>
      pages
        .filter((p) => p.editionId === activeEdition?.id)
        .sort((a, b) => a.pageNumber - b.pageNumber),
    [pages, activeEdition]
  );

  const [pageIdx, setPageIdx] = useState(0);
  const [spreadMode, setSpreadMode] = useState<"single" | "spread">("spread");
  const [showPrintGuides, setShowPrintGuides] = useState(false);
  const [zoom, setZoom] = useState(0.72);
  const [exporting, setExporting] = useState<string | null>(null);
  const exportRefs = useRef<Record<string, HTMLDivElement | null>>({});

  if (!activeEdition) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <h2 className="text-xl font-semibold text-slate-900">Pratinjau Cetak & Flipbook</h2>
        <p className="text-sm text-slate-600 mt-2">
          Belum ada proyek majalah yang tersedia untuk diproofing.
        </p>
      </div>
    );
  }

  const safeIdx = Math.min(pageIdx, Math.max(0, editionPages.length - 1));
  const leftPage = editionPages[safeIdx] || null;
  const rightPage =
    spreadMode === "spread" && safeIdx + 1 < editionPages.length
      ? editionPages[safeIdx + 1]
      : null;

  const handleDownloadPdf = async (mode: "print" | "digital") => {
    const els = editionPages
      .map((p) => exportRefs.current[p.id])
      .filter((el): el is HTMLDivElement => Boolean(el));
    if (els.length === 0) return;
    setExporting(mode === "print" ? "Menyiapkan PDF Cetak HQ..." : "Menyiapkan PDF Ringan...");
    try {
      await exportMagazinePagesToPdf({
        pageElements: els,
        edition: activeEdition,
        mode,
      });
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeEdition.id}
            onChange={(e) => {
              onSelectEdition(e.target.value);
              setPageIdx(0);
            }}
            className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50"
          >
            {editions.map((ed) => (
              <option key={ed.id} value={ed.id}>
                {ed.magazineName} — {ed.mainTheme}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-500 tabular-nums">
            {activeEdition.paperSize || "A4"} ({activeEdition.orientation || "portrait"}) · Bleed{" "}
            {activeEdition.bleedMm ?? 3}mm · {activeEdition.pageCount} halaman ·{" "}
            {WORKFLOW_STATUS_LABELS[activeEdition.status]}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSpreadMode("single")}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                spreadMode === "single" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              1 Halaman
            </button>
            <button
              type="button"
              onClick={() => setSpreadMode("spread")}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                spreadMode === "spread" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              Spread Buku
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowPrintGuides((g) => !g)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${
              showPrintGuides ? "border-sky-600 text-sky-700 bg-sky-50" : "border-slate-200 text-slate-600"
            }`}
          >
            Margin & Bleed
          </button>

          <select
            value={String(zoom)}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="px-2 py-1.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
          >
            <option value="0.55">55%</option>
            <option value="0.72">72%</option>
            <option value="0.95">95%</option>
          </select>

          <button
            type="button"
            disabled={Boolean(exporting)}
            onClick={() => void handleDownloadPdf("print")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {exporting || "PDF Siap Cetak"}
          </button>

          <button
            type="button"
            disabled={Boolean(exporting)}
            onClick={() => void handleDownloadPdf("digital")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            PDF Ringan
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak
          </button>

          {isAuthenticated && onOpenEditor && (
            <button
              type="button"
              onClick={() => onOpenEditor(activeEdition.id, leftPage?.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              <PenTool className="w-3.5 h-3.5" />
              Sunting Halaman
            </button>
          )}
        </div>
      </div>

      {/* Reader / Proofing Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 items-start no-print">
        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5 max-h-[680px] overflow-y-auto">
          <p className="text-xs font-semibold text-slate-900 px-2 pb-2 border-b border-slate-200">
            Daftar Halaman ({editionPages.length})
          </p>
          {editionPages.map((pg, idx) => (
            <button
              key={pg.id}
              type="button"
              onClick={() => setPageIdx(idx)}
              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 ${
                safeIdx === idx
                  ? "bg-slate-900 text-white font-medium"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="truncate">{pg.rubrikTitle || `Halaman ${pg.pageNumber}`}</span>
              <span className="font-mono tabular-nums text-[11px] opacity-75 shrink-0">
                {pg.pageNumber}
              </span>
            </button>
          ))}
        </div>

        <div className="bg-slate-200/70 border border-slate-200 rounded-xl p-6 flex flex-col items-center gap-4 min-h-[680px]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setPageIdx((i) => Math.max(0, i - (spreadMode === "spread" ? 2 : 1)))}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 disabled:opacity-40 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-700">
              Halaman {leftPage?.pageNumber || 1}
              {rightPage ? `–${rightPage.pageNumber}` : ""} dari {editionPages.length}
            </span>
            <button
              type="button"
              disabled={safeIdx >= editionPages.length - 1}
              onClick={() =>
                setPageIdx((i) =>
                  Math.min(editionPages.length - 1, i + (spreadMode === "spread" ? 2 : 1))
                )
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 disabled:opacity-40 whitespace-nowrap"
            >
              Berikutnya
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-2 overflow-auto max-w-full py-2">
            {leftPage && (
              <PageCanvas
                page={leftPage}
                edition={activeEdition}
                scale={zoom}
                showGuides={showPrintGuides}
              />
            )}
            {rightPage && (
              <PageCanvas
                page={rightPage}
                edition={activeEdition}
                scale={zoom}
                showGuides={showPrintGuides}
              />
            )}
          </div>
        </div>
      </div>

      {/* Offscreen Print & PDF Export Stack */}
      <div className="fixed -left-[99999px] top-0 pointer-events-none opacity-0 print:static print:opacity-100 print:pointer-events-auto">
        {editionPages.map((pg) => (
          <div key={`lib-exp-${pg.id}`} className="print-only-page">
            <PageCanvas
              page={pg}
              edition={activeEdition}
              scale={1}
              canvasRef={(el) => {
                exportRefs.current[pg.id] = el;
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
