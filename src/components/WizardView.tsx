import React, { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  DEFAULT_RUBRIK_CATALOG,
  DEFAULT_TEMPLATES,
  DEMO_IMAGES,
  MAGAZINE_THEMES,
  PAGE_COUNT_OPTIONS,
} from "../data/presets";
import {
  Edition,
  JenjangPendidikan,
  LANGUAGE_LABELS,
  LanguageCode,
  PageLayoutType,
  PaperSize,
  School,
} from "../types/magazine";

interface ArrangedRubrik {
  id: string;
  title: string;
  rubrikType: string;
  description: string;
  startPage: number;
  pageSpan: number;
  suggestedLayout: PageLayoutType;
  accentColor: string;
}

interface WizardViewProps {
  activeSchool: School | null;
  isAuthenticated: boolean;
  onCreateEdition: (params: {
    editionInput: Omit<
      Edition,
      "id" | "magazineId" | "schoolId" | "ownerId" | "createdAt" | "updatedAt"
    >;
    arrangedSections: ArrangedRubrik[];
  }) => Promise<void>;
  onRequireSignIn: () => void;
}

function distributeDefaultRubrics(pageCount: number, includeCover: boolean): ArrangedRubrik[] {
  // Select proportional rubrics so total pageSpan === pageCount
  const catalog = [...DEFAULT_RUBRIK_CATALOG];
  if (pageCount <= 8) {
    const core = [
      catalog[0], // Cover Depan
      catalog[1], // Salam Redaksi
      catalog[2], // Daftar Isi
      catalog[3], // Profil
      catalog[4], // Berita
      catalog[7], // Karya Siswa
      catalog[9], // Prestasi
      catalog[15], // Cover Belakang
    ].slice(0, pageCount);
    return core.map((c, idx) => ({
      id: `wiz-sec-${idx + 1}`,
      title: c.title,
      rubrikType: c.rubrikType,
      description: c.description,
      startPage: idx + 1,
      pageSpan: 1,
      suggestedLayout: c.suggestedLayout,
      accentColor: c.accentColor,
    }));
  }

  if (pageCount <= 16) {
    const subset = catalog.slice(0, pageCount - (includeCover ? 1 : 0));
    if (includeCover && subset.length < pageCount) {
      subset.push(catalog[15]);
    }
    return subset.map((c, idx) => ({
      id: `wiz-sec-${idx + 1}`,
      title: c.title,
      rubrikType: c.rubrikType,
      description: c.description,
      startPage: idx + 1,
      pageSpan: 1,
      suggestedLayout: c.suggestedLayout,
      accentColor: c.accentColor,
    }));
  }

  // > 16 pages: allocate all 16 and distribute remaining pages to main content rubriks
  const spans = new Array(16).fill(1);
  let remaining = pageCount - 16;
  const expandableIndices = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  let ptr = 0;
  while (remaining > 0) {
    spans[expandableIndices[ptr % expandableIndices.length]] += 1;
    remaining -= 1;
    ptr += 1;
  }

  let cursor = 1;
  return catalog.map((c, idx) => {
    const span = spans[idx];
    const row: ArrangedRubrik = {
      id: `wiz-sec-${idx + 1}`,
      title: c.title,
      rubrikType: c.rubrikType,
      description: c.description,
      startPage: cursor,
      pageSpan: span,
      suggestedLayout: c.suggestedLayout,
      accentColor: c.accentColor,
    };
    cursor += span;
    return row;
  });
}

export const WizardView: React.FC<WizardViewProps> = ({
  activeSchool,
  isAuthenticated,
  onCreateEdition,
  onRequireSignIn,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Tahap 1 — Identitas Majalah
  const [magazineName, setMagazineName] = useState("Cakrawala Sekolah");
  const [schoolName, setSchoolName] = useState(activeSchool?.name || "SMP Nusantara Cendekia");
  const [schoolAddress, setSchoolAddress] = useState(
    activeSchool?.address || "Jl. Pendidikan No. 12, Nusantara"
  );
  const [schoolLogoUrl, setSchoolLogoUrl] = useState(activeSchool?.logoUrl || DEMO_IMAGES.principalPortrait);
  const [jenjang, setJenjang] = useState<JenjangPendidikan>(activeSchool?.jenjang || "SMP/MTs");
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [editionNumber, setEditionNumber] = useState("Edisi 02");
  const [publishMonthYear, setPublishMonthYear] = useState("Desember 2026");
  const [mainTheme, setMainTheme] = useState("Membangun Generasi Kreatif dan Berkarakter");
  const [tagline, setTagline] = useState("Kreativitas Sekolah dalam Setiap Lembaran");
  const [principalName, setPrincipalName] = useState(
    activeSchool?.principalName || "Drs. Hendra Wijaya, M.Pd."
  );
  const [publisherInCharge, setPublisherInCharge] = useState("Wakil Kepala Sekolah Bidang Kesiswaan");
  const [editorialTeamSummary, setEditorialTeamSummary] = useState(
    "Dewan Guru Pembina Literasi, Tim Jurnalis OSIS, dan Ekskul Fotografi"
  );
  const [language, setLanguage] = useState<LanguageCode>(activeSchool?.language || "id");

  // Tahap 2 — Pengaturan Halaman
  const [pageCount, setPageCount] = useState<number>(16);
  const [customPageCount, setCustomPageCount] = useState<string>("16");
  const [paperSize, setPaperSize] = useState<PaperSize>("A4");
  const [customWidthMm, setCustomWidthMm] = useState<number>(210);
  const [customHeightMm, setCustomHeightMm] = useState<number>(297);
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [colorMode, setColorMode] = useState<"color" | "bw">("color");
  const [marginMm, setMarginMm] = useState<number>(15);
  const [bleedMm, setBleedMm] = useState<number>(3);
  const [safeAreaMm, setSafeAreaMm] = useState<number>(10);
  const [autoPageNumber, setAutoPageNumber] = useState<boolean>(true);
  const [showHeaderFooter, setShowHeaderFooter] = useState<boolean>(true);
  const [includeFrontBackCover, setIncludeFrontBackCover] = useState<boolean>(true);

  // Tahap 3 — Tema & Template Desain
  const [themeCategory, setThemeCategory] = useState<string>(MAGAZINE_THEMES[1]);
  const [customThemeInput, setCustomThemeInput] = useState<string>("");
  const [templateStyle, setTemplateStyle] = useState<string>("modern-minimalis");

  // Tahap 4 — Susunan Rubrik Otomatis
  const [arrangedSections, setArrangedSections] = useState<ArrangedRubrik[]>(() =>
    distributeDefaultRubrics(16, true)
  );
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const recalcStartPages = (rows: ArrangedRubrik[]): ArrangedRubrik[] => {
    let cursor = 1;
    return rows.map((r) => {
      const next = { ...r, startPage: cursor };
      cursor += r.pageSpan;
      return next;
    });
  };

  const handleSelectPageCount = (count: number) => {
    const clamped = Math.min(80, Math.max(4, count));
    setPageCount(clamped);
    setCustomPageCount(String(clamped));
    setArrangedSections(distributeDefaultRubrics(clamped, includeFrontBackCover));
  };

  const handleAiArrangeRubrics = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/arrange-rubrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: customThemeInput.trim() || `${themeCategory}: ${mainTheme}`,
          pageCount,
          jenjang,
          magazineName,
          schoolName,
          language,
          includeFrontBackCover,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyusun rubrik otomatis dengan AI.");
      }
      if (Array.isArray(data.sections) && data.sections.length > 0) {
        let cursor = 1;
        const normalized: ArrangedRubrik[] = data.sections.map(
          (s: Partial<ArrangedRubrik>, idx: number) => {
            const span = Math.max(1, Number(s.pageSpan) || 1);
            const item: ArrangedRubrik = {
              id: `ai-sec-${idx + 1}`,
              title: s.title || `Rubrik ${idx + 1}`,
              rubrikType: s.rubrikType || s.title || "BERITA SEKOLAH",
              description: s.description || "",
              startPage: cursor,
              pageSpan: span,
              suggestedLayout: (s.suggestedLayout as PageLayoutType) || "two-col",
              accentColor:
                DEFAULT_RUBRIK_CATALOG.find((d) =>
                  (s.title || "").toUpperCase().includes(d.rubrikType)
                )?.accentColor || "#1E40AF",
            };
            cursor += span;
            return item;
          }
        );
        setArrangedSections(normalized);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Terjadi kesalahan saat memanggil AI.");
    } finally {
      setAiLoading(false);
    }
  };

  const totalAllocatedPages = arrangedSections.reduce((sum, s) => sum + s.pageSpan, 0);

  const handleFinishWizard = async () => {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    setCreating(true);
    try {
      await onCreateEdition({
        editionInput: {
          magazineName: magazineName.trim() || "Majalah Sekolah",
          schoolName: schoolName.trim(),
          schoolAddress: schoolAddress.trim(),
          schoolLogoUrl: schoolLogoUrl.trim() || undefined,
          jenjang,
          academicYear: academicYear.trim(),
          editionNumber: editionNumber.trim(),
          publishMonthYear: publishMonthYear.trim(),
          mainTheme: mainTheme.trim(),
          themeCategory: customThemeInput.trim() || themeCategory,
          tagline: tagline.trim(),
          principalName: principalName.trim(),
          publisherInCharge: publisherInCharge.trim(),
          editorialTeamSummary: editorialTeamSummary.trim(),
          pageCount: totalAllocatedPages,
          paperSize,
          customWidthMm,
          customHeightMm,
          orientation,
          colorMode,
          marginMm,
          bleedMm,
          safeAreaMm,
          autoPageNumber,
          showHeaderFooter,
          includeFrontBackCover,
          templateStyle,
          language,
          status: "draft",
          coverImageUrl: DEMO_IMAGES.coverHero,
        },
        arrangedSections,
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header & Stepper */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <p className="text-xs font-medium text-slate-500">Wizard Pembuatan Majalah</p>
        <h1 className="font-editorial text-2xl font-semibold text-slate-900 mt-1">
          Buat Edisi Majalah Sekolah Baru
        </h1>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-200">
          {[
            { num: 1, title: "Identitas Majalah" },
            { num: 2, title: "Pengaturan Halaman" },
            { num: 3, title: "Tema & Desain" },
            { num: 4, title: "Susunan Rubrik AI" },
          ].map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
                className={`text-left p-3 rounded-lg border transition-colors ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : done
                      ? "border-slate-300 bg-slate-50 text-slate-800"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                }`}
              >
                <p className="text-[11px] font-mono tabular-nums opacity-80">
                  Tahap 0{s.num}
                </p>
                <p className="text-xs font-semibold mt-0.5 truncate">{s.title}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 1: Identitas Majalah */}
      {step === 1 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Tahap 1 — Identitas Majalah & Redaksi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Majalah
              </label>
              <input
                type="text"
                value={magazineName}
                onChange={(e) => setMagazineName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                placeholder="Contoh: Cakrawala Muda"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Sekolah
              </label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Alamat Sekolah
              </label>
              <input
                type="text"
                value={schoolAddress}
                onChange={(e) => setSchoolAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jenjang Pendidikan
              </label>
              <select
                value={jenjang}
                onChange={(e) => setJenjang(e.target.value as JenjangPendidikan)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="PAUD/TK">PAUD/TK</option>
                <option value="SD/MI">SD/MI</option>
                <option value="SMP/MTs">SMP/MTs</option>
                <option value="SMA/SMK/MA">SMA/SMK/MA</option>
                <option value="Lembaga Pendidikan Lainnya">Lembaga Pendidikan Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bahasa Edisi (Indonesia / Bahasa Daerah)
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {Object.entries(LANGUAGE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tahun Pelajaran
              </label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nomor Edisi & Bulan Terbit
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={editionNumber}
                  onChange={(e) => setEditionNumber(e.target.value)}
                  placeholder="Edisi 02"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={publishMonthYear}
                  onChange={(e) => setPublishMonthYear(e.target.value)}
                  placeholder="Desember 2026"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tema Utama Edisi
              </label>
              <input
                type="text"
                value={mainTheme}
                onChange={(e) => setMainTheme(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Slogan / Tagline Majalah
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                URL Logo Sekolah (opsional)
              </label>
              <input
                type="text"
                value={schoolLogoUrl}
                onChange={(e) => setSchoolLogoUrl(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Kepala Sekolah
              </label>
              <input
                type="text"
                value={principalName}
                onChange={(e) => setPrincipalName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Penanggung Jawab Penerbitan
              </label>
              <input
                type="text"
                value={publisherInCharge}
                onChange={(e) => setPublisherInCharge(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Susunan Tim Redaksi
              </label>
              <textarea
                rows={2}
                value={editorialTeamSummary}
                onChange={(e) => setEditorialTeamSummary(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Pengaturan Halaman */}
      {step === 2 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Tahap 2 — Pengaturan Jumlah & Spesifikasi Halaman
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Tentukan jumlah halaman mulai dari 8 hingga 48 halaman atau jumlah khusus sesuai kebutuhan sekolah.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Pilih Jumlah Halaman
            </label>
            <div className="flex flex-wrap gap-2">
              {PAGE_COUNT_OPTIONS.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleSelectPageCount(num)}
                  className={`px-3.5 py-2 text-xs font-mono tabular-nums font-medium rounded-lg border transition-colors ${
                    pageCount === num
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {num} hal
                </button>
              ))}
              <div className="flex items-center gap-2 ml-1">
                <span className="text-xs text-slate-500">Custom:</span>
                <input
                  type="number"
                  min={4}
                  max={80}
                  value={customPageCount}
                  onChange={(e) => {
                    setCustomPageCount(e.target.value);
                    const n = parseInt(e.target.value, 10);
                    if (Number.isFinite(n) && n >= 4 && n <= 80) {
                      setPageCount(n);
                      setArrangedSections(distributeDefaultRubrics(n, includeFrontBackCover));
                    }
                  }}
                  className="w-20 px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Ukuran Kertas
              </label>
              <select
                value={paperSize}
                onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="A4">A4 (210 x 297 mm)</option>
                <option value="A5">A5 (148 x 210 mm)</option>
                <option value="B5">B5 (176 x 250 mm)</option>
                <option value="Custom">Custom (Ukuran Khusus)</option>
              </select>
            </div>

            {paperSize === "Custom" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Lebar Kertas (mm)
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={500}
                    value={customWidthMm}
                    onChange={(e) => setCustomWidthMm(Number(e.target.value) || 210)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Tinggi Kertas (mm)
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={600}
                    value={customHeightMm}
                    onChange={(e) => setCustomHeightMm(Number(e.target.value) || 297)}
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Orientasi Halaman
              </label>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="portrait">Portrait (Tegak)</option>
                <option value="landscape">Landscape (Mendatar)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Mode Warna Cetak
              </label>
              <select
                value={colorMode}
                onChange={(e) => setColorMode(e.target.value as "color" | "bw")}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="color">Cetak Berwarna (Full Color)</option>
                <option value="bw">Hitam Putih (Grayscale Hemat Cetak)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Margin Halaman (mm)
              </label>
              <input
                type="number"
                min={5}
                max={40}
                value={marginMm}
                onChange={(e) => setMarginMm(Number(e.target.value) || 15)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bleed Cetak (mm)
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={bleedMm}
                onChange={(e) => setBleedMm(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Area Aman Cetak (mm)
              </label>
              <input
                type="number"
                min={3}
                max={25}
                value={safeAreaMm}
                onChange={(e) => setSafeAreaMm(Number(e.target.value) || 10)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-200">
            <label className="flex items-center gap-2.5 p-3 border border-slate-200 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={autoPageNumber}
                onChange={(e) => setAutoPageNumber(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="text-xs font-medium text-slate-700">Nomor halaman otomatis</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 border border-slate-200 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={showHeaderFooter}
                onChange={(e) => setShowHeaderFooter(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="text-xs font-medium text-slate-700">Header & footer rubrik</span>
            </label>
            <label className="flex items-center gap-2.5 p-3 border border-slate-200 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={includeFrontBackCover}
                onChange={(e) => {
                  setIncludeFrontBackCover(e.target.checked);
                  setArrangedSections(distributeDefaultRubrics(pageCount, e.target.checked));
                }}
                className="rounded border-slate-300"
              />
              <span className="text-xs font-medium text-slate-700">Sampul depan & belakang</span>
            </label>
          </div>
        </div>
      )}

      {/* Step 3: Tema Majalah & Template Desain */}
      {step === 3 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Tahap 3 — Pilih Tema Majalah & Gaya Desain
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Pilih dari 14 kategori tema pendidikan atau tuliskan tema khusus sekolah Anda.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Tema Majalah Sekolah
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {MAGAZINE_THEMES.map((t) => {
                const selected = themeCategory === t && !customThemeInput.trim();
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setThemeCategory(t);
                      setCustomThemeInput("");
                    }}
                    className={`px-3.5 py-2.5 text-xs font-medium text-left rounded-lg border transition-colors ${
                      selected
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
            <div className="mt-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Atau Buat Tema Sendiri (Opsional)
              </label>
              <input
                type="text"
                value={customThemeInput}
                onChange={(e) => setCustomThemeInput(e.target.value)}
                placeholder="Contoh: Majalah P5 Kewirausahaan & Kearifan Lokal"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Pilih Template Desain Edisi
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DEFAULT_TEMPLATES.map((tpl) => {
                const selected = templateStyle === tpl.styleKey;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateStyle(tpl.styleKey)}
                    className={`p-3.5 text-left rounded-xl border transition-colors ${
                      selected
                        ? "border-slate-900 bg-slate-50"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">{tpl.name}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-slate-300"
                          style={{ backgroundColor: tpl.primaryColor }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-slate-300"
                          style={{ backgroundColor: tpl.accentColor }}
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2">
                      {tpl.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Susunan Rubrik Otomatis AI */}
      {step === 4 && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Tahap 4 — Susunan Rubrik & Distribusi Halaman
              </h2>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                Target edisi: {pageCount} halaman · Terdistribusi saat ini: {totalAllocatedPages} halaman
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={aiLoading}
                onClick={handleAiArrangeRubrics}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiLoading ? "AI Menyusun Rubrik..." : "Susun Rubrik Otomatis dengan AI"}
              </button>
            </div>
          </div>

          {aiError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg">
              {aiError}
            </div>
          )}

          <div className="space-y-2">
            {arrangedSections.map((sec, idx) => (
              <div
                key={sec.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 border border-slate-200 rounded-lg bg-slate-50/40"
              >
                <span className="text-xs font-mono tabular-nums text-slate-500 w-16 shrink-0">
                  Hal {sec.startPage}
                  {sec.pageSpan > 1 ? `–${sec.startPage + sec.pageSpan - 1}` : ""}
                </span>
                <input
                  type="text"
                  value={sec.title}
                  onChange={(e) => {
                    const next = [...arrangedSections];
                    next[idx] = { ...sec, title: e.target.value };
                    setArrangedSections(next);
                  }}
                  className="flex-1 px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-md"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <label className="text-[11px] text-slate-500">Halaman:</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={sec.pageSpan}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      const next = [...arrangedSections];
                      next[idx] = { ...sec, pageSpan: val };
                      setArrangedSections(recalcStartPages(next));
                    }}
                    className="w-16 px-2 py-1 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (arrangedSections.length <= 2) return;
                      const next = arrangedSections.filter((_, i) => i !== idx);
                      setArrangedSections(recalcStartPages(next));
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                    aria-label="Hapus rubrik"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              const next = [
                ...arrangedSections,
                {
                  id: `custom-sec-${Date.now()}`,
                  title: "RUBRIK TAMBAHAN",
                  rubrikType: "KARYA PESERTA DIDIK",
                  description: "Rubrik khusus sekolah",
                  startPage: totalAllocatedPages + 1,
                  pageSpan: 1,
                  suggestedLayout: "two-col" as PageLayoutType,
                  accentColor: "#1E40AF",
                },
              ];
              setArrangedSections(recalcStartPages(next));
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Rubrik Baru
          </button>
        </div>
      )}

      {/* Footer Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 bg-white text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 disabled:opacity-40"
        >
          <ArrowLeft className="w-4 h-4" />
          Sebelumnya
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
          >
            Lanjut ke Tahap {step + 1}
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={creating}
            onClick={handleFinishWizard}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            {creating
              ? "Menghasilkan Halaman Majalah..."
              : `Generate Majalah (${totalAllocatedPages} Halaman)`}
          </button>
        )}
      </div>
    </div>
  );
};
