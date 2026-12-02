# PRD TaskQuest: Web-App Manajemen Tugas Kuliah Berbasis Gamifikasi

Disusun oleh: mahasiswa magang Web Dev UI/UX, PT Vinix7 · Versi 1.0 (prototipe) · 2 Desember 2026

## 1. Ringkasan

TaskQuest adalah prototipe web-app untuk membantu mahasiswa mengelola tugas kuliah dan mengurangi prokrastinasi. Pengguna mencatat tugas, memindahkannya melalui papan progres (To Do, Doing, Done), dan mendapat reward berupa poin (XP), level, dan streak harian saat menyelesaikan tugas. Aplikasi berjalan sepenuhnya di browser, tanpa login dan tanpa server, dengan data tersimpan di localStorage.

| Item | Keterangan |
| --- | --- |
| Judul project | Perancangan Prototipe Web-App Manajemen Tugas Kuliah Berbasis Gamifikasi untuk Mengurangi Prokrastinasi Mahasiswa |
| Jenis produk | Single-page web application (prototipe) |
| Platform | Browser desktop dan HP (responsif) |
| Teknologi | HTML, CSS, JavaScript, localStorage |
| Hosting | GitHub Pages (statis) |
| Presentasi | 3 Desember 2026, pukul 20.00 |

## 2. Latar Belakang dan Masalah

Mahasiswa sering menunda pengerjaan tugas karena deadline tersebar di banyak mata kuliah, prioritas tidak jelas, dan tidak ada dorongan untuk memulai. Aplikasi pencatat tugas yang ada cenderung membosankan atau terlalu kompleks. Gamifikasi (poin, level, streak) dapat menambah motivasi dan konsistensi bila dirancang sederhana dan terhubung langsung dengan penyelesaian tugas.

**Rumusan masalah**

1. Bagaimana merancang antarmuka web yang memudahkan mahasiswa mengelola tugas kuliah?
2. Bagaimana elemen gamifikasi diterapkan agar mendorong mahasiswa menyelesaikan tugas tepat waktu?
3. Bagaimana tingkat usability prototipe menurut pengguna?

## 3. Tujuan dan Indikator Keberhasilan

| Tujuan | Indikator | Target |
| --- | --- | --- |
| Prototipe berfungsi dan dapat diakses publik | Link GitHub Pages aktif, alur inti berjalan tanpa error | Selesai sebelum presentasi |
| Pengelolaan tugas mudah | Pengguna dapat menambah dan menyelesaikan tugas tanpa bantuan | Minimal 80% responden berhasil |
| Gamifikasi dipahami | Pengguna mengerti cara kerja XP, level, dan streak | Minimal 80% responden paham |
| Usability baik | Skor System Usability Scale (SUS) | Target 68 atau lebih; hasil nyata diisi setelah uji |

Catatan: angka di atas adalah target, bukan hasil. Hasil uji pengguna dicantumkan di laporan setelah data terkumpul.

## 4. Pengguna Sasaran

**Pengguna utama:** mahasiswa S1 yang memiliki banyak tugas dan deadline dari beberapa mata kuliah.

**Persona singkat (contoh, perlu divalidasi dengan riset):**

- **Rina, 20 tahun, semester 5.** Mengerjakan tugas mendekati deadline, sering lupa jadwal, memakai catatan HP yang berantakan. Ingin pengingat sederhana dan alasan untuk mulai lebih awal.
- **Dimas, 19 tahun, semester 3.** Mengikuti organisasi, jadwal padat. Ingin melihat gambaran tugas yang mendesak dalam satu layar.

## 5. Lingkup

**Termasuk (in scope):**

- Tambah, ubah, dan hapus tugas (nama, deadline, prioritas)
- Papan progres tiga kolom: To Do, Doing, Done
- Konfirmasi "Tugas sudah selesai?" sebelum poin diberikan
- Gamifikasi: XP, level, streak harian, notifikasi reward
- Dasbor ringkasan: deadline terdekat, tugas selesai dan poin 7 hari terakhir
- Penyimpanan lokal di browser (localStorage)
- Tampilan responsif desktop dan HP

**Tidak termasuk (out of scope):**

- Login, akun pengguna, dan database server
- Sinkronisasi lintas perangkat
- Fitur kolaborasi dan notifikasi push
- Kuis harian, peti hadiah, dan badge (pengembangan lanjutan)

## 6. User Stories

| ID | Sebagai | Saya ingin | Agar |
| --- | --- | --- | --- |
| US-01 | Mahasiswa | menambah tugas dengan deadline dan prioritas | semua tugas tercatat di satu tempat |
| US-02 | Mahasiswa | mengubah atau menghapus tugas | data tetap akurat bila rencana berubah |
| US-03 | Mahasiswa | memindahkan tugas ke Doing dan Done | progres pekerjaan terlihat jelas |
| US-04 | Mahasiswa | dikonfirmasi sebelum tugas dinyatakan selesai | poin tidak diperoleh dengan asal klik |
| US-05 | Mahasiswa | mendapat XP dan melihat level naik | merasa dihargai dan termotivasi |
| US-06 | Mahasiswa | melihat streak harian | terdorong menyelesaikan tugas setiap hari |
| US-07 | Mahasiswa | melihat tugas yang mendekati deadline | tahu mana yang harus dikerjakan lebih dulu |
| US-08 | Mahasiswa | data tetap ada setelah halaman ditutup | tidak perlu memasukkan ulang |

## 7. Kebutuhan Fungsional

| ID | Kebutuhan | Prioritas | Kriteria penerimaan |
| --- | --- | --- | --- |
| FR-01 | Form tambah tugas dengan nama, deadline, prioritas | Wajib | Tugas baru muncul di kolom To Do; form menolak input kosong dengan pesan jelas |
| FR-02 | Pratinjau XP pada form | Wajib | Perkiraan XP berubah saat deadline atau prioritas diganti |
| FR-03 | Ubah dan hapus tugas | Wajib | Perubahan tersimpan; hapus meminta konfirmasi |
| FR-04 | Pindah status todo, doing, done | Wajib | Kartu berpindah kolom dan hitungan kolom diperbarui |
| FR-05 | Dialog konfirmasi saat menandai selesai | Wajib | Poin hanya diberikan setelah memilih "Sudah selesai" |
| FR-06 | Perhitungan XP, level, dan streak | Wajib | Sesuai aturan pada bagian 8 |
| FR-07 | Notifikasi reward | Wajib | Muncul jumlah XP dan pesan naik level bila terjadi |
| FR-08 | Dasbor ringkasan | Wajib | Menampilkan deadline terdekat, selesai dan poin 7 hari terakhir |
| FR-09 | Penyimpanan localStorage | Wajib | Data tetap ada setelah muat ulang halaman |
| FR-10 | Data contoh untuk demo | Opsional | Tombol mengisi beberapa tugas contoh saat papan kosong |

## 8. Aturan Gamifikasi

**XP dasar menurut prioritas**

| Prioritas | XP dasar |
| --- | --- |
| Rendah | 10 |
| Sedang | 15 |
| Tinggi | 20 |

**Bonus dan penalti waktu**

| Kondisi saat selesai | Efek |
| --- | --- |
| 2 hari atau lebih sebelum deadline | +10 XP |
| 0 sampai 1 hari sebelum deadline | +5 XP |
| Terlambat | XP dasar dikurangi 50% |

**Level:** kebutuhan XP untuk naik dari suatu level adalah 100 + (level - 1) x 50. **Streak:** bertambah 1 bila kemarin juga ada tugas selesai, jika tidak kembali ke 1. **Proteksi:** poin diberikan satu kali per tugas dan hanya setelah konfirmasi.

## 9. Kebutuhan Non-Fungsional

| Aspek | Kebutuhan |
| --- | --- |
| Kegunaan | Alur tambah dan selesaikan tugas dapat dipahami tanpa petunjuk |
| Responsif | Nyaman di layar HP; area sentuh tombol minimal 44 px |
| Aksesibilitas | Fokus keyboard terlihat, kontras teks memadai, animasi dikurangi bila pengguna memilih reduced motion |
| Kinerja | Semua operasi berjalan lokal dan terasa instan |
| Keamanan | Teks pengguna ditampilkan dengan textContent untuk mencegah injeksi HTML; tidak ada data pribadi di server |
| Keandalan | Bila localStorage gagal, aplikasi tetap terbuka dengan data kosong |
| Kompatibilitas | Browser modern (Chrome, Edge, Firefox, Safari versi terbaru) |

## 10. Alur Pengguna Utama

1. Pengguna membuka aplikasi dan melihat dasbor serta papan tugas.
2. Klik **Tambah tugas**, isi nama, deadline, dan prioritas, lalu simpan.
3. Tugas masuk ke To Do. Klik **Mulai kerjakan** untuk memindahkannya ke Doing.
4. Setelah mengerjakan, klik **Tandai selesai**.
5. Dialog bertanya "Tugas sudah selesai?". Pilih **Sudah selesai**.
6. Aplikasi memberi XP, memperbarui level dan streak, lalu menampilkan notifikasi reward.
7. Dasbor memperbarui ringkasan mingguan.

## 11. Desain Antarmuka

- **Warna:** indigo (#4F46E5) untuk aksi utama, amber (#F59E0B) khusus elemen reward, latar abu terang, teks slate gelap. Warna status: abu (To Do), biru (Doing), hijau (Done), merah (mendesak).
- **Font:** Inter.
- **Layar utama:** header (level, bar XP, streak), tiga kartu ringkasan, papan tiga kolom, dialog form dan konfirmasi, notifikasi reward.
- **Tata letak:** grid responsif; tiga kolom di desktop dan satu kolom di layar sempit.

## 12. Arsitektur dan Model Data

Aplikasi statis tanpa backend. Struktur folder: `index.html`, `css/style.css`, dan folder `js/` berisi `state.js`, `utils.js`, `gamification.js`, `tasks.js`, `ui.js`, `dialogs.js`, `main.js`. Penjelasan fungsi tersedia pada `PENJELASAN.md`.

**Data disimpan di localStorage dengan kunci `taskQuestState`:**

- `tasks`: daftar tugas (id, title, deadline, priority, status, xpGiven, xpEarned, doneAt)
- `xp`: total XP
- `streak`: hari beruntun
- `lastDoneDate`: tanggal terakhir ada tugas selesai

## 13. Metode Pengembangan dan Evaluasi

Pendekatan Design Thinking: empathize (kuesioner kebutuhan), define (rumusan masalah dan persona), ideate (fitur dan aturan gamifikasi), prototype (desain dan kode), test (uji usability).

**Evaluasi usability:** kuesioner System Usability Scale (10 pertanyaan) kepada responden mahasiswa setelah mencoba aplikasi, ditambah komentar singkat. Jumlah responden disesuaikan waktu yang tersedia dan dicatat sebagai keterbatasan.

## 14. Rencana dan Jadwal

| Waktu | Kegiatan | Hasil |
| --- | --- | --- |
| 1 Desember | Pemilihan judul, lingkup, aturan gamifikasi | Judul dan lingkup disepakati |
| 2 Desember | Desain, kode aplikasi, deploy percobaan, sebar kuesioner | Prototipe berjalan dan link aktif |
| 3 Desember (sampai sore) | Perbaikan bug, rekap hasil uji, laporan dan slide | Bahan presentasi siap |
| 3 Desember, 20.00 | Presentasi di kampus | Demo dan penyampaian hasil |

## 15. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Waktu pengerjaan sangat singkat | Fitur tidak selesai | Lingkup dikunci pada fitur inti; fitur tambahan masuk pengembangan lanjutan |
| Link hosting bermasalah saat presentasi | Demo gagal | Siapkan video demo dan salinan file lokal |
| Responden uji sedikit | Hasil SUS kurang kuat | Dicatat sebagai keterbatasan; ditambah komentar kualitatif |
| Data hilang karena browser dibersihkan | Pengguna kehilangan riwayat | Dijelaskan sebagai batasan prototipe |
| Bug pada perhitungan streak atau XP | Poin tidak akurat | Uji manual pada skenario utama sebelum deploy |

## 16. Pengembangan Lanjutan

- Kuis harian dan peti hadiah untuk menambah unsur interaktif
- Badge pencapaian dan papan peringkat
- Drag and drop pada papan
- Login dan penyimpanan di server untuk sinkronisasi lintas perangkat
- Pengingat deadline dan mode gelap
- Grafik progres mingguan

## 17. Pertanyaan Terbuka

- Apakah pembimbing menginginkan fitur tambahan tertentu sebelum presentasi?
- Berapa jumlah responden uji usability yang dapat dikumpulkan sebelum presentasi?
- Apakah laporan kampus mensyaratkan format PRD tertentu?
