export type UserRole =
  | "super_admin"
  | "admin_sekolah"
  | "pemimpin_redaksi"
  | "editor"
  | "penulis"
  | "fotografer"
  | "kontributor_guru"
  | "kontributor_peserta_didik"
  | "pembaca";

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: "Super Admin",
  admin_sekolah: "Admin Sekolah",
  pemimpin_redaksi: "Pemimpin Redaksi",
  editor: "Editor",
  penulis: "Penulis",
  fotografer: "Fotografer",
  kontributor_guru: "Kontributor Guru",
  kontributor_peserta_didik: "Kontributor Peserta Didik",
  pembaca: "Pembaca",
};

export type EditionStatus =
  | "draft"
  | "review"
  | "revision"
  | "approved"
  | "ready"
  | "published";

export const WORKFLOW_STATUS_LABELS: Record<EditionStatus, string> = {
  draft: "Draft Produksi",
  review: "Proofreading & Cek",
  revision: "Revisi Tata Letak",
  approved: "Finalisasi Pra-Cetak",
  ready: "Siap Cetak",
  published: "Master Selesai",
};

export type JenjangPendidikan =
  | "PAUD/TK"
  | "SD/MI"
  | "SMP/MTs"
  | "SMA/SMK/MA"
  | "Lembaga Pendidikan Lainnya";

export type LanguageCode = "id" | "jw" | "su" | "ban" | "min";

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  id: "Bahasa Indonesia",
  jw: "Bahasa Jawa",
  su: "Bahasa Sunda",
  ban: "Bahasa Bali",
  min: "Bahasa Minangkabau",
};

export type PaperSize = "A4" | "A5" | "B5" | "Custom";

export type PageLayoutType =
  | "cover-front"
  | "editorial-letter"
  | "toc"
  | "one-col"
  | "two-col"
  | "three-col"
  | "full-image"
  | "photo-article"
  | "grid-photo"
  | "infographic"
  | "timeline"
  | "interview"
  | "gallery"
  | "student-work"
  | "cover-back";

export type WritingStyle =
  | "Formal dan resmi"
  | "Jurnalistik"
  | "Edukatif"
  | "Populer dan komunikatif"
  | "Ceria dan ramah anak"
  | "Inspiratif"
  | "Sastra dan puitis";

export type NavTab =
  | "dashboard"
  | "wizard"
  | "collections"
  | "planning"
  | "rubrics"
  | "articles"
  | "gallery"
  | "student-works"
  | "teacher-works"
  | "templates"
  | "editor"
  | "library"
  | "school-settings"
  | "user-settings"
  | "help";

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  activeSchoolId?: string;
  preferredLanguage?: LanguageCode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface School {
  id: string;
  ownerId: string;
  name: string;
  jenjang: JenjangPendidikan;
  npsn?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  socialMedia?: string;
  principalName?: string;
  logoUrl?: string;
  tagline?: string;
  language?: LanguageCode;
  isPublic?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Magazine {
  id: string;
  schoolId: string;
  ownerId: string;
  title: string;
  tagline?: string;
  logoUrl?: string;
  defaultTemplateId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Edition {
  id: string;
  magazineId: string;
  schoolId: string;
  ownerId: string;
  magazineName: string;
  schoolName?: string;
  schoolAddress?: string;
  schoolLogoUrl?: string;
  jenjang?: string;
  academicYear?: string;
  editionNumber?: string;
  publishMonthYear?: string;
  mainTheme?: string;
  themeCategory?: string;
  tagline?: string;
  principalName?: string;
  publisherInCharge?: string;
  editorialTeamSummary?: string;
  pageCount: number;
  paperSize?: PaperSize;
  customWidthMm?: number;
  customHeightMm?: number;
  orientation?: "portrait" | "landscape";
  colorMode?: "color" | "bw";
  marginMm?: number;
  bleedMm?: number;
  safeAreaMm?: number;
  autoPageNumber?: boolean;
  showHeaderFooter?: boolean;
  includeFrontBackCover?: boolean;
  templateStyle?: string;
  language?: string;
  status: EditionStatus;
  coverImageUrl?: string;
  shareSlug?: string;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Section {
  id: string;
  editionId: string;
  schoolId: string;
  ownerId: string;
  title: string;
  rubrikType?: string;
  description?: string;
  orderIndex: number;
  startPage?: number;
  pageSpan?: number;
  accentColor?: string;
  status?: "draft" | "published";
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BlockType =
  | "heading"
  | "subheading"
  | "text"
  | "image"
  | "quote"
  | "ornament"
  | "toc-list"
  | "qr-block"
  | "fact-box";

export interface PageBlock {
  id: string;
  type: BlockType;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  w: number; // percentage 5..100
  h: number; // percentage 5..100
  content: string;
  caption?: string;
  imageUrl?: string;
  color?: string;
  bgColor?: string;
  fontSize?: number;
  fontFamily?: "display" | "sans" | "mono";
  align?: "left" | "center" | "right" | "justify";
  columns?: 1 | 2 | 3;
  shapeStyle?: "line" | "box" | "badge-stripe" | "circle-frame";
}

export interface MagazinePage {
  id: string;
  editionId: string;
  sectionId?: string;
  schoolId: string;
  ownerId: string;
  pageNumber: number;
  rubrikTitle?: string;
  layoutType: PageLayoutType;
  backgroundColor?: string;
  accentColor?: string;
  fontHeading?: string;
  fontBody?: string;
  columnsCount?: number;
  showPageNumber?: boolean;
  headerText?: string;
  footerText?: string;
  blocks: PageBlock[];
  status?: "draft" | "published";
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Article {
  id: string;
  editionId?: string;
  sectionId?: string;
  schoolId: string;
  ownerId: string;
  title: string;
  subtitle?: string;
  rubrik?: string;
  authorName?: string;
  authorRole?: string;
  style?: string;
  summary?: string;
  content: string;
  imageUrl?: string;
  imageCaption?: string;
  factCheckPending?: boolean;
  status: "draft" | "review" | "revision" | "approved" | "published";
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Contribution {
  id: string;
  schoolId: string;
  ownerId: string;
  contributorType: "peserta_didik" | "guru" | "orang_tua" | "alumni";
  contributorName: string;
  classOrSubject?: string;
  category?: string;
  title: string;
  content?: string;
  mediaUrl?: string;
  productUrl?: string;
  editionId?: string;
  status: "submitted" | "curated" | "published" | "revision";
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaItem {
  id: string;
  schoolId: string;
  ownerId: string;
  title: string;
  category?: string;
  mediaType: "photo" | "logo" | "illustration";
  url: string;
  caption?: string;
  photographer?: string;
  width?: number;
  height?: number;
  qualityScore?: "high" | "medium" | "low";
  isAiGenerated?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TemplatePreset {
  id: string;
  schoolId?: string;
  ownerId: string;
  name: string;
  description?: string;
  styleKey: string;
  primaryColor: string;
  accentColor: string;
  paperColor?: string;
  fontHeading?: string;
  fontBody?: string;
  isPublic?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EditorialTeamMember {
  id: string;
  schoolId: string;
  ownerId: string;
  memberUid?: string;
  memberName: string;
  role: UserRole;
  division?: string;
  status: "active" | "invited" | "inactive";
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ApprovalRecord {
  id: string;
  editionId: string;
  schoolId: string;
  ownerId: string;
  fromStatus?: string;
  toStatus: string;
  reviewerName: string;
  reviewerRole?: string;
  notes?: string;
  createdAt?: unknown;
}

export interface SchoolSetting {
  id: string;
  schoolId: string;
  ownerId: string;
  defaultPaperSize?: PaperSize;
  defaultLanguage?: LanguageCode;
  autoSaveEnabled?: boolean;
  watermarkDraft?: boolean;
  updatedAt?: unknown;
}

export interface ActivityLog {
  id: string;
  schoolId: string;
  ownerId: string;
  actorName: string;
  action: string;
  targetType?: string;
  targetTitle?: string;
  createdAt?: unknown;
}
