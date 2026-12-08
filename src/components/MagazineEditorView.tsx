import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  Grid,
  Layers,
  ListOrdered,
  Magnet,
  Plus,
  Printer,
  Redo2,
  Save,
  Sparkles,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  createBlocksForLayout,
  DEMO_IMAGES,
  getTemplateByStyleKey,
  LAYOUT_OPTIONS,
} from "../data/presets";
import {
  Article,
  BlockType,
  Contribution,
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
  initialPageId?: string | null;
  onSelectEdition: (editionId: string) => void;
  pages: MagazinePage[];
  sections: Section[];
  media: MediaItem[];
  articles?: Article[];
  contributions?: Contribution[];
  onSavePage: (page: MagazinePage, isNew?: boolean) => Promise<void>;
  onDeletePage: (pageId: string) => Promise<void>;
  onTransitionStatus: (edition: Edition, toStatus: EditionStatus, notes: string) => Promise<void>;
}

export const MagazineEditorView: React.FC<MagazineEditorViewProps> = ({
  editions,
  activeEditionId,
  initialPageId = null,
  onSelectEdition,
  pages,
  sections,
  media,
  articles = [],
  contributions = [],
  onSavePage,
  onDeletePage,
  onTransitionStatus,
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

  const [selectedPageId, setSelectedPageId] = useState<string | null>(initialPageId);
  useEffect(() => {
    if (initialPageId) {
      setSelectedPageId(initialPageId);
      setSelectedBlockId(null);
    }
  }, [initialPageId]);

  const currentPage =
    editionPages.find((p) => p.id === selectedPageId) || editionPages[0] || null;

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<"block" | "page" | "add">("block");
  const [viewMode, setViewMode] = useState<"single" | "spread">("single");
  const [zoom, setZoom] = useState<number>(0.78);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [qaIssues, setQaIssues] = useState<QualityIssue[] | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [workflowNotes, setWorkflowNotes] = useState("");
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [undoStack, setUndoStack] = useState<Record<string, PageBlock[][]>>({});
  const [redoStack, setRedoStack] = useState<Record<string, PageBlock[][]>>({});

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

  const commitBlocksWithHistory = (nextBlocks: PageBlock[], pushHistory = true) => {
    if (!currentPage) return;
    if (pushHistory) {
      setUndoStack((prev) => ({
        ...prev,
        [currentPage.id]: [...(prev[currentPage.id] || []).slice(-19), currentPage.blocks],
      }));
      setRedoStack((prev) => ({ ...prev, [currentPage.id]: [] }));
    }
    void onSavePage({ ...currentPage, blocks: nextBlocks }, false);
  };

  const handleUndo = () => {
    if (!currentPage) return;
    const stack = undoStack[currentPage.id] || [];
    if (stack.length === 0) return;
    const prevBlocks = stack[stack.length - 1];
    setUndoStack((prev) => ({ ...prev, [currentPage.id]: stack.slice(0, -1) }));
    setRedoStack((prev) => ({
      ...prev,
      [currentPage.id]: [...(prev[currentPage.id] || []), currentPage.blocks],
    }));
    void onSavePage({ ...currentPage, blocks: prevBlocks }, false);
  };

  const handleRedo = () => {
    if (!currentPage) return;
    const stack = redoStack[currentPage.id] || [];
    if (stack.length === 0) return;
    const nextBlocks = stack[stack.length - 1];
    setRedoStack((prev) => ({ ...prev, [currentPage.id]: stack.slice(0, -1) }));
    setUndoStack((prev) => ({
      ...prev,
      [currentPage.id]: [...(prev[currentPage.id] || []), currentPage.blocks],
    }));
    void onSavePage({ ...currentPage, blocks: nextBlocks }, false);
  };

  const updateBlock = (blockId: string, patch: Partial<PageBlock>) => {
    if (!currentPage) return;
    const nextBlocks = currentPage.blocks.map((b) =>
      b.id === blockId ? { ...b, ...patch } : b
    );
    commitBlocksWithHistory(nextBlocks, true);
  };

  const handleMoveBlock = (blockId: string, x: number, y: number) => {
    if (!currentPage) return;
    const nextBlocks = currentPage.blocks.map((b) =>
      b.id === blockId ? { ...b, x, y } : b
    );
    void onSavePage({ ...currentPage, blocks: nextBlocks }, false);
  };

  const handleResizeBlock = (blockId: string, w: number, h: number) => {
    if (!currentPage) return;
    const nextBlocks = currentPage.blocks.map((b) =>
      b.id === blockId ? { ...b, w, h } : b
    );
    void onSavePage({ ...currentPage, blocks: nextBlocks }, false);
  };

  const handleDuplicateSelectedBlock = () => {
    if (!currentPage || !selectedBlock) return;
    const copyId = `blk-${Date.now().toString(36)}`;
    const clone: PageBlock = {
      ...selectedBlock,
      id: copyId,
      x: Math.min(90, selectedBlock.x + 3),
      y: Math.min(90, selectedBlock.y + 3),
    };
    commitBlocksWithHistory([...currentPage.blocks, clone], true);
    setSelectedBlockId(copyId);
  };

  const handleLayerOrder = (direction: "front" | "back") => {
    if (!currentPage || !selectedBlock) return;
    const others = currentPage.blocks.filter((b) => b.id !== selectedBlock.id);
    const ordered =
      direction === "front" ? [...others, selectedBlock] : [selectedBlock, ...others];
    commitBlocksWithHistory(ordered, true);
  };

  const handlePullContentToCurrentPage = (params: {
    title: string;
    author: string;
    content: string;
    imageUrl?: string;
  }) => {
    if (!currentPage) return;
    let imgDone = false;
    const nextBlocks = currentPage.blocks.map((b) => {
      if (b.type === "heading") return { ...b, content: params.title || b.content };
      if (b.type === "text") {
        const body = params.content.trim()
          ? params.author
            ? `Oleh: ${params.author}\n\n${params.content}`
            : params.content
          : params.author
            ? `Karya: ${params.author}`
            : b.content;
        return { ...b, content: body };
      }
      if (b.type === "image" && params.imageUrl && !imgDone) {
        imgDone = true;
        return {
          ...b,
          imageUrl: params.imageUrl,
          caption: params.title ? `${params.title} — ${params.author}` : b.caption,
        };
      }
      return b;
    });
    if (params.imageUrl && !imgDone) {
      nextBlocks.push({
        id: `blk-${Date.now().toString(36)}`,
        type: "image",
        x: 54,
        y: 22,
        w: 38,
        h: 34,
        content: "",
        imageUrl: params.imageUrl,
        caption: params.title || params.author,
      });
    }
    commitBlocksWithHistory(nextBlocks, true);
    setFeedbackMsg(`Konten "${params.title}" dimuat ke Halaman ${currentPage.pageNumber}.`);
    setTimeout(() => setFeedbackMsg(null), 2500);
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

  const canUndo = currentPage ? (undoStack[currentPage.id]?.length || 0) > 0 : false;
  const canRedo = currentPage ? (redoStack[currentPage.id]?.length || 0) > 0 : false;

  return (
    <div className="space-y-4">
      {/* Top DTP Studio Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeEdition.id}
            onChange={(e) => {
              onSelectEdition(e.target.value);
              setSelectedPageId(null);
              setSelectedBlockId(null);
            }}
            className="px-3 py-1.5 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg max-w-[220px]"
          >
            {editions.map((ed) => (
              <option key={ed.id} value={ed.id}>
                {ed.magazineName} ({ed.pageCount} hal)
              </option>
            ))}
          </select>

          <span className="text-[11px] text-slate-500 tabular-nums hidden sm:inline">
            {activeEdition.paperSize || "A4"} · {activeEdition.orientation || "portrait"} ·{" "}
            {activeEdition.colorMode === "bw" ? "Hitam Putih" : "Berwarna"} ·{" "}
            <strong className="text-slate-800">{WORKFLOW_STATUS_LABELS[activeEdition.status]}</strong>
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

          <button
            type="button"
            onClick={() => setShowGrid((g) => !g)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${
              showGrid ? "border-sky-600 text-sky-700 bg-sky-50" : "border-slate-200 text-slate-600"
            }`}
            title="Tampilkan kisi kolom tata letak"
          >
            <Grid className="w-3.5 h-3.5" />
            Grid
          </button>

          <button
            type="button"
            onClick={() => setSnapToGrid((s) => !s)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${
              snapToGrid ? "border-sky-600 text-sky-700 bg-sky-50" : "border-slate-200 text-slate-600"
            }`}
            title="Aktifkan snap elemen ke grid"
          >
            <Magnet className="w-3.5 h-3.5" />
            Snap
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
          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndo}
              className="p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-35 border-r border-slate-200"
              title="Batalkan perubahan terakhir"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={handleRedo}
              className="p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-35"
              title="Ulangi perubahan"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleGenerateAutoToc}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <ListOrdered className="w-3.5 h-3.5" />
            Daftar Isi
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
            Preflight Cetak
          </button>

          <button
            type="button"
            onClick={() => setShowWorkflowModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            Status Produksi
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

      {/* Print Production & Export Strip */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Produksi & Ekspor Master:</span>
          <button
            type="button"
            disabled={Boolean(exporting)}
            onClick={() => handleExportPdf("print")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            PDF Siap Cetak (HQ)
          </button>
          <button
            type="button"
            disabled={Boolean(exporting)}
            onClick={() => handleExportPdf("digital")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            PDF Ringan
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
                showGrid={showGrid}
                snapToGrid={snapToGrid}
                onSelectBlock={(id) => {
                  setSelectedBlockId(id);
                  setRightTab("block");
                }}
                onMoveBlock={handleMoveBlock}
                onResizeBlock={handleResizeBlock}
              />
              {spreadCompanion && (
                <PageCanvas
                  page={spreadCompanion}
                  edition={activeEdition}
                  scale={zoom}
                  interactive={false}
                  showGuides={showGuides}
                  showGrid={showGrid}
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
              { id: "block", label: "Elemen" },
              { id: "page", label: "Halaman" },
              { id: "add", label: "Tambah & Tarik" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRightTab(t.id as "block" | "page" | "add")}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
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
                  Klik elemen di kanvas untuk menggeser, menarik sudut kanan bawah untuk ubah ukuran, atau menyunting isinya.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-900">
                      Elemen ({selectedBlock.type})
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleLayerOrder("front")}
                        className="px-2 py-1 text-[11px] border border-slate-200 rounded text-slate-700 hover:bg-slate-50"
                        title="Bawa ke depan"
                      >
                        Maju
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLayerOrder("back")}
                        className="px-2 py-1 text-[11px] border border-slate-200 rounded text-slate-700 hover:bg-slate-50"
                        title="Kirim ke belakang"
                      >
                        Mundur
                      </button>
                      <button
                        type="button"
                        onClick={handleDuplicateSelectedBlock}
                        className="px-2 py-1 text-[11px] border border-slate-200 rounded text-slate-700 hover:bg-slate-50"
                        title="Duplikat elemen"
                      >
                        Duplikat
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!currentPage) return;
                          commitBlocksWithHistory(
                            currentPage.blocks.filter((b) => b.id !== selectedBlock.id),
                            true
                          );
                          setSelectedBlockId(null);
                        }}
                        className="px-2 py-1 text-[11px] text-rose-600 hover:bg-rose-50 rounded font-medium"
                      >
                        Hapus
                      </button>
                    </div>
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
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-800">
                  Sisipkan Elemen Tata Letak (Hal {currentPage?.pageNumber})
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

              {(articles.length > 0 || contributions.length > 0) && (
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <p className="text-xs font-semibold text-slate-800">
                    Tarik Naskah & Karya ke Halaman Ini
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Muat langsung artikel atau karya tersimpan ke blok halaman aktif.
                  </p>
                  <div className="space-y-1.5 max-h-56 overflow-y-auto">
                    {articles.map((art) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() =>
                          handlePullContentToCurrentPage({
                            title: art.title,
                            author: art.authorName || "Redaksi",
                            content: art.content,
                            imageUrl: art.imageUrl,
                          })
                        }
                        className="w-full text-left p-2 border border-slate-200 rounded-lg hover:bg-slate-50"
                      >
                        <p className="text-xs font-medium text-slate-900 truncate">{art.title}</p>
                        <p className="text-[10px] text-slate-500 truncate">
                          Artikel · {art.rubrik || "Berita"}
                        </p>
                      </button>
                    ))}
                    {contributions.map((c) => {
                      const prodNote = c.productUrl ? `\n\nTautan Produk: ${c.productUrl}` : "";
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() =>
                            handlePullContentToCurrentPage({
                              title: c.title,
                              author: `${c.contributorName}${c.classOrSubject ? ` (${c.classOrSubject})` : ""}`,
                              content: `${c.content || ""}${prodNote}`,
                              imageUrl: c.mediaUrl,
                            })
                          }
                          className="w-full text-left p-2 border border-slate-200 rounded-lg hover:bg-slate-50"
                        >
                          <p className="text-xs font-medium text-slate-900 truncate">{c.title}</p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {c.contributorType === "peserta_didik" ? "Karya Siswa" : "Karya Guru"} · {c.contributorName}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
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

      {/* Preflight Print Inspection Modal */}
      {qaIssues !== null && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 no-print">
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Hasil Preflight Produksi & Cetak
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  {activeEdition.paperSize || "A4"} ({activeEdition.orientation || "portrait"}) · Bleed{" "}
                  {activeEdition.bleedMm ?? 3}mm · Margin {activeEdition.marginMm ?? 15}mm
                </p>
              </div>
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
                  Seluruh halaman lolos pemeriksaan pra-cetak: tidak ada halaman kosong, teks terpotong, gambar pecah, atau rubrik inti yang terlewat.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {qaIssues.map((issue) => {
                  const targetPg = issue.pageNumber
                    ? editionPages.find((p) => p.pageNumber === issue.pageNumber)
                    : null;
                  return (
                    <div
                      key={issue.id}
                      className="p-3 border border-slate-200 rounded-lg flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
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
                      {targetPg && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPageId(targetPg.id);
                            setSelectedBlockId(null);
                            setQaIssues(null);
                          }}
                          className="px-2.5 py-1 text-[11px] font-medium border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 shrink-0 whitespace-nowrap"
                        >
                          Buka Hal {targetPg.pageNumber}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Personal Production Stage Modal */}
      {showWorkflowModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 no-print">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">
                Tahap Produksi Edisi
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
                Catatan Produksi Pribadi
              </label>
              <textarea
                rows={3}
                value={workflowNotes}
                onChange={(e) => setWorkflowNotes(e.target.value)}
                placeholder="Contoh: Layout selesai, siap cetak di percetakan A4 glossy..."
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
                    await onTransitionStatus(activeEdition, st, workflowNotes || "Pembaruan tahap produksi");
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
