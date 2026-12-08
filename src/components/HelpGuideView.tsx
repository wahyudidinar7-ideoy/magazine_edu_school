import React from "react";

export const HelpGuideView: React.FC = () => {
  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <p className="text-xs font-medium text-slate-500">Dokumentasi Sistem</p>
        <h1 className="font-editorial text-2xl font-semibold text-slate-900">
          Panduan Penggunaan & Arsitektur MAGAZINE EDU SCHOOL
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Aplikasi ini dirancang untuk guru, tim redaksi OSIS, dan tenaga kependidikan agar dapat merencanakan, menulis, mendesain, memeriksa kualitas, dan menerbitkan majalah sekolah secara digital maupun cetak tanpa memerlukan keahlian desain grafis tingkat lanjut.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          01. Alur Kerja Langkah demi Langkah
        </h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>
            <strong>Masuk & Atur Profil Sekolah:</strong> Masuk dengan akun Google lalu lengkapi identitas sekolah di menu <em>Pengaturan Sekolah</em> (nama sekolah, NPSN, alamat, kepala sekolah, bahasa utama/daerah, dan tautan website untuk QR Code).
          </li>
          <li>
            <strong>Buat Edisi Melalui Wizard 4 Tahap:</strong> Buka menu <em>Buat Majalah Baru</em>, isi identitas edisi, tentukan jumlah halaman (8, 12, 16, 20, 24, 32, 40, 48, atau custom), pilih ukuran kertas & bleed, pilih tema, lalu klik <em>Susun Rubrik Otomatis dengan AI</em>.
          </li>
          <li>
            <strong>Tulis & Kurasi Konten:</strong> Gunakan menu <em>Artikel dan Berita</em> dengan Penulis AI Berbasis Fakta, serta menu <em>Karya Peserta Didik</em> dan <em>Karya Guru</em>. Setiap bagian yang membutuhkan data asli otomatis ditandai <code>[PERLU VERIFIKASI EDITOR]</code>.
          </li>
          <li>
            <strong>Kelola Foto & Crop/Enhance:</strong> Unggah dokumentasi kegiatan asli sekolah di menu <em>Galeri Foto</em>, lengkapi caption dan kredit fotografer, serta lakukan crop atau penyesuaian pencahayaan.
          </li>
          <li>
            <strong>Tata Letak di Editor Majalah:</strong> Klik dan geser elemen pada kanvas, ganti layout (1/2/3 kolom, grid foto, wawancara, karya anak), jalankan <em>Periksa Kualitas</em>, lalu ubah status persetujuan hingga <em>Terbit</em>.
          </li>
          <li>
            <strong>Ekspor & Bagikan:</strong> Unduh <em>PDF Kualitas Cetak</em>, <em>PDF Versi Digital</em>, gambar halaman PNG, atau bagikan tautan pembaca melalui <em>Perpustakaan Digital</em>.
          </li>
        </ol>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          02. Arsitektur Aplikasi & Struktur 14 Tabel Database
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Frontend dibangun menggunakan React 19, TypeScript, dan Tailwind CSS v4. Backend menggunakan Express (server.ts) yang menjembatani Gemini API (<code>gemini-4-hydrogen</code>) secara aman di sisi server, sedangkan penyimpanan permanen dan autentikasi multi-pengguna dikelola oleh Firebase Firestore dan Firebase Authentication dengan aturan keamanan berbasis peran (RBAC).
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs font-mono">
          {[
            "users",
            "schools",
            "magazines",
            "editions",
            "sections",
            "pages",
            "articles",
            "contributions",
            "mediaLibrary",
            "templates",
            "editorialTeams",
            "approvals",
            "settings",
            "activityLogs",
          ].map((tbl) => (
            <div
              key={tbl}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
            >
              /{tbl}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          03. Panduan Instalasi Lokal & Edisi Demo 16 Halaman
        </h2>
        <div className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono space-y-1.5 overflow-x-auto">
          <p># 1. Instal seluruh dependensi</p>
          <p>npm install</p>
          <p className="pt-2"># 2. Atur variabel lingkungan pada .env (GEMINI_API_KEY)</p>
          <p>cp .env.example .env</p>
          <p className="pt-2"># 3. Jalankan server pengembangan (port 3000)</p>
          <p>npm run dev</p>
          <p className="pt-2"># 4. Build produksi & jalankan</p>
          <p>npm run build && npm start</p>
        </div>
        <p className="text-xs text-slate-600 pt-2">
          Edisi demonstrasi 16 halaman bertema <strong>&quot;Sekolahku, Kreativitas dan Prestasi&quot;</strong> (Majalah <em>Cakrawala Muda</em>, SMP Nusantara Cendekia) tersedia langsung di Perpustakaan Digital maupun untuk dimuat ke ruang kerja Anda dari Dashboard.
        </p>
      </div>
    </div>
  );
};
