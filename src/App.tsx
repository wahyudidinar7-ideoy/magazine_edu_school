import React, { useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { LogIn, LogOut, Menu } from "lucide-react";
import { ArticlesAIView } from "./components/ArticlesAIView";
import { CollectionsAndPlanningView } from "./components/CollectionsAndPlanningView";
import { ContributionsView } from "./components/ContributionsView";
import { DashboardView } from "./components/DashboardView";
import { DigitalLibraryView } from "./components/DigitalLibraryView";
import { HelpGuideView } from "./components/HelpGuideView";
import { MagazineEditorView } from "./components/MagazineEditorView";
import { MediaGalleryView } from "./components/MediaGalleryView";
import { SettingsAndUsersView } from "./components/SettingsAndUsersView";
import { Sidebar } from "./components/Sidebar";
import { TemplatesView } from "./components/TemplatesView";
import { WizardView } from "./components/WizardView";
import { buildDemoEditionBundle, DEFAULT_TEMPLATES } from "./data/presets";
import {
  auth,
  logoutUser,
  signInWithGoogle,
  testFirestoreConnection,
} from "./lib/firebase";
import {
  createEditionWithWizard,
  deleteArticleDoc,
  deleteEditionCascade,
  deleteMediaDoc,
  deletePageDoc,
  deleteSectionDoc,
  deleteTeamMemberDoc,
  duplicateEditionBundle,
  ensureUserProfile,
  loadPublishedEditionPagesAndSections,
  loadUserWorkspace,
  makeId,
  saveArticle,
  saveContribution,
  saveMediaItem,
  savePage,
  saveSchool,
  saveSchoolSetting,
  saveSection,
  saveTeamMember,
  saveTemplatePreset,
  seedDemoEditionForUser,
  transitionEditionStatus,
  updateEditionMetadata,
} from "./services/firestoreService";
import {
  ActivityLog,
  ApprovalRecord,
  Article,
  Contribution,
  Edition,
  EditionStatus,
  EditorialTeamMember,
  Magazine,
  MagazinePage,
  MediaItem,
  NavTab,
  PageLayoutType,
  ROLE_LABELS,
  School,
  SchoolSetting,
  Section,
  TemplatePreset,
  UserProfile,
  WORKFLOW_STATUS_LABELS,
} from "./types/magazine";

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: "Beranda Studio",
  wizard: "Proyek Majalah Baru",
  collections: "Daftar Proyek Edisi",
  planning: "Peta Halaman (Flatplan)",
  rubrics: "Master Rubrik",
  articles: "Meja Naskah & AI",
  gallery: "Pustaka Foto & Crop",
  "student-works": "Kurasi Karya Siswa",
  "teacher-works": "Kurasi Karya Guru",
  templates: "Gaya & Palet Master",
  editor: "Studio Tata Letak",
  library: "Pratinjau Cetak & Flipbook",
  "school-settings": "Profil Sekolah & Identitas",
  "user-settings": "Profil Produser & Preferensi",
  help: "Panduan Produksi",
};

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);

  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeEditionId, setActiveEditionId] = useState<string | null>(null);
  const [editorTargetPageId, setEditorTargetPageId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [seedingDemo, setSeedingDemo] = useState(false);

  const openEditor = (edId: string, pageId?: string) => {
    setActiveEditionId(edId);
    setEditorTargetPageId(pageId || null);
    setActiveTab("editor");
  };

  // Domain State (seeded initially with read-only demo bundle until user signs in)
  const previewDemo = useMemo(() => buildDemoEditionBundle("preview"), []);
  const [schools, setSchools] = useState<School[]>([previewDemo.school as School]);
  const [magazines, setMagazines] = useState<Magazine[]>([previewDemo.magazine as Magazine]);
  const [editions, setEditions] = useState<Edition[]>([previewDemo.edition as Edition]);
  const [sections, setSections] = useState<Section[]>(previewDemo.sections as Section[]);
  const [pages, setPages] = useState<MagazinePage[]>(previewDemo.pages as MagazinePage[]);
  const [articles, setArticles] = useState<Article[]>(previewDemo.articles as Article[]);
  const [contributions, setContributions] = useState<Contribution[]>(
    previewDemo.contributions as Contribution[]
  );
  const [media, setMedia] = useState<MediaItem[]>(previewDemo.media as MediaItem[]);
  const [templates, setTemplates] = useState<TemplatePreset[]>(
    DEFAULT_TEMPLATES as TemplatePreset[]
  );
  const [teamMembers, setTeamMembers] = useState<EditorialTeamMember[]>(
    previewDemo.teamMembers as EditorialTeamMember[]
  );
  const [approvals, setApprovals] = useState<ApprovalRecord[]>([]);
  const [settings, setSettings] = useState<SchoolSetting[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  const pageSaveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    void testFirestoreConnection();

    // Support direct digital share links ?edisi=...
    const params = new URLSearchParams(window.location.search);
    const sharedEditionId = params.get("edisi");
    if (sharedEditionId) {
      setActiveEditionId(sharedEditionId);
      setActiveTab("library");
      void loadPublishedEditionPagesAndSections(sharedEditionId)
        .then((res) => {
          if (res.pages.length > 0) {
            setPages((prev) => {
              const map = new Map(prev.map((p) => [p.id, p]));
              res.pages.forEach((p) => map.set(p.id, p));
              return Array.from(map.values()).sort((a, b) => a.pageNumber - b.pageNumber);
            });
          }
          if (res.sections.length > 0) {
            setSections((prev) => {
              const map = new Map(prev.map((s) => [s.id, s]));
              res.sections.forEach((s) => map.set(s.id, s));
              return Array.from(map.values()).sort((a, b) => a.orderIndex - b.orderIndex);
            });
          }
        })
        .catch(() => {
          // fallback to demo if preview
        });
    }

    const unsub = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      if (!u) {
        setUserProfile(null);
        setAuthReady(true);
        return;
      }

      setLoadingWorkspace(true);
      try {
        const profile = await ensureUserProfile(u);
        setUserProfile(profile);
        let ws = await loadUserWorkspace(u.uid);

        // Guarded one-time demo seed on first login if user has no editions yet
        const userOwnEditions = ws.editions.filter((e) => e.ownerId === u.uid);
        if (userOwnEditions.length === 0) {
          const demoKey = `seeded_demo_${u.uid}`;
          if (!localStorage.getItem(demoKey)) {
            localStorage.setItem(demoKey, "1");
            await seedDemoEditionForUser(u.uid, profile.displayName);
            ws = await loadUserWorkspace(u.uid);
          }
        }

        setSchools(ws.schools.length > 0 ? ws.schools : [previewDemo.school as School]);
        setMagazines(ws.magazines);
        setEditions(ws.editions.length > 0 ? ws.editions : [previewDemo.edition as Edition]);
        setSections(ws.sections.length > 0 ? ws.sections : (previewDemo.sections as Section[]));
        setPages(ws.pages.length > 0 ? ws.pages : (previewDemo.pages as MagazinePage[]));
        setArticles(ws.articles);
        setContributions(ws.contributions);
        setMedia(ws.media.length > 0 ? ws.media : (previewDemo.media as MediaItem[]));
        setTemplates(ws.templates);
        setTeamMembers(ws.teamMembers);
        setApprovals(ws.approvals);
        setSettings(ws.settings);
        setActivityLogs(ws.activityLogs);

        if (ws.editions.length > 0 && !sharedEditionId) {
          setActiveEditionId(ws.editions[0].id);
        }
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Gagal memuat ruang kerja dari Firestore."
        );
      } finally {
        setLoadingWorkspace(false);
        setAuthReady(true);
      }
    });

    return unsub;
  }, [previewDemo]);

  const isAuthenticated = Boolean(firebaseUser);
  const ownerId = firebaseUser?.uid || "preview";
  const activeSchool = schools[0] || null;
  const activeEdition =
    editions.find((e) => e.id === activeEditionId) || editions[0] || null;

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal masuk dengan Google.");
    }
  };

  const handleSeedDemo = async () => {
    if (!firebaseUser) {
      await handleSignIn();
      return;
    }
    setSeedingDemo(true);
    try {
      const edId = await seedDemoEditionForUser(
        firebaseUser.uid,
        userProfile?.displayName || "Editor Sekolah"
      );
      const ws = await loadUserWorkspace(firebaseUser.uid);
      setSchools(ws.schools);
      setMagazines(ws.magazines);
      setEditions(ws.editions);
      setSections(ws.sections);
      setPages(ws.pages);
      setArticles(ws.articles);
      setContributions(ws.contributions);
      setMedia(ws.media);
      setTeamMembers(ws.teamMembers);
      setActivityLogs(ws.activityLogs);
      setActiveEditionId(edId);
      setEditorTargetPageId(null);
      showToast('Edisi demo 16 halaman "Sekolahku, Kreativitas dan Prestasi" siap ditata di studio.');
    } finally {
      setSeedingDemo(false);
    }
  };

  const handleSavePage = async (updated: MagazinePage, isNew = false) => {
    setPages((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      const next = exists
        ? prev.map((p) => (p.id === updated.id ? updated : p))
        : [...prev, updated];
      return next.sort((a, b) => a.pageNumber - b.pageNumber);
    });

    if (!isAuthenticated) return;

    if (isNew) {
      await savePage(updated, true);
      return;
    }

    if (pageSaveTimers.current[updated.id]) {
      clearTimeout(pageSaveTimers.current[updated.id]);
    }
    pageSaveTimers.current[updated.id] = setTimeout(() => {
      void savePage(updated, false);
    }, 650);
  };

  const handleDeletePage = async (pageId: string) => {
    setPages((prev) => prev.filter((p) => p.id !== pageId));
    if (isAuthenticated) {
      await deletePageDoc(pageId);
    }
  };

  const handleShareLink = (edition: Edition) => {
    const url = `${window.location.origin}?edisi=${encodeURIComponent(edition.id)}`;
    void navigator.clipboard?.writeText(url);
    showToast(`Tautan digital disalin: ${url}`);
  };

  const handleInjectTextToPage = async (
    title: string,
    author: string,
    content: string,
    pageId: string,
    mediaUrl?: string
  ) => {
    const target = pages.find((p) => p.id === pageId);
    if (!target) return;
    let imageInjected = false;
    const updatedBlocks = target.blocks.map((b) => {
      if (b.type === "heading") return { ...b, content: title || b.content };
      if (b.type === "text") {
        const textBody = content.trim()
          ? author
            ? `Oleh: ${author}\n\n${content}`
            : content
          : author
            ? `Karya oleh: ${author}`
            : b.content;
        return {
          ...b,
          content: textBody,
        };
      }
      if (b.type === "image" && mediaUrl && !imageInjected) {
        imageInjected = true;
        return {
          ...b,
          imageUrl: mediaUrl,
          caption: title ? `${title}${author ? ` — ${author}` : ""}` : b.caption,
        };
      }
      return b;
    });
    if (mediaUrl && !imageInjected) {
      updatedBlocks.push({
        id: makeId("blk"),
        type: "image",
        x: 54,
        y: 22,
        w: 38,
        h: 36,
        content: "",
        imageUrl: mediaUrl,
        caption: title ? `${title}${author ? ` — ${author}` : ""}` : "Karya Peserta Didik",
      });
    }
    const nextPage = { ...target, blocks: updatedBlocks };
    await handleSavePage(nextPage, false);
    openEditor(target.editionId, target.id);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={userProfile}
        schoolName={activeSchool?.name || "Personal Magazine Production Studio"}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 3-Zone Top Bar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-900 truncate">
                {TAB_TITLES[activeTab]}
              </span>
              {activeEdition && (
                <span className="hidden sm:inline text-xs text-slate-400 truncate">
                  / {activeEdition.magazineName}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {toast && (
              <span className="hidden md:inline text-xs font-medium text-sky-700 max-w-xs truncate">
                {toast}
              </span>
            )}

            {!authReady || loadingWorkspace ? (
              <span className="text-xs text-slate-500">Memuat ruang kerja...</span>
            ) : isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs text-slate-600 whitespace-nowrap">
                  {userProfile?.displayName} · Produser Studio
                </span>
                <button
                  type="button"
                  onClick={() => void logoutUser()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                Masuk dengan Google
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeTab === "dashboard" && (
            <DashboardView
              editions={editions}
              pages={pages}
              articles={articles}
              contributions={contributions}
              media={media}
              isAuthenticated={isAuthenticated}
              onNavigate={setActiveTab}
              onOpenEditor={(edId) => openEditor(edId)}
              onOpenReader={(edId) => {
                setActiveEditionId(edId);
                setActiveTab("library");
              }}
              onSeedDemo={handleSeedDemo}
              seedingDemo={seedingDemo}
            />
          )}

          {activeTab === "wizard" && (
            <WizardView
              activeSchool={activeSchool}
              isAuthenticated={isAuthenticated}
              onRequireSignIn={handleSignIn}
              onCreateEdition={async ({ editionInput, arrangedSections }) => {
                if (!firebaseUser) return;
                const schoolId = activeSchool?.id || `sch-${firebaseUser.uid.slice(0, 10)}`;
                const res = await createEditionWithWizard({
                  ownerId: firebaseUser.uid,
                  schoolId,
                  editionInput,
                  arrangedSections: arrangedSections.map((s) => ({
                    ...s,
                    suggestedLayout: s.suggestedLayout as PageLayoutType,
                  })),
                  actorName: userProfile?.displayName || "Produser Studio",
                });
                const ws = await loadUserWorkspace(firebaseUser.uid);
                setEditions(ws.editions);
                setSections(ws.sections);
                setPages(ws.pages);
                setSchools(ws.schools);
                openEditor(res.editionId);
                showToast("Proyek majalah baru berhasil dibuat dan siap ditata di studio.");
              }}
            />
          )}

          {(activeTab === "collections" ||
            activeTab === "planning" ||
            activeTab === "rubrics") && (
            <CollectionsAndPlanningView
              mode={activeTab}
              editions={editions}
              sections={sections}
              pages={pages}
              activeEditionId={activeEditionId}
              isAuthenticated={isAuthenticated}
              onSelectEdition={(edId) => {
                setActiveEditionId(edId);
                setEditorTargetPageId(null);
              }}
              onOpenEditor={openEditor}
              onOpenReader={(edId) => {
                setActiveEditionId(edId);
                setActiveTab("library");
              }}
              onRequireSignIn={handleSignIn}
              onDuplicateEdition={async (ed) => {
                const edSecs = sections.filter((s) => s.editionId === ed.id);
                const edPgs = pages.filter((p) => p.editionId === ed.id);
                const dup = await duplicateEditionBundle({
                  sourceEdition: ed,
                  sourceSections: edSecs,
                  sourcePages: edPgs,
                  actorName: userProfile?.displayName || "Redaksi",
                });
                setEditions((prev) => [dup.edition, ...prev]);
                setSections((prev) => [...prev, ...dup.sections]);
                setPages((prev) => [...prev, ...dup.pages]);
                setActiveEditionId(dup.edition.id);
                showToast(`Edisi "${ed.magazineName}" berhasil diduplikasi.`);
              }}
              onDeleteEdition={async (edId) => {
                const pIds = pages.filter((p) => p.editionId === edId).map((p) => p.id);
                const sIds = sections.filter((s) => s.editionId === edId).map((s) => s.id);
                await deleteEditionCascade(edId, pIds, sIds);
                setEditions((prev) => prev.filter((e) => e.id !== edId));
                setPages((prev) => prev.filter((p) => p.editionId !== edId));
                setSections((prev) => prev.filter((s) => s.editionId !== edId));
                showToast("Edisi berhasil dihapus.");
              }}
              onSaveSection={async (sec, isNew) => {
                await saveSection(sec, isNew);
                setSections((prev) => {
                  const exists = prev.some((s) => s.id === sec.id);
                  const next = exists
                    ? prev.map((s) => (s.id === sec.id ? sec : s))
                    : [...prev, sec];
                  return next.sort((a, b) => a.orderIndex - b.orderIndex);
                });
              }}
              onDeleteSection={async (secId) => {
                await deleteSectionDoc(secId);
                setSections((prev) => prev.filter((s) => s.id !== secId));
              }}
            />
          )}

          {activeTab === "articles" && (
            <ArticlesAIView
              articles={articles}
              editions={editions}
              pages={pages.filter((p) => p.editionId === activeEdition?.id)}
              activeSchool={activeSchool}
              ownerId={ownerId}
              isAuthenticated={isAuthenticated}
              onRequireSignIn={handleSignIn}
              onSaveArticle={async (art, isNew) => {
                await saveArticle(art, isNew);
                setArticles((prev) => {
                  const exists = prev.some((a) => a.id === art.id);
                  return exists
                    ? prev.map((a) => (a.id === art.id ? art : a))
                    : [art, ...prev];
                });
              }}
              onDeleteArticle={async (id) => {
                await deleteArticleDoc(id);
                setArticles((prev) => prev.filter((a) => a.id !== id));
              }}
              onInjectArticleToPage={async (art, pgId) => {
                await handleInjectTextToPage(
                  art.title,
                  art.authorName || "",
                  art.content,
                  pgId
                );
              }}
            />
          )}

          {activeTab === "gallery" && (
            <MediaGalleryView
              media={media}
              activeSchool={activeSchool}
              ownerId={ownerId}
              isAuthenticated={isAuthenticated}
              onRequireSignIn={handleSignIn}
              onSaveMedia={async (item, isNew) => {
                await saveMediaItem(item, isNew);
                setMedia((prev) => {
                  const exists = prev.some((m) => m.id === item.id);
                  return exists
                    ? prev.map((m) => (m.id === item.id ? item : m))
                    : [item, ...prev];
                });
              }}
              onDeleteMedia={async (id) => {
                await deleteMediaDoc(id);
                setMedia((prev) => prev.filter((m) => m.id !== id));
              }}
            />
          )}

          {(activeTab === "student-works" || activeTab === "teacher-works") && (
            <ContributionsView
              mode={activeTab === "student-works" ? "student" : "teacher"}
              contributions={contributions}
              pages={pages.filter((p) => p.editionId === activeEdition?.id)}
              activeSchool={activeSchool}
              ownerId={ownerId}
              isAuthenticated={isAuthenticated}
              onRequireSignIn={handleSignIn}
              onSaveContribution={async (item, isNew) => {
                await saveContribution(item, isNew);
                setContributions((prev) => {
                  const exists = prev.some((c) => c.id === item.id);
                  return exists
                    ? prev.map((c) => (c.id === item.id ? item : c))
                    : [item, ...prev];
                });
              }}
              onInjectTextToPage={handleInjectTextToPage}
            />
          )}

          {activeTab === "templates" && (
            <TemplatesView
              templates={templates}
              activeEdition={activeEdition}
              ownerId={ownerId}
              isAuthenticated={isAuthenticated}
              onRequireSignIn={handleSignIn}
              onSaveTemplate={async (tpl, isNew) => {
                await saveTemplatePreset(tpl, isNew);
                setTemplates((prev) => [...prev, tpl]);
              }}
              onApplyTemplateToEdition={async (tpl) => {
                if (!activeEdition) return;
                await updateEditionMetadata(activeEdition.id, {
                  templateStyle: tpl.styleKey,
                });
                setEditions((prev) =>
                  prev.map((e) =>
                    e.id === activeEdition.id
                      ? { ...e, templateStyle: tpl.styleKey }
                      : e
                  )
                );
                // Propagate consistent design palette across edition pages
                const targetPages = pages.filter((p) => p.editionId === activeEdition.id);
                await Promise.all(
                  targetPages.map((pg) =>
                    savePage(
                      {
                        ...pg,
                        backgroundColor:
                          pg.layoutType === "cover-back"
                            ? tpl.primaryColor
                            : tpl.paperColor || "#FFFFFF",
                        accentColor: tpl.accentColor,
                        fontHeading: tpl.fontHeading || "Fraunces",
                        fontBody: tpl.fontBody || "Plus Jakarta Sans",
                      },
                      false
                    )
                  )
                );
                setPages((prev) =>
                  prev.map((pg) =>
                    pg.editionId === activeEdition.id
                      ? {
                          ...pg,
                          backgroundColor:
                            pg.layoutType === "cover-back"
                              ? tpl.primaryColor
                              : tpl.paperColor || "#FFFFFF",
                          accentColor: tpl.accentColor,
                        }
                      : pg
                  )
                );
              }}
            />
          )}

          {activeTab === "editor" && (
            <MagazineEditorView
              editions={editions}
              activeEditionId={activeEditionId}
              initialPageId={editorTargetPageId}
              onSelectEdition={(edId) => {
                setActiveEditionId(edId);
                setEditorTargetPageId(null);
              }}
              pages={pages}
              sections={sections}
              media={media}
              articles={articles}
              contributions={contributions}
              onSavePage={handleSavePage}
              onDeletePage={handleDeletePage}
              onTransitionStatus={async (ed, toStatus: EditionStatus, notes) => {
                if (!isAuthenticated) {
                  await handleSignIn();
                  return;
                }
                const edPages = pages.filter((p) => p.editionId === ed.id);
                const edSections = sections.filter((s) => s.editionId === ed.id);
                await transitionEditionStatus({
                  edition: ed,
                  pages: edPages,
                  sections: edSections,
                  toStatus,
                  reviewerName: userProfile?.displayName || "Produser Studio",
                  reviewerRole: userProfile ? ROLE_LABELS[userProfile.role] : "Produser Studio",
                  notes,
                });
                setEditions((prev) =>
                  prev.map((item) =>
                    item.id === ed.id ? { ...item, status: toStatus } : item
                  )
                );
                showToast(
                  `Tahap produksi diperbarui menjadi ${WORKFLOW_STATUS_LABELS[toStatus] || toStatus}.`
                );
              }}
            />
          )}

          {activeTab === "library" && (
            <DigitalLibraryView
              editions={editions}
              pages={pages}
              selectedEditionId={activeEditionId}
              isAuthenticated={isAuthenticated}
              onSelectEdition={setActiveEditionId}
              onOpenEditor={openEditor}
              onCopyShareLink={handleShareLink}
            />
          )}

          {(activeTab === "school-settings" || activeTab === "user-settings") && (
            <SettingsAndUsersView
              mode={activeTab === "school-settings" ? "school" : "users"}
              activeSchool={activeSchool}
              schoolSetting={settings[0] || null}
              teamMembers={teamMembers}
              approvals={approvals}
              activityLogs={activityLogs}
              user={userProfile}
              ownerId={ownerId}
              isAuthenticated={isAuthenticated}
              onRequireSignIn={handleSignIn}
              onSaveSchool={async (sch, isNew) => {
                await saveSchool(sch, isNew);
                setSchools([sch]);
              }}
              onSaveSetting={async (setObj) => {
                await saveSchoolSetting(setObj);
                setSettings([setObj]);
              }}
              onSaveTeamMember={async (m, isNew) => {
                await saveTeamMember(m, isNew);
                setTeamMembers((prev) => [...prev, m]);
              }}
              onDeleteTeamMember={async (id) => {
                await deleteTeamMemberDoc(id);
                setTeamMembers((prev) => prev.filter((m) => m.id !== id));
              }}
            />
          )}

          {activeTab === "help" && <HelpGuideView />}
        </main>
      </div>
    </div>
  );
}
