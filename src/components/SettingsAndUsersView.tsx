import React, { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import {
  ActivityLog,
  ApprovalRecord,
  EditorialTeamMember,
  JenjangPendidikan,
  LANGUAGE_LABELS,
  LanguageCode,
  ROLE_LABELS,
  School,
  SchoolSetting,
  UserProfile,
  UserRole,
  WORKFLOW_STATUS_LABELS,
} from "../types/magazine";
import { makeId } from "../services/firestoreService";

interface SettingsAndUsersViewProps {
  mode: "school" | "users";
  activeSchool: School | null;
  schoolSetting: SchoolSetting | null;
  teamMembers: EditorialTeamMember[];
  approvals: ApprovalRecord[];
  activityLogs: ActivityLog[];
  user: UserProfile | null;
  ownerId: string;
  isAuthenticated: boolean;
  onSaveSchool: (school: School, isNew: boolean) => Promise<void>;
  onSaveSetting: (setting: SchoolSetting) => Promise<void>;
  onSaveTeamMember: (member: EditorialTeamMember, isNew?: boolean) => Promise<void>;
  onDeleteTeamMember: (memberId: string) => Promise<void>;
  onRequireSignIn: () => void;
}

export const SettingsAndUsersView: React.FC<SettingsAndUsersViewProps> = ({
  mode,
  activeSchool,
  schoolSetting,
  teamMembers,
  approvals,
  activityLogs,
  user,
  ownerId,
  isAuthenticated,
  onSaveSchool,
  onSaveSetting,
  onSaveTeamMember,
  onDeleteTeamMember,
  onRequireSignIn,
}) => {
  // School state
  const [name, setName] = useState(activeSchool?.name || "SMP Nusantara Cendekia");
  const [jenjang, setJenjang] = useState<JenjangPendidikan>(activeSchool?.jenjang || "SMP/MTs");
  const [npsn, setNpsn] = useState(activeSchool?.npsn || "");
  const [address, setAddress] = useState(activeSchool?.address || "");
  const [phone, setPhone] = useState(activeSchool?.phone || "");
  const [email, setEmail] = useState(activeSchool?.email || "");
  const [website, setWebsite] = useState(activeSchool?.website || "");
  const [socialMedia, setSocialMedia] = useState(activeSchool?.socialMedia || "");
  const [principalName, setPrincipalName] = useState(activeSchool?.principalName || "");
  const [logoUrl, setLogoUrl] = useState(activeSchool?.logoUrl || "");
  const [tagline, setTagline] = useState(
    activeSchool?.tagline || "Kreativitas Sekolah dalam Setiap Lembaran"
  );
  const [language, setLanguage] = useState<LanguageCode>(
    schoolSetting?.defaultLanguage || activeSchool?.language || "id"
  );
  const [msg, setMsg] = useState<string | null>(null);

  // Producer & Production preferences + Masthead form
  const [defaultPaperSize, setDefaultPaperSize] = useState<SchoolSetting["defaultPaperSize"]>(
    schoolSetting?.defaultPaperSize || "A4"
  );
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(
    schoolSetting?.autoSaveEnabled !== false
  );
  const [watermarkDraft, setWatermarkDraft] = useState<boolean>(
    Boolean(schoolSetting?.watermarkDraft)
  );
  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState<UserRole>("editor");
  const [memberDivision, setMemberDivision] = useState("Tata Letak & Penyuntingan");

  if (mode === "school") {
    const handleSave = async () => {
      if (!isAuthenticated) {
        onRequireSignIn();
        return;
      }
      const isNew = !activeSchool;
      const schoolId = activeSchool?.id || makeId("sch");
      await onSaveSchool(
        {
          id: schoolId,
          ownerId,
          name: name.trim() || "Sekolah Nusantara",
          jenjang,
          npsn: npsn.trim(),
          address: address.trim(),
          phone: phone.trim(),
          email: email.trim(),
          website: website.trim(),
          socialMedia: socialMedia.trim(),
          principalName: principalName.trim(),
          logoUrl: logoUrl.trim(),
          tagline: tagline.trim(),
          language,
          isPublic: true,
        },
        isNew
      );
      await onSaveSetting({
        id: schoolSetting?.id || `set-${schoolId}`,
        schoolId,
        ownerId,
        defaultPaperSize: schoolSetting?.defaultPaperSize || "A4",
        defaultLanguage: language,
        autoSaveEnabled: true,
        watermarkDraft: false,
      });
      setMsg("Profil dan pengaturan sekolah berhasil disimpan.");
      setTimeout(() => setMsg(null), 2500);
    };

    return (
      <div className="max-w-4xl space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                Profil Sekolah & Identitas Penerbitan
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Data sekolah ini otomatis mengisi sampul, footer, profil sekolah, dan QR Code cover belakang.
              </p>
            </div>
            {msg && <span className="text-xs font-medium text-sky-700">{msg}</span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Sekolah / Lembaga
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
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
              <label className="block text-xs font-medium text-slate-700 mb-1">NPSN</label>
              <input
                type="text"
                value={npsn}
                onChange={(e) => setNpsn(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kepala Sekolah
              </label>
              <input
                type="text"
                value={principalName}
                onChange={(e) => setPrincipalName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Alamat Lengkap Sekolah
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Telepon & Email Sekolah
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Telepon"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email resmi"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Website & Media Sosial (untuk QR Cover Belakang)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://sekolah.sch.id"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={socialMedia}
                  onChange={(e) => setSocialMedia(e.target.value)}
                  placeholder="@sekolah"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Bahasa Default Produksi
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
                URL Logo Sekolah
              </label>
              <input
                type="text"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Slogan / Tagline Majalah Sekolah
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              Simpan Pengaturan Sekolah
            </button>
          </div>
        </div>
      </div>
    );
  }

  // mode === "users" -> Personal Producer Profile, Production Preferences & Masthead Credits
  const handleSaveProducerPrefs = async () => {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    const schoolId = activeSchool?.id || "default-school";
    await onSaveSetting({
      id: schoolSetting?.id || `set-${schoolId}`,
      schoolId,
      ownerId,
      defaultPaperSize,
      defaultLanguage: language,
      autoSaveEnabled,
      watermarkDraft,
    });
    setMsg("Preferensi studio pribadi berhasil disimpan.");
    setTimeout(() => setMsg(null), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Profil Produser & Preferensi Studio Cetak
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Atur akun pribadi studio Anda serta standar bawaan kertas, bahasa, dan penyimpanan otomatis.
            </p>
          </div>
          {msg && <span className="text-xs font-medium text-sky-700">{msg}</span>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/60">
            <p className="text-[11px] text-slate-500">Akun Produser Studio</p>
            <p className="text-sm font-semibold text-slate-900 mt-1">
              {user?.displayName || "Mode Pratinjau"}
            </p>
            <p className="text-xs text-slate-600 mt-0.5 truncate">
              {user?.email || "Masuk dengan Google untuk sinkronisasi pribadi"}
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Ukuran Kertas Bawaan Studio
            </label>
            <select
              value={defaultPaperSize}
              onChange={(e) => setDefaultPaperSize(e.target.value as SchoolSetting["defaultPaperSize"])}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="A4">A4 (210 × 297 mm)</option>
              <option value="A5">A5 (148 × 210 mm)</option>
              <option value="B5">B5 (176 × 250 mm)</option>
              <option value="Custom">Custom</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Bahasa Utama Studio
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {Object.entries(LANGUAGE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-5">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSaveEnabled}
                onChange={(e) => setAutoSaveEnabled(e.target.checked)}
              />
              Simpan otomatis tata letak halaman
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={watermarkDraft}
                onChange={(e) => setWatermarkDraft(e.target.checked)}
              />
              Tandai proof sebagai draft sebelum final
            </label>
          </div>

          <button
            type="button"
            onClick={handleSaveProducerPrefs}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" />
            Simpan Preferensi Studio
          </button>
        </div>
      </div>

      {/* Masthead / Colophon Credits (keeps existing editorialTeams data compatible) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="pb-3 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Kredit Masthead & Kolofon Majalah (Opsional)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Daftar nama kontributor atau pembina yang dicantumkan pada halaman Boks Redaksi / Kolofon majalah cetak.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Nama Tercantum
            </label>
            <input
              type="text"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Contoh: Ibu Rina, S.Pd."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Peran di Kolofon</label>
            <select
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value as UserRole)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {Object.entries(ROLE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Keterangan / Divisi
            </label>
            <input
              type="text"
              value={memberDivision}
              onChange={(e) => setMemberDivision(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="button"
            onClick={async () => {
              if (!isAuthenticated) {
                onRequireSignIn();
                return;
              }
              if (!memberName.trim()) return;
              const schoolId = activeSchool?.id || "default-school";
              await onSaveTeamMember(
                {
                  id: `${schoolId}_${Date.now().toString(36)}`,
                  schoolId,
                  ownerId,
                  memberName: memberName.trim().slice(0, 120),
                  role: memberRole,
                  division: memberDivision.trim().slice(0, 100),
                  status: "active",
                },
                true
              );
              setMemberName("");
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 h-9 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah ke Kolofon
          </button>
        </div>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-medium">Nama</th>
                <th className="py-2 pr-4 font-medium">Peran</th>
                <th className="py-2 pr-4 font-medium">Keterangan</th>
                <th className="py-2 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teamMembers.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 pr-4 font-semibold text-slate-900">{m.memberName}</td>
                  <td className="py-2.5 pr-4 text-slate-700">{ROLE_LABELS[m.role] || m.role}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{m.division || "Redaksi"}</td>
                  <td className="py-2.5 text-right">
                    {isAuthenticated && m.memberUid !== ownerId && (
                      <button
                        type="button"
                        onClick={() => void onDeleteTeamMember(m.id)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Production History & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Riwayat Tahap Produksi
          </h2>
          {approvals.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Belum ada catatan transisi tahap produksi edisi.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {approvals.map((a) => (
                <div key={a.id} className="py-2.5 text-xs">
                  <p className="font-semibold text-slate-900">
                    {WORKFLOW_STATUS_LABELS[a.toStatus as keyof typeof WORKFLOW_STATUS_LABELS] ||
                      a.toStatus}{" "}
                    · {a.reviewerName}
                  </p>
                  {a.notes && <p className="text-slate-600 mt-0.5">{a.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Catatan Aktivitas Studio
          </h2>
          {activityLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Aktivitas produksi studio akan tercatat otomatis di sini.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {activityLogs.map((l) => (
                <div key={l.id} className="py-2.5 text-xs">
                  <p className="font-medium text-slate-900">
                    {l.actorName} — {l.action}
                  </p>
                  {l.targetTitle && (
                    <p className="text-slate-500 mt-0.5 truncate">{l.targetTitle}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
