# Brief redesign AIE Learn — untuk direvisi Candra dulu

Status: BRIEF SAJA (3 Des 2026). Belum ada design Stitch, belum ada kode yang diubah.
Setelah brief ini lo setujui/revisi, urutannya: design di Stitch → design.md ditulis di proyek sebagai acuan → baru bangun ulang.

Catatan penting: PRD lama sengaja menaruh kuis, sertifikat, forum, AI tutor, dan eksekusi kode di daftar "Won't have". Brief ini mengusulkan sebagian dari itu karena lo minta fitur se-powerful mungkin. Tandai mana yang tetap nggak usah.

## 1. Fitur yang sekarang sudah ada (terverifikasi dari kode)

- Landing publik: hero, peta kurikulum 20 fase (SVG), daftar fase + jumlah materi, cara kerja, atribusi MIT upstream. Anonim cuma lihat ini, materi terkunci login.
- Auth email/password (Better Auth): register, login, logout, callbackURL aman, halaman lupa/reset password (pengiriman emailnya tergantung Resend, belum aktif penuh).
- Konten: 20 fase, 542 lesson Bahasa Indonesia hasil ingest dari repo ai-engineering-from-scratch (MIT), sync idempotent `content:sync`, progress nggak hilang saat re-sync.
- Dashboard learner: kartu "Lanjutkan belajar", progress total, daftar fase dengan persen, 5 aktivitas terakhir.
- Katalog kurikulum + halaman fase: daftar materi urut, badge jenis (Konsep/Praktik), estimasi waktu, status per materi.
- Lesson viewer: markdown lengkap (tabel, code block highlight + tombol salin, KaTeX, Mermaid), TOC, prasyarat, sidebar silabus (Sheet di mobile), prev/next lintas fase.
- Progress: tandai selesai/batalkan (optimistic), resume materi terakhir dibuka, persen per fase dan total, tersimpan di server lintas device.
- Shell learner: sidebar, breadcrumb, mode terang/gelap, responsif.
- Admin bawaan starter: dashboard admin + role admin (masih demo starter, belum ada halaman status sync konten).
- Model catatan per materi sudah ada di database, tapi UI-nya belum dibuat. Pencarian Cmd+K, streak, bookmark juga belum ada.

Stack sekarang: Next.js 16, React 19, Tailwind v4, shadcn/ui, tRPC, Prisma 7, Neon Postgres, Vercel.

## 2. Fitur usulan

### Must-have (inti pengalaman belajar powerful)

- Pencarian Cmd+K ke judul + isi materi, hasil langsung lompat ke lesson. Backend ringan, tanpa biaya.
- Catatan per materi (autosave) + halaman semua catatan + bookmark materi. Model DB catatan sudah ada, tinggal UI + bookmark. Tanpa biaya.
- Streak harian + heatmap aktivitas + target mingguan. Dihitung dari data progress yang sudah ada. Tanpa biaya.
- Kuis/assessment per fase: soal pilihan ganda dari materi fase itu, skor tersimpan, remedial nunjuk lesson yang perlu diulang. Butuh bank soal (dibuat dari konten, perlu kurasi) + tabel baru. Tanpa biaya layanan.
- Checklist latihan per lesson: bagian Exercises di materi jadi centang per user. Parse dari konten yang sudah ada. Tanpa biaya.
- Learning path: jalur tematik (mis. jalur Agent, jalur LLM dari nol) di atas 20 fase, dengan urutan rekomendasi. Data path dari upstream. Tanpa biaya.
- Sertifikat penyelesaian per fase/path: PDF + halaman verifikasi publik. Butuh generate PDF di server. Tanpa biaya layanan.
- Profil + halaman pengaturan: ganti nama/password, export progress JSON. Tanpa biaya.
- Admin beneran: status sync konten, statistik user/progress, kelola user. Tanpa biaya.

### Nice-to-have (powerful tapi ada ongkos/kompleksitas)

- AI tutor per lesson: tanya jawab konteks materi yang sedang dibaca, jelaskan ulang dengan contoh. Butuh API LLM berbayar per pemakaian + rate limit.
- Code playground: jalankan Python/JS langsung di browser (Pyodide/WebContainers). Berat di client, sebagian lesson butuh GPU jadi nggak semua bisa.
- Diskusi per lesson: komentar + tanya jawab antar learner. Butuh moderasi.
- Leaderboard + XP/badge: poin dari lesson selesai, kuis, streak. Masuk akal kalau usernya sudah banyak, sekarang user masih sedikit.
- Proyek/portofolio: submit hasil proyek per fase, halaman portofolio publik. Butuh upload file (UploadThing sudah ada di starter).
- Spaced repetition: antrian review konsep dari lesson yang sudah selesai. Butuh bank kartu review.
- PWA/offline: materi terakhir dibaca bisa dibuka tanpa internet, installable di HP.
- Rekomendasi adaptif: saran lesson berikutnya berdasarkan kuis + progress. Butuh data kuis dulu.
- Toggle bahasa Indonesia/Inggris per lesson. Konten Inggris harus disimpan juga saat ingest.
- Notifikasi pengingat belajar (email). Butuh Resend aktif.

## 3. Arah design usulan untuk Stitch

- Pertahankan jiwa DESIGN.md yang sekarang: "buku teks teknis dengan peta", tenang, orientasi membaca, satu elemen berani yaitu peta kurikulum. Redesign menaikkan kualitas eksekusi, bukan ganti jadi landing SaaS generik.
- Anti-slop jadi filter: tanpa gradient ungu-biru, tanpa deretan kartu identik, tanpa label kapital + mono di mana-mana, tanpa animasi masuk di semua elemen, copy Bahasa Indonesia manusiawi bukan bahasa template, mobile dicek di 375px sejak design (bottom nav, sidebar jadi sheet).
- Halaman yang didesain di Stitch: landing, login/register, dashboard, katalog kurikulum, halaman fase, lesson viewer (desktop + mobile), kuis, catatan/bookmark, profil/sertifikat, admin.
- Setelah design Stitch disetujui: tulis design.md baru di proyek (token warna, tipografi, spacing, radius, komponen, state, aturan mobile) diukur dari hasil design, jadi acuan tunggal saat bangun ulang. DESIGN.md lama diganti, bukan ditumpuk.
- Bangun ulang di atas stack yang sama (Next.js 16 + tRPC + Prisma), data progress user yang sudah ada dipertahankan.

## 4. Keputusan yang butuh jawaban lo sebelum design dimulai

1. Target user tetap pribadi + undangan terbatas, atau dibuka publik? Ini menentukan leaderboard, diskusi, dan sertifikat layak dibuat atau nggak.
2. Fitur berbayar jalan atau nggak: AI tutor (biaya API per chat) dan email pengingat (Resend)?
3. Kuis dan sertifikat: gas, atau tetap di daftar "won't have" seperti PRD lama?
4. Arah visual: pertahankan "buku teks teknis dengan peta" yang sekarang, atau mau arah baru total? Kalau ada referensi web belajar yang lo suka, kirim link/screenshot-nya buat acuan Stitch.
5. Scope bangun ulang: semua must-have sekaligus, atau bertahap (design semua halaman dulu, bangun per gelombang)?

## Keputusan Candra (3 Des 2026 21:49 WIB)
1. Public. 2. Fitur berbayar jangan dulu, belum ada modal. 3. Kuis + sertifikat gas. 4. Visual campuran Dicoding + docs Vercel, tanpa screenshot dari Candra. 5. Menunggu penjelasan gelombang vs sekaligus. 6. Materi terkunci login. 7. Dicoret, tidak menerjemahkan ulang materi. 8. Tetap aie-learn.vercel.app.
Keputusan 5 final (3 Des 2026 21:50 WIB): ikut gelombang.
