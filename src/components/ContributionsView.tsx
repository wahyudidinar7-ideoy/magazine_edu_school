import React, { useEffect, useRef, useState } from "react";
import { Check, ExternalLink, Image as ImageIcon, Link2, Plus, Send, Sparkles, Trash2, Upload } from "lucide-react";
import { Contribution, MagazinePage, School } from "../types/magazine";
import { makeId } from "../services/firestoreService";

function getSafeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(trimmed)
      ? `https://${trimmed}`
      : "";
  if (!withProtocol) return "";
  try {
    const parsed = new URL(withProtocol);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
}

interface ContributionsViewProps {
  mode: "student" | "teacher";
  contributions: Contribution[];
  pages: MagazinePage[];
  activeSchool: School | null;
  ownerId: string;
  isAuthenticated: boolean;
  onSaveContribution: (item: Contribution, isNew?: boolean) => Promise<void>;
  onInjectTextToPage: (
    title: string,
    author: string,
    content: string,
    pageId: string,
    mediaUrl?: string
  ) => Promise<void>;
  onRequireSignIn: () => void;
}

const STUDENT_CATEGORIES = [
  "Cerpen Anak",
  "Puisi",
  "Pantun",
  "Cerita Pengalaman",
  "Gambar & Lukisan",
  "Kaligrafi",
  "Hasil Kerajinan",
  "Komik Edukasi",
  "Karya Sains",
  "Fotografi Anak",
  "Pendapat & Cita-cita",
];

const TEACHER_CATEGORIES = [
  "Artikel Pendidikan",
  "Praktik Baik Pembelajaran",
  "Modul & Media Pembelajaran",
  "Cerita Inspiratif Guru",
  "Puisi & Karya Sastra",
  "Opini Pendidikan",
  "Inovasi Pembelajaran",
];

export const ContributionsView: React.FC<ContributionsViewProps> = ({
  mode,
  contributions,
  pages,
  activeSchool,
  ownerId,
  isAuthenticated,
  onSaveContribution,
  onInjectTextToPage,
  onRequireSignIn,
}) => {
  const targetType = mode === "student" ? "peserta_didik" : "guru";
  const list = contributions.filter((c) => c.contributorType === targetType);
  const categories = mode === "student" ? STUDENT_CATEGORIES : TEACHER_CATEGORIES;

  const [selectedId, setSelectedId] = useState<string | null>(list[0]?.id || null);
  const [title, setTitle] = useState(list[0]?.title || "");
  const [contributorName, setContributorName] = useState(list[0]?.contributorName || "");
  const [classOrSubject, setClassOrSubject] = useState(list[0]?.classOrSubject || "");
  const [category, setCategory] = useState(list[0]?.category || categories[0]);
  const [content, setContent] = useState(list[0]?.content || "");
  const [mediaUrl, setMediaUrl] = useState(list[0]?.mediaUrl || "");
  const [productUrl, setProductUrl] = useState(list[0]?.productUrl || "");
  const [status, setStatus] = useState<Contribution["status"]>(list[0]?.status || "submitted");
  const [targetPageId, setTargetPageId] = useState(pages[0]?.id || "");
  const [aiBusy, setAiBusy] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const first = contributions.find((c) => c.contributorType === targetType);
    const defaultCats = mode === "student" ? STUDENT_CATEGORIES : TEACHER_CATEGORIES;
    setSelectedId(first?.id || null);
    setTitle(first?.title || "");
    setContributorName(first?.contributorName || "");
    setClassOrSubject(first?.classOrSubject || "");
    setCategory(first?.category || defaultCats[0]);
    setContent(first?.content || "");
    setMediaUrl(first?.mediaUrl || "");
    setProductUrl(first?.productUrl || "");
    setStatus(first?.status || "submitted");
    setMsg(null);
  }, [mode, targetType]);

  const selectItem = (item: Contribution) => {
    setSelectedId(item.id);
    setTitle(item.title);
    setContributorName(item.contributorName);
    setClassOrSubject(item.classOrSubject || "");
    setCategory(item.category || categories[0]);
    setContent(item.content || "");
    setMediaUrl(item.mediaUrl || "");
    setProductUrl(item.productUrl || "");
    setStatus(item.status);
  };

  const resetBlank = () => {
    setSelectedId(null);
    setTitle("");
    setContributorName("");
    setClassOrSubject("");
    setCategory(categories[0]);
    setContent("");
    setMediaUrl("");
    setProductUrl("");
    setStatus("submitted");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleStudentFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    setMsg(null);

    try {
      if (file.type.startsWith("image/")) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
          reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error("Format gambar tidak valid."));
            img.onload = () => {
              const maxDim = 960;
              let w = img.width;
              let h = img.height;
              if (w > maxDim || h > maxDim) {
                const ratio = Math.min(maxDim / w, maxDim / h);
                w = Math.round(w * ratio);
                h = Math.round(h * ratio);
              }
              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext("2d");
              ctx?.drawImage(img, 0, 0, w, h);
              let compressed = canvas.toDataURL("image/jpeg", 0.78);
              if (compressed.length > 175000) {
                compressed = canvas.toDataURL("image/jpeg", 0.55);
              }
              resolve(compressed.slice(0, 175000));
            };
            img.src = String(reader.result);
          };
          reader.readAsDataURL(file);
        });
        setMediaUrl(dataUrl);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^.]+$/, "").slice(0, 200));
        }
        setMsg(
          mode === "student"
            ? "File gambar karya siswa berhasil diunggah."
            : "File gambar karya guru berhasil diunggah."
        );
      } else if (file.type.startsWith("text/") || /\.(txt|md)$/i.test(file.name)) {
        const text = (await file.text()).slice(0, 20000);
        setContent(text);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^.]+$/, "").slice(0, 200));
        }
        setMsg(
          mode === "student"
            ? "Naskah karya siswa berhasil dimuat dari file."
            : "Naskah karya guru berhasil dimuat dari file."
        );
      } else {
        setMsg("Format file tidak didukung. Gunakan gambar (JPG/PNG/WEBP) atau teks (.TXT/.MD).");
      }
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Gagal mengunggah file karya.");
    } finally {
      setUploadingFile(false);
      e.target.value = "";
    }
  };

  const handleAiPolish = async () => {
    if (!content.trim()) return;
    setAiBusy(true);
    try {
      const res = await fetch("/api/ai/write-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: mode === "student" ? "student_polish" : "proofread",
          style: mode === "student" ? "Ceria dan ramah anak" : "Edukatif",
          schoolName: activeSchool?.name || "Sekolah",
          jenjang: activeSchool?.jenjang || "SMP/MTs",
          rubrik: mode === "student" ? "KARYA PESERTA DIDIK" : "KARYA GURU",
          topic: title,
          draftText: content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses AI.");
      if (data.content) setContent(data.content);
      setMsg(
        mode === "student"
          ? "Karya dirapikan oleh AI dengan tetap menjaga karakter asli penulis."
          : "Naskah disunting oleh AI sesuai kaidah ejaan baku."
      );
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Gagal memproses AI.");
    } finally {
      setAiBusy(false);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    if (!title.trim() || !contributorName.trim()) {
      setMsg("Judul karya dan nama penulis wajib diisi.");
      return;
    }
    const trimmedProduct = productUrl.trim();
    const safeLink = trimmedProduct ? getSafeHttpUrl(trimmedProduct) : "";
    if (mode === "teacher" && trimmedProduct && !safeLink) {
      setMsg("Format link produk tidak valid. Gunakan URL seperti https://...");
      return;
    }
    const isNew = !selectedId;
    const id = selectedId || makeId("ctr");
    await onSaveContribution(
      {
        id,
        schoolId: activeSchool?.id || "default-school",
        ownerId,
        contributorType: targetType,
        contributorName: contributorName.trim().slice(0, 120),
        classOrSubject: classOrSubject.trim().slice(0, 80),
        category,
        title: title.trim().slice(0, 200),
        content: content.slice(0, 20000),
        mediaUrl: mediaUrl ? mediaUrl.slice(0, 175000) : "",
        productUrl: mode === "teacher" ? safeLink.slice(0, 2000) : "",
        status,
      },
      isNew
    );
    setSelectedId(id);
    setMsg("Karya berhasil disimpan.");
    setTimeout(() => setMsg(null), 2500);
  };

  const safeProductUrl = getSafeHttpUrl(productUrl);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            {mode === "student" ? "Karya Peserta Didik" : "Karya Guru"} ({list.length})
          </h2>
          <button
            type="button"
            onClick={resetBlank}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-900 text-white text-xs font-medium rounded-md hover:bg-slate-800 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah
          </button>
        </div>

        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {list.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Belum ada kiriman karya.
            </p>
          ) : (
            list.map((c) => (
              <div
                key={c.id}
                onClick={() => selectItem(c)}
                className={`p-3 rounded-lg border cursor-pointer flex items-center gap-2.5 ${
                  selectedId === c.id
                    ? "border-slate-900 bg-slate-50"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                {c.mediaUrl && (
                  <img
                    src={c.mediaUrl}
                    alt={c.title}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded object-cover border border-slate-200 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">{c.title}</p>
                  <p className="text-[11px] text-slate-500 mt-1 truncate">
                    {c.contributorName} · {c.category} · {c.status}
                  </p>
                  {mode === "teacher" && c.productUrl && (
                    <p className="text-[10px] text-sky-700 mt-0.5 flex items-center gap-1 truncate">
                      <Link2 className="w-3 h-3 shrink-0" />
                      Link produk tersedia
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              {mode === "student"
                ? "Kurasi Karya Peserta Didik"
                : "Kurasi Karya & Praktik Baik Guru"}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {mode === "student"
                ? "Himpun cerpen, puisi, pantun, karya seni, dan sains siswa tanpa menghilangkan suara asli penulisnya."
                : "Kelola artikel pendidikan, modul ajar, inovasi, dan cerita inspiratif Bapak/Ibu guru."}
            </p>
          </div>
          <button
            type="button"
            disabled={aiBusy}
            onClick={handleAiPolish}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {aiBusy ? "Menyunting..." : "Rapikan Ejaan dengan AI"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Judul Karya
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Kategori Karya
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {mode === "student" ? "Nama Peserta Didik" : "Nama Guru"}
            </label>
            <input
              type="text"
              value={contributorName}
              onChange={(e) => setContributorName(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {mode === "student" ? "Kelas" : "Mata Pelajaran / Bidang"}
            </label>
            <input
              type="text"
              value={classOrSubject}
              onChange={(e) => setClassOrSubject(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="p-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-slate-600" />
                {mode === "student"
                  ? "Upload Karya Siswa (Opsional)"
                  : "Upload Karya / Dokumentasi Guru (Opsional)"}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {mode === "student"
                  ? "Unggah foto lukisan, kaligrafi, komik, kerajinan, fotografi siswa (JPG/PNG/WEBP), atau naskah (.TXT/.MD) jika ada."
                  : "Unggah foto media pembelajaran, sampul modul, dokumentasi praktik baik (JPG/PNG/WEBP), atau naskah (.TXT/.MD) jika ada."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.txt,.md"
                onChange={handleStudentFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingFile}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                {uploadingFile ? "Memproses..." : mediaUrl ? "Ganti File Karya" : "Upload Karya"}
              </button>
              {mediaUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setMediaUrl("");
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-rose-200 text-rose-700 bg-white text-xs font-medium rounded-lg hover:bg-rose-50 whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus
                </button>
              )}
            </div>
          </div>

          {mediaUrl && (
            <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
              <img
                src={mediaUrl}
                alt={title || (mode === "student" ? "Lampiran karya peserta didik" : "Lampiran karya guru")}
                referrerPolicy="no-referrer"
                className="w-28 h-24 object-cover rounded-lg border border-slate-200 bg-white shrink-0"
              />
              <div className="text-xs text-slate-600 space-y-1">
                <p className="font-medium text-slate-800">Lampiran visual karya siap dimuat</p>
                <p className="text-[11px] text-slate-500">
                  {mode === "student"
                    ? "Gambar ini tersimpan bersama karya siswa dan otomatis disertakan saat dimuat ke halaman majalah."
                    : "Gambar ini tersimpan bersama karya guru dan otomatis disertakan saat dimuat ke halaman majalah."}
                </p>
              </div>
            </div>
          )}
        </div>

        {mode === "teacher" && (
          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
            <label className="block text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-slate-600" />
              Link Produk yang Dapat Diakses (Opsional)
            </label>
            <p className="text-[11px] text-slate-500">
              Tautkan modul ajar, video praktik baik, media pembelajaran interaktif, atau publikasi (Google Drive, YouTube, Canva, LMS, dll).
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                type="url"
                value={productUrl}
                onChange={(e) => setProductUrl(e.target.value)}
                placeholder="https://drive.google.com/... atau https://..."
                maxLength={2000}
                className="flex-1 min-w-[220px] px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              />
              {safeProductUrl ? (
                <a
                  href={safeProductUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka Link Produk
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-400 border border-slate-200 text-xs font-medium rounded-lg whitespace-nowrap">
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka Link Produk
                </span>
              )}
            </div>
            {productUrl.trim() && !safeProductUrl && (
              <p className="text-[11px] text-rose-600">
                Masukkan tautan web yang valid (misalnya diawali https://...).
              </p>
            )}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Isi Karya / Deskripsi
          </label>
          <textarea
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2.5 text-sm leading-relaxed border border-slate-300 rounded-lg"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Contribution["status"])}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="submitted">Masuk (Submitted)</option>
              <option value="curated">Dikurasi Editor</option>
              <option value="revision">Perlu Revisi</option>
              <option value="published">Siap / Dimuat</option>
            </select>

            {pages.length > 0 && (
              <>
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
                    if (!pgId || (!content.trim() && !mediaUrl && !safeProductUrl)) return;
                    const injectedContent =
                      mode === "teacher" && safeProductUrl && !content.includes(safeProductUrl)
                        ? `${content.trim() ? `${content.trim()}\n\n` : ""}Tautan Produk: ${safeProductUrl}`
                        : content;
                    await onInjectTextToPage(
                      title,
                      `${contributorName} (${classOrSubject || category})`,
                      injectedContent,
                      pgId,
                      mediaUrl ? mediaUrl : undefined
                    );
                    setMsg("Karya dimasukkan ke halaman majalah.");
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-800 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  Muat ke Halaman
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {msg && <span className="text-xs font-medium text-sky-700">{msg}</span>}
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              Simpan Karya
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
