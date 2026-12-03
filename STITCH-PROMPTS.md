# Paket prompt Stitch: redesign AIE Learn

Paket ini siap tempel ke Stitch satu per satu. Acuan visualnya
`design.md` di folder yang sama. Dokumen ini hanya berisi prompt, belum
ada proyek Stitch yang dibuat dari sini.

## Cara pakai dan urutan pengerjaan

1. Buat proyek Stitch baru untuk AIE Learn, tempel Prompt 0 untuk membuat
   design system-nya dulu. Semua prompt halaman mengacu design system itu.
2. Kerjakan halaman mengikuti gelombang: Prompt 1 sampai 13 gelombang 1,
   Prompt 14 sampai 16 gelombang 2, Prompt 17 sampai 20 gelombang 3.
   Prompt 11 (lesson viewer mobile) dikerjakan tepat setelah Prompt 10.
3. Setiap prompt adalah satu blok siap salin. Tempel utuh, jangan dipotong,
   karena batasan anti-slop dan token warna ada di dalam bloknya.
4. Setelah satu halaman jadi, cek terhadap checklist di akhir `design.md`:
   mode terang dan gelap, lebar 375px, state kosong dan error, copy Bahasa
   Indonesia. Minta revisi di Stitch sebelum lanjut halaman berikutnya.
5. Angka dan nama di prompt adalah contoh isi realistis dari kurikulum asli
   (20 fase, 542 materi). Di kode nanti angka datang dari data.

Fakta produk yang berlaku di semua prompt: AIE Learn adalah web belajar
publik berbahasa Indonesia untuk kurikulum AI engineering 20 fase dan 542
materi, dari Setup & Tooling sampai Capstone Projects. Materi terkunci
login, pengunjung anonim hanya melihat landing dan halaman auth. Tidak ada
fitur berbayar, tidak ada AI tutor, tidak ada harga atau paket langganan.
Kuis per fase dan sertifikat ada di gelombang 3.

## Prompt 0: design system

```text
Buat design system untuk AIE Learn, web belajar publik berbahasa Indonesia
untuk kurikulum AI engineering berisi 20 fase dan 542 materi. Arah visual:
struktur belajar sejelas Dicoding (katalog kurikulum, progress, dashboard
lanjutkan belajar) dengan kerapian dokumentasi Vercel Docs (tipografi rapi,
sidebar ramping, topbar tipis, pencarian Cmd+K, mode gelap setara mode
terang). Bukan landing SaaS generik.

Warna terang: background #F7F9F8, foreground #16211F, card #FFFFFF,
primary teal #0B6B5E dengan teks putih, primary hover #09594E, muted
#EDF2F0, muted foreground #4E605B, accent #E1EFEA, accent foreground
#0A4A40, destructive #B3261E, warning #8A5200 di atas #FFF2D9, border
#D8E1DE, border input #71867F, code background #EEF3F1, sidebar #FFFFFF.
Warna gelap: background #0C1211, foreground #E8EFED, card #131B1A,
popover #182220, primary #35BFA6 dengan teks #05231D, primary hover
#4BD0B8, muted #1A2422, muted foreground #A7BAB4, accent #17332D, accent
foreground #8FE0CE, destructive #F08A80, warning #F0BE63 di atas #2B2110,
border #283633, border input #557067, code background #090E0D, sidebar
#0F1716. Satu aksen saja, teal. Tanpa gradient, tanpa glow, tanpa
glassmorphism.

Tipografi: Geist Sans untuk UI dan judul (pengganti Inter bila Geist tidak
ada), Source Serif 4 untuk isi materi 18px line-height 1.7 lebar maksimal
68ch, Geist Mono hanya untuk kode. Teks UI 14px, meta 13px, H1 aplikasi
28px, judul landing 48px desktop dan 34px mobile, semua sentence case.
Spacing kelipatan 4px. Radius: badge 6px, tombol dan input 8px, kartu dan
code block 12px, dialog 16px. Kartu dan panel tanpa bayangan, cukup border
1px. Bayangan hanya untuk dialog, popover, menu, dan toast.

Komponen yang harus ada di design system: sidebar 260px, topbar 56px,
tombol utama sekunder outline ghost destruktif, input dengan label dan
pesan error, badge Konsep dan Praktik, baris materi, baris fase, penanda
status progress (cincin kosong belum dimulai, cincin setengah sedang
dipelajari, lingkaran penuh bercentang selesai), progress bar dengan teks
hitungan, kartu Lanjutkan belajar, dialog pencarian Cmd+K, toast, tabel,
code block dengan tombol Salin, callout catatan dan peringatan, bottom nav
mobile, sheet, skeleton loading, state kosong, state error. Semua komponen
dalam mode terang dan gelap, dengan state hover, fokus keyboard ring 2px
warna primary, disabled, dan loading. Target tap mobile minimal 44px,
lebar uji 375px tanpa scroll menyamping.

Batasan: tanpa label kapital berjarak di atas headline, tanpa badge kapsul
eyebrow, tanpa font mono untuk label kecil, tanpa deretan kartu fitur
identik, tanpa ikon sparkle atau robot, tanpa emoji sebagai ikon, tanpa
animasi masuk per section, tanpa copy Bahasa Inggris, tanpa em dash.
Semua teks UI Bahasa Indonesia lugas.
```

## Prompt 1: landing

```text
Buat halaman landing desktop dan mobile untuk AIE Learn memakai design
system AIE Learn: background terang #F7F9F8, teks #16211F, primary teal
#0B6B5E, Geist Sans, border tipis #D8E1DE, radius tombol 8px, tanpa
gradient dan tanpa bayangan kartu. Sediakan juga versi mode gelap
background #0C1211, teks #E8EFED, primary #35BFA6.

Isi nyata: topbar berisi nama AIE Learn di kiri, tautan Kurikulum dan
Jalur belajar, tombol Masuk dan tombol utama Daftar. Hero rata kiri:
judul "Pelajari AI engineering dari dasar, sampai agent." lalu kalimat
"542 materi dalam 20 fase, berbahasa Indonesia. Masuk untuk mulai
belajar." dan tombol utama "Daftar gratis" serta tautan "Sudah punya
akun? Masuk". Di bawah hero tampilkan peta kurikulum: graf 20 simpul fase
yang terhubung garis tipis mengikuti urutan belajar, simpul berbentuk
cincin kosong dengan nomor fase. Ini satu-satunya elemen berani di halaman.

Section berikutnya daftar isi kurikulum sebagai baris, bukan kartu: nomor
fase, judul fase, jumlah materi. Contoh baris: Fase 0 Setup & Tooling,
Fase 1 Math Foundations, Fase 2 ML Fundamentals, Fase 3 Deep Learning
Core, Fase 7 Transformers Deep Dive, Fase 10 LLMs from Scratch, Fase 14
Agent Engineering, Fase 19 Capstone Projects, dan fase lain sampai 20
fase. Lalu section cara kerja tiga langkah dalam teks biasa: baca materi,
tandai selesai, lanjutkan kapan saja, progress tersimpan di akun. Footer
berisi atribusi: kurikulum oleh rohitg00, lisensi MIT, tautan repo.

Materi terkunci login, jadi jangan tampilkan isi materi atau pratinjau
materi. Tanpa testimoni, tanpa logo bar, tanpa statistik karangan, tanpa
harga, tanpa kartu fitur identik, tanpa badge eyebrow, tanpa em dash.
Mobile 375px: satu kolom, judul 34px, peta menjadi daftar vertikal fase,
tombol tap minimal 44px.
```

## Prompt 2: login

```text
Buat halaman login AIE Learn memakai design system AIE Learn: background
#F7F9F8, teks #16211F, primary teal #0B6B5E, Geist Sans, input radius 8px
border #71867F, label terlihat di atas input. Sediakan versi mode gelap
background #0C1211, primary #35BFA6.

Layout kolom tunggal maksimal 400px di tengah halaman, tanpa kartu
berbayang besar. Atas: nama AIE Learn, judul "Masuk", kalimat "Masuk untuk
membuka materi." Form: label Email dengan input email, label Password
dengan input password dan tombol tampilkan password, tautan "Lupa
password" di kanan label password, tombol utama penuh "Masuk". Di bawah
form: "Belum punya akun? Daftar". Tampilkan juga contoh state error di
bawah input email: "Email belum valid. Periksa lagi alamat email kamu."
dengan border merah #B3261E, dan state tombol loading "Memproses" dengan
spinner.

Tanpa login sosial karangan, tanpa info akun demo, tanpa ilustrasi stok,
tanpa gradient, tanpa em dash. Mobile 375px: form penuh lebar dengan
padding 16px, input dan tombol tinggi 44px.
```

## Prompt 3: register

```text
Buat halaman daftar AIE Learn memakai design system AIE Learn: background
#F7F9F8, teks #16211F, primary teal #0B6B5E, Geist Sans, input radius 8px
border #71867F, label terlihat di atas input. Sediakan versi mode gelap
background #0C1211, primary #35BFA6.

Layout kolom tunggal maksimal 400px di tengah halaman. Atas: nama AIE
Learn, judul "Daftar", kalimat "Buat akun untuk mulai belajar 542 materi
dalam 20 fase." Form: label Nama, label Email, label Password dengan teks
bantuan "Minimal 8 karakter." dan tombol tampilkan password, tombol utama
penuh "Daftar". Di bawah form: "Sudah punya akun? Masuk". Tampilkan contoh
state error email sudah terdaftar: "Email ini sudah terdaftar. Masuk saja,
atau pakai email lain."

Tanpa pilihan paket, tanpa harga, tanpa janji fitur berbayar, tanpa
ilustrasi stok, tanpa gradient, tanpa em dash. Mobile 375px: form penuh
lebar padding 16px, target tap 44px.
```

## Prompt 4: lupa password

```text
Buat halaman lupa password AIE Learn memakai design system AIE Learn:
background #F7F9F8, teks #16211F, primary teal #0B6B5E, Geist Sans, input
radius 8px border #71867F. Sediakan versi mode gelap background #0C1211,
primary #35BFA6.

Layout kolom tunggal maksimal 400px. Judul "Lupa password", kalimat
"Masukkan email akun kamu. Kami kirim tautan untuk membuat password baru."
Form satu field label Email dan tombol utama "Kirim tautan reset". Di
bawah: tautan "Kembali ke halaman masuk". Tampilkan juga state setelah
kirim sebagai varian kedua: judul "Periksa email kamu", kalimat "Kalau
email itu terdaftar, tautan reset sudah dikirim. Tautan berlaku terbatas,
jadi segera dipakai." dan tombol outline "Kembali ke halaman masuk".

Copy tidak menjanjikan waktu pengiriman tertentu. Tanpa ilustrasi stok,
tanpa gradient, tanpa em dash. Mobile 375px target tap 44px.
```

## Prompt 5: reset password

```text
Buat halaman reset password AIE Learn memakai design system AIE Learn:
background #F7F9F8, teks #16211F, primary teal #0B6B5E, Geist Sans, input
radius 8px border #71867F. Sediakan versi mode gelap background #0C1211,
primary #35BFA6.

Layout kolom tunggal maksimal 400px. Judul "Buat password baru", kalimat
"Password baru dipakai untuk masuk berikutnya." Form: label Password baru
dengan teks bantuan "Minimal 8 karakter." dan tombol tampilkan password,
label Ulangi password baru, tombol utama "Simpan password baru".
Tampilkan contoh state error: "Ulangi password belum sama. Ketik ulang
password barunya." Tampilkan juga varian tautan kedaluwarsa: judul
"Tautan sudah tidak berlaku", kalimat "Minta tautan reset baru dari
halaman lupa password." dan tombol utama "Minta tautan baru".

Tanpa ilustrasi stok, tanpa gradient, tanpa em dash. Mobile 375px target
tap 44px.
```

## Prompt 6: dashboard

```text
Buat halaman dashboard learner AIE Learn desktop dan mobile memakai design
system AIE Learn: background #F7F9F8, teks #16211F, primary teal #0B6B5E,
sidebar putih 260px border kanan #D8E1DE, Geist Sans, kartu radius 12px
tanpa bayangan. Sediakan versi mode gelap background #0C1211, sidebar
#0F1716, primary #35BFA6.

Sidebar: nama AIE Learn, menu Dashboard aktif, Kurikulum, Jalur belajar,
Catatan, Profil, ringkasan progress "41 dari 542 materi" dengan progress
bar, toggle tema, menu akun di bawah. Topbar 56px: breadcrumb Dashboard di
kiri, tombol pencarian "Cari materi" dengan kbd Cmd K dan avatar di kanan.

Konten: judul "Halo, Candra." Di bawahnya kartu Lanjutkan belajar sebagai
satu-satunya kartu besar: label "Lanjutkan belajar", judul materi
"Backpropagation from Scratch", konteks "Fase 3, Deep Learning Core",
teks "Dibuka kemarin pukul 14.20", progress fase "8 dari 13 selesai"
dengan progress bar, tombol utama "Lanjutkan belajar". Di samping atau di
bawahnya ringkasan total: angka besar 41 dari 542 materi, persen 8 persen,
streak "6 hari beruntun", target mingguan "3 dari 5 hari minggu ini",
heatmap aktivitas 12 minggu kotak kecil teal bertingkat. Lalu peta
kurikulum 20 simpul dengan status: fase selesai lingkaran penuh
bercentang, fase berjalan cincin setengah, fase belum cincin kosong. Lalu
daftar semua fase sebagai baris: penanda status, nomor, judul fase,
hitungan selesai, progress bar ramping, persen. Contoh: Fase 0 Setup &
Tooling 13 dari 13 selesai, Fase 3 Deep Learning Core 8 dari 13, Fase 4
Computer Vision 0 dari 28.

Tanpa kartu statistik identik berderet, tanpa grafik tanpa pertanyaan,
tanpa angka karangan selain contoh realistis ini, tanpa em dash. Mobile
375px: sidebar hilang, bottom nav Dashboard Kurikulum Cari Profil, kartu
Lanjutkan belajar penuh lebar, daftar fase menumpuk, target tap 44px.
```

## Prompt 7: dashboard state kosong

```text
Buat dashboard AIE Learn untuk pengguna baru yang belum membuka materi apa
pun, memakai design system AIE Learn: background #F7F9F8, teks #16211F,
primary teal #0B6B5E, sidebar putih 260px, Geist Sans. Sediakan versi mode
gelap background #0C1211, primary #35BFA6.

Sidebar dan topbar sama seperti dashboard biasa, ringkasan progress
menunjukkan 0 dari 542 materi. Konten: judul "Halo, Candra." lalu panel
kosong yang jelas: kalimat "Belum ada materi yang dibuka. Mulai dari Fase
0." penjelasan singkat "Fase 0 Setup & Tooling menyiapkan lingkungan kerja
sebelum masuk ke materi inti." dan tombol utama "Mulai Fase 0". Di
bawahnya peta kurikulum 20 simpul semua cincin kosong, lalu daftar fase
sebagai baris dengan status belum dimulai dan hitungan 0 selesai.

State kosong ini tidak memakai ilustrasi karangan, tidak memakai data
contoh seolah pengguna sudah belajar, tidak ada streak atau heatmap
palsu. Tanpa em dash. Mobile 375px dengan bottom nav Dashboard Kurikulum
Cari Profil dan target tap 44px.
```

## Prompt 8: katalog kurikulum

```text
Buat halaman katalog kurikulum AIE Learn desktop dan mobile memakai design
system AIE Learn: background #F7F9F8, teks #16211F, primary teal #0B6B5E,
sidebar putih 260px, Geist Sans, baris daftar dengan garis pemisah
#D8E1DE. Sediakan versi mode gelap background #0C1211, primary #35BFA6.

Sidebar menu Kurikulum aktif. Topbar breadcrumb Kurikulum dan tombol
pencarian Cmd K. Konten: judul "Kurikulum", kalimat "20 fase, 542 materi.
Urutannya mengikuti ketergantungan antar fase, mulai dari Fase 0."
Ringkasan progress total kecil di kanan judul. Daftar 20 fase sebagai
baris besar, bukan kartu: penanda status, nomor fase dua digit, judul
fase, tagline satu baris, jumlah materi, estimasi total waktu, progress
bar dan teks selesai. Contoh baris: Fase 0 Setup & Tooling, tagline
"Siapkan lingkungan kerja sebelum mulai.", 13 materi, selesai. Fase 1
Math Foundations, tagline "Intuisi di balik setiap algoritma AI, lewat
kode." Fase 2 ML Fundamentals. Fase 3 Deep Learning Core, 8 dari 13
selesai. Fase 7 Transformers Deep Dive. Fase 10 LLMs from Scratch. Fase
14 Agent Engineering. Fase 19 Capstone Projects. Lengkapi sampai 20 fase
dengan judul asli kurikulum. Tambahkan filter sederhana di atas daftar:
Semua, Sedang dipelajari, Selesai, Belum dimulai, sebagai tombol chip.

Tanpa kartu katalog identik, tanpa gambar sampul karangan per fase, tanpa
badge harga, tanpa em dash. Mobile 375px: baris menumpuk judul di atas
meta di bawah, bottom nav, target tap 44px.
```

## Prompt 9: halaman fase

```text
Buat halaman fase AIE Learn desktop dan mobile memakai design system AIE
Learn: background #F7F9F8, teks #16211F, primary teal #0B6B5E, sidebar
putih 260px, Geist Sans, badge radius 6px. Sediakan versi mode gelap
background #0C1211, primary #35BFA6.

Contoh isi Fase 3 Deep Learning Core. Topbar breadcrumb Kurikulum, Fase 3.
Konten: label kecil "Fase 3", judul "Deep Learning Core", tagline "Neural
network dari prinsip dasar, tanpa framework sampai kamu membangunnya
sendiri.", ringkasan "8 dari 13 selesai" dengan progress bar dan persen,
tombol utama "Lanjutkan materi" menuju materi yang sedang dipelajari.
Daftar materi sebagai baris bernomor urut: penanda status, nomor, judul
materi, badge Konsep atau Praktik, bahasa Python, estimasi waktu. Contoh
baris: 01 The Perceptron, Praktik, Python, 40 menit, selesai. 02
Multi-Layer Networks, Praktik, Python, 45 menit, selesai. 03
Backpropagation from Scratch, Praktik, Python, 60 menit, sedang
dipelajari dan barisnya berlatar accent #E1EFEA. 04 Activation Functions,
Praktik, Python, 35 menit, belum dimulai. 05 Loss Functions, Konsep, 30
menit, belum dimulai. Lanjutkan pola baris sampai 13 materi. Di bawah
daftar tampilkan baris kuis fase: "Kuis Fase 3", status "Belum
dikerjakan", tombol outline "Mulai kuis" yang aktif setelah materi fase
selesai, dengan teks bantuan bila belum bisa dimulai.

Tanpa kartu per materi, tanpa gambar sampul, tanpa meta dirangkai titik
tengah, tanpa em dash. Mobile 375px: baris menumpuk, bottom nav, target
tap 44px, judul materi tidak terpotong jadi dua kata.
```

## Prompt 10: lesson viewer desktop

```text
Buat lesson viewer AIE Learn desktop memakai design system AIE Learn:
background #F7F9F8, teks #16211F, primary teal #0B6B5E, Geist Sans untuk
UI, Source Serif 4 18px line-height 1.7 untuk isi materi lebar maksimal
68ch, Geist Mono untuk kode, code background #EEF3F1. Sediakan versi mode
gelap background #0C1211, teks #E8EFED, primary #35BFA6, code background
#090E0D.

Topbar 56px: nama AIE Learn, breadcrumb Fase 3 dan Backpropagation from
Scratch, tombol pencarian Cmd K, tombol simpan materi, tombol catatan,
avatar. Tiga kolom: silabus kiri 260px berisi "Fase 3 Deep Learning Core",
"8 dari 13 selesai", daftar materi fase dengan penanda status dan materi
aktif berlatar accent, tautan "Fase lain" di bawah. Kolom tengah: judul
materi "Backpropagation from Scratch", meta badge Praktik, Python, 60
menit, baris prasyarat "Prasyarat: materi 01 dan 02", lalu isi materi
contoh realistis berbahasa Indonesia dengan heading, paragraf serif,
satu code block Python dengan tombol Salin, satu tabel kecil, satu callout
catatan, dan checklist latihan dengan checkbox. Kolom kanan 200px: "Di
halaman ini" berisi daftar heading materi, heading aktif berwarna primary.
Bawah konten: tombol outline "Sebelumnya" di kiri, tombol utama "Selesai
dan lanjut" di kanan, dan aksi sekunder "Batalkan selesai" hanya sebagai
contoh state materi yang sudah selesai di varian kedua.

Isi materi adalah contoh tampilan, bukan materi baru. Tanpa sidebar
melayang, tanpa blur, tanpa gradient, tanpa em dash. Fokus keyboard ring
2px primary terlihat pada tombol dan tautan.
```

## Prompt 11: lesson viewer mobile

```text
Buat lesson viewer AIE Learn mobile lebar 375px memakai design system AIE
Learn: background #F7F9F8, teks #16211F, primary teal #0B6B5E, Geist Sans
untuk UI, Source Serif 4 18px line-height 1.7 untuk isi materi, Geist Mono
untuk kode. Sediakan versi mode gelap background #0C1211, primary #35BFA6.

Header ringkas: tombol kembali, judul materi terpotong satu baris, tombol
simpan materi. Di bawah header baris tombol "Daftar materi" yang membuka
sheet silabus dari kiri, dan progress fase "8 dari 13 selesai" ramping.
Konten satu kolom padding 16px: judul "Backpropagation from Scratch",
meta badge Praktik, Python, 60 menit, prasyarat, isi materi contoh dengan
heading, paragraf, code block Python yang scroll menyamping di dalam
bloknya saja, tabel yang scroll di wadahnya, callout catatan, checklist
latihan checkbox area tap 44px. Tampilkan juga sheet silabus terbuka
sebagai varian kedua: daftar materi Fase 3 dengan penanda status, materi
aktif berlatar accent, tombol tutup jelas. Bawah layar tombol menempel:
"Sebelumnya" outline kecil dan "Selesai dan lanjut" utama lebar, dengan
padding safe area, konten tidak tertutup tombol.

Halaman tidak boleh scroll menyamping. Tanpa bottom nav di halaman ini
karena tombol selesai menempel di bawah. Tanpa gradient, tanpa em dash,
target tap minimal 44px.
```

## Prompt 12: dialog Cmd+K

```text
Buat dialog pencarian Cmd+K AIE Learn di atas dashboard yang diredupkan,
memakai design system AIE Learn: popover putih radius 16px, teks #16211F,
primary teal #0B6B5E, accent #E1EFEA untuk item terpilih, Geist Sans,
overlay hitam 40 persen. Sediakan versi mode gelap popover #182220,
primary #35BFA6, accent #17332D.

Dialog lebar maksimal 640px di tengah atas. Input pencarian besar dengan
ikon cari dan placeholder "Cari judul atau isi materi", teks contoh
"backprop". Hasil berkelompok: grup Materi berisi baris penanda status,
judul "Backpropagation from Scratch", konteks "Fase 3, Deep Learning
Core", badge Praktik, baris pertama terpilih berlatar accent. Baris lain:
"Gradient Descent dan Optimizer" dari Fase 1 Math Foundations, "Attention
dari Nol" dari Fase 7 Transformers Deep Dive. Grup Fase berisi "Fase 3
Deep Learning Core". Grup Halaman berisi Dashboard dan Kurikulum. Footer
dialog kecil: petunjuk panah atas bawah untuk memilih, Enter untuk
membuka, Esc untuk menutup, ditulis sebagai teks dan kbd kecil. Tampilkan
varian state kosong: "Tidak ada hasil untuk kata kunci itu. Coba kata
lain, misalnya backpropagation." Dan varian mobile 375px layar penuh
dengan tombol tutup.

Tanpa hasil karangan di luar kurikulum, tanpa ikon sparkle, tanpa em dash.
```

## Prompt 13: catatan dan materi tersimpan

```text
Buat halaman Catatan AIE Learn desktop dan mobile memakai design system
AIE Learn: background #F7F9F8, teks #16211F, primary teal #0B6B5E, sidebar
putih 260px menu Catatan aktif, Geist Sans. Sediakan versi mode gelap
background #0C1211, primary #35BFA6.

Judul "Catatan", dua tab teks: "Catatan saya" aktif dan "Materi
tersimpan". Tab catatan berisi daftar baris, bukan kartu identik: judul
materi, konteks fase, cuplikan catatan dua baris, waktu diubah, tautan
"Buka materi". Contoh: catatan pada "Backpropagation from Scratch" Fase 3
berisi "Chain rule jadi masuk akal setelah menggambar graf komputasinya
sendiri." Diubah kemarin. Catatan pada "The Perceptron" Fase 3. Ada kolom
cari catatan di atas daftar. Tab materi tersimpan berisi baris materi
dengan penanda status, judul, fase, badge jenis, dan tombol hapus simpan.
Tampilkan varian state kosong untuk kedua tab: "Belum ada catatan. Tulis
catatan dari halaman materi." dan "Belum ada materi tersimpan. Simpan
materi dari halaman materi." masing-masing dengan tombol outline menuju
Kurikulum.

Tanpa kartu catatan berwarna warni, tanpa emoji, tanpa em dash. Mobile
375px: tab penuh lebar, baris menumpuk, bottom nav, target tap 44px.
```

## Prompt 14: jalur belajar (learning path)

```text
Buat halaman Jalur belajar AIE Learn desktop dan mobile memakai design
system AIE Learn: background #F7F9F8, teks #16211F, primary teal #0B6B5E,
sidebar putih 260px menu Jalur belajar aktif, Geist Sans. Sediakan versi
mode gelap background #0C1211, primary #35BFA6.

Judul "Jalur belajar", kalimat "Urutan rekomendasi di atas 20 fase, untuk
tujuan yang lebih spesifik." Daftar jalur sebagai baris besar dengan
garis pemisah, bukan kartu identik: nama jalur, penjelasan satu kalimat,
jumlah materi, fase yang terlibat, progress pengguna di jalur itu, tombol
"Lanjutkan jalur" atau "Lihat jalur". Contoh jalur: "Membangun LLM dari
nol" melewati Fase 1, 3, 7, dan 10. "Agent engineering" melewati Fase 10,
11, 13, dan 14. "Computer vision terapan" melewati Fase 3 dan 4. Di bawah
daftar, tampilkan detail satu jalur terpilih: urutan langkah vertikal
bernomor berisi fase dan materi kunci dengan penanda status selesai,
sedang dipelajari, belum dimulai, terhubung garis tipis.

Jalur hanya menyusun ulang materi yang sudah ada, tidak ada materi baru.
Tanpa gambar sampul jalur, tanpa badge harga, tanpa em dash. Mobile 375px
baris menumpuk, bottom nav, target tap 44px.
```

## Prompt 15: profil dan pengaturan

```text
Buat halaman Profil dan pengaturan AIE Learn desktop dan mobile memakai
design system AIE Learn: background #F7F9F8, teks #16211F, primary teal
#0B6B5E, sidebar putih 260px menu Profil aktif, Geist Sans, input radius
8px border #71867F. Sediakan versi mode gelap background #0C1211, primary
#35BFA6.

Judul "Profil". Bagian atas ringkasan belajar dari data asli: nama,
email, "41 dari 542 materi selesai", streak "6 hari beruntun", daftar
sertifikat yang sudah terbit dengan tautan verifikasi, atau teks "Belum
ada sertifikat. Selesaikan satu fase dan lulus kuisnya untuk mendapat
sertifikat." Form pengaturan: label Nama dengan tombol utama "Simpan
nama", bagian ganti password berisi label Password saat ini, Password
baru, Ulangi password baru, tombol "Ganti password". Bagian tampilan:
pilihan tema Terang, Gelap, Ikuti sistem sebagai radio baris. Bagian data:
tombol outline "Unduh progress JSON" dengan penjelasan singkat. Bagian
berbahaya di paling bawah terpisah border: tombol destruktif outline
"Hapus akun" dengan teks akibatnya, membuka dialog konfirmasi.

Tanpa avatar karangan, pakai inisial nama. Tanpa statistik sosial seperti
pengikut. Tanpa em dash. Mobile 375px form satu kolom, bottom nav, target
tap 44px.
```

## Prompt 16: admin

```text
Buat halaman admin AIE Learn desktop memakai design system AIE Learn:
background #F7F9F8, teks #16211F, primary teal #0B6B5E, sidebar putih
260px, Geist Sans, tabel header 13px sentence case. Sediakan versi mode
gelap background #0C1211, primary #35BFA6.

Sidebar grup Admin: Ringkasan aktif, Konten, Pengguna, Kuis, Sertifikat,
dan tautan kembali ke Dashboard learner. Tanpa menu demo seperti Inbox
atau Workspaces. Konten judul "Admin". Ringkasan sebagai baris angka
sederhana, bukan kartu statistik identik: total pengguna, pengguna aktif
minggu ini, total materi selesai semua pengguna, materi di kurikulum 542
dalam 20 fase. Bagian status sinkronisasi konten: waktu sync terakhir,
jumlah materi baru, berubah, dan belum diterjemahkan, tombol outline
"Jalankan sinkronisasi" dengan state loading. Tabel pengguna: nama,
email, tanggal daftar, materi selesai, peran, aksi. Tabel fase: fase,
jumlah materi, rata-rata penyelesaian, jumlah lulus kuis. Grafik batang
sederhana penyelesaian per fase memakai skala teal yang sama, dengan label
sumbu yang jelas. Tampilkan state kosong tabel dan state error memuat data
dengan tombol "Coba lagi".

Angka contoh harus realistis untuk produk publik kecil, bukan angka
pertumbuhan karangan. Tanpa em dash. Tabel lebar scroll di wadahnya pada
layar sempit.
```

## Prompt 17: loading, error, dan 404

```text
Buat tiga state halaman AIE Learn memakai design system AIE Learn:
background #F7F9F8, teks #16211F, primary teal #0B6B5E, Geist Sans,
skeleton warna muted #EDF2F0. Sediakan versi mode gelap background
#0C1211, primary #35BFA6, skeleton #1A2422.

Pertama, loading dashboard: sidebar dan topbar tampil, konten berupa
skeleton mengikuti bentuk akhir, yaitu blok judul, blok kartu Lanjutkan
belajar, baris baris fase, tanpa spinner layar penuh. Kedua, error memuat
halaman fase: judul "Gagal memuat halaman ini", kalimat "Koneksi atau
server sedang bermasalah. Progress kamu aman, coba muat ulang." tombol
utama "Coba lagi" dan tautan "Kembali ke dashboard". Ketiga, halaman 404
tenang: nama AIE Learn, judul besar "Halaman tidak ditemukan", kalimat
"Alamat ini tidak ada di AIE Learn. Materi ada di dalam kurikulum setelah
masuk." tombol utama "Ke halaman utama" dan tombol outline "Masuk".
Footer atribusi MIT tetap ada di 404.

Tanpa animasi glitch, tanpa partikel, tanpa ilustrasi robot, tanpa humor
berlebihan, tanpa em dash. Mobile 375px semua state satu kolom target tap
44px.
```

## Prompt 18: kuis

```text
Buat halaman kuis per fase AIE Learn desktop dan mobile memakai design
system AIE Learn: background #F7F9F8, teks #16211F, primary teal #0B6B5E,
accent #E1EFEA untuk jawaban terpilih, Geist Sans, Source Serif 4 untuk
teks soal bila panjang. Sediakan versi mode gelap background #0C1211,
primary #35BFA6, accent #17332D.

Contoh Kuis Fase 3 Deep Learning Core. Atas: breadcrumb Fase 3 dan Kuis,
judul "Kuis Fase 3", progress "Soal 4 dari 10" dengan progress bar.
Desktop dua kolom: kiri daftar nomor soal 1 sampai 10 dengan status
terjawab dan belum, kanan soal aktif. Mobile satu soal per layar. Soal
contoh realistis dari materi fase: "Saat backpropagation, gradien loss
terhadap bobot dihitung memakai aturan apa?" Pilihan jawaban sebagai baris
radio besar area klik penuh: "Chain rule pada graf komputasi" terpilih
berlatar accent border primary, "Turunan numerik untuk setiap bobot",
"Rata rata loss seluruh dataset", "Inisialisasi ulang bobot". Bawah:
tombol outline "Sebelumnya", tombol utama "Berikutnya", dan pada soal
terakhir tombol utama "Kumpulkan jawaban". Tampilkan dialog konfirmasi
mengumpulkan saat masih ada soal kosong: "Masih ada 2 soal belum dijawab.
Kumpulkan sekarang?" tombol "Kumpulkan" dan "Periksa lagi".

Tanpa timer menekan bila tidak diperlukan, tanpa nyawa atau poin
gamifikasi, tanpa em dash. Mobile 375px pilihan jawaban tinggi minimal
52px.
```

## Prompt 19: hasil kuis

```text
Buat halaman hasil kuis AIE Learn desktop dan mobile memakai design
system AIE Learn: background #F7F9F8, teks #16211F, primary teal #0B6B5E,
accent #E1EFEA, warning #8A5200 di atas #FFF2D9 untuk belum lulus, Geist
Sans. Sediakan versi mode gelap background #0C1211, primary #35BFA6.

Contoh hasil Kuis Fase 3 Deep Learning Core. Varian lulus: judul "Lulus
Kuis Fase 3", skor besar "8 dari 10", kalimat "Kamu lulus. Sertifikat Fase
3 sudah bisa diterbitkan dari halaman fase." rincian jawaban benar dan
salah sebagai daftar baris soal dengan penanda benar atau salah dan
penjelasan singkat, tombol utama "Lihat sertifikat" dan tombol outline
"Kembali ke fase". Varian belum lulus: judul "Belum lulus", skor "5 dari
10", kalimat "Belum lulus. Ulangi materi di bawah ini, lalu coba lagi."
daftar materi yang perlu diulang menaut ke materinya, contoh
"Backpropagation from Scratch" dan "Loss Functions", tombol utama "Ulangi
kuis" dan tombol outline "Kembali ke fase".

Skor dan status disampaikan dengan teks, bukan warna saja. Tanpa confetti,
tanpa badge koleksi, tanpa em dash. Mobile 375px satu kolom target tap
44px.
```

## Prompt 20: sertifikat dan verifikasi publik

```text
Buat halaman sertifikat dan halaman verifikasi publik AIE Learn memakai
design system AIE Learn: background #F7F9F8, teks #16211F, primary teal
#0B6B5E, Geist Sans untuk UI dan Source Serif 4 untuk nama di sertifikat.
Sediakan versi mode gelap untuk halaman aplikasinya, dokumen sertifikat
tetap terang seperti kertas.

Halaman sertifikat di dalam aplikasi: sidebar dan topbar biasa, judul
"Sertifikat Fase 3", pratinjau dokumen sertifikat satu halaman bersih:
nama AIE Learn, kalimat "Sertifikat penyelesaian", nama peserta "Candra
Wali Sanjaya", teks "telah menyelesaikan Fase 3 Deep Learning Core dan
lulus kuisnya", tanggal terbit, nomor sertifikat contoh
"AIE-2026-F03-0001", tautan verifikasi aie-learn.vercel.app. Tanpa ornamen
emas, tanpa segel atau tanda tangan karangan, cukup border tipis dan satu
garis teal. Tombol utama "Unduh PDF", tombol outline "Salin tautan
verifikasi", toast contoh "Tautan verifikasi tersalin".

Halaman verifikasi publik tanpa login: kolom tunggal maksimal 560px, nama
AIE Learn, judul "Verifikasi sertifikat", panel hasil berisi status
"Sertifikat valid" dengan penanda centang primary, nama peserta, fase,
tanggal terbit, nomor sertifikat. Varian tidak ditemukan: status
"Sertifikat tidak ditemukan. Periksa lagi tautan atau nomornya." Halaman
publik ini tidak membuka isi materi dan tidak meminta login.

Tanpa klaim akreditasi atau pengakuan institusi mana pun. Tanpa em dash.
Mobile 375px sertifikat mengecil proporsional dan tetap terbaca, target
tap 44px.
```

## Setelah semua halaman jadi

1. Samakan komponen yang berulang antar halaman di Stitch, terutama
   sidebar, topbar, baris materi, dan penanda status. Perbedaan kecil
   antar halaman adalah tanda design system belum terkunci.
2. Ekspor atau catat token final dari Stitch, lalu bandingkan dengan
   `design.md`. Kalau ada token yang berubah karena hasil design lebih
   baik, ubah `design.md` lebih dulu sebelum kode ditulis.
3. Pembangunan kode mengikuti gelombang di `design.md` bagian 13. Desain
   halaman gelombang berikutnya boleh selesai lebih dulu, tetapi menunya
   tidak tampil di produk sebelum halamannya dibangun.
