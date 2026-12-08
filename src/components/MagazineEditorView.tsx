import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileCheck2,
  ListOrdered,
  Plus,
  Printer,
  Save,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  createBlocksForLayout,
  DEMO_IMAGES,
  getTemplateByStyleKey,
  LAYOUT_OPTIONS,
} from "../data/presets";
import {
  BlockType,
  Edition,
  EditionStatus,
  MagazinePage,
  MediaItem,
  PageBlock,
  PageLayoutType,
  Section,
  WORKFLOW_STATUS_LABELS,
} from "../types/magazine";
import { exportMagazinePagesToPdf, exportSinglePageAsImage } from "../utils/pdfExport";
import { QualityIssue, runEditionQualityCheck } from "../utils/qualityCheck";
import { PageCanvas } from "./PageCanvas";

interface MagazineEditorViewProps {
  editions: Edition[];
  activeEditionId: string | null;
  onSelectEdition: (editionId: string) => void;
  pages: MagazinePage[];
  sections: Section[];
  media: MediaItem[];
  onSavePage: (page: MagazinePage, isNew?: boolean) => Promise<void>;
  onDeletePage: (pageId: string) => Promise<void>;
  onTransitionStatus: (edition: Edition, toStatus: EditionStatus, notes: string) => Promise<void>;
  onShareLink: (edition: Edition) => void;
}

export const MagazineEditorView: React.FC<MagazineEditorViewProps> = ({
  editions,
  activeEditionId,
  onSelectEdition,
  pages,
  sections,
  media,
  onSavePage,
  onDeletePage,
  onTransitionStatus,
  onShareLink,
}) => {
  const activeEdition = useMemo(
    () => editions.find((e) => e.id === activeEditionId) || editions[0] || null,
    [editions, activeEditionId]
  );

  const editionPages = useMemo(
    () =>
      pages
        .filter((p) => p.editionId === activeEdition?.id)
        .sort((a, b) => a.pageNumber - b.pageNumber),
    [pages, activeEdition]
  );

  const editionSections = useMemo(
    () =>
      sections
        .filter((s) => s.editionId === activeEdition?.id)
        .sort((a, b) => a.orderIndex - b.orderIndex),
    [sections, activeEdition]
  );

  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const currentPage =
    editionPages.find((p) => p.id === selectedPageId) || editionPages[0] || null;

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<"block" | "page" | "add">("block");
  const [viewMode, setViewMode] = useState<"single" | "spread">("single");
  const [zoom, setZoom] = useState<number>(0.78);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [qaIssues, setQaIssues] = useState<QualityIssue[] | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [workflowNotes, setWorkflowNotes] = useState("");
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);

  const exportRefs = useRef<Record<string, HTMLDivElement | null>>({});

  if (!activeEdition) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <h2 className="text-xl font-semibold text-slate-900">Belum Ada Edisi Majalah</h2>
        <p className="text-sm text-slate-600 mt-2">
          Buat edisi majalah melalui Wizard atau muat edisi demo dari Dashboard untuk mulai menyunting halaman.
        </p>
      </div>
    );
  }

  const selectedBlock =
    currentPage?.blocks.find((b) => b.id === selectedBlockId) || null;

  const updateCurrentPage = async (updated: MagazinePage, persist = false) => {
    if (!persist) {
      await onSavePage(updated, false);
      return;
    }
    setSaving(true);
    try {
      await onSavePage(updated, false);
      setFeedbackMsg(`Halaman ${updated.pageNumber} tersimpan.`);
      setTimeout(() => setFeedbackMsg(null), 2500);
    } finally {
      setSaving(false);
    }
  };

  const updateBlock = (blockId: string, patch: Partial<PageBlock>) => {
    if (!currentPage) return;
    const nextBlocks = currentPage.blocks.map((b) =>
      b.id === blockId ? { ...b, ...patch } : b
    );
    void onSavePage({ ...currentPage, blocks: nextBlocks }, false);
  };

  const handleMoveBlock = (blockId: string, x: number, y: number) => {
    if (!currentPage) return;
    const nextBlocks = currentPage.blocks.map((b) =>
      b.id === blockId ? { ...b, x, y } : b
    );
    void onSavePage({ ...currentPage, blocks: nextBlocks }, false);
  };

  const handleAddBlock = (type: BlockType) => {
    if (!currentPage) return;
    const id = `blk-${Date.now().toString(36)}`;
    const defaults: Record<BlockType, Partial<PageBlock>> = {
      heading: { w: 70, h: 10, content: "Judul Bagian Baru", fontSize: 20, fontFamily: "display" },
      subheading: { w: 60, h: 5, content: "KICKER RUBRIK", fontSize: 11, fontFamily: "sans" },
      text: { w: 75, h: 28, content: "Tulis naskah artikel di sini...", fontSize: 11, fontFamily: "sans", columns: 1 },
      image: { w: 48, h: 28, content: "", imageUrl: media[0]?.url || DEMO_IMAGES.literacyActivity, caption: "Keterangan foto" },
      quote: { w: 60, h: 16, content: '"Kutipan inspiratif warga sekolah"', fontSize: 12, fontFamily: "display", bgColor: "#F8FAFC" },
      "fact-box": { w: 50, h: 20, content: "Info Penting Sekolah\nTuliskan poin singkat di sini.", fontSize: 10, bgColor: "#F1F5F9" },
      ornament: { w: 40, h: 6, content: "", bgColor: currentPage.accentColor || "#1E40AF", shapeStyle: "box" },
      "toc-list": { w: 55, h: 45, content: "01 | Cover Depan\n02 | Salam Redaksi", fontSize: 10 },
      "qr-block": { w: 22, h: 24, content: "https://sekolah.edu", caption: "Pindai QR", bgColor: "#FFFFFF" },
    };
    const newBlock: PageBlock = {
      id,
      type,
      x: 10,
      y: 25,
      w: 50,
      h: 20,
      content: "",
      color: "#0F172A",
      ...defaults[type],
    };
    const updated = { ...currentPage, blocks: [...currentPage.blocks, newBlock] };
    void onSavePage(updated, false);
    setSelectedBlockId(id);
    setRightTab("block");
  };

  const handleAddPage = async () => {
    const nextNum = editionPages.length + 1;
    const tpl = getTemplateByStyleKey(activeEdition.templateStyle);
    const newPage: MagazinePage = {
      id: `pg-${Date.now().toString(36)}`,
      editionId: activeEdition.id,
      schoolId: activeEdition.schoolId,
      ownerId: activeEdition.ownerId,
      pageNumber: nextNum,
      rubrikTitle: "HALAMAN BARU",
      layoutType: "two-col",
      backgroundColor: tpl.paperColor || "#FFFFFF",
      accentColor: tpl.accentColor,
      fontHeading: tpl.fontHeading || "Fraunces",
      fontBody: tpl.fontBody || "Plus Jakarta Sans",
      columnsCount: 2,
      showPageNumber: true,
      headerText: `${activeEdition.magazineName} · Halaman Baru`,
      footerText: activeEdition.schoolName || "",
      blocks: createBlocksForLayout({
        layoutType: "two-col",
        pageNumber: nextNum,
        rubrikTitle: "HALAMAN BARU",
        edition: activeEdition,
        accentColor: tpl.accentColor,
        primaryColor: tpl.primaryColor,
      }),
      status: activeEdition.status === "published" ? "published" : "draft",
    };
    await onSavePage(newPage, true);
    setSelectedPageId(newPage.id);
  };

  const handleDuplicatePage = async (pg: MagazinePage) => {
    const nextNum = editionPages.length + 1;
    const dup: MagazinePage = {
      ...pg,
      id: `pg-${Date.now().toString(36)}`,
      pageNumber: nextNum,
      blocks: pg.blocks.map((b) => ({ ...b, id: `${b.id}-c-${Math.random().toString(36).slice(2, 5)}` })),
    };
    await onSavePage(dup, true);
    setSelectedPageId(dup.id);
  };

  const handleReorderPage = async (pg: MagazinePage, direction: "up" | "down") => {
    const idx = editionPages.findIndex((p) => p.id === pg.id);
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= editionPages.length) return;
    const swap = editionPages[targetIdx];
    await Promise.all([
      onSavePage({ ...pg, pageNumber: swap.pageNumber }, false),
      onSavePage({ ...swap, pageNumber: pg.pageNumber }, false),
    ]);
  };

  const handleApplyLayout = (layoutType: PageLayoutType) => {
    if (!currentPage) return;
    const tpl = getTemplateByStyleKey(activeEdition.templateStyle);
    const tocLines = editionPages.map(
      (p) => `${String(p.pageNumber).padStart(2, "0")} | ${p.rubrikTitle || "Halaman " + p.pageNumber}`
    );
    const newBlocks = createBlocksForLayout({
      layoutType,
      pageNumber: currentPage.pageNumber,
      rubrikTitle: currentPage.rubrikTitle || "RUBRIK SEKOLAH",
      edition: activeEdition,
      accentColor: currentPage.accentColor || tpl.accentColor,
      primaryColor: tpl.primaryColor,
      tocLines,
    });
    void onSavePage({ ...currentPage, layoutType, blocks: newBlocks }, false);
    setSelectedBlockId(null);
  };

  const handleGenerateAutoToc = async () => {
    const tocPage =
      editionPages.find((p) => p.layoutType === "toc" || (p.rubrikTitle || "").toUpperCase().includes("DAFTAR ISI")) ||
      currentPage;
    if (!tocPage) return;
    const lines = editionPages.map(
      (p) => `${String(p.pageNumber).padStart(2, "0")} | ${p.rubrikTitle || `Halaman ${p.pageNumber}`}`
    );
    const hasTocBlock = tocPage.blocks.some((b) => b.type === "toc-list");
    const nextBlocks = hasTocBlock
      ? tocPage.blocks.map((b) => (b.type === "toc-list" ? { ...b, content: lines.join("\n") } : b))
      : [
          ...tocPage.blocks,
          {
            id: `toc-${Date.now()}`,
            type: "toc-list" as const,
            x: 8,
            y: 24,
            w: 84,
            h: 65,
            content: lines.join("\n"),
            fontSize: 10,
          },
        ];
    await onSavePage({ ...tocPage, blocks: nextBlocks }, false);
    setSelectedPageId(tocPage.id);
    setFeedbackMsg("Daftar isi otomatis diperbarui sesuai urutan halaman terkini.");
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  const handleAiPolishBlock = async () => {
    if (!selectedBlock || !selectedBlock.content) return;
    setAiBusy(true);
    try {
      const res = await fetch("/api/ai/write-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: selectedBlock.type === "heading" ? "headline" : "proofread",
          style: "Edukatif",
          language: activeEdition.language || "id",
          schoolName: activeEdition.schoolName,
          jenjang: activeEdition.jenjang,
          rubrik: currentPage?.rubrikTitle,
          draftText: selectedBlock.content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyunting teks dengan AI.");
      const nextText = selectedBlock.type === "heading" ? data.title || data.content : data.content;
      if (nextText) {
        updateBlock(selectedBlock.id, { content: nextText });
        setFeedbackMsg("Teks blok diperbarui oleh Editor AI.");
        setTimeout(() => setFeedbackMsg(null), 2500);
      }
    } catch (err) {
      setFeedbackMsg(err instanceof Error ? err.message : "Gagal memproses AI.");
    } finally {
      setAiBusy(false);
    }
  };

  const handleExportPdf = async (mode: "print" | "digital") => {
    const els = editionPages
      .map((p) => exportRefs.current[p.id])
      .filter((el): el is HTMLDivElement => Boolean(el));
    if (els.length === 0) return;
    setExporting(mode === "print" ? "Menyiapkan PDF Kualitas Cetak..." : "Menyiapkan PDF Versi Digital...");
    try {
      await exportMagazinePagesToPdf({
        pageElements: els,
        edition: activeEdition,
        mode,
        onProgress: (c, t) =>
          setExporting(`Merender halaman ${c} dari ${t}...`),
      });
      setFeedbackMsg(`PDF ${mode === "print" ? "Cetak" : "Digital"} berhasil diunduh.`);
    } catch (err) {
      setFeedbackMsg(err instanceof Error ? err.message : "Gagal mengekspor PDF.");
    } finally {
      setExporting(null);
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  const handleExportCurrentImage = async () => {
    if (!currentPage) return;
    const el = exportRefs.current[currentPage.id];
    if (!el) return;
    setExporting("Mengunduh gambar halaman...");
    try {
      await exportSinglePageAsImage({
        element: el,
        filename: `${activeEdition.magazineName}-hal-${currentPage.pageNumber}`,
      });
    } finally {
      setExporting(null);
    }
  };

  const spreadCompanion =
    viewMode === "spread" && currentPage
      ? editionPages.find((p) => p.pageNumber === currentPage.pageNumber + 1) || null
      : null;

  return (
    <div className="space-y-4">
      {/* Top Studio Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeEdition.id}
            onChange={(e) => {
              onSelectEdition(e.target.value);
              setSelectedPageId(null);
              setSelectedBlockId(null);
            }}
            className="px-3 py-1.5 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg max-w-[240px]"
          >
            {editions.map((ed) => (
              <option key={ed.id} value={ed.id}>
                {ed.magazineName} ({ed.pageCount} hal)
              </option>
            ))}
          </select>

          <span className="text-xs text-slate-500 tabular-nums">
            Status: <strong className="text-slate-800">{WORKFLOW_STATUS_LABELS[activeEdition.status]}</strong>
          </span>

          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode("single")}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                viewMode === "single" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              1 Halaman
            </button>
            <button
              type="button"
              onClick={() => setViewMode("spread")}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                viewMode === "spread" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              Spread 2 Hal
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowGuides((g) => !g)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${
              showGuides ? "border-sky-600 text-sky-700 bg-sky-50" : "border-slate-200 text-slate-600"
            }`}
          >
            Margin & Bleed
          </button>

          <select
            value={String(zoom)}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="px-2 py-1.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
            aria-label="Zoom Kanvas"
          >
            <option value="0.55">55%</option>
            <option value="0.78">78%</option>
            <option value="1">100%</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleGenerateAutoToc}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <ListOrdered className="w-3.5 h-3.5" />
            Daftar Isi Otomatis
          </button>

          <button
            type="button"
            onClick={() =>
              setQaIssues(
                runEditionQualityCheck({
                  edition: activeEdition,
                  pages: editionPages,
                  sections: editionSections,
                  media,
                })
              )
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            Periksa Kualitas
          </button>

          <button
            type="button"
            onClick={() => setShowWorkflowModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            Alur Persetujuan
          </button>

          {currentPage && (
            <button
              type="button"
              disabled={saving}
              onClick={() => updateCurrentPage(currentPage, true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? "Menyimpan..." : "Simpan Halaman"}
            </button>
          )}
        </div>
      </div>

      {/* Export Action Strip */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Publikasi & Ekspor:</span>
          <button
            type="button"
            disabled={Boolean(exporting)}
            onClick={() => handleExportPdf("print")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            PDF Kualitas Cetak
          </button>
          <button
            type="button"
            disabled={Boolean(exporting)}
            onClick={() => handleExportPdf("digital")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            PDF Versi Digital
          </button>
          <button
            type="button"
            disabled={Boolean(exporting)}
            onClick={handleExportCurrentImage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            Gambar Halaman (PNG)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak Langsung
          </button>
          <button
            type="button"
            onClick={() => onShareLink(activeEdition)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5" />
            Bagikan Tautan
          </button>
        </div>

        {(exporting || feedbackMsg) && (
          <p className="text-xs font-medium text-sky-700">{exporting || feedbackMsg}</p>
        )}
      </div>

      {/* Main 3-Pane Visual Editor */}
      <div className="grid grid-cols-1 xl:grid-cols-[230px_1fr_320px] gap-4 items-start no-print">
        {/* Left Page Rail */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 max-h-[760px] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-xs font-semibold text-slate-800 tabular-nums">
              Daftar Halaman ({editionPages.length})
            </span>
            <button
              type="button"
              onClick={handleAddPage}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800"
            >
              <Plus className="w-3 h-3" />
              Halaman
            </button>
          </div>

          <div className="space-y-1.5">
            {editionPages.map((pg, idx) => {
              const active = currentPage?.id === pg.id;
              return (
                <div
                  key={pg.id}
                  onClick={() => {
                    setSelectedPageId(pg.id);
                    setSelectedBlockId(null);
                  }}
                  className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                    active
                      ? "border-slate-900 bg-slate-50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono tabular-nums font-semibold text-slate-900">
                      Hal {String(pg.pageNumber).padStart(2, "0")}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleReorderPage(pg, "up");
                        }}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                        title="Naikkan urutan"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === editionPages.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleReorderPage(pg, "down");
                        }}
                        className="p-1 text-slate-400 hover:text-slate-800 disabled:opacity-30"
                        title="Turunkan urutan"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDuplicatePage(pg);
                        }}
                        className="p-1 text-slate-400 hover:text-slate-800"
                        title="Gandakan halaman"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      {editionPages.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void onDeletePage(pg.id);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600"
                          title="Hapus halaman"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-600 truncate mt-1">
                    {pg.rubrikTitle || "Tanpa Rubrik"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Interactive Visual Canvas */}
        <div className="bg-slate-200/70 border border-slate-200 rounded-xl p-6 overflow-auto min-h-[680px] max-h-[760px] flex justify-center items-start">
          {currentPage ? (
            <div className="flex flex-wrap justify-center gap-4">
              <PageCanvas
                page={currentPage}
                edition={activeEdition}
                scale={zoom}
                interactive
                selectedBlockId={selectedBlockId}
                showGuides={showGuides}
                onSelectBlock={(id) => {
                  setSelectedBlockId(id);
                  setRightTab("block");
                }}
                onMoveBlock={handleMoveBlock}
              />
              {spreadCompanion && (
                <PageCanvas
                  page={spreadCompanion}
                  edition={activeEdition}
                  scale={zoom}
                  interactive={false}
                  showGuides={showGuides}
                />
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Pilih halaman untuk mulai menyunting.</p>
          )}
        </div>

        {/* Right Property Inspector */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4 max-h-[760px] overflow-y-auto">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {[
              { id: "block", label: "Blok" },
              { id: "page", label: "Halaman" },
              { id: "add", label: "Tambah" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRightTab(t.id as "block" | "page" | "add")}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  rightTab === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {rightTab === "block" && (
            <div className="space-y-4">
              {!selectedBlock ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Klik elemen teks, judul, foto, atau kotak di kanvas untuk menyunting atau menggesernya.
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">
                      Properti Elemen ({selectedBlock.type})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentPage) return;
                        void onSavePage(
                          {
                            ...currentPage,
                            blocks: currentPage.blocks.filter((b) => b.id !== selectedBlock.id),
                          },
                          false
                        );
                        setSelectedBlockId(null);
                      }}
                      className="text-xs text-rose-600 hover:text-rose-700 font-medium"
                    >
                      Hapus Blok
                    </button>
                  </div>

                  {selectedBlock.type !== "image" && selectedBlock.type !== "ornament" && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-medium text-slate-700">
                          Isi Teks / Konten
                        </label>
                        {(selectedBlock.type === "text" || selectedBlock.type === "heading") && (
                          <button
                            type="button"
                            disabled={aiBusy}
                            onClick={handleAiPolishBlock}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-700 hover:text-sky-800"
                          >
                            <Sparkles className="w-3 h-3" />
                            {aiBusy ? "AI..." : "Sunting AI"}
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={selectedBlock.type === "text" || selectedBlock.type === "toc-list" ? 6 : 3}
                        value={selectedBlock.content}
                        onChange={(e) => updateBlock(selectedBlock.id, { content: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                  )}

                  {selectedBlock.type === "image" && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-700 mb-1">
                          Pilih Foto dari Galeri Sekolah
                        </label>
                        <select
                          value={selectedBlock.imageUrl || ""}
                          onChange={(e) => updateBlock(selectedBlock.id, { imageUrl: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="">— Pilih dari Galeri —</option>
                          {media.map((m) => (
                            <option key={m.id} value={m.url}>
                              {m.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-700 mb-1">
                          URL Gambar Langsung
                        </label>
                        <input
                          type="text"
                          value={selectedBlock.imageUrl || ""}
                          onChange={(e) => updateBlock(selectedBlock.id, { imageUrl: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-700 mb-1">
                          Caption Foto
                        </label>
                        <input
                          type="text"
                          value={selectedBlock.caption || ""}
                          onChange={(e) => updateBlock(selectedBlock.id, { caption: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>
                  )}

                  {/* Position & Size Controls */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-0.5">Posisi X (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={95}
                        value={Math.round(selectedBlock.x)}
                        onChange={(e) => updateBlock(selectedBlock.id, { x: Number(e.target.value) })}
                        className="w-full px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-0.5">Posisi Y (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={95}
                        value={Math.round(selectedBlock.y)}
                        onChange={(e) => updateBlock(selectedBlock.id, { y: Number(e.target.value) })}
                        className="w-full px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-0.5">Lebar (%)</label>
                      <input
                        type="number"
                        min={5}
                        max={100}
                        value={Math.round(selectedBlock.w)}
                        onChange={(e) => updateBlock(selectedBlock.id, { w: Number(e.target.value) })}
                        className="w-full px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-0.5">Tinggi (%)</label>
                      <input
                        type="number"
                        min={4}
                        max={100}
                        value={Math.round(selectedBlock.h)}
                        onChange={(e) => updateBlock(selectedBlock.id, { h: Number(e.target.value) })}
                        className="w-full px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                      />
                    </div>
                  </div>

                  {/* Typography & Colors */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-0.5">Ukuran Font</label>
                      <input
                        type="number"
                        min={8}
                        max={56}
                        value={selectedBlock.fontSize || 12}
                        onChange={(e) =>
                          updateBlock(selectedBlock.id, { fontSize: Number(e.target.value) || 12 })
                        }
                        className="w-full px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-0.5">Jenis Font</label>
                      <select
                        value={selectedBlock.fontFamily || "sans"}
                        onChange={(e) =>
                          updateBlock(selectedBlock.id, {
                            fontFamily: e.target.value as "display" | "sans" | "mono",
                          })
                        }
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                      >
                        <option value="display">Fraunces (Editorial)</option>
                        <option value="sans">Plus Jakarta Sans</option>
                        <option value="mono">JetBrains Mono</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-0.5">Warna Teks</label>
                      <input
                        type="color"
                        value={selectedBlock.color || "#0F172A"}
                        onChange={(e) => updateBlock(selectedBlock.id, { color: e.target.value })}
                        className="w-full h-8 p-0.5 border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-0.5">Warna Latar</label>
                      <input
                        type="color"
                        value={
                          selectedBlock.bgColor && selectedBlock.bgColor.startsWith("#")
                            ? selectedBlock.bgColor
                            : "#F8FAFC"
                        }
                        onChange={(e) => updateBlock(selectedBlock.id, { bgColor: e.target.value })}
                        className="w-full h-8 p-0.5 border border-slate-300 rounded bg-white"
                      />
                    </div>
                    {selectedBlock.type === "text" && (
                      <>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-0.5">Kolom Teks</label>
                          <select
                            value={selectedBlock.columns || 1}
                            onChange={(e) =>
                              updateBlock(selectedBlock.id, {
                                columns: Number(e.target.value) as 1 | 2 | 3,
                              })
                            }
                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            <option value={1}>1 Kolom</option>
                            <option value={2}>2 Kolom</option>
                            <option value={3}>3 Kolom</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-0.5">Perataan</label>
                          <select
                            value={selectedBlock.align || "left"}
                            onChange={(e) =>
                              updateBlock(selectedBlock.id, {
                                align: e.target.value as "left" | "center" | "right" | "justify",
                              })
                            }
                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            <option value="left">Rata Kiri</option>
                            <option value="justify">Rata Kiri-Kanan</option>
                            <option value="center">Tengah</option>
                            <option value="right">Rata Kanan</option>
                          </select>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {rightTab === "page" && currentPage && (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Judul Rubrik Halaman
                </label>
                <input
                  type="text"
                  value={currentPage.rubrikTitle || ""}
                  onChange={(e) =>
                    void onSavePage({ ...currentPage, rubrikTitle: e.target.value }, false)
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Terapkan Layout Halaman
                </label>
                <select
                  value={currentPage.layoutType}
                  onChange={(e) => handleApplyLayout(e.target.value as PageLayoutType)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {LAYOUT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label} — {opt.description}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Latar Halaman</label>
                  <input
                    type="color"
                    value={currentPage.backgroundColor || "#FFFFFF"}
                    onChange={(e) =>
                      void onSavePage({ ...currentPage, backgroundColor: e.target.value }, false)
                    }
                    className="w-full h-8 p-0.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Warna Aksen</label>
                  <input
                    type="color"
                    value={currentPage.accentColor || "#1E40AF"}
                    onChange={(e) =>
                      void onSavePage({ ...currentPage, accentColor: e.target.value }, false)
                    }
                    className="w-full h-8 p-0.5 border border-slate-300 rounded bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Teks Header</label>
                <input
                  type="text"
                  value={currentPage.headerText || ""}
                  onChange={(e) =>
                    void onSavePage({ ...currentPage, headerText: e.target.value }, false)
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Teks Footer</label>
                <input
                  type="text"
                  value={currentPage.footerText || ""}
                  onChange={(e) =>
                    void onSavePage({ ...currentPage, footerText: e.target.value }, false)
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentPage.showPageNumber !== false}
                  onChange={(e) =>
                    void onSavePage({ ...currentPage, showPageNumber: e.target.checked }, false)
                  }
                />
                Tampilkan nomor halaman otomatis
              </label>
            </div>
          )}

          {rightTab === "add" && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 mb-2">
                Tambahkan elemen visual baru ke halaman {currentPage?.pageNumber}:
              </p>
              {[
                { type: "heading" as BlockType, label: "Judul Utama (Heading)" },
                { type: "subheading" as BlockType, label: "Subjudul / Kicker Rubrik" },
                { type: "text" as BlockType, label: "Kolom Artikel Teks" },
                { type: "image" as BlockType, label: "Bingkai Foto / Ilustrasi" },
                { type: "quote" as BlockType, label: "Kutipan Sorotan (Pull Quote)" },
                { type: "fact-box" as BlockType, label: "Kotak Informasi / Profil" },
                { type: "ornament" as BlockType, label: "Bentuk & Ornamen Warna" },
                { type: "qr-block" as BlockType, label: "QR Code Tautan Sekolah" },
              ].map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => handleAddBlock(item.type)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-800 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  <span>{item.label}</span>
                  <Plus className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Offscreen Print & PDF Export Stack */}
      <div className="fixed -left-[99999px] top-0 pointer-events-none opacity-0 print:static print:opacity-100 print:pointer-events-auto">
        {editionPages.map((pg) => (
          <div key={`exp-${pg.id}`} className="print-only-page">
            <PageCanvas
              page={pg}
              edition={activeEdition}
              scale={1}
              interactive={false}
              showGuides={false}
              canvasRef={(el) => {
                exportRefs.current[pg.id] = el;
              }}
            />
          </div>
        ))}
      </div>

      {/* Quality Check Modal */}
      {qaIssues !== null && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 no-print">
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">
                Hasil Pemeriksaan Pra-Terbit
              </h3>
              <button
                type="button"
                onClick={() => setQaIssues(null)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                Tutup
              </button>
            </div>

            {qaIssues.length === 0 ? (
              <div className="py-6 flex items-center gap-3 text-emerald-700">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <p className="text-sm font-medium">
                  Seluruh halaman lolos pemeriksaan: tidak ada halaman kosong, teks terpotong, gambar pecah, atau rubrik inti yang terlewat.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {qaIssues.map((issue) => (
                  <div
                    key={issue.id}
                    className="p-3 border border-slate-200 rounded-lg flex items-start gap-2.5"
                  >
                    <AlertTriangle
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        issue.severity === "error"
                          ? "text-rose-600"
                          : issue.severity === "warning"
                            ? "text-amber-600"
                            : "text-sky-600"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">
                        {issue.category}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">{issue.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Workflow Approval Modal */}
      {showWorkflowModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 no-print">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">
                Alur Persetujuan Penerbitan
              </h3>
              <button
                type="button"
                onClick={() => setShowWorkflowModal(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                Tutup
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Status saat ini: <strong>{WORKFLOW_STATUS_LABELS[activeEdition.status]}</strong>
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Catatan Editor / Kepala Sekolah
              </label>
              <textarea
                rows={3}
                value={workflowNotes}
                onChange={(e) => setWorkflowNotes(e.target.value)}
                placeholder="Tambahkan catatan revisi atau pengesahan terbit..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              {(
                ["draft", "review", "revision", "approved", "ready", "published"] as EditionStatus[]
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={async () => {
                    await onTransitionStatus(activeEdition, st, workflowNotes || "Pembaruan status redaksi");
                    setShowWorkflowModal(false);
                    setWorkflowNotes("");
                  }}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                    activeEdition.status === st
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {WORKFLOW_STATUS_LABELS[st]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
