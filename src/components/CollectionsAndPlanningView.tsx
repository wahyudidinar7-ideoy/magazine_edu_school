import React, { useState } from "react";
import { ArrowDown, ArrowUp, Copy, Eye, PenTool, Plus, Trash2 } from "lucide-react";
import { DEFAULT_RUBRIK_CATALOG, DEMO_IMAGES } from "../data/presets";
import {
  Edition,
  EditionStatus,
  MagazinePage,
  Section,
  WORKFLOW_STATUS_LABELS,
} from "../types/magazine";
import { makeId } from "../services/firestoreService";

interface CollectionsAndPlanningViewProps {
  mode: "collections" | "planning" | "rubrics";
  editions: Edition[];
  sections: Section[];
  pages?: MagazinePage[];
  activeEditionId: string | null;
  isAuthenticated: boolean;
  onSelectEdition: (editionId: string) => void;
  onOpenEditor: (editionId: string, pageId?: string) => void;
  onOpenReader: (editionId: string) => void;
  onDuplicateEdition: (edition: Edition) => Promise<void>;
  onDeleteEdition: (editionId: string) => Promise<void>;
  onSaveSection: (section: Section, isNew?: boolean) => Promise<void>;
  onDeleteSection: (sectionId: string) => Promise<void>;
  onRequireSignIn: () => void;
}

export const CollectionsAndPlanningView: React.FC<CollectionsAndPlanningViewProps> = ({
  mode,
  editions,
  sections,
  pages = [],
  activeEditionId,
  isAuthenticated,
  onSelectEdition,
  onOpenEditor,
  onOpenReader,
  onDuplicateEdition,
  onDeleteEdition,
  onSaveSection,
  onDeleteSection,
  onRequireSignIn,
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EditionStatus>("all");
  const [newRubrikTitle, setNewRubrikTitle] = useState("");
  const [newRubrikDesc, setNewRubrikDesc] = useState("");

  const activeEdition =
    editions.find((e) => e.id === activeEditionId) || editions[0] || null;
  const editionSections = sections
    .filter((s) => s.editionId === activeEdition?.id)
    .sort((a, b) => a.orderIndex - b.orderIndex);
  const editionPages = pages
    .filter((p) => p.editionId === activeEdition?.id)
    .sort((a, b) => a.pageNumber - b.pageNumber);

  if (mode === "collections") {
    const filtered = editions.filter((ed) => {
      const matchesStatus = statusFilter === "all" || ed.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ed.magazineName.toLowerCase().includes(q) ||
        (ed.mainTheme || "").toLowerCase().includes(q) ||
        (ed.schoolName || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Daftar Proyek Edisi Majalah</h1>
            <p className="text-xs text-slate-500 mt-1">
              Kelola seluruh proyek majalah pribadi Anda, duplikasi master edisi sebelumnya, atau lanjutkan penyuntingan tata letak.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau tema..."
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | EditionStatus)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">Semua Tahap</option>
              {Object.entries(WORKFLOW_STATUS_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((ed) => (
            <div
              key={ed.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={ed.coverImageUrl || DEMO_IMAGES.coverHero}
                  alt={ed.magazineName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                    {ed.editionNumber || "Edisi"} · {ed.pageCount} halaman · {ed.paperSize || "A4"} ·{" "}
                    {WORKFLOW_STATUS_LABELS[ed.status]}
                  </p>
                  <h3 className="text-base font-semibold text-slate-900 mt-1">
                    {ed.magazineName}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                    {ed.mainTheme || ed.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-4 mt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onOpenReader(ed.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Proof Cetak
                  </button>
                  {isAuthenticated && (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenEditor(ed.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDuplicateEdition(ed)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                        title="Duplikasi proyek edisi"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Duplikasi
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteEdition(ed.id)}
                        className="ml-auto p-1.5 text-slate-400 hover:text-rose-600"
                        title="Hapus proyek"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "planning") {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Peta Halaman (Flatplan Produksi)</h1>
            <p className="text-xs text-slate-500 mt-1">
              Tinjau seluruh struktur halaman dan spread cetak secara visual, lalu klik halaman untuk menyunting di Studio Tata Letak.
            </p>
          </div>
          {editions.length > 0 && (
            <select
              value={activeEdition?.id || ""}
              onChange={(e) => onSelectEdition(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50"
            >
              {editions.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.magazineName} — {ed.editionNumber}
                </option>
              ))}
            </select>
          )}
        </div>

        {activeEdition && (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Target Halaman</p>
                  <p className="font-mono tabular-nums text-xl font-semibold text-slate-900 mt-1">
                    {activeEdition.pageCount} halaman
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Spesifikasi Kertas</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {activeEdition.paperSize || "A4"} · {activeEdition.orientation || "portrait"} · Bleed {activeEdition.bleedMm ?? 3}mm
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total Rubrik</p>
                  <p className="font-mono tabular-nums text-xl font-semibold text-slate-900 mt-1">
                    {editionSections.length} rubrik
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Tahap Produksi</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {WORKFLOW_STATUS_LABELS[activeEdition.status]}
                  </p>
                </div>
              </div>

              {editionPages.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Peta Visual Halaman ({editionPages.length} lembar)
                    </h2>
                    <span className="text-[11px] text-slate-500">
                      Klik kartu halaman untuk langsung membuka di Studio Tata Letak
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                    {editionPages.map((pg) => {
                      const imgCount = pg.blocks.filter((b) => b.type === "image" && b.imageUrl).length;
                      const txtCount = pg.blocks.filter((b) => b.type === "text" || b.type === "heading").length;
                      return (
                        <button
                          key={pg.id}
                          type="button"
                          onClick={() => onOpenEditor(activeEdition.id, pg.id)}
                          className="text-left border border-slate-200 rounded-lg p-3 hover:border-slate-900 hover:bg-slate-50 transition-colors flex flex-col justify-between min-h-[118px]"
                          style={{ backgroundColor: pg.backgroundColor || "#FFFFFF" }}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono tabular-nums text-xs font-bold text-slate-900">
                              {String(pg.pageNumber).padStart(2, "0")}
                            </span>
                            <span className="text-[10px] text-slate-500 truncate">
                              {pg.layoutType}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-900 line-clamp-2 my-2">
                            {pg.rubrikTitle || `Halaman ${pg.pageNumber}`}
                          </p>
                          <p className="text-[10px] text-slate-500 tabular-nums">
                            {txtCount} teks · {imgCount} foto
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pr-4 font-medium">Urutan</th>
                      <th className="py-2.5 pr-4 font-medium">Judul Rubrik</th>
                      <th className="py-2.5 pr-4 font-medium">Rentang Halaman</th>
                      <th className="py-2.5 pr-4 font-medium">Jumlah Halaman</th>
                      <th className="py-2.5 font-medium">Deskripsi Rencana Isi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {editionSections.map((sec, idx) => (
                      <tr key={sec.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-4 font-mono tabular-nums text-slate-500">
                          {String(idx + 1).padStart(2, "0")}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-slate-900">{sec.title}</td>
                        <td className="py-3 pr-4 font-mono tabular-nums text-slate-700">
                          Hal {sec.startPage || idx + 1}
                          {(sec.pageSpan || 1) > 1
                            ? `–${(sec.startPage || idx + 1) + (sec.pageSpan || 1) - 1}`
                            : ""}
                        </td>
                        <td className="py-3 pr-4 font-mono tabular-nums text-slate-700">
                          {sec.pageSpan || 1} hal
                        </td>
                        <td className="py-3 text-slate-600">{sec.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // mode === "rubrics"
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Manajemen Rubrik & Kategori Majalah
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Tambah, ubah, kurangi, atau urutkan rubrik edisi aktif, serta jelajahi 16 struktur rubrik standar sekolah.
          </p>
        </div>
        {editions.length > 0 && (
          <select
            value={activeEdition?.id || ""}
            onChange={(e) => onSelectEdition(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50"
          >
            {editions.map((ed) => (
              <option key={ed.id} value={ed.id}>
                {ed.magazineName}
              </option>
            ))}
          </select>
        )}
      </div>

      {activeEdition && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Rubrik Aktif di Edisi: {activeEdition.magazineName}
          </h2>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newRubrikTitle}
              onChange={(e) => setNewRubrikTitle(e.target.value)}
              placeholder="Nama rubrik baru..."
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={newRubrikDesc}
              onChange={(e) => setNewRubrikDesc(e.target.value)}
              placeholder="Deskripsi singkat isi rubrik..."
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={async () => {
                if (!isAuthenticated) {
                  onRequireSignIn();
                  return;
                }
                if (!newRubrikTitle.trim()) return;
                const nextOrder = editionSections.length;
                await onSaveSection(
                  {
                    id: makeId("sec"),
                    editionId: activeEdition.id,
                    schoolId: activeEdition.schoolId,
                    ownerId: activeEdition.ownerId,
                    title: newRubrikTitle.trim().toUpperCase(),
                    rubrikType: newRubrikTitle.trim().toUpperCase(),
                    description: newRubrikDesc.trim() || "Rubrik tambahan sekolah",
                    orderIndex: nextOrder,
                    startPage: nextOrder + 1,
                    pageSpan: 1,
                    accentColor: "#1E40AF",
                    status: activeEdition.status === "published" ? "published" : "draft",
                  },
                  true
                );
                setNewRubrikTitle("");
                setNewRubrikDesc("");
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Rubrik
            </button>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {editionSections.map((sec, idx) => (
              <div
                key={sec.id}
                className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">
                    {String(idx + 1).padStart(2, "0")}. {sec.title}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {sec.description}
                  </p>
                </div>
                {isAuthenticated && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={async () => {
                        const prev = editionSections[idx - 1];
                        await Promise.all([
                          onSaveSection({ ...sec, orderIndex: prev.orderIndex }, false),
                          onSaveSection({ ...prev, orderIndex: sec.orderIndex }, false),
                        ]);
                      }}
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === editionSections.length - 1}
                      onClick={async () => {
                        const next = editionSections[idx + 1];
                        await Promise.all([
                          onSaveSection({ ...sec, orderIndex: next.orderIndex }, false),
                          onSaveSection({ ...next, orderIndex: sec.orderIndex }, false),
                        ]);
                      }}
                      className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteSection(sec.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Katalog 16 Rubrik Standar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Katalog 16 Rubrik Standar Majalah Sekolah
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {DEFAULT_RUBRIK_CATALOG.map((item) => (
            <div
              key={item.rubrikType}
              className="p-3.5 border border-slate-200 rounded-lg space-y-1.5"
            >
              <p className="text-xs font-semibold text-slate-900">{item.title}</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">{item.description}</p>
              <p className="text-[10px] text-slate-400 pt-1">
                {item.subtopics.join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
