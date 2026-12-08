import { User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import {
  buildDemoEditionBundle,
  createBlocksForLayout,
  DEFAULT_TEMPLATES,
  getTemplateByStyleKey,
} from "../data/presets";
import { auth, db, handleFirestoreError, OperationType } from "../lib/firebase";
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
  PageLayoutType,
  School,
  SchoolSetting,
  Section,
  TemplatePreset,
  UserProfile,
} from "../types/magazine";

export function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, "");
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const clean: Record<string, unknown> = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined) clean[k] = v;
  });
  return clean as T;
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, "users", user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const isRootAdmin = user.email === "wahyudidinar7@gmail.com" && user.emailVerified;
    const payload = stripUndefined({
      uid: user.uid,
      displayName: (user.displayName || user.email?.split("@")[0] || "Pengguna").slice(0, 120),
      email: (user.email || "user@sekolah.id").slice(0, 180),
      photoURL: user.photoURL ? user.photoURL.slice(0, 500) : undefined,
      role: isRootAdmin ? "super_admin" : "penulis",
      preferredLanguage: "id",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return (created.data() || payload) as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface WorkspaceData {
  schools: School[];
  magazines: Magazine[];
  editions: Edition[];
  sections: Section[];
  pages: MagazinePage[];
  articles: Article[];
  contributions: Contribution[];
  media: MediaItem[];
  templates: TemplatePreset[];
  teamMembers: EditorialTeamMember[];
  approvals: ApprovalRecord[];
  settings: SchoolSetting[];
  activityLogs: ActivityLog[];
}

export async function loadUserWorkspace(uid: string): Promise<WorkspaceData> {
  const safeQuery = async <T>(colName: string, constraints: ReturnType<typeof where>[]): Promise<T[]> => {
    try {
      const q = query(collection(db, colName), ...constraints, limit(80));
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.data() as T);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, colName);
    }
  };

  const [
    schools,
    magazines,
    editions,
    sections,
    pages,
    articles,
    contributions,
    media,
    customTemplates,
    teamMembers,
    approvals,
    settings,
    activityLogs,
  ] = await Promise.all([
    safeQuery<School>("schools", [where("ownerId", "==", uid)]),
    safeQuery<Magazine>("magazines", [where("ownerId", "==", uid)]),
    safeQuery<Edition>("editions", [where("ownerId", "==", uid)]),
    safeQuery<Section>("sections", [where("ownerId", "==", uid)]),
    safeQuery<MagazinePage>("pages", [where("ownerId", "==", uid)]),
    safeQuery<Article>("articles", [where("ownerId", "==", uid)]),
    safeQuery<Contribution>("contributions", [where("ownerId", "==", uid)]),
    safeQuery<MediaItem>("mediaLibrary", [where("ownerId", "==", uid)]),
    safeQuery<TemplatePreset>("templates", [where("ownerId", "==", uid)]),
    safeQuery<EditorialTeamMember>("editorialTeams", [where("ownerId", "==", uid)]),
    safeQuery<ApprovalRecord>("approvals", [where("ownerId", "==", uid)]),
    safeQuery<SchoolSetting>("settings", [where("ownerId", "==", uid)]),
    safeQuery<ActivityLog>("activityLogs", [where("ownerId", "==", uid)]),
  ]);

  // Also load public published editions for Digital Library
  const publishedEditions = await safeQuery<Edition>("editions", [where("status", "==", "published")]);
  const editionMap = new Map<string, Edition>();
  [...editions, ...publishedEditions].forEach((e) => editionMap.set(e.id, e));

  const templateMap = new Map<string, TemplatePreset>();
  DEFAULT_TEMPLATES.forEach((t) => templateMap.set(t.id, t as TemplatePreset));
  customTemplates.forEach((t) => templateMap.set(t.id, t));

  return {
    schools,
    magazines,
    editions: Array.from(editionMap.values()),
    sections,
    pages: pages.sort((a, b) => a.pageNumber - b.pageNumber),
    articles,
    contributions,
    media,
    templates: Array.from(templateMap.values()),
    teamMembers,
    approvals,
    settings,
    activityLogs,
  };
}

export async function loadPublishedEditionPagesAndSections(editionId: string): Promise<{
  sections: Section[];
  pages: MagazinePage[];
}> {
  try {
    const [secSnap, pageSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, "sections"),
          where("editionId", "==", editionId),
          where("status", "==", "published"),
          limit(50)
        )
      ),
      getDocs(
        query(
          collection(db, "pages"),
          where("editionId", "==", editionId),
          where("status", "==", "published"),
          limit(100)
        )
      ),
    ]);
    return {
      sections: secSnap.docs.map((d) => d.data() as Section).sort((a, b) => a.orderIndex - b.orderIndex),
      pages: pageSnap.docs.map((d) => d.data() as MagazinePage).sort((a, b) => a.pageNumber - b.pageNumber),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `pages/${editionId}`);
  }
}

export async function logActivity(params: {
  schoolId: string;
  ownerId: string;
  actorName: string;
  action: string;
  targetType?: string;
  targetTitle?: string;
}) {
  const id = makeId("log");
  const path = `activityLogs/${id}`;
  try {
    await setDoc(
      doc(db, "activityLogs", id),
      stripUndefined({
        id,
        schoolId: params.schoolId,
        ownerId: params.ownerId,
        actorName: params.actorName.slice(0, 120),
        action: params.action.slice(0, 120),
        targetType: params.targetType?.slice(0, 60),
        targetTitle: params.targetTitle?.slice(0, 200),
        createdAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function seedDemoEditionForUser(uid: string, actorName: string): Promise<string> {
  const schoolId = `sch-${uid.slice(0, 10)}`;
  const demo = buildDemoEditionBundle(uid, schoolId);
  // Make IDs unique per user so multi-user accounts don't collide on doc IDs
  const magId = `mag-demo-${uid.slice(0, 8)}`;
  const edId = `ed-demo-${uid.slice(0, 8)}`;

  try {
    const existingEd = await getDoc(doc(db, "editions", edId));
    if (existingEd.exists()) {
      return edId;
    }

    // 1. Write school + magazine + edition first (sections/pages rules check exists(edition))
    const batch1 = writeBatch(db);
    batch1.set(
      doc(db, "schools", schoolId),
      stripUndefined({
        ...demo.school,
        id: schoolId,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    batch1.set(
      doc(db, "magazines", magId),
      stripUndefined({
        ...demo.magazine,
        id: magId,
        schoolId,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    batch1.set(
      doc(db, "editions", edId),
      stripUndefined({
        ...demo.edition,
        id: edId,
        magazineId: magId,
        schoolId,
        ownerId: uid,
        shareSlug: `cakrawala-muda-${uid.slice(0, 6)}`,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    await batch1.commit();

    // 2. Write sections, pages, articles, contributions, media, team in batches
    const batch2 = writeBatch(db);
    demo.sections.forEach((sec, i) => {
      const sId = `sec-${edId}-${i + 1}`;
      batch2.set(
        doc(db, "sections", sId),
        stripUndefined({
          ...sec,
          id: sId,
          editionId: edId,
          schoolId,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    demo.pages.forEach((pg) => {
      const pId = `pg-${edId}-${String(pg.pageNumber).padStart(2, "0")}`;
      const secId = `sec-${edId}-${pg.pageNumber}`;
      batch2.set(
        doc(db, "pages", pId),
        stripUndefined({
          ...pg,
          id: pId,
          editionId: edId,
          sectionId: secId,
          schoolId,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    demo.articles.forEach((art, i) => {
      const aId = `art-${edId}-${i + 1}`;
      batch2.set(
        doc(db, "articles", aId),
        stripUndefined({
          ...art,
          id: aId,
          editionId: edId,
          schoolId,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    demo.contributions.forEach((ctr, i) => {
      const cId = `ctr-${edId}-${i + 1}`;
      batch2.set(
        doc(db, "contributions", cId),
        stripUndefined({
          ...ctr,
          id: cId,
          editionId: edId,
          schoolId,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    demo.media.forEach((med, i) => {
      const mId = `med-${uid.slice(0, 8)}-${i + 1}`;
      batch2.set(
        doc(db, "mediaLibrary", mId),
        stripUndefined({
          ...med,
          id: mId,
          schoolId,
          ownerId: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    demo.teamMembers.forEach((tm, i) => {
      const tmId = i === 0 ? `${schoolId}_${uid}` : `${schoolId}_staff_${i}`;
      batch2.set(
        doc(db, "editorialTeams", tmId),
        stripUndefined({
          ...tm,
          id: tmId,
          schoolId,
          ownerId: uid,
          memberUid: i === 0 ? uid : undefined,
          memberName: i === 0 ? actorName : tm.memberName,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    await batch2.commit();
    await logActivity({
      schoolId,
      ownerId: uid,
      actorName,
      action: "Membuat edisi demo 16 halaman",
      targetType: "Edition",
      targetTitle: demo.edition.mainTheme,
    });

    return edId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `editions/${edId}`);
  }
}

export async function saveSchool(school: Omit<School, "createdAt" | "updatedAt">, isNew: boolean) {
  const path = `schools/${school.id}`;
  try {
    const ref = doc(db, "schools", school.id);
    if (isNew) {
      await setDoc(
        ref,
        stripUndefined({
          ...school,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          ...school,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function createEditionWithWizard(params: {
  ownerId: string;
  schoolId: string;
  editionInput: Omit<Edition, "id" | "magazineId" | "schoolId" | "ownerId" | "createdAt" | "updatedAt">;
  arrangedSections: {
    title: string;
    rubrikType: string;
    description: string;
    startPage: number;
    pageSpan: number;
    suggestedLayout: PageLayoutType;
    accentColor?: string;
  }[];
  actorName: string;
}): Promise<{ editionId: string; sections: Section[]; pages: MagazinePage[] }> {
  const { ownerId, schoolId, editionInput, arrangedSections, actorName } = params;
  const magazineId = makeId("mag");
  const editionId = makeId("ed");
  const tpl = getTemplateByStyleKey(editionInput.templateStyle);

  try {
    // Ensure school doc exists first
    const schoolSnap = await getDoc(doc(db, "schools", schoolId));
    if (!schoolSnap.exists()) {
      await setDoc(
        doc(db, "schools", schoolId),
        stripUndefined({
          id: schoolId,
          ownerId,
          name: (editionInput.schoolName || "Sekolah Nusantara").slice(0, 160),
          jenjang: (editionInput.jenjang as School["jenjang"]) || "SMP/MTs",
          address: editionInput.schoolAddress,
          principalName: editionInput.principalName,
          logoUrl: editionInput.schoolLogoUrl,
          tagline: editionInput.tagline,
          language: (editionInput.language as School["language"]) || "id",
          isPublic: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }

    const batch1 = writeBatch(db);
    batch1.set(
      doc(db, "magazines", magazineId),
      stripUndefined({
        id: magazineId,
        schoolId,
        ownerId,
        title: editionInput.magazineName.slice(0, 140),
        tagline: editionInput.tagline?.slice(0, 200),
        logoUrl: editionInput.schoolLogoUrl?.slice(0, 2000),
        defaultTemplateId: tpl.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    const newEdition: Omit<Edition, "createdAt" | "updatedAt"> = {
      ...editionInput,
      id: editionId,
      magazineId,
      schoolId,
      ownerId,
      status: "draft",
      shareSlug: makeId("baca"),
      isDemo: false,
    };

    batch1.set(
      doc(db, "editions", editionId),
      stripUndefined({
        ...newEdition,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    await batch1.commit();

    const tocLines = arrangedSections.map(
      (s) => `${String(s.startPage).padStart(2, "0")} | ${s.title}`
    );

    const createdSections: Section[] = [];
    const createdPages: MagazinePage[] = [];

    const batch2 = writeBatch(db);
    arrangedSections.forEach((sec, idx) => {
      const secId = makeId("sec");
      const secObj: Omit<Section, "createdAt" | "updatedAt"> = {
        id: secId,
        editionId,
        schoolId,
        ownerId,
        title: sec.title.slice(0, 120),
        rubrikType: sec.rubrikType.slice(0, 80),
        description: sec.description.slice(0, 300),
        orderIndex: idx,
        startPage: sec.startPage,
        pageSpan: sec.pageSpan,
        accentColor: sec.accentColor || tpl.accentColor,
        status: "draft",
      };
      createdSections.push(secObj as Section);
      batch2.set(
        doc(db, "sections", secId),
        stripUndefined({
          ...secObj,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );

      for (let offset = 0; offset < sec.pageSpan; offset++) {
        const pageNumber = sec.startPage + offset;
        const pageId = makeId("pg");
        const layoutType: PageLayoutType =
          pageNumber === 1 && editionInput.includeFrontBackCover !== false
            ? "cover-front"
            : pageNumber === editionInput.pageCount && editionInput.includeFrontBackCover !== false
              ? "cover-back"
              : sec.suggestedLayout || "two-col";

        const blocks = createBlocksForLayout({
          layoutType,
          pageNumber,
          rubrikTitle: sec.title,
          edition: newEdition,
          accentColor: sec.accentColor || tpl.accentColor,
          primaryColor: tpl.primaryColor,
          tocLines,
        });

        const pageObj: Omit<MagazinePage, "createdAt" | "updatedAt"> = {
          id: pageId,
          editionId,
          sectionId: secId,
          schoolId,
          ownerId,
          pageNumber,
          rubrikTitle: sec.title.slice(0, 120),
          layoutType,
          backgroundColor: layoutType === "cover-back" ? tpl.primaryColor : tpl.paperColor || "#FFFFFF",
          accentColor: sec.accentColor || tpl.accentColor,
          fontHeading: tpl.fontHeading || "Fraunces",
          fontBody: tpl.fontBody || "Plus Jakarta Sans",
          columnsCount: layoutType === "three-col" ? 3 : 2,
          showPageNumber: editionInput.autoPageNumber !== false && layoutType !== "cover-front" && layoutType !== "cover-back",
          headerText: `${editionInput.magazineName} · ${sec.title}`.slice(0, 140),
          footerText: `${editionInput.schoolName || ""} · ${editionInput.editionNumber || ""}`.slice(0, 140),
          blocks,
          status: "draft",
        };
        createdPages.push(pageObj as MagazinePage);
        batch2.set(
          doc(db, "pages", pageId),
          stripUndefined({
            ...pageObj,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
    });

    await batch2.commit();
    await logActivity({
      schoolId,
      ownerId,
      actorName,
      action: `Membuat edisi baru (${editionInput.pageCount} halaman)`,
      targetType: "Edition",
      targetTitle: editionInput.mainTheme || editionInput.magazineName,
    });

    return { editionId, sections: createdSections, pages: createdPages };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `editions/${editionId}`);
  }
}

export async function updateEditionMetadata(
  editionId: string,
  updates: Partial<Edition>
) {
  const path = `editions/${editionId}`;
  try {
    const allowed: Record<string, unknown> = stripUndefined({
      magazineName: updates.magazineName,
      schoolName: updates.schoolName,
      schoolAddress: updates.schoolAddress,
      schoolLogoUrl: updates.schoolLogoUrl,
      jenjang: updates.jenjang,
      academicYear: updates.academicYear,
      editionNumber: updates.editionNumber,
      publishMonthYear: updates.publishMonthYear,
      mainTheme: updates.mainTheme,
      themeCategory: updates.themeCategory,
      tagline: updates.tagline,
      principalName: updates.principalName,
      publisherInCharge: updates.publisherInCharge,
      editorialTeamSummary: updates.editorialTeamSummary,
      pageCount: updates.pageCount,
      paperSize: updates.paperSize,
      customWidthMm: updates.customWidthMm,
      customHeightMm: updates.customHeightMm,
      orientation: updates.orientation,
      colorMode: updates.colorMode,
      marginMm: updates.marginMm,
      bleedMm: updates.bleedMm,
      safeAreaMm: updates.safeAreaMm,
      autoPageNumber: updates.autoPageNumber,
      showHeaderFooter: updates.showHeaderFooter,
      includeFrontBackCover: updates.includeFrontBackCover,
      templateStyle: updates.templateStyle,
      language: updates.language,
      coverImageUrl: updates.coverImageUrl,
      shareSlug: updates.shareSlug,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, "editions", editionId), allowed);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function transitionEditionStatus(params: {
  edition: Edition;
  pages: MagazinePage[];
  sections: Section[];
  toStatus: EditionStatus;
  reviewerName: string;
  reviewerRole: string;
  notes: string;
}) {
  const { edition, pages, sections, toStatus, reviewerName, reviewerRole, notes } = params;
  const path = `editions/${edition.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, "editions", edition.id), {
      status: toStatus,
      updatedAt: serverTimestamp(),
    });

    const pubFlag = toStatus === "published" ? "published" : "draft";
    pages.forEach((pg) => {
      batch.update(doc(db, "pages", pg.id), {
        status: pubFlag,
        updatedAt: serverTimestamp(),
      });
    });
    sections.forEach((sec) => {
      batch.update(doc(db, "sections", sec.id), {
        status: pubFlag,
        updatedAt: serverTimestamp(),
      });
    });

    const appId = makeId("apr");
    batch.set(
      doc(db, "approvals", appId),
      stripUndefined({
        id: appId,
        editionId: edition.id,
        schoolId: edition.schoolId,
        ownerId: edition.ownerId,
        fromStatus: edition.status,
        toStatus,
        reviewerName: reviewerName.slice(0, 120),
        reviewerRole: reviewerRole.slice(0, 80),
        notes: notes.slice(0, 500),
        createdAt: serverTimestamp(),
      })
    );

    await batch.commit();
    await logActivity({
      schoolId: edition.schoolId,
      ownerId: edition.ownerId,
      actorName: reviewerName,
      action: `Mengubah status edisi menjadi ${toStatus}`,
      targetType: "Edition",
      targetTitle: edition.mainTheme || edition.magazineName,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function savePage(page: MagazinePage, isNew = false) {
  const path = `pages/${page.id}`;
  try {
    const ref = doc(db, "pages", page.id);
    if (isNew) {
      await setDoc(
        ref,
        stripUndefined({
          ...page,
          blocks: page.blocks.slice(0, 40),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          sectionId: page.sectionId,
          pageNumber: page.pageNumber,
          rubrikTitle: page.rubrikTitle,
          layoutType: page.layoutType,
          backgroundColor: page.backgroundColor,
          accentColor: page.accentColor,
          fontHeading: page.fontHeading,
          fontBody: page.fontBody,
          columnsCount: page.columnsCount,
          showPageNumber: page.showPageNumber,
          headerText: page.headerText,
          footerText: page.footerText,
          blocks: page.blocks.slice(0, 40),
          status: page.status,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deletePageDoc(pageId: string) {
  try {
    await deleteDoc(doc(db, "pages", pageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `pages/${pageId}`);
  }
}

export async function saveSection(section: Section, isNew = false) {
  const path = `sections/${section.id}`;
  try {
    const ref = doc(db, "sections", section.id);
    if (isNew) {
      await setDoc(
        ref,
        stripUndefined({
          ...section,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          title: section.title,
          rubrikType: section.rubrikType,
          description: section.description,
          orderIndex: section.orderIndex,
          startPage: section.startPage,
          pageSpan: section.pageSpan,
          accentColor: section.accentColor,
          status: section.status,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteSectionDoc(sectionId: string) {
  try {
    await deleteDoc(doc(db, "sections", sectionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `sections/${sectionId}`);
  }
}

export async function saveArticle(article: Article, isNew = false) {
  const path = `articles/${article.id}`;
  try {
    const ref = doc(db, "articles", article.id);
    if (isNew) {
      await setDoc(
        ref,
        stripUndefined({
          ...article,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          editionId: article.editionId,
          sectionId: article.sectionId,
          title: article.title,
          subtitle: article.subtitle,
          rubrik: article.rubrik,
          authorName: article.authorName,
          authorRole: article.authorRole,
          style: article.style,
          summary: article.summary,
          content: article.content,
          imageUrl: article.imageUrl,
          imageCaption: article.imageCaption,
          factCheckPending: article.factCheckPending,
          status: article.status,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteArticleDoc(articleId: string) {
  try {
    await deleteDoc(doc(db, "articles", articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${articleId}`);
  }
}

export async function saveContribution(item: Contribution, isNew = false) {
  const path = `contributions/${item.id}`;
  try {
    const ref = doc(db, "contributions", item.id);
    if (isNew) {
      await setDoc(
        ref,
        stripUndefined({
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          contributorType: item.contributorType,
          contributorName: item.contributorName,
          classOrSubject: item.classOrSubject,
          category: item.category,
          title: item.title,
          content: item.content,
          mediaUrl: item.mediaUrl,
          productUrl: item.productUrl,
          editionId: item.editionId,
          status: item.status,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveMediaItem(item: MediaItem, isNew = false) {
  const path = `mediaLibrary/${item.id}`;
  try {
    const ref = doc(db, "mediaLibrary", item.id);
    if (isNew) {
      await setDoc(
        ref,
        stripUndefined({
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          title: item.title,
          category: item.category,
          mediaType: item.mediaType,
          url: item.url,
          caption: item.caption,
          photographer: item.photographer,
          width: item.width,
          height: item.height,
          qualityScore: item.qualityScore,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteMediaDoc(mediaId: string) {
  try {
    await deleteDoc(doc(db, "mediaLibrary", mediaId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `mediaLibrary/${mediaId}`);
  }
}

export async function saveTemplatePreset(tpl: TemplatePreset, isNew = false) {
  const path = `templates/${tpl.id}`;
  try {
    const ref = doc(db, "templates", tpl.id);
    if (isNew) {
      await setDoc(
        ref,
        stripUndefined({
          ...tpl,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          name: tpl.name,
          description: tpl.description,
          styleKey: tpl.styleKey,
          primaryColor: tpl.primaryColor,
          accentColor: tpl.accentColor,
          paperColor: tpl.paperColor,
          fontHeading: tpl.fontHeading,
          fontBody: tpl.fontBody,
          isPublic: tpl.isPublic,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveTeamMember(member: EditorialTeamMember, isNew = false) {
  const path = `editorialTeams/${member.id}`;
  try {
    const ref = doc(db, "editorialTeams", member.id);
    if (isNew) {
      await setDoc(
        ref,
        stripUndefined({
          ...member,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          memberName: member.memberName,
          role: member.role,
          division: member.division,
          status: member.status,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteTeamMemberDoc(memberId: string) {
  try {
    await deleteDoc(doc(db, "editorialTeams", memberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `editorialTeams/${memberId}`);
  }
}

export async function saveSchoolSetting(setting: SchoolSetting) {
  const path = `settings/${setting.id}`;
  try {
    const ref = doc(db, "settings", setting.id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(
        ref,
        stripUndefined({
          ...setting,
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(
        ref,
        stripUndefined({
          defaultPaperSize: setting.defaultPaperSize,
          defaultLanguage: setting.defaultLanguage,
          autoSaveEnabled: setting.autoSaveEnabled,
          watermarkDraft: setting.watermarkDraft,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function duplicateEditionBundle(params: {
  sourceEdition: Edition;
  sourceSections: Section[];
  sourcePages: MagazinePage[];
  actorName: string;
}): Promise<{ edition: Edition; sections: Section[]; pages: MagazinePage[] }> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Harus login untuk menduplikasi edisi.");

  const newEditionId = makeId("ed");
  const newEdition: Edition = {
    ...params.sourceEdition,
    id: newEditionId,
    ownerId: uid,
    magazineName: `${params.sourceEdition.magazineName} (Salinan)`.slice(0, 140),
    editionNumber: `${params.sourceEdition.editionNumber || "Edisi"} Baru`.slice(0, 40),
    status: "draft",
    shareSlug: makeId("baca"),
    isDemo: false,
  };

  try {
    await setDoc(
      doc(db, "editions", newEditionId),
      stripUndefined({
        ...newEdition,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    const secIdMap = new Map<string, string>();
    const newSections: Section[] = [];
    const newPages: MagazinePage[] = [];

    const batch = writeBatch(db);
    params.sourceSections.forEach((sec) => {
      const newSecId = makeId("sec");
      secIdMap.set(sec.id, newSecId);
      const sObj: Section = {
        ...sec,
        id: newSecId,
        editionId: newEditionId,
        ownerId: uid,
        status: "draft",
      };
      newSections.push(sObj);
      batch.set(
        doc(db, "sections", newSecId),
        stripUndefined({
          ...sObj,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    params.sourcePages.forEach((pg) => {
      const newPageId = makeId("pg");
      const pObj: MagazinePage = {
        ...pg,
        id: newPageId,
        editionId: newEditionId,
        sectionId: pg.sectionId ? secIdMap.get(pg.sectionId) || pg.sectionId : undefined,
        ownerId: uid,
        status: "draft",
      };
      newPages.push(pObj);
      batch.set(
        doc(db, "pages", newPageId),
        stripUndefined({
          ...pObj,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    });

    await batch.commit();
    await logActivity({
      schoolId: newEdition.schoolId,
      ownerId: uid,
      actorName: params.actorName,
      action: "Menduplikasi edisi majalah",
      targetType: "Edition",
      targetTitle: newEdition.magazineName,
    });

    return { edition: newEdition, sections: newSections, pages: newPages };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `editions/${newEditionId}`);
  }
}

export async function deleteEditionCascade(editionId: string, pageIds: string[], sectionIds: string[]) {
  try {
    const batch = writeBatch(db);
    pageIds.forEach((pid) => batch.delete(doc(db, "pages", pid)));
    sectionIds.forEach((sid) => batch.delete(doc(db, "sections", sid)));
    batch.delete(doc(db, "editions", editionId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `editions/${editionId}`);
  }
}
