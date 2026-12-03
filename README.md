# AIE Learn

Web belajar AI engineering dalam Bahasa Indonesia. Kurikulumnya 542 materi
dalam 20 fase, dari dasar matematika dan machine learning sampai membangun
agent. Belajar berurutan, progres tersimpan di server, dan kamu bisa lanjut
dari materi terakhir yang dibuka.

Live di [aie-learn.vercel.app](https://aie-learn.vercel.app). Isi materi
terkunci login; pengunjung tanpa akun hanya melihat landing dan halaman auth.

## Fitur

- Peta kurikulum 20 fase dan katalog materi per fase
- Lesson viewer markdown dengan tabel, code block, KaTeX, dan Mermaid
- Progres per materi dan per fase, tersimpan lintas device
- Dashboard dengan kartu "Lanjutkan belajar" dan aktivitas terakhir
- Auth email/password (Better Auth), mode terang dan gelap

## Stack

Next.js 16, React 19, Tailwind CSS v4, shadcn/ui, tRPC, Prisma 7,
PostgreSQL (Neon), Better Auth. Deploy di Vercel.

## Menjalankan lokal

```bash
npm install
cp .env.example .env   # isi nilainya, jangan commit .env
npm run dev
```

Env yang dibutuhkan ada di `.env.example`: `DATABASE_URL`,
`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, dan `NEXT_PUBLIC_URL`.

Perintah lain:

```bash
npm run typecheck   # tsc --noEmit
npm run lint
npm test            # vitest
npm run build
```

## Konten

Materi berasal dari repo open source
[rohitg00/ai-engineering-from-scratch](https://github.com/rohitg00/ai-engineering-from-scratch)
(lisensi MIT), diterjemahkan ke Bahasa Indonesia dan dimasukkan ke database
lewat pipeline ingest:

```bash
npm run content:sync
```

Sync bersifat idempotent dan tidak menghapus progres user. Detailnya ada di
[CONTENT-PIPELINE.md](CONTENT-PIPELINE.md).

## Dokumen proyek

- [PRD.md](PRD.md) — apa yang dibangun dan kenapa
- [DATABASE.md](DATABASE.md) — skema dan aturan data
- [DESIGN.md](DESIGN.md) — panduan visual yang berlaku sekarang
- [design.md](design.md) — acuan design redesign berikutnya
- [BRIEF-REDESIGN.md](BRIEF-REDESIGN.md) — brief redesign dan keputusan pemilik
- [CONTENT-PIPELINE.md](CONTENT-PIPELINE.md) — alur ingest konten
- [AGENTS.md](AGENTS.md) — aturan kerja untuk AI coding agent
- [TASKS.md](TASKS.md) — daftar task

## Atribusi

Konten kurikulum adalah karya
[rohitg00/ai-engineering-from-scratch](https://github.com/rohitg00/ai-engineering-from-scratch)
di bawah lisensi MIT. Copyright dan lisensi upstream tetap berlaku; lihat
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
