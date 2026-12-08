import React from "react";
import { ArrowRight, BookOpen, Copy, Eye, PenTool, PlusSquare, Sparkles } from "lucide-react";
import {
  Article,
  Contribution,
  Edition,
  MagazinePage,
  MediaItem,
  NavTab,
  WORKFLOW_STATUS_LABELS,
} from "../types/magazine";
import { DEMO_IMAGES } from "../data/presets";

interface DashboardViewProps {
  editions: Edition[];
  pages: MagazinePage[];
  articles: Article[];
  contributions: Contribution[];
  media: MediaItem[];
  isAuthenticated: boolean;
  onNavigate: (tab: NavTab) => void;
  onOpenEditor: (editionId: string) => void;
  onOpenReader: (editionId: string) => void;
  onSeedDemo: () => void;
  seedingDemo: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  editions,
  pages,
  articles,
  contributions,
  media,
  isAuthenticated,
  onNavigate,
  onOpenEditor,
  onOpenReader,
  onSeedDemo,
  seedingDemo,
}) => {
  const totalPages = pages.length > 0
    ? pages.length
    : editions.reduce((acc, e) => acc + (e.pageCount || 0), 0);

  const statusCounts = {
    draft: editions.filter((e) => e.status === "draft").length,
    review: editions.filter((e) => e.status === "review" || e.status === "revision").length,
    ready: editions.filter((e) => e.status === "approved" || e.status === "ready").length,
    published: editions.filter((e) => e.status === "published").length,
  };

  const recentEditions = [...editions].slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Hero Summary Row */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Sistem Penerbitan Majalah Sekolah · Cetak & Digital
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-slate-900 mt-2 leading-tight">
            Kreativitas Sekolah dalam Setiap Lembaran
          </h1>
          <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
            Rancang edisi majalah dari 8 hingga 48+ halaman, susun rubrik bersama AI, sunting tata letak visual, dan ekspor PDF berkualitas cetak dalam satu ruang kerja terpadu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate("wizard")}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <PlusSquare className="w-4 h-4" />
            Buat Majalah Baru
          </button>
          {isAuthenticated && editions.length === 0 && (
            <button
              type="button"
              disabled={seedingDemo}
              onClick={onSeedDemo}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 bg-white text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {seedingDemo ? "Menyiapkan Edisi Demo..." : "Muat Edisi Demo 16 Halaman"}
            </button>
          )}
        </div>
      </div>

      {/* 4 Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Jumlah Edisi Majalah</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {editions.length}
          </p>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            {statusCounts.published} terbit · {editions.length - statusCounts.published} dalam proses
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Halaman Dibuat</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {totalPages}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Siap disunting di Editor Visual
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Artikel & Karya</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {articles.length + contributions.length}
          </p>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            {articles.length} artikel · {contributions.length} karya warga sekolah
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Foto & Ilustrasi</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {media.length}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Tersimpan di Galeri Sekolah
          </p>
        </div>
      </div>

      {/* Status Pengerjaan & Statistik Penerbitan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Majalah Terbaru</h2>
            <button
              type="button"
              onClick={() => onNavigate("collections")}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
            >
              Lihat Semua Koleksi
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentEditions.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600">
                Belum ada edisi majalah pada ruang kerja ini.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("wizard")}
                className="mt-4 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
              >
                Mulai Buat Edisi Pertama
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {recentEditions.map((ed) => (
                <div
                  key={ed.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-16 rounded-md overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <img
                        src={ed.coverImageUrl || DEMO_IMAGES.coverHero}
                        alt={ed.magazineName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">
                        {ed.magazineName} — {ed.mainTheme || "Edisi Sekolah"}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums truncate">
                        {ed.schoolName || "Sekolah"} · {ed.editionNumber || "Edisi"} · {ed.pageCount} halaman · {WORKFLOW_STATUS_LABELS[ed.status] || ed.status}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenReader(ed.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Baca
                    </button>
                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => onOpenEditor(ed.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        Sunting
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status Pengerjaan & Akses Cepat */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Status Pengerjaan</h2>
            <p className="text-xs text-slate-500 mt-1">
              Distribusi alur redaksi edisi majalah
            </p>
            <div className="mt-4 space-y-3">
              {[
                { label: "Draft Penyusunan", count: statusCounts.draft, color: "bg-slate-400" },
                { label: "Diperiksa / Direvisi", count: statusCounts.review, color: "bg-amber-500" },
                { label: "Disetujui / Siap Terbit", count: statusCounts.ready, color: "bg-sky-600" },
                { label: "Sudah Terbit", count: statusCounts.published, color: "bg-emerald-600" },
              ].map((row) => {
                const pct = editions.length > 0 ? Math.round((row.count / editions.length) * 100) : 0;
                return (
                  <div key={row.label}>
                    <div className="flex items-center justify-between text-xs text-slate-700 mb-1">
                      <span>{row.label}</span>
                      <span className="font-mono tabular-nums font-medium">{row.count} ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${row.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200 space-y-2">
            <p className="text-xs font-medium text-slate-500">Aksi Cepat Redaksi</p>
            <button
              type="button"
              onClick={() => onNavigate("articles")}
              className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-400" />
                Tulis Artikel dengan AI
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("gallery")}
              className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <Copy className="w-4 h-4 text-slate-400" />
                Kelola & Sunting Foto Sekolah
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
