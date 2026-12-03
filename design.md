# design.md: acuan tunggal redesign AIE Learn

Status: acuan resmi redesign mulai 3 Desember 2026. File ini menggantikan
`DESIGN.md` lama untuk semua pekerjaan redesign. `DESIGN.md` lama tidak
dihapus, hanya jadi arsip keputusan sebelumnya. Kalau dua file bertentangan,
file ini yang menang. Paket prompt Stitch pendamping ada di
`STITCH-PROMPTS.md`.

## 0. Keputusan yang mengikat desain

Keputusan Candra, 3 Desember 2026:

1. Target pengguna publik. Siapa pun boleh daftar dan belajar.
2. Tanpa fitur berbayar. Tidak ada AI tutor, tidak ada email pengingat atau
   layanan berbayar lain di desain ini. Halaman lupa dan reset password
   tetap didesain, tetapi copy tidak boleh menjanjikan email terkirim
   sebelum pengiriman email benar-benar aktif.
3. Kuis per fase dan sertifikat dikerjakan (gelombang 3).
4. Arah visual campuran Dicoding dan Vercel Docs (bagian 1).
5. Pengerjaan ikut gelombang, bukan sekaligus (bagian 13).
6. Materi terkunci login. Pengunjung anonim hanya melihat landing dan
   halaman auth. Tidak ada pratinjau materi publik.
7. Materi tidak dibuat, tidak diulang, tidak diterjemahkan ulang. Sebanyak
   542 materi Bahasa Indonesia yang sudah ada dipakai apa adanya. Desain
   hanya mengatur cara materi ditampilkan.
8. Domain tetap aie-learn.vercel.app.

Tiga hal yang tidak boleh rusak, sama seperti sebelumnya: gating materi di
balik login, progress tersimpan di server dan tidak hilang saat re-sync,
atribusi MIT upstream tetap tampil.

## 1. Arah visual: Dicoding ketemu Vercel Docs

Satu kalimat: struktur belajar yang jelas seperti Dicoding, dibaca dengan
kerapian dokumentasi seperti Vercel Docs.

Yang diambil dari Dicoding:

- Katalog dan halaman fase yang berorientasi kurikulum: urutan fase jelas,
  jumlah materi, estimasi waktu, dan status selesai terlihat sebelum klik.
- Dashboard yang menjawab tiga pertanyaan: sedang di mana, sudah sejauh
  mana, lanjut ke mana. Kartu "Lanjutkan belajar" adalah elemen terpenting.
- Progress yang selalu terlihat: persen per fase, total materi selesai,
  streak dan target mingguan sebagai motivasi yang terukur dari data asli.
- Kuis dan sertifikat sebagai penutup fase, bukan hiasan.

Yang diambil dari Vercel Docs:

- Tipografi rapi, hierarki tenang, banyak ruang kosong yang disengaja.
- Sidebar navigasi ramping dengan item aktif yang jelas, topbar tipis,
  pencarian Cmd+K sebagai jalan pintas utama.
- Mode gelap setara kualitasnya dengan mode terang, bukan versi sisa.
- Border tipis membawa struktur. Bayangan hanya untuk elemen melayang.
- Code block, tabel, dan callout yang bersih dan terbaca lama.

Yang sengaja tidak diambil:

- Warna brand Dicoding dan Vercel. AIE Learn memakai satu aksen sendiri,
  teal "Sinyal" warisan desain lama, supaya identitas tidak menempel ke
  produk lain.
- Landing SaaS generik: tidak ada gradient ungu biru, tidak ada deretan
  kartu fitur identik, tidak ada logo bar, tidak ada testimoni karangan,
  tidak ada statistik besar tanpa sumber.
- Gamifikasi berlebihan: tidak ada XP, leaderboard, atau badge koleksi di
  gelombang awal. Motivasi datang dari progress, streak, kuis, sertifikat.

Elemen berani tetap satu: peta kurikulum 20 fase sesuai ketergantungan
aslinya. Selain peta, antarmuka sengaja diam supaya membaca jadi fokus.

## 2. Prinsip

1. Orientasi sebelum dekorasi. Setiap halaman menjawab: saya di mana,
   sudah sejauh mana, lanjut ke mana.
2. Baris untuk daftar, kartu untuk satu hal terpenting. Daftar fase dan
   materi berbentuk baris dengan garis pemisah. Kartu hanya untuk
   "Lanjutkan belajar", sertifikat, dan ringkasan yang memang berdiri
   sendiri.
3. Satu aksen. Teal Sinyal untuk aksi utama, progress, dan fokus. Status
   dibedakan lewat bentuk dan teks, bukan tambahan warna.
4. Angka berasal dari data. Jumlah fase, materi, persen, dan skor tidak
   pernah ditulis manual di komponen. Di mockup Stitch angka contoh harus
   realistis dan ditandai sebagai contoh isi.
5. Sentence case di semua label. Huruf kapital berjarak dan font mono
   hanya untuk kode, path, dan nama file.
6. Gerak hanya sebagai respons aksi. Tidak ada animasi masuk per section.
7. Mobile dirancang, bukan dikecilkan. Lebar 375px adalah ukuran uji
   utama, bukan ukuran terakhir.

## 3. Token warna

Palet netral hijau kelabu dengan satu aksen teal. Nilai hex adalah acuan
visual untuk Stitch dan review. Nilai oklch adalah nilai kerja di
`app/globals.css`. Kontras dihitung dari hex di bawah, bukan perkiraan.

### 3.1 Tabel token

| Token | Terang | Gelap | Peran |
| --- | --- | --- | --- |
| background | `#F7F9F8` | `#0C1211` | Latar halaman |
| foreground | `#16211F` | `#E8EFED` | Teks utama |
| card | `#FFFFFF` | `#131B1A` | Kartu, panel |
| popover | `#FFFFFF` | `#182220` | Dialog, menu, Cmd+K |
| primary | `#0B6B5E` | `#35BFA6` | Tombol utama, progress, link aktif |
| primary-foreground | `#FFFFFF` | `#05231D` | Teks di atas primary |
| primary-hover | `#09594E` | `#4BD0B8` | Hover tombol utama |
| secondary | `#EDF2F0` | `#1C2825` | Tombol sekunder, chip |
| muted | `#EDF2F0` | `#1A2422` | Latar redam, skeleton |
| muted-foreground | `#4E605B` | `#A7BAB4` | Teks sekunder |
| accent | `#E1EFEA` | `#17332D` | Item aktif, latar sukses redam |
| accent-foreground | `#0A4A40` | `#8FE0CE` | Teks di atas accent |
| destructive | `#B3261E` | `#F08A80` | Error, aksi destruktif |
| destructive-foreground | `#FFFFFF` | `#2A0E0B` | Teks di atas destructive |
| warning | `#8A5200` | `#F0BE63` | Peringatan, streak berisiko |
| warning-background | `#FFF2D9` | `#2B2110` | Latar callout peringatan |
| border | `#D8E1DE` | `#283633` | Garis pemisah dekoratif |
| input | `#71867F` | `#557067` | Border input dan kontrol |
| ring | `#0B6B5E` | `#35BFA6` | Cincin fokus |
| code-background | `#EEF3F1` | `#090E0D` | Latar code block |
| sidebar | `#FFFFFF` | `#0F1716` | Latar sidebar |
| sidebar-accent | `#EDF2F0` | `#1C2825` | Hover dan aktif di sidebar |

Catatan border: `border` bersifat dekoratif dan tidak wajib 3:1. Border
yang menjadi satu-satunya penanda kontrol (input, checkbox, radio, tombol
outline) memakai `input` yang lolos 3:1.

### 3.2 Kontras terverifikasi (WCAG AA)

Dihitung 3 Desember 2026 dari hex tabel di atas.

Terang: foreground di background 15,62:1. Muted-foreground di background
6,31:1, di card 6,67:1, di muted 5,90:1. Primary-foreground di primary
6,40:1. Primary sebagai teks di background 6,06:1. Accent-foreground di
accent 8,58:1. Destructive di background 6,18:1. Warning di
warning-background 5,77:1. Input di background 3,67:1, di card 3,88:1.
Ring di background 6,06:1.

Gelap: foreground di background 16,21:1, di card 15,01:1.
Muted-foreground di background 9,30:1, di card 8,61:1, di muted 7,83:1.
Primary-foreground di primary 7,24:1. Primary sebagai teks di background
8,25:1. Accent-foreground di accent 8,86:1. Destructive di background
7,79:1. Warning di warning-background 9,23:1. Input di background 3,51:1,
di card 3,25:1. Ring di background 8,25:1.

Semua teks normal di atas 4,5:1 dan semua penanda kontrol di atas 3:1 di
kedua mode. Token baru wajib dihitung dengan cara yang sama sebelum masuk.

### 3.3 Blok siap tempel untuk globals.css

Tempel menggantikan blok `:root` dan `.dark` yang ada. Variabel chart
memakai skala teal yang sama supaya grafik admin tidak membawa warna baru.

```css
:root {
  --radius: 0.5rem;
  --background: oklch(0.980 0.002 165.1);
  --foreground: oklch(0.237 0.016 182.5);
  --card: oklch(1.000 0.000 0);
  --card-foreground: oklch(0.237 0.016 182.5);
  --popover: oklch(1.000 0.000 0);
  --popover-foreground: oklch(0.237 0.016 182.5);
  --primary: oklch(0.474 0.083 180.3);
  --primary-foreground: oklch(1.000 0.000 0);
  --primary-hover: oklch(0.417 0.073 180.3);
  --secondary: oklch(0.957 0.006 170.4);
  --secondary-foreground: oklch(0.237 0.016 182.5);
  --muted: oklch(0.957 0.006 170.4);
  --muted-foreground: oklch(0.472 0.023 176.6);
  --accent: oklch(0.940 0.016 172.6);
  --accent-foreground: oklch(0.368 0.063 179.2);
  --destructive: oklch(0.501 0.178 28.7);
  --destructive-foreground: oklch(1.000 0.000 0);
  --warning: oklch(0.492 0.110 66.0);
  --warning-background: oklch(0.965 0.036 83.8);
  --border: oklch(0.902 0.010 174.2);
  --input: oklch(0.601 0.026 173.2);
  --ring: oklch(0.474 0.083 180.3);
  --code-background: oklch(0.960 0.006 170.4);
  --chart-1: oklch(0.474 0.083 180.3);
  --chart-2: oklch(0.620 0.070 178.0);
  --chart-3: oklch(0.760 0.045 175.0);
  --chart-4: oklch(0.492 0.110 66.0);
  --chart-5: oklch(0.501 0.178 28.7);
  --sidebar: oklch(1.000 0.000 0);
  --sidebar-foreground: oklch(0.237 0.016 182.5);
  --sidebar-primary: oklch(0.474 0.083 180.3);
  --sidebar-primary-foreground: oklch(1.000 0.000 0);
  --sidebar-accent: oklch(0.957 0.006 170.4);
  --sidebar-accent-foreground: oklch(0.237 0.016 182.5);
  --sidebar-border: oklch(0.902 0.010 174.2);
  --sidebar-ring: oklch(0.474 0.083 180.3);
}

.dark {
  --background: oklch(0.175 0.010 184.0);
  --foreground: oklch(0.946 0.008 177.3);
  --card: oklch(0.214 0.012 186.9);
  --card-foreground: oklch(0.946 0.008 177.3);
  --popover: oklch(0.242 0.015 181.4);
  --popover-foreground: oklch(0.946 0.008 177.3);
  --primary: oklch(0.726 0.121 177.7);
  --primary-foreground: oklch(0.232 0.037 177.2);
  --primary-hover: oklch(0.779 0.120 178.7);
  --secondary: oklch(0.265 0.018 177.8);
  --secondary-foreground: oklch(0.946 0.008 177.3);
  --muted: oklch(0.250 0.015 181.5);
  --muted-foreground: oklch(0.773 0.023 174.8);
  --accent: oklch(0.297 0.036 178.1);
  --accent-foreground: oklch(0.849 0.084 178.5);
  --destructive: oklch(0.740 0.126 26.5);
  --destructive-foreground: oklch(0.208 0.048 28.1);
  --warning: oklch(0.828 0.123 80.7);
  --warning-background: oklch(0.255 0.032 79.8);
  --border: oklch(0.319 0.019 180.4);
  --input: oklch(0.521 0.035 172.5);
  --ring: oklch(0.726 0.121 177.7);
  --code-background: oklch(0.158 0.008 181.8);
  --chart-1: oklch(0.726 0.121 177.7);
  --chart-2: oklch(0.620 0.090 178.0);
  --chart-3: oklch(0.500 0.060 178.0);
  --chart-4: oklch(0.828 0.123 80.7);
  --chart-5: oklch(0.740 0.126 26.5);
  --sidebar: oklch(0.198 0.012 184.0);
  --sidebar-foreground: oklch(0.946 0.008 177.3);
  --sidebar-primary: oklch(0.726 0.121 177.7);
  --sidebar-primary-foreground: oklch(0.232 0.037 177.2);
  --sidebar-accent: oklch(0.265 0.018 177.8);
  --sidebar-accent-foreground: oklch(0.946 0.008 177.3);
  --sidebar-border: oklch(0.319 0.019 180.4);
  --sidebar-ring: oklch(0.726 0.121 177.7);
}
```

Variabel baru (`--primary-hover`, `--warning`, `--warning-background`,
`--code-background`) perlu didaftarkan di blok `@theme inline` saat
implementasi, mengikuti pola variabel yang sudah ada. Itu pekerjaan kode
gelombang 1, bukan bagian dokumen ini.

## 4. Tipografi

Tiga keluarga, masing-masing satu peran:

| Peran | Font | Catatan |
| --- | --- | --- |
| UI, judul, navigasi | Geist Sans | Sudah terpasang. Judul semibold, letter-spacing -0,01em |
| Isi materi | Source Serif 4 | Sudah terpasang. Teks panjang terasa seperti buku |
| Kode, path, nama file | Geist Mono | Hanya untuk kode dan sejenisnya |

Di Stitch, kalau Geist tidak tersedia, pakai Inter sebagai pengganti UI dan
Source Serif 4 atau Georgia untuk prosa. Hasil akhir di kode tetap Geist.

Skala:

| Elemen | Ukuran dan line-height | Berat |
| --- | --- | --- |
| Judul landing desktop | 48px / 1,1 | Semibold |
| Judul landing mobile | 34px / 1,15 | Semibold |
| H1 halaman aplikasi | 28px / 1,2 | Semibold |
| H1 materi | 36px / 1,15 | Semibold, Geist Sans |
| H2 materi | 26px / 1,25 | Semibold, Geist Sans |
| H3 materi | 20px / 1,35 | Semibold, Geist Sans |
| Prosa materi | 18px / 1,7 | Regular, Source Serif 4 |
| Teks UI | 14px / 1,5 | Regular |
| Teks UI kecil, meta | 13px / 1,45 | Regular, muted-foreground |
| Label form | 14px / 1,4 | Medium |
| Kode blok | 13,5px / 1,6 | Regular, Geist Mono |
| Kode inline | 0,875em | Regular, Geist Mono |
| Angka progress besar | 32px / 1,1 | Semibold, tabular-nums |

Aturan baca:

- Lebar prosa maksimal 68ch, di dalam rentang nyaman 65 sampai 75
  karakter. Kolom konten lesson viewer boleh lebih lebar untuk tabel dan
  code block, tetapi paragraf tetap dibatasi 68ch.
- Rata kiri. Tidak ada teks rata kanan kiri.
- Ritme vertikal prosa: jarak antar paragraf 1,1em, margin atas heading
  2em, margin bawah heading 0,6em.
- Angka yang berubah (persen, skor, streak, hitungan) memakai
  tabular-nums supaya tidak bergeser.
- Judul fase dan materi mengikuti data apa adanya, termasuk judul Bahasa
  Inggris dari kurikulum. UI di sekitarnya Bahasa Indonesia.

## 5. Spacing dan layout

Skala spacing kelipatan 4px: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96.
Tidak ada nilai di luar skala kecuali padding internal komponen yang sudah
ditetapkan di bagian 7.

Layout per area:

- Landing: konten maksimal 1120px, padding samping 24px desktop dan 16px
  mobile. Hero rata kiri. Satu-satunya section rata tengah yang diizinkan
  adalah tidak ada. Semua rata kiri.
- Area belajar desktop: sidebar 260px, topbar 56px, konten maksimal
  1200px dengan padding 32px. Dashboard dan katalog memakai lebar penuh
  konten, lesson viewer memakai tiga kolom di bagian 7.14.
- Halaman auth: kolom tunggal maksimal 400px, rata tengah halaman, tanpa
  kartu berbayang besar. Form berdiri di atas background dengan border
  tipis bila perlu pemisah.
- Admin: sidebar sama dengan area belajar, konten maksimal 1200px, tabel
  lebar penuh.

Breakpoint (mengikuti Tailwind): sm 640, md 768, lg 1024, xl 1280.
Keputusan layout penting: di bawah lg sidebar menjadi sheet dan bottom nav
muncul. Di bawah xl kolom TOC lesson viewer hilang. Peta kurikulum menjadi
daftar vertikal di bawah md.

## 6. Radius, elevation, gerak, ikon

Radius bervariasi menurut peran, bukan satu radius untuk semua:

| Elemen | Radius |
| --- | --- |
| Badge, chip, kbd | 6px |
| Tombol, input, select, textarea | 8px |
| Kartu, panel, code block, callout | 12px |
| Dialog, sheet, popover, Cmd+K | 16px |
| Avatar, cincin progress, titik status | Bulat penuh |

Elevation: panel dan kartu tanpa bayangan, cukup border 1px. Bayangan
hanya untuk elemen melayang: dialog, popover, menu, toast, sheet.
Bayangan terang: `0 8px 24px rgb(22 33 31 / 0.08)` ditambah
`0 2px 6px rgb(22 33 31 / 0.06)`. Bayangan gelap:
`0 8px 24px rgb(0 0 0 / 0.45)`. Tidak ada glow, tidak ada blur dekoratif,
tidak ada glassmorphism.

Gerak:

- Landing: satu momen, peta kurikulum digambar sekali saat dimuat,
  simpul muncul mengikuti jalur ketergantungan, total maksimal 1,2 detik.
- Di dalam aplikasi hanya respons aksi: centang selesai 150ms, lebar
  progress bar 300ms ease-out, sheet dan dialog 200ms, hover tanpa
  animasi masuk.
- Dilarang: fade and slide up per section, parallax, partikel, animasi
  glitch 404 bawaan starter (dibuang di gelombang 0 atau 1), pulse tanpa
  henti selain skeleton loading.
- `prefers-reduced-motion`: peta langsung tampil penuh, semua transisi
  non-esensial dimatikan.

Ikon: Lucide yang sudah dipakai starter, ukuran 16px di baris dan tombol,
20px di navigasi. Ikon harus relevan dengan aksinya. Dilarang ikon sparkle,
magic, robot, dan sejenisnya sebagai dekorasi fitur. Ikon saja tanpa label
wajib punya aria-label. Emoji tidak dipakai sebagai ikon UI.

## 7. Komponen

Pemetaan dasar tetap shadcn/ui New York yang sudah terpasang. Bagian ini
menetapkan tampilan dan perilaku, bukan mengganti library.

### 7.1 Sidebar

- Lebar 260px, latar `sidebar`, border kanan 1px `sidebar-border`.
- Atas: nama "AIE Learn" sebagai teks, bukan logo gambar karangan.
- Navigasi utama: Dashboard, Kurikulum, Jalur belajar, Catatan, Kuis,
  Sertifikat, Profil. Item hanya tampil kalau halamannya sudah ada di
  gelombang berjalan. Tidak ada menu mati.
- Di bawah navigasi: ringkasan progress total (persen dan "41 dari 542
  materi") dan streak bila sudah ada datanya.
- Item aktif: latar `sidebar-accent`, teks foreground, penanda kiri 2px
  primary. Item nonaktif: teks muted-foreground. Hover: latar
  sidebar-accent. Fokus keyboard: ring 2px.
- Bawah: toggle tema terang gelap dan menu akun (nama, email, Keluar).
- Admin memakai sidebar yang sama dengan grup "Admin" terpisah. Menu demo
  starter (Inbox, Workspaces, Tracker) dibuang.

### 7.2 Topbar

- Tinggi 56px, border bawah 1px, latar background. Tidak melayang, tidak
  blur.
- Kiri: breadcrumb (misalnya Kurikulum, Fase 3, Backpropagation from
  Scratch). Di mobile breadcrumb menyusut jadi tombol kembali dan judul
  terpotong.
- Kanan: tombol pencarian dengan teks "Cari materi" dan kbd Cmd K, toggle
  tema bila tidak di sidebar, avatar.
- Di lesson viewer topbar memuat tombol "Daftar materi" di mobile dan
  tombol bookmark serta catatan.

### 7.3 Kartu Lanjutkan belajar

Satu-satunya kartu besar di dashboard. Isi: label kecil "Lanjutkan
belajar", judul materi terakhir dibuka, konteks fase, waktu terakhir
dibuka, progress fase, dan satu tombol utama "Lanjutkan belajar".
Klik kartu dan tombol menuju materi yang sama. Pengguna baru melihat
varian kosong di bagian 8, bukan kartu ini dengan data karangan.

### 7.4 Baris materi dan baris fase

- Baris fase: penanda status, nomor fase dua digit, judul fase, tagline
  bila ada, jumlah materi, progress bar ramping, persen, dan teks "8 dari
  13 selesai". Seluruh baris adalah link.
- Baris materi: penanda status, nomor urut, judul materi, badge jenis,
  bahasa atau alat (misalnya Python) bila ada di data, estimasi waktu.
  Atribut dipisahkan jarak, bukan titik tengah.
- Tinggi baris minimal 48px desktop dan 56px mobile. Hover: latar muted.
  Fokus: ring inset. Materi aktif di sidebar silabus: latar accent dan
  aria-current page.
- Judul panjang terpotong satu baris dengan ellipsis di daftar, tampil
  penuh di halaman materi.

### 7.5 Penanda status progress

Satu sistem bentuk di semua tempat, termasuk peta:

| Status | Bentuk | Teks pendamping |
| --- | --- | --- |
| Belum dimulai | Cincin kosong warna muted-foreground | Belum dimulai |
| Sedang dipelajari | Cincin setengah terisi primary | Sedang dipelajari |
| Selesai | Lingkaran penuh primary dengan centang putih atau gelap sesuai mode | Selesai |

Warna bukan satu-satunya penanda. Setiap penanda punya aria-label sesuai
kolom teks.

### 7.6 Badge

- Jenis materi: "Konsep" dengan border `border`, "Praktik" dengan border
  primary dan teks accent-foreground. Tanpa latar warna mencolok.
- Status kuis dan sertifikat memakai badge teks yang sama gayanya:
  "Belum dikerjakan", "Lulus", "Belum lulus", "Sertifikat terbit".
- Badge tidak berbentuk kapsul bergradient, tidak berisi emoji, tidak
  dipakai sebagai eyebrow di atas headline.

### 7.7 Progress

- Progress bar: tinggi 6px, radius penuh, rel `muted`, isian `primary`.
  Selalu disertai teks hitungan, misalnya "8 dari 13 selesai" dan persen.
- role progressbar dengan aria-valuenow, aria-valuemin 0, aria-valuemax
  100, dan label yang menyebut fase atau totalnya.
- Heatmap aktivitas: kotak 12px, jarak 3px, lima tingkat dari muted ke
  primary penuh. Hari tanpa aktivitas memakai muted, bukan kosong
  transparan. Ada keterangan teks untuk pembaca layar dan tooltip tanggal
  beserta jumlah materi selesai.
- Streak: angka hari berurutan dan label "hari beruntun". Target mingguan
  ditampilkan sebagai "3 dari 5 hari minggu ini". Batas hari memakai WIB.

### 7.8 Tombol

| Varian | Tampilan | Pemakaian |
| --- | --- | --- |
| Utama | Latar primary, teks primary-foreground | Satu per layar atau dialog |
| Sekunder | Latar secondary, teks foreground | Aksi pendamping |
| Outline | Border input, latar transparan | Aksi netral, batal |
| Ghost | Tanpa border, hover latar muted | Topbar, ikon, aksi baris |
| Destruktif | Latar destructive | Hapus, hanya setelah konfirmasi |

- Tinggi 40px desktop, 44px mobile. Padding samping 16px. Radius 8px.
  Teks 14px medium, sentence case, tanpa panah di akhir teks.
- Hover utama memakai primary-hover. Active turun satu tingkat gelap atau
  terang sesuai mode, tanpa scale. Fokus: ring 2px ring dengan offset 2px
  background. Disabled: opacity 0,5, cursor not-allowed, tetap terbaca.
- Loading: spinner 16px di kiri teks, teks berubah menyebut proses,
  misalnya "Menyimpan", tombol tidak bisa diklik dua kali, lebar tombol
  tidak berubah.
- Semua tombol dan link yang aktif memakai cursor pointer.

### 7.9 Input dan form

- Label terlihat di atas input, 14px medium. Placeholder bukan pengganti
  label.
- Input tinggi 40px desktop dan 44px mobile, radius 8px, border `input`,
  latar card. Fokus: border primary dan ring 2px.
- Error: border destructive, pesan error 13px destructive di bawah input,
  menyebut masalah dan cara memperbaikinya. Contoh: "Email belum valid.
  Periksa lagi alamat email kamu."
- Teks bantuan 13px muted-foreground di bawah label atau input.
- Password punya tombol tampilkan dan sembunyikan dengan aria-label.
- Checkbox dan radio: ukuran 18px, border input, tercentang latar primary
  dengan centang kontras. Area klik termasuk labelnya, minimal 44px di
  mobile.
- Form tidak mengosongkan isian saat error server. Nilai yang sudah diketik
  tetap ada.

### 7.10 Dialog Cmd+K

- Dialog tengah atas, lebar maksimal 640px, radius 16px, latar popover,
  bayangan elevation melayang, overlay hitam 40 persen.
- Input pencarian besar di atas dengan ikon cari dan placeholder "Cari
  judul atau isi materi". Hasil dikelompokkan: Materi, Fase, Halaman.
- Baris hasil: penanda status untuk materi, judul, konteks fase, badge
  jenis. Item terpilih latar accent. Navigasi panah atas bawah, Enter
  membuka, Esc menutup, fokus kembali ke pemicu.
- State kosong: "Tidak ada hasil untuk kata kunci itu. Coba kata lain,
  misalnya backpropagation." State awal sebelum mengetik: materi terakhir
  dibuka dan fase yang sedang berjalan, dari data asli.
- Di mobile dialog menjadi layar penuh dengan input di atas dan tombol
  tutup yang jelas.

### 7.11 Toast

Sonner yang sudah terpasang. Posisi kanan bawah desktop, bawah penuh
mobile di atas bottom nav. Latar popover, border 1px, radius 12px, teks
14px. Sukses memakai penanda centang primary, error memakai destructive.
Toast tidak berisi aksi destruktif dan tidak menggantikan pesan error form.

### 7.12 Tabel

- Header 13px medium muted-foreground, sentence case, border bawah.
  Baris 14px, padding vertikal 12px, border bawah `border`.
- Angka rata kanan dengan tabular-nums. Kolom teks rata kiri.
- Hover baris latar muted. Baris yang bisa diklik adalah link atau tombol
  sungguhan, bukan div klik.
- Di mobile tabel lebar berubah jadi daftar baris bertumpuk atau scroll
  horizontal di dalam wadahnya saja. Halaman tidak ikut bergeser menyamping.

### 7.13 Code block dan callout

- Code block: latar code-background, border 1px, radius 12px, padding
  16px, Geist Mono 13,5px, scroll horizontal di dalam blok. Header blok
  opsional berisi nama bahasa atau file dan tombol "Salin" yang berubah
  jadi "Tersalin" selama dua detik.
- Syntax highlighting harus terbaca di kedua mode. Warna token kode
  mengikuti tema highlight yang kontrasnya lolos AA untuk teks kode.
- Kode inline: latar muted, radius 6px, padding 2px 6px.
- Callout: border 1px, radius 12px, padding 16px, judul 14px semibold dan
  isi 14px. Varian catatan memakai accent, peringatan memakai
  warning-background dan teks warning, bahaya memakai latar destructive
  redam. Tanpa garis warna tebal di sisi kiri sebagai dekorasi.

### 7.14 Lesson viewer

Tiga kolom desktop: silabus fase 260px di kiri, konten fleksibel di
tengah, TOC "Di halaman ini" 200px di kanan. Prosa maksimal 68ch.
Di bawah xl TOC hilang. Di bawah lg silabus menjadi sheet dari tombol
"Daftar materi".

Urutan konten: breadcrumb, judul materi, meta (badge jenis, bahasa,
estimasi waktu), prasyarat bila ada, isi materi apa adanya, checklist
latihan bila ada, catatan pribadi, lalu navigasi bawah: "Sebelumnya" di
kiri dan tombol utama "Selesai dan lanjut" di kanan. Materi yang sudah
selesai menampilkan tombol "Batalkan selesai" sebagai aksi sekunder dan
tombol lanjut tetap tersedia.

Tabel, KaTeX, dan Mermaid dari materi harus terbaca di mode gelap dan
375px. Tabel lebar scroll di wadahnya. Diagram Mermaid tidak dipotong,
boleh scroll horizontal. Gambar materi mempertahankan alt dari markdown
dan tidak melebihi lebar kolom.

### 7.15 Kuis, hasil kuis, sertifikat

- Kuis per fase: satu soal per layar di mobile, daftar soal dengan nomor
  di desktop. Pilihan jawaban berupa baris radio besar, area klik penuh,
  terpilih berlatar accent dan border primary. Progress kuis "Soal 4 dari
  10". Tombol "Sebelumnya" dan "Berikutnya", tombol akhir "Kumpulkan
  jawaban" dengan konfirmasi bila masih ada soal kosong.
- Hasil kuis: skor besar, status lulus atau belum lulus dengan teks,
  rincian benar salah, dan daftar materi yang perlu diulang yang menaut
  ke materinya. Tombol "Ulangi kuis" dan "Kembali ke fase".
- Sertifikat: dokumen bersih satu halaman, nama peserta, nama fase atau
  jalur, tanggal terbit, nomor sertifikat, dan tautan verifikasi. Tanpa
  ornamen emas, tanpa segel karangan. Tombol "Unduh PDF" dan "Salin
  tautan verifikasi".
- Halaman verifikasi publik: menampilkan nama, fase, tanggal, dan status
  "Sertifikat valid" atau "Sertifikat tidak ditemukan". Halaman ini publik
  dan tidak membuka isi materi.

### 7.16 Peta kurikulum

Graf 20 fase dari data ketergantungan yang sudah ada, digambar SVG tanpa
library graf baru. Simpul memakai penanda status bagian 7.5. Garis sisi
memakai border, sisi menuju fase selesai memakai primary. Di landing peta
statis dan tidak interaktif, di dashboard simpul menaut ke halaman fase.
Di bawah md peta diganti daftar vertikal fase. Daftar fase selalu tersedia
sebagai alternatif teks yang setara.

## 8. State wajib

Setiap tampilan data wajib punya state kosong, loading, dan error. Desain
yang hanya menunjukkan kondisi ideal dianggap belum selesai.

| State | Aturan |
| --- | --- |
| Hover | Latar muted atau primary-hover, tanpa geser posisi, tanpa bayangan baru |
| Fokus keyboard | Ring 2px warna ring, offset 2px, selalu terlihat, tidak pernah dihapus |
| Active | Warna turun satu tingkat, tanpa scale |
| Disabled | Opacity 0,5, cursor not-allowed, alasan tersedia bila tidak jelas |
| Loading halaman | Skeleton mengikuti bentuk konten akhir, bukan spinner layar penuh |
| Loading aksi | Spinner di tombol, teks menyebut proses, cegah klik ganda |
| Kosong | Kalimat jelas plus satu ajakan bertindak yang nyata |
| Error | Apa yang terjadi dan apa yang bisa dilakukan, tombol coba lagi bila masuk akal |
| Sukses | Toast singkat atau perubahan status yang terlihat, tanpa perayaan berlebihan |

Contoh state kosong dan error ada di tabel kosakata bagian 11.

## 9. Mobile 375px

- Uji utama 375px, lalu 320px untuk memastikan tidak ada overflow
  menyamping. Tidak ada scroll horizontal di level halaman.
- Bottom nav tetap di bawah dengan empat tujuan: Dashboard, Kurikulum,
  Cari, Profil. Tinggi 56px ditambah safe area bawah. Konten diberi
  padding bawah supaya tidak tertutup. Bottom nav tidak muncul di halaman
  auth dan landing.
- Sidebar menjadi sheet dari kiri, lebar maksimal 85 persen layar atau
  320px, ditutup dengan Esc, tombol tutup, atau klik overlay.
- Target tap minimal 44px dan jarak antar target minimal 8px. Aksi yang
  hanya muncul saat hover dilarang, semua aksi terlihat atau ada di menu.
- Baris materi menumpuk: judul di atas, meta di bawah. Badge dan estimasi
  waktu tidak memaksa judul terpotong jadi dua kata.
- Tombol utama lesson viewer menempel di bawah dengan padding safe area,
  berdampingan dengan tombol sebelumnya yang lebih kecil.
- Input memakai ukuran font minimal 16px di mobile supaya iOS tidak zoom
  otomatis, atau setara lewat pengaturan viewport tanpa mematikan zoom
  pengguna. Zoom pengguna tidak pernah dilarang.
- Judul landing 34px, H1 aplikasi 24px, prosa materi tetap 18px.

## 10. Aksesibilitas WCAG AA

- Kontras teks normal minimal 4,5:1, teks besar dan penanda kontrol
  minimal 3:1, di kedua mode. Nilai terverifikasi ada di bagian 3.2.
- Semua fungsi bisa dioperasikan keyboard: Tab mengikuti urutan visual,
  Enter dan Space mengaktifkan, Esc menutup dialog dan sheet, fokus
  terperangkap di dalam dialog selama terbuka dan kembali ke pemicu
  setelah tutup.
- Skip link "Lompat ke konten" di awal layout area belajar dan landing.
- Landmark header, nav, main, footer. Satu h1 per halaman, urutan heading
  tidak melompat.
- Setiap kontrol punya nama aksesibel. Tombol ikon punya aria-label, ikon
  dekoratif aria-hidden. Setiap input punya label terlihat.
- Status tidak disampaikan warna saja: bentuk, ikon, dan teks selalu
  menyertai.
- html lang id, title dan meta description Bahasa Indonesia per halaman.
- Hormati prefers-reduced-motion dan ukuran teks browser sampai 200
  persen tanpa konten hilang atau tertutup.

## 11. Kosakata UI Bahasa Indonesia

Nada lugas, sentence case, kata kerja aktif. Satu aksi memakai satu nama
di seluruh alur. Istilah teknis yang sudah baku di komunitas AI Indonesia
tetap Bahasa Inggris, mengikuti glosarium proyek: prompt, token,
embedding, dataset, transformer, attention, backpropagation, gradient
descent, neural network, LLM, RAG, MCP, dan sejenisnya.

| Konsep | Istilah di UI | Jangan |
| --- | --- | --- |
| Phase | Fase | Tahap, Kelas, Modul |
| Lesson | Materi | Pelajaran, Lesson |
| Type Learn dan Build | Konsep dan Praktik | Teori, Latihan |
| Belum ada progress | Belum dimulai | Kosong |
| In progress | Sedang dipelajari | Berjalan |
| Completed | Selesai | Tuntas |
| Tombol utama materi | Selesai dan lanjut | Submit, Next |
| Batal selesai | Batalkan selesai | Reset |
| Kartu dashboard | Lanjutkan belajar | Resume |
| Learning path | Jalur belajar | Path, Track |
| Bookmark | Simpan materi, Materi tersimpan | Bookmark sebagai label utama |
| Quiz | Kuis | Assessment, Ujian |
| Certificate | Sertifikat | Certificate |
| Search | Cari materi | Search |
| Sign in dan sign up | Masuk dan Daftar | Login dan Register sebagai tombol |
| Settings | Pengaturan | Settings |

Teks baku:

| Konteks | Teks |
| --- | --- |
| Toast selesai | Ditandai selesai |
| Toast batal selesai | Status selesai dibatalkan |
| Toast gagal simpan | Gagal menyimpan. Coba lagi. |
| Dashboard pengguna baru | Belum ada materi yang dibuka. Mulai dari Fase 0. |
| Semua materi selesai | Semua materi sudah selesai. |
| Catatan kosong | Belum ada catatan. Tulis catatan dari halaman materi. |
| Materi tersimpan kosong | Belum ada materi tersimpan. Simpan materi dari halaman materi. |
| Pencarian kosong | Tidak ada hasil untuk kata kunci itu. Coba kata lain. |
| Materi tidak ditemukan | Materi tidak ditemukan. Kembali ke daftar fase. |
| Redirect ke login | Masuk untuk membuka materi. |
| Kuis belum lulus | Belum lulus. Ulangi materi di bawah ini, lalu coba lagi. |
| Sertifikat valid | Sertifikat valid. |
| Sertifikat tidak ditemukan | Sertifikat tidak ditemukan. Periksa lagi tautan atau nomornya. |

Aturan copy: tanpa tanda seru beruntun, tanpa kata promosi kosong seperti
"revolusioner" atau "tingkatkan perjalanan belajarmu", tanpa em dash,
tanpa panah di akhir tombol, tanpa permintaan maaf berlebihan di error.
Klaim hanya yang bisa dibuktikan dari data: 20 fase dan 542 materi boleh
ditulis karena itu isi kurikulum saat ini, dan di kode angka itu datang
dari data, bukan ditulis manual.

## 12. Larangan anti-slop khusus proyek ini

Filter anti-slop mode during berlaku penuh. Yang paling relevan di sini:

1. Tanpa gradient ungu biru, gradient teks, glow, orb, grid latar
   dekoratif, dan glassmorphism.
2. Tanpa deretan kartu fitur identik, bento grid, logo bar "dipercaya
   oleh", testimoni karangan, statistik karangan, dan FAQ template.
3. Tanpa label kapital berjarak di atas headline dan tanpa badge kapsul
   eyebrow.
4. Tanpa font mono untuk label kecil non-kode dan tanpa meta dirangkai
   titik tengah.
5. Tanpa ikon sparkle, magic, robot, petir sebagai dekorasi. Ikon hanya
   yang relevan dengan aksi.
6. Tanpa animasi masuk per section, parallax, partikel, dan 404 glitch
   bawaan starter.
7. Tanpa menu, tombol, atau tautan mati. Fitur gelombang berikutnya tidak
   tampil di navigasi sebelum halamannya ada.
8. Tanpa angka, nama pengguna, skor, dan aktivitas karangan di produk.
   Di mockup Stitch contoh isi harus realistis dan jelas contoh.
9. Tanpa copy template Bahasa Inggris yang diterjemahkan mentah. Semua UI
   Bahasa Indonesia lugas.
10. Tanpa bayangan lembut di semua kartu dan tanpa satu radius untuk
    semua elemen.
11. Tanpa dark mode sebagai satu-satunya mode yang diperhatikan. Terang
    dan gelap sama-sama diuji.
12. Tanpa halaman yang hanya didesain untuk kondisi ideal. State kosong,
    loading, dan error wajib ada.
13. Tanpa em dash di teks UI dan copy.
14. Tanpa mengarang materi, soal kuis dari materi yang tidak ada, atau
    nama fase di luar 20 fase kurikulum.

## 13. Gelombang dan cakupan halaman

Desain semua halaman disiapkan di Stitch lebih dulu, pembangunan mengikuti
gelombang:

- Gelombang 0, hotfix: metadata landing Bahasa Indonesia, favicon dan
  gambar OG, README proyek, buang sisa starter termasuk menu admin demo
  dan 404 glitch.
- Gelombang 1, fondasi: design system ini, shell, landing, auth,
  dashboard, katalog, halaman fase, lesson viewer, Cmd+K, catatan dan
  materi tersimpan.
- Gelombang 2: streak dan heatmap, target mingguan, checklist latihan,
  jalur belajar, profil dan pengaturan, admin sungguhan.
- Gelombang 3: kuis per fase, hasil kuis, sertifikat dan verifikasi
  publik.

Nama 20 fase kurikulum untuk contoh isi yang realistis: Fase 0 Setup &
Tooling, Fase 1 Math Foundations, Fase 2 ML Fundamentals, Fase 3 Deep
Learning Core, Fase 4 Computer Vision, Fase 5 NLP: Foundations to
Advanced, Fase 6 Speech & Audio, Fase 7 Transformers Deep Dive, Fase 8
Generative AI, Fase 9 Reinforcement Learning, Fase 10 LLMs from Scratch,
Fase 11 LLM Engineering, Fase 12 Multimodal AI, Fase 13 Tools & Protocols,
Fase 14 Agent Engineering, Fase 15 Autonomous Systems, Fase 16 Multi-Agent
& Swarms, Fase 17 Infrastructure & Production, Fase 18 Ethics & Alignment,
Fase 19 Capstone Projects.

## 14. Checklist sebelum halaman dianggap selesai

- Terang dan gelap dicek, kontras lolos AA.
- Lebar 375px dan 320px tanpa overflow menyamping, target tap 44px.
- Keyboard: Tab, Enter, Space, Esc, fokus selalu terlihat.
- State kosong, loading, error, disabled, dan sukses tersedia.
- Copy Bahasa Indonesia sesuai kosakata bagian 11, tanpa em dash.
- Angka dan nama berasal dari data atau contoh isi yang ditandai jelas.
- Tidak ada menu atau tombol mati.
- Materi tampil apa adanya, tidak diubah isinya oleh desain.
- Atribusi MIT upstream tetap tampil di landing dan footer.
