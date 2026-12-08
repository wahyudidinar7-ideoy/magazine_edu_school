import React, { useState } from "react";
import { Check, Plus } from "lucide-react";
import { Edition, TemplatePreset } from "../types/magazine";
import { makeId } from "../services/firestoreService";

interface TemplatesViewProps {
  templates: TemplatePreset[];
  activeEdition: Edition | null;
  ownerId: string;
  isAuthenticated: boolean;
  onApplyTemplateToEdition: (template: TemplatePreset) => Promise<void>;
  onSaveTemplate: (tpl: TemplatePreset, isNew?: boolean) => Promise<void>;
  onRequireSignIn: () => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  templates,
  activeEdition,
  ownerId,
  isAuthenticated,
  onApplyTemplateToEdition,
  onSaveTemplate,
  onRequireSignIn,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#0F172A");
  const [accentColor, setAccentColor] = useState("#0369A1");
  const [paperColor, setPaperColor] = useState("#FFFFFF");
  const [msg, setMsg] = useState<string | null>(null);

  const handleCreateCustom = async () => {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    if (!name.trim()) return;
    const tpl: TemplatePreset = {
      id: makeId("tpl"),
      ownerId,
      name: name.trim().slice(0, 120),
      description: description.trim().slice(0, 300) || "Template kustom sekolah.",
      styleKey: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60),
      primaryColor,
      accentColor,
      paperColor,
      fontHeading: "Fraunces",
      fontBody: "Plus Jakarta Sans",
      isPublic: false,
    };
    await onSaveTemplate(tpl, true);
    setName("");
    setDescription("");
    setMsg("Template kustom berhasil disimpan.");
    setTimeout(() => setMsg(null), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Template Desain Majalah Sekolah
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pilih satu gaya desain konsisten untuk seluruh edisi aktif ({activeEdition?.magazineName || "Belum dipilih"}), atau buat palet kustom sekolah Anda.
          </p>
        </div>
        {msg && <span className="text-xs font-medium text-sky-700">{msg}</span>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((tpl) => {
          const isCurrent = activeEdition?.templateStyle === tpl.styleKey;
          return (
            <div
              key={tpl.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div
                  className="h-24 rounded-lg border border-slate-200 p-3 flex flex-col justify-between mb-3"
                  style={{ backgroundColor: tpl.paperColor || "#FFFFFF" }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[10px] font-semibold tracking-wider uppercase"
                      style={{ color: tpl.accentColor }}
                    >
                      CONTOH RUBRIK
                    </span>
                    <div className="flex gap-1">
                      <span
                        className="w-3 h-3 rounded-sm"
                        style={{ backgroundColor: tpl.primaryColor }}
                      />
                      <span
                        className="w-3 h-3 rounded-sm"
                        style={{ backgroundColor: tpl.accentColor }}
                      />
                    </div>
                  </div>
                  <p
                    className="font-editorial text-sm font-semibold truncate"
                    style={{ color: tpl.primaryColor }}
                  >
                    {tpl.name}
                  </p>
                </div>

                <h3 className="text-sm font-semibold text-slate-900">{tpl.name}</h3>
                <p className="text-xs text-slate-600 mt-1">{tpl.description}</p>
              </div>

              <button
                type="button"
                disabled={!activeEdition}
                onClick={async () => {
                  if (!isAuthenticated) {
                    onRequireSignIn();
                    return;
                  }
                  await onApplyTemplateToEdition(tpl);
                  setMsg(`Template "${tpl.name}" diterapkan ke edisi aktif.`);
                  setTimeout(() => setMsg(null), 2500);
                }}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                  isCurrent
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {isCurrent ? "Sedang Digunakan" : "Terapkan ke Edisi Aktif"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Create Custom Template */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Buat Template Warna Sekolah Sendiri
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nama Template
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Identitas SMAN 1 Nusantara"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Warna Utama
            </label>
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="w-full h-9 p-0.5 border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Warna Aksen
            </label>
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-full h-9 p-0.5 border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Warna Kertas
            </label>
            <input
              type="color"
              value={paperColor}
              onChange={(e) => setPaperColor(e.target.value)}
              className="w-full h-9 p-0.5 border border-slate-300 rounded-lg bg-white"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Deskripsi Singkat
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Karakter visual khusus sekolah..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="button"
            onClick={handleCreateCustom}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 h-9"
          >
            <Plus className="w-3.5 h-3.5" />
            Simpan Template
          </button>
        </div>
      </div>
    </div>
  );
};
