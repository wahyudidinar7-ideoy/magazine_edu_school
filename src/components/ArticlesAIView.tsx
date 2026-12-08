import React, { useState } from "react";
import { AlertTriangle, Check, Plus, Send, Sparkles, Trash2 } from "lucide-react";
import { DEFAULT_RUBRIK_CATALOG, WRITING_STYLES } from "../data/presets";
import {
  Article,
  Edition,
  LANGUAGE_LABELS,
  LanguageCode,
  MagazinePage,
  School,
  WritingStyle,
} from "../types/magazine";
import { makeId } from "../services/firestoreService";

interface ArticlesAIViewProps {
  articles: Article[];
  editions: Edition[];
  pages: MagazinePage[];
  activeSchool: School | null;
  ownerId: string;
  isAuthenticated: boolean;
  onSaveArticle: (article: Article, isNew?: boolean) => Promise<void>;
  onDeleteArticle: (id: string) => Promise<void>;
  onInjectArticleToPage: (article: Article, pageId: string) => Promise<void>;
  onRequireSignIn: () => void;
}

const AI_TASKS = [
  { id: "news", label: "Berita Sekolah (5W+1H)" },
  { id: "education_article", label: "Artikel Pendidikan" },
  { id: "headline", label: "Headline & Subheadline" },
  { id: "editorial_foreword", label: "Kata Pengantar / Salam Redaksi" },
  { id: "school_profile", label: "Profil Sekolah" },
  { id: "student_polish", label: "Kembangkan Karya Siswa" },
  { id: "proofread", label: "Sunting Ejaan & Tata Bahasa" },
  { id: "photo_narrative", label: "Narasi Foto Dokumenter" },
  { id: "caption", label: "Caption Foto" },
  { id: "summary", label: "Ringkasan Artikel" },
  { id: "toc", label: "Pengantar Daftar Isi" },
] as const;

export const ArticlesAIView: React.FC<ArticlesAIViewProps> = ({
  articles,
  editions,
  pages,
  activeSchool,
  ownerId,
  isAuthenticated,
  onSaveArticle,
  onDeleteArticle,
  onInjectArticleToPage,
  onRequireSignIn,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(articles[0]?.id || null);
  const [title, setTitle] = useState(articles[0]?.title || "");
  const [subtitle, setSubtitle] = useState(articles[0]?.subtitle || "");
  const [rubrik, setRubrik] = useState(articles[0]?.rubrik || "BERITA SEKOLAH");
  const [authorName, setAuthorName] = useState(articles[0]?.authorName || "");
  const [style, setStyle] = useState<WritingStyle>(
    (articles[0]?.style as WritingStyle) || "Jurnalistik"
  );
  const [summary, setSummary] = useState(articles[0]?.summary || "");
  const [content, setContent] = useState(articles[0]?.content || "");
  const [factCheckPending, setFactCheckPending] = useState(
    articles[0]?.factCheckPending || false
  );
  const [status, setStatus] = useState<Article["status"]>(articles[0]?.status || "draft");

  // AI Panel states
  const [aiTask, setAiTask] = useState<string>("news");
  const [aiLanguage, setAiLanguage] = useState<LanguageCode>(activeSchool?.language || "id");
  const [aiTopic, setAiTopic] = useState("");
  const [aiFacts, setAiFacts] = useState("");
  const [aiNotes, setAiNotes] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [targetPageId, setTargetPageId] = useState<string>(pages[0]?.id || "");
  const [toast, setToast] = useState<string | null>(null);

  const loadArticleIntoForm = (art: Article) => {
    setSelectedId(art.id);
    setTitle(art.title);
    setSubtitle(art.subtitle || "");
    setRubrik(art.rubrik || "BERITA SEKOLAH");
    setAuthorName(art.authorName || "");
    setStyle((art.style as WritingStyle) || "Jurnalistik");
    setSummary(art.summary || "");
    setContent(art.content);
    setFactCheckPending(Boolean(art.factCheckPending));
    setStatus(art.status);
    setAiNotes([]);
  };

  const handleNewBlank = () => {
    setSelectedId(null);
    setTitle("");
    setSubtitle("");
    setRubrik("BERITA SEKOLAH");
    setAuthorName("");
    setStyle("Jurnalistik");
    setSummary("");
    setContent("");
    setFactCheckPending(false);
    setStatus("draft");
    setAiNotes([]);
  };

  const handleRunAI = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/write-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: aiTask,
          style,
          language: aiLanguage,
          jenjang: activeSchool?.jenjang || "SMP/MTs",
          schoolName: activeSchool?.name || "Sekolah Nusantara",
          rubrik,
          topic: aiTopic || title,
          facts: aiFacts,
          draftText: content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses Penulis AI.");
      if (data.title) setTitle(data.title);
      if (data.subtitle) setSubtitle(data.subtitle);
      if (data.summary) setSummary(data.summary);
      if (data.content) setContent(data.content);
      setFactCheckPending(Boolean(data.factCheckPending));
      setAiNotes(Array.isArray(data.verificationNotes) ? data.verificationNotes : []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Gagal menghubungi layanan AI.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    if (!title.trim() || !content.trim()) {
      setToast("Judul dan isi naskah wajib diisi.");
      return;
    }
    setSaving(true);
    try {
      const isNew = !selectedId;
      const id = selectedId || makeId("art");
      const hasMarker = content.includes("[PERLU VERIFIKASI EDITOR");
      const payload: Article = {
        id,
        schoolId: activeSchool?.id || editions[0]?.schoolId || "default-school",
        ownerId,
        editionId: editions[0]?.id,
        title: title.trim().slice(0, 200),
        subtitle: subtitle.trim().slice(0, 300),
        rubrik,
        authorName: authorName.trim() || "Tim Redaksi",
        style,
        summary: summary.trim().slice(0, 600),
        content: content.slice(0, 25000),
        factCheckPending: hasMarker || factCheckPending,
        status,
      };
      await onSaveArticle(payload, isNew);
      setSelectedId(id);
      setToast("Artikel berhasil disimpan ke basis data.");
      setTimeout(() => setToast(null), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
      {/* Left Article List */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Naskah & Berita ({articles.length})
          </h2>
          <button
            type="button"
            onClick={handleNewBlank}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-900 text-white text-xs font-medium rounded-md hover:bg-slate-800"
          >
            <Plus className="w-3.5 h-3.5" />
            Baru
          </button>
        </div>

        {articles.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            Belum ada artikel tersimpan.
          </p>
        ) : (
          <div className="space-y-2 max-h-[640px] overflow-y-auto">
            {articles.map((art) => (
              <div
                key={art.id}
                onClick={() => loadArticleIntoForm(art)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedId === art.id
                    ? "border-slate-900 bg-slate-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900 line-clamp-2">
                    {art.title}
                  </p>
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void onDeleteArticle(art.id);
                      }}
                      className="text-slate-400 hover:text-rose-600 p-0.5 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 mt-1 truncate">
                  {art.rubrik || "Umum"} · {art.status}
                  {art.factCheckPending ? " · Perlu Verifikasi" : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Workspace: AI Content Writer + Editor */}
      <div className="space-y-5">
        {/* AI Writer Studio */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-700" />
                Penulis Konten AI Berbasis Fakta
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                AI tidak mengarang data sekolah. Fakta yang belum tersedia ditandai otomatis untuk diverifikasi editor.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                Fungsi AI
              </label>
              <select
                value={aiTask}
                onChange={(e) => setAiTask(e.target.value)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {AI_TASKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                Gaya Bahasa
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as WritingStyle)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {WRITING_STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                Bahasa Penulisan
              </label>
              <select
                value={aiLanguage}
                onChange={(e) => setAiLanguage(e.target.value as LanguageCode)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {Object.entries(LANGUAGE_LABELS).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                Topik / Ide Utama
              </label>
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Contoh: Liputan Lomba Kebersihan Kelas & Sekolah Adiwiyata"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">
                Fakta Terverifikasi (Nama, Tanggal, Lokasi, Kutipan Asli)
              </label>
              <input
                type="text"
                value={aiFacts}
                onChange={(e) => setAiFacts(e.target.value)}
                placeholder="Contoh: Dilaksanakan 12 Nov 2026 di aula sekolah, diikuti 18 kelas"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {aiError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg">
              {aiError}
            </div>
          )}

          {aiNotes.length > 0 && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-1">
              <p className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Catatan Verifikasi Fakta untuk Editor
              </p>
              <ul className="list-disc pl-5 text-xs text-amber-800 space-y-0.5">
                {aiNotes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleRunAI}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {aiLoading ? "Sedang Menulis..." : "Proses dengan Penulis AI"}
            </button>
          </div>
        </div>

        {/* Manual Article Form */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Judul Artikel / Berita
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm font-medium border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Rubrik
              </label>
              <select
                value={rubrik}
                onChange={(e) => setRubrik(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {DEFAULT_RUBRIK_CATALOG.map((r) => (
                  <option key={r.rubrikType} value={r.title}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Subheadline / Deck
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Penulis / Pewarta
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Ringkasan Singkat
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Isi Naskah Lengkap
            </label>
            <textarea
              rows={11}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3 py-2.5 text-sm leading-relaxed border border-slate-300 rounded-lg"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Article["status"])}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="draft">Draft</option>
                <option value="review">Diperiksa Editor</option>
                <option value="revision">Revisi</option>
                <option value="approved">Disetujui</option>
                <option value="published">Terbit</option>
              </select>

              {pages.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <select
                    value={targetPageId || pages[0]?.id || ""}
                    onChange={(e) => setTargetPageId(e.target.value)}
                    className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white max-w-[180px]"
                  >
                    {pages.map((p) => (
                      <option key={p.id} value={p.id}>
                        Hal {p.pageNumber} ({p.rubrikTitle})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!isAuthenticated) {
                        onRequireSignIn();
                        return;
                      }
                      const pgId = targetPageId || pages[0]?.id;
                      if (!pgId || !content.trim()) return;
                      await onInjectArticleToPage(
                        {
                          id: selectedId || makeId("art"),
                          schoolId: activeSchool?.id || "default-school",
                          ownerId,
                          title,
                          subtitle,
                          rubrik,
                          authorName,
                          content,
                          status,
                        },
                        pgId
                      );
                      setToast("Naskah berhasil dimasukkan ke halaman majalah.");
                      setTimeout(() => setToast(null), 2500);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Muat ke Halaman
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              {toast && <span className="text-xs font-medium text-sky-700">{toast}</span>}
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                {saving ? "Menyimpan..." : "Simpan Artikel"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
