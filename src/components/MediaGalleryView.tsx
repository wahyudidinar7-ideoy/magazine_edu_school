import React, { useEffect, useRef, useState } from "react";
import { Sliders, Trash2, Upload } from "lucide-react";
import { MediaItem, School } from "../types/magazine";
import { makeId } from "../services/firestoreService";

interface MediaGalleryViewProps {
  media: MediaItem[];
  activeSchool: School | null;
  ownerId: string;
  isAuthenticated: boolean;
  onSaveMedia: (item: MediaItem, isNew?: boolean) => Promise<void>;
  onDeleteMedia: (id: string) => Promise<void>;
  onRequireSignIn: () => void;
}

export const MediaGalleryView: React.FC<MediaGalleryViewProps> = ({
  media,
  activeSchool,
  ownerId,
  isAuthenticated,
  onSaveMedia,
  onDeleteMedia,
  onRequireSignIn,
}) => {
  const [filterType, setFilterType] = useState<"all" | "photo" | "logo" | "illustration">("all");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Kegiatan Sekolah");
  const [mediaType, setMediaType] = useState<MediaItem["mediaType"]>("photo");
  const [caption, setCaption] = useState("");
  const [photographer, setPhotographer] = useState("");
  const [previewDataUrl, setPreviewDataUrl] = useState<string>("");
  const [dimensions, setDimensions] = useState<{ w: number; h: number }>({ w: 1200, h: 900 });
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Crop & Enhancement Modal state
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [aspectCrop, setAspectCrop] = useState<"original" | "16:9" | "4:3" | "1:1">("original");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Resize cleanly so Firestore document stays well under 180KB
        const maxDim = 960;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        ctx?.drawImage(img, 0, 0, w, h);
        const compressed = c.toDataURL("image/jpeg", 0.78);
        setPreviewDataUrl(compressed);
        setDimensions({ w: img.width, h: img.height });
        if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveUpload = async () => {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    if (!previewDataUrl || !title.trim()) {
      setMsg("Pilih file gambar dan isi judul media terlebih dahulu.");
      return;
    }
    setUploading(true);
    try {
      const qualityScore: MediaItem["qualityScore"] =
        dimensions.w >= 900 ? "high" : dimensions.w >= 500 ? "medium" : "low";
      const item: MediaItem = {
        id: makeId("med"),
        schoolId: activeSchool?.id || "default-school",
        ownerId,
        title: title.trim().slice(0, 160),
        category,
        mediaType,
        url: previewDataUrl.slice(0, 175000),
        caption: caption.trim().slice(0, 300),
        photographer: photographer.trim().slice(0, 120) || "Tim Dokumentasi Sekolah",
        width: dimensions.w,
        height: dimensions.h,
        qualityScore,
        isAiGenerated: false,
      };
      await onSaveMedia(item, true);
      setTitle("");
      setCaption("");
      setPhotographer("");
      setPreviewDataUrl("");
      setMsg("Media berhasil disimpan ke Galeri Sekolah.");
      setTimeout(() => setMsg(null), 2500);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    if (!editingItem || !canvasRef.current) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (aspectCrop !== "original") {
        const [aw, ah] = aspectCrop.split(":").map(Number);
        const targetRatio = aw / ah;
        const currRatio = img.width / img.height;
        if (currRatio > targetRatio) {
          sw = Math.round(img.height * targetRatio);
          sx = Math.round((img.width - sw) / 2);
        } else {
          sh = Math.round(img.width / targetRatio);
          sy = Math.round((img.height - sh) / 2);
        }
      }

      const maxW = 720;
      const outW = Math.min(maxW, sw);
      const outH = Math.round((outW * sh) / sw);
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
    };
    img.src = editingItem.url;
  }, [editingItem, brightness, contrast, saturate, aspectCrop]);

  const handleSaveEnhanced = async () => {
    if (!editingItem || !canvasRef.current) return;
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    const dataUrl = canvasRef.current.toDataURL("image/jpeg", 0.82);
    await onSaveMedia(
      {
        ...editingItem,
        url: dataUrl.slice(0, 175000),
        width: canvasRef.current.width,
        height: canvasRef.current.height,
      },
      false
    );
    setEditingItem(null);
    setMsg("Hasil crop dan peningkatan foto berhasil disimpan.");
    setTimeout(() => setMsg(null), 2500);
  };

  const filtered = media.filter((m) =>
    filterType === "all" ? true : m.mediaType === filterType
  );

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              Manajemen Foto, Logo & Ilustrasi Sekolah
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Utamakan foto asli kegiatan sekolah. Lengkapi caption dan kredit fotografer untuk dokumentasi yang akurat.
            </p>
          </div>
          {msg && <span className="text-xs font-medium text-sky-700">{msg}</span>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-dashed border-slate-300 rounded-xl p-4 flex flex-col items-center justify-center text-center bg-slate-50/50">
            {previewDataUrl ? (
              <img
                src={previewDataUrl}
                alt="Pratinjau Unggahan"
                className="max-h-36 rounded-lg object-contain mb-2"
              />
            ) : (
              <Upload className="w-6 h-6 text-slate-400 mb-2" />
            )}
            <label className="cursor-pointer px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800">
              Pilih Foto / Logo
              <input
                type="file"
                accept="image/*"
                onChange={handleFilePick}
                className="hidden"
              />
            </label>
            <p className="text-[11px] text-slate-500 mt-2">
              {previewDataUrl
                ? `${dimensions.w} x ${dimensions.h} px`
                : "PNG / JPG · Otomatis dioptimalkan"}
            </p>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Judul Foto / Media
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Upacara Hari Pendidikan Nasional"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jenis Media
              </label>
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as MediaItem["mediaType"])}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="photo">Foto Kegiatan</option>
                <option value="logo">Logo Sekolah / Lembaga</option>
                <option value="illustration">Ilustrasi / Karya Gambar</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kategori Rubrik
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kredit Fotografer / Kreator
              </label>
              <input
                type="text"
                value={photographer}
                onChange={(e) => setPhotographer(e.target.value)}
                placeholder="Contoh: Ekskul Fotografi / Nama Siswa"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2 flex flex-col sm:flex-row gap-2 items-end">
              <div className="flex-1 w-full">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Caption Foto
                </label>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Keterangan singkat peristiwa atau karya..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={handleSaveUpload}
                className="px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
              >
                {uploading ? "Menyimpan..." : "Simpan ke Galeri"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Grid */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 tabular-nums">
            Koleksi Media Sekolah ({filtered.length})
          </h2>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {[
              { id: "all", label: "Semua" },
              { id: "photo", label: "Foto" },
              { id: "logo", label: "Logo" },
              { id: "illustration", label: "Ilustrasi" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterType(f.id as typeof filterType)}
                className={`px-3 py-1 text-xs font-medium rounded-md ${
                  filterType === f.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="border border-slate-200 rounded-xl overflow-hidden bg-white flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={item.url}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 truncate">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                    {item.category || "Umum"} · {item.photographer || "Redaksi"} · Kualitas:{" "}
                    {item.qualityScore === "high"
                      ? "Tinggi"
                      : item.qualityScore === "medium"
                        ? "Sedang"
                        : "Rendah"}
                  </p>
                  {item.caption && (
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                      {item.caption}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(item);
                      setBrightness(100);
                      setContrast(100);
                      setSaturate(100);
                      setAspectCrop("original");
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    Crop & Enhance
                  </button>
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={() => void onDeleteMedia(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-600"
                      aria-label="Hapus media"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Crop & Enhancement Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-900">
                Crop & Peningkatan Kualitas: {editingItem.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                Tutup
              </button>
            </div>

            <div className="bg-slate-100 rounded-lg p-3 flex justify-center max-h-72 overflow-hidden">
              <canvas ref={canvasRef} className="max-h-64 w-auto rounded" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Rasio Crop
                </label>
                <div className="flex gap-1.5">
                  {(["original", "16:9", "4:3", "1:1"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setAspectCrop(r)}
                      className={`px-2.5 py-1 rounded border ${
                        aspectCrop === r
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white text-slate-700 border-slate-300"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1 tabular-nums">
                  Kecerahan: {brightness}%
                </label>
                <input
                  type="range"
                  min={60}
                  max={140}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1 tabular-nums">
                  Kontras: {contrast}%
                </label>
                <input
                  type="range"
                  min={70}
                  max={150}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1 tabular-nums">
                  Saturasi Warna (0 = Hitam Putih): {saturate}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={150}
                  value={saturate}
                  onChange={(e) => setSaturate(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-lg text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveEnhanced}
                className="px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                Simpan Perubahan Foto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
