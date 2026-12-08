import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum dikonfigurasi pada server.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const ALLOWED_STYLES = [
  "Formal dan resmi",
  "Jurnalistik",
  "Edukatif",
  "Populer dan komunikatif",
  "Ceria dan ramah anak",
  "Inspiratif",
  "Sastra dan puitis",
] as const;

const ALLOWED_LANGUAGES: Record<string, string> = {
  id: "Bahasa Indonesia",
  jw: "Bahasa Jawa (dengan pengantar santun dan istilah Jawa yang mudah dipahami siswa)",
  su: "Bahasa Sunda (dengan ungkapan Sunda yang sopan dan edukatif)",
  ban: "Bahasa Bali (dengan bahasa Bali halus/madya yang ramah pendidikan)",
  min: "Bahasa Minangkabau (dengan petatah-petitih ringan dan komunikatif)",
};

const ALLOWED_TASKS = new Set([
  "headline",
  "news",
  "photo_narrative",
  "education_article",
  "student_polish",
  "proofread",
  "editorial_foreword",
  "school_profile",
  "caption",
  "summary",
  "toc",
]);

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "magazine-edu-school" });
  });

  // ---------------------------------------------------------------------------
  // AI Endpoint 1: Arrange Rubrik Structure & Page Distribution
  // ---------------------------------------------------------------------------
  app.post("/api/ai/arrange-rubrics", async (req, res) => {
    try {
      const theme = clampString(req.body?.theme, 160) || "Pendidikan dan Kreativitas Sekolah";
      const jenjang = clampString(req.body?.jenjang, 60) || "SMP/MTs";
      const magazineName = clampString(req.body?.magazineName, 140) || "Majalah Sekolah";
      const schoolName = clampString(req.body?.schoolName, 160) || "Sekolah Nusantara";
      const languageCode = clampString(req.body?.language, 10) || "id";
      const includeFrontBackCover = req.body?.includeFrontBackCover !== false;
      const rawPageCount = Number(req.body?.pageCount);
      const pageCount = Number.isFinite(rawPageCount)
        ? Math.min(80, Math.max(4, Math.round(rawPageCount)))
        : 16;

      const ai = getGeminiClient();
      const langLabel = ALLOWED_LANGUAGES[languageCode] || "Bahasa Indonesia";

      const prompt = `Susun distribusi rubrik majalah sekolah secara tepat untuk:
- Nama Majalah: ${magazineName}
- Nama Sekolah: ${schoolName}
- Jenjang Pendidikan: ${jenjang}
- Tema Utama: ${theme}
- Total Halaman: ${pageCount} halaman
- Bahasa: ${langLabel}
- Sampul Depan & Belakang: ${includeFrontBackCover ? "Ya (Halaman 1 Cover Depan, Halaman " + pageCount + " Cover Belakang)" : "Tidak wajib sampul khusus"}

Aturan WAJIB:
1. Total jumlah pageSpan dari seluruh rubrik HARUS tepat sama dengan ${pageCount}, berurutan tanpa celah dari halaman 1 sampai halaman ${pageCount}.
2. Pastikan mencakup rubrik inti sekolah seperti: COVER DEPAN, SALAM REDAKSI, DAFTAR ISI, PROFIL SEKOLAH, BERITA SEKOLAH, AKTIVITAS SEKOLAH, PROGRAM SEKOLAH, KARYA PESERTA DIDIK, KARYA GURU, PRESTASI DAN PENGHARGAAN, GALERI SEKOLAH, RUBRIK EDUKASI, RUBRIK LITERASI DAN RELIGI, SUARA WARGA SEKOLAH, AGENDA DAN INFORMASI, serta COVER BELAKANG (sesuaikan atau gabung secara proporsional jika jumlah halaman 8 atau 12, atau perluas jika 24-48 halaman).
3. Untuk setiap rubrik, pilih suggestedLayout dari: "cover-front", "editorial-letter", "toc", "one-col", "two-col", "three-col", "full-image", "photo-article", "grid-photo", "infographic", "timeline", "interview", "gallery", "student-work", "cover-back".`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "Anda adalah Pemimpin Redaksi dan Desainer Editorial Majalah Pendidikan Indonesia. Susun struktur rubrik majalah yang seimbang, logis, ramah guru dan siswa, serta pastikan jumlah halaman pas 100%.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "Judul rubrik yang tampil di majalah" },
                rubrikType: { type: Type.STRING, description: "Kategori baku rubrik" },
                description: { type: Type.STRING, description: "Ringkasan isi rubrik 1 kalimat" },
                startPage: { type: Type.INTEGER, description: "Nomor halaman awal (1-based)" },
                pageSpan: { type: Type.INTEGER, description: "Jumlah halaman untuk rubrik ini" },
                suggestedLayout: { type: Type.STRING, description: "Jenis layout halaman" },
              },
              required: ["title", "rubrikType", "description", "startPage", "pageSpan", "suggestedLayout"],
            },
          },
        },
      });

      const rawText = (response.text ?? "[]").trim();
      const sections = JSON.parse(rawText);
      res.json({ sections });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal menyusun rubrik dengan AI.";
      res.status(500).json({ error: message });
    }
  });

  // ---------------------------------------------------------------------------
  // AI Endpoint 2: AI Content Writer (Editorial Assistant with Fact Guardrail)
  // ---------------------------------------------------------------------------
  app.post("/api/ai/write-content", async (req, res) => {
    try {
      const task = clampString(req.body?.task, 40);
      if (!ALLOWED_TASKS.has(task)) {
        res.status(400).json({ error: "Jenis tugas penulisan AI tidak valid." });
        return;
      }

      const styleInput = clampString(req.body?.style, 60);
      const style = (ALLOWED_STYLES as readonly string[]).includes(styleInput)
        ? styleInput
        : "Edukatif";
      const languageCode = clampString(req.body?.language, 10) || "id";
      const langLabel = ALLOWED_LANGUAGES[languageCode] || "Bahasa Indonesia";
      const jenjang = clampString(req.body?.jenjang, 60) || "SMP/MTs";
      const schoolName = clampString(req.body?.schoolName, 160) || "Sekolah";
      const rubrik = clampString(req.body?.rubrik, 100) || "Berita Sekolah";
      const topic = clampString(req.body?.topic, 300);
      const facts = clampString(req.body?.facts, 3000);
      const draftText = clampString(req.body?.draftText, 8000);

      if (!topic && !facts && !draftText) {
        res.status(400).json({ error: "Mohon isi topik, fakta singkat, atau draf teks terlebih dahulu." });
        return;
      }

      const taskInstructionMap: Record<string, string> = {
        headline: "Buat 1 headline utama yang kuat, 1 subheadline, dan 3 alternatif judul artikel yang menarik.",
        news: "Susun berita sekolah berstruktur piramida terbalik (Lead 5W+1H, tubuh berita, penutup).",
        photo_narrative: "Tulis narasi foto dokumenter dan 2 pilihan caption foto singkat untuk majalah sekolah.",
        education_article: "Tulis artikel pendidikan yang informatif, terstruktur, dan bermanfaat bagi warga sekolah.",
        student_polish:
          "Kembangkan dan rapikan karya peserta didik tanpa menghilangkan gaya bahasa, imajinasi, dan karakter asli penulis muda tersebut.",
        proofread:
          "Sunting ejaan (EYD V / PUEBI), tanda baca, diksi, dan kejelasan kalimat tanpa mengubah fakta atau makna asli. Jelaskan ringkas perbaikan utama di bagian summary.",
        editorial_foreword:
          "Tulis Salam Redaksi atau Kata Pengantar edisi majalah yang hangat, inspiratif, dan mengapresiasi kontributor.",
        school_profile:
          "Susun narasi Profil Sekolah yang terstruktur (gambaran umum, visi-misi, keunggulan, budaya sekolah).",
        caption: "Buat caption foto editorial singkat (1-2 kalimat) beserta saran kredit fotografer.",
        summary: "Buat ringkasan artikel padat (2-3 kalimat) untuk teaser daftar isi atau boks sorotan.",
        toc: "Susun pengantar ringkas Daftar Isi dan deskripsi menarik per rubrik berdasarkan daftar isi yang diberikan.",
      };

      const ai = getGeminiClient();
      const prompt = `Tugas: ${taskInstructionMap[task]}
Konteks Penerbitan:
- Sekolah: ${schoolName} (Jenjang: ${jenjang})
- Rubrik: ${rubrik}
- Gaya Bahasa: ${style}
- Bahasa Penulisan: ${langLabel}

Topik / Judul Awal: ${topic || "(Sesuaikan dengan bahan)"}
Fakta / Data Terverifikasi dari Editor:
${facts || "(Tidak ada data fakta tambahan diberikan)"}

Teks / Draf Asli (jika ada):
${draftText || "(Kosong)"}`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: `Anda adalah Jurnalis Pendidikan & Editor Senior untuk majalah sekolah di Indonesia.
ATURAN KEJUJURAN FAKTA (WAJIB DIPATUHI):
1. DILARANG KERAS mengarang data faktual sekolah, nama kepala sekolah, nama siswa/guru, tanggal kejadian, jumlah siswa, peringkat/juara lomba, atau kutipan wawancara yang tidak diberikan oleh pengguna.
2. Jika ada informasi faktual yang dibutuhkan dalam naskah tetapi BELUM tersedia di input pengguna, tandai secara eksplisit menggunakan format: [PERLU VERIFIKASI EDITOR: sebutkan data yang perlu diisi].
3. Jika ada bagian yang ditandai untuk verifikasi, set factCheckPending = true dan tuliskan daftar hal yang perlu diverifikasi di verificationNotes.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Judul / headline utama" },
              subtitle: { type: Type.STRING, description: "Subheadline atau deck artikel" },
              summary: { type: Type.STRING, description: "Ringkasan 1-2 kalimat" },
              content: { type: Type.STRING, description: "Naskah lengkap siap muat di majalah" },
              captionSuggestion: { type: Type.STRING, description: "Saran caption foto terkait" },
              factCheckPending: {
                type: Type.BOOLEAN,
                description: "True jika ada bagian [PERLU VERIFIKASI EDITOR: ...]",
              },
              verificationNotes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Daftar data faktual yang wajib dicek ulang editor sebelum cetak",
              },
            },
            required: ["title", "subtitle", "summary", "content", "factCheckPending", "verificationNotes"],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const result = JSON.parse(rawText);
      res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal memproses penulisan AI.";
      res.status(500).json({ error: message });
    }
  });

  // ---------------------------------------------------------------------------
  // Vite Middleware (Dev) or Static Assets (Production)
  // ---------------------------------------------------------------------------
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MAGAZINE EDU SCHOOL server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
