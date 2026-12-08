import React from "react";
import {
  BookOpen,
  CalendarRange,
  FileText,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Library,
  Palette,
  PenTool,
  PlusSquare,
  School as SchoolIcon,
  Users,
  X,
} from "lucide-react";
import { NavTab, ROLE_LABELS, UserProfile } from "../types/magazine";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  user: UserProfile | null;
  schoolName: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const MENU_GROUPS: {
  label: string;
  items: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
  {
    label: "Utama",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "wizard", label: "Buat Majalah Baru", icon: PlusSquare },
      { id: "collections", label: "Koleksi Majalah", icon: FolderKanban },
      { id: "planning", label: "Perencanaan Edisi", icon: CalendarRange },
    ],
  },
  {
    label: "Redaksi & Konten",
    items: [
      { id: "rubrics", label: "Rubrik dan Kategori", icon: Layers },
      { id: "articles", label: "Artikel dan Berita", icon: FileText },
      { id: "gallery", label: "Galeri Foto", icon: ImageIcon },
      { id: "student-works", label: "Karya Peserta Didik", icon: GraduationCap },
      { id: "teacher-works", label: "Karya Guru", icon: BookOpen },
    ],
  },
  {
    label: "Studio & Publikasi",
    items: [
      { id: "templates", label: "Template Desain", icon: Palette },
      { id: "editor", label: "Editor Majalah", icon: PenTool },
      { id: "library", label: "Perpustakaan Digital", icon: Library },
    ],
  },
  {
    label: "Administrasi",
    items: [
      { id: "school-settings", label: "Pengaturan Sekolah", icon: SchoolIcon },
      { id: "user-settings", label: "Pengaturan Pengguna", icon: Users },
      { id: "help", label: "Bantuan dan Panduan", icon: HelpCircle },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  user,
  schoolName,
  mobileOpen,
  onCloseMobile,
}) => {
  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64 select-none">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-editorial text-base font-bold text-slate-900 tracking-tight truncate">
            MAGAZINE EDU SCHOOL
          </p>
          <p className="text-[11px] text-slate-500 truncate mt-0.5">
            {schoolName || "Smart Magazine Creator"}
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          aria-label="Tutup menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Menu Utama">
        {MENU_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[11px] font-medium text-slate-400">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-[13px] rounded-lg transition-colors text-left whitespace-nowrap ${
                      active
                        ? "bg-slate-900 text-white font-medium"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-normal"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200">
        {user ? (
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {user.displayName}
            </p>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">
              {ROLE_LABELS[user.role] || user.role} · {user.email}
            </p>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Mode Pratinjau · Masuk untuk menyimpan karya Anda.
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{navContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};
