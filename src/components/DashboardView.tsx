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
  const totalPages =
    pages.length > 0
      ? pages.length
      : editions.reduce((acc, e) => acc + (e.pageCount || 0), 0);

  const statusCounts = {
    draft: editions.filter((e) => e.status === "draft").length,
    review: editions.filter((e) => e.status === "review" || e.status === "revision").length,
    ready: editions.filter((e) => e.status === "approved" || e.status === "ready").length,
    published: editions.filter((e) => e.status === "published").length,
  };

  const recentEditions = [...editions].slice(0, 6);
  const featuredEdition = recentEditions[0] || null;

  return (
    <div className="space-y-8">
      {/* Studio Workspace Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Personal School Magazine Production Studio · Desktop Publishing & Print
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-slate-900 mt-2 leading-tight">
            Studio Produksi Majalah Sekolah Pribadi
          </h1>
          <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
            Rancang spesifikasi kertas dan bleed, susun peta halaman (flatplan), sunting tata letak kolom dan foto secara presisi, jalankan preflight pra-cetak, dan ekspor master PDF siap cetak dalam satu meja kerja pribadi.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {featuredEdition && isAuthenticated && (
            <button
              type="button"
              onClick={() => onOpenEditor(featuredEdition.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <PenTool className="w-4 h-4" />
              Buka Studio Tata Letak
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate("wizard")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              featuredEdition && isAuthenticated
                ? "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            <PlusSquare className="w-4 h-4" />
            Proyek Majalah Baru
          </button>
          {isAuthenticated && editions.length === 0 && (
            <button
              type="button"
              disabled={seedingDemo}
              onClick={onSeedDemo}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 bg-white text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {seedingDemo ? "Menyiapkan Proyek Demo..." : "Muat Proyek Demo 16 Halaman"}
            </button>
          )}
        </div>
      </div>

      {/* 4 Key Production Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Proyek Edisi</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {editions.length}
          </p>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            {statusCounts.ready + statusCounts.published} siap cetak · {statusCounts.draft + statusCounts.review} proses
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Lembar Tata Letak</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {totalPages}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Halaman siap disunting & diproofing
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Bank Naskah & Karya</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {articles.length + contributions.length}
          </p>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            {articles.length} naskah · {contributions.length} karya kurasi
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Aset Visual Studio</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-900 mt-2">
            {media.length}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Tersimpan di Pustaka Foto
          </p>
        </div>
      </div>

      {/* Proyek Produksi & Akses Meja Kerja */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Proyek Majalah Anda</h2>
            <button
              type="button"
              onClick={() => onNavigate("collections")}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap"
            >
              Semua Proyek
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentEditions.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600">
                Belum ada proyek majalah di meja studio Anda.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("wizard")}
                className="mt-4 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
              >
                Mulai Proyek Pertama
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
                        {ed.paperSize || "A4"} {ed.orientation || "portrait"} · {ed.pageCount} halaman ·{" "}
                        {ed.colorMode === "bw" ? "Hitam Putih" : "Berwarna"} ·{" "}
                        {WORKFLOW_STATUS_LABELS[ed.status] || ed.status}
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
                      Proof Cetak
                    </button>
                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => onOpenEditor(ed.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        Tata Letak
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tahap Produksi & Meja Kerja Cepat */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Tahap Produksi</h2>
            <p className="text-xs text-slate-500 mt-1">
              Status kesiapan cetak proyek majalah
            </p>
            <div className="mt-4 space-y-3">
              {[
                { label: "Draft Produksi", count: statusCounts.draft, color: "bg-slate-400" },
                { label: "Proofreading & Revisi", count: statusCounts.review, color: "bg-amber-500" },
                { label: "Final & Siap Cetak", count: statusCounts.ready, color: "bg-sky-600" },
                { label: "Master Selesai", count: statusCounts.published, color: "bg-emerald-600" },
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
            <p className="text-xs font-medium text-slate-500">Alur Meja Studio</p>
            <button
              type="button"
              onClick={() => onNavigate("planning")}
              className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <Copy className="w-4 h-4 text-slate-400" />
                Peta Halaman (Flatplan)
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("articles")}
              className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-400" />
                Meja Naskah & AI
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
                Pustaka Foto & Crop
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
