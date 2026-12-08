import React from "react";

export const HelpGuideView: React.FC = () => {
  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <p className="text-xs font-medium text-slate-500">Dokumentasi Studio Produksi</p>
        <h1 className="font-editorial text-2xl font-semibold text-slate-900">
          Panduan Produksi Majalah — MAGAZINE EDU SCHOOL
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Studio Produksi Majalah Sekolah Pribadi ini membantu Anda merencanakan flatplan, mengkurasi naskah dan karya, menata letak halaman layaknya desktop publishing, menjalankan preflight pra-cetak, serta mengekspor PDF siap cetak maupun salinan digital tanpa meninggalkan peramban.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          01. Alur Kerja Produksi Studio (Dari Naskah hingga Siap Cetak)
        </h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>
            <strong>Atur Identitas Sekolah &amp; Preferensi Cetak:</strong> Masuk dengan akun Google lalu lengkapi data sekolah pada menu <em>Profil Sekolah &amp; Identitas</em> serta ukuran kertas bawaan, bahasa, dan preferensi kerja di <em>Profil Produser &amp; Preferensi</em>.
          </li>
          <li>
            <strong>Inisiasi Proyek Majalah (4 Tahap):</strong> Buka <em>Proyek Majalah Baru</em>, isi masthead edisi, tentukan jumlah halaman (8, 12, 16, 20, 24, 32, 40, 48, atau custom), pilih ukuran kertas &amp; area bleed, tentukan tema desain, lalu susun distribusi rubrik otomatis dengan AI.
          </li>
          <li>
            <strong>Siapkan Naskah, Foto &amp; Kurasi Karya:</strong> Kelola artikel di <em>Meja Naskah &amp; AI</em>, atur crop/kecerahan dokumentasi di <em>Pustaka Foto &amp; Crop</em>, serta kurasi <em>Kurasi Karya Siswa</em> dan <em>Kurasi Karya Guru</em> (termasuk unggah berkas karya dan tautan produk yang dapat diakses).
          </li>
          <li>
            <strong>Susun Peta Halaman (Flatplan Produksi):</strong> Pantau komposisi seluruh halaman edisi secara visual pada menu <em>Peta Halaman (Flatplan)</em>. Klik kartu halaman mana saja untuk membuka kanvas halaman tersebut di Studio Tata Letak.
          </li>
          <li>
            <strong>Tata Letak di Studio Desktop Publishing:</strong> Gunakan garis bantu <em>Grid 12-Kolom</em>, <em>Snap</em>, tarik-geser &amp; ubah ukuran blok di kanvas, atur urutan lapisan (maju/mundur), duplikat blok, Undo/Redo, serta tarik naskah atau karya tersimpan langsung ke halaman aktif melalui tab <em>Tambah &amp; Tarik</em>.
          </li>
          <li>
            <strong>Preflight &amp; Pratinjau Cetak (Spread Buku):</strong> Jalankan <em>Preflight Cetak</em> untuk mendeteksi halaman kosong atau naskah belum terverifikasi, periksa tampilan dua halaman berdampingan beserta margin &amp; bleed di <em>Pratinjau Cetak &amp; Flipbook</em>, lalu ekspor <em>PDF Siap Cetak</em>, <em>PDF Ringan</em>, atau cetak langsung.
          </li>
        </ol>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          02. Arsitektur Data &amp; Kompatibilitas Penyimpanan
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Seluruh proyek majalah, peta halaman, naskah, kurasi karya siswa/guru, gaya master, dan catatan produksi disimpan secara aman di Firebase Firestore serta tetap kompatibel penuh dengan struktur 14 koleksi awal sehingga seluruh pekerjaan lama Anda tetap terjaga utuh.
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
          03. Panduan Instalasi Lokal &amp; Edisi Demo 16 Halaman
        </h2>
        <div className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono space-y-1.5 overflow-x-auto">
          <p># 1. Instal seluruh dependensi</p>
          <p>npm install</p>
          <p className="pt-2"># 2. Atur variabel lingkungan pada .env (GEMINI_API_KEY)</p>
          <p>cp .env.example .env</p>
          <p className="pt-2"># 3. Jalankan server pengembangan (port 3000)</p>
          <p>npm run dev</p>
          <p className="pt-2"># 4. Build produksi &amp; jalankan</p>
          <p>npm run build &amp;&amp; npm start</p>
        </div>
        <p className="text-xs text-slate-600 pt-2">
          Edisi demonstrasi 16 halaman bertema <strong>&quot;Sekolahku, Kreativitas dan Prestasi&quot;</strong> (Majalah <em>Cakrawala Muda</em>, SMP Nusantara Cendekia) tersedia di <em>Pratinjau Cetak &amp; Flipbook</em> dan dapat dimuat langsung ke ruang kerja studio Anda dari <em>Beranda Studio</em>.
        </p>
      </div>
    </div>
  );
};
