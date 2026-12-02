# TaskQuest

**TaskQuest** adalah prototipe aplikasi web (*single-page web application*) manajemen tugas kuliah berbasis gamifikasi yang dirancang untuk membantu mahasiswa mengurangi prokrastinasi. Aplikasi berjalan sepenuhnya di browser menggunakan HTML, CSS, dan JavaScript statis dengan penyimpanan lokal `localStorage` (tanpa login dan tanpa server).

## Latar Belakang & Target Pengguna

Mahasiswa sering menunda pengerjaan tugas karena deadline tersebar di banyak mata kuliah, prioritas kurang jelas, dan minimnya dorongan untuk memulai lebih awal. TaskQuest menggabungkan papan progres sederhana dengan elemen gamifikasi (**XP, Level, Streak Harian, dan *Word of Affirmation***) agar proses menyelesaikan tugas terasa lebih terarah dan memotivasi.

- **Target pengguna utama:** Mahasiswa S1 yang mengelola banyak tugas dan deadline dari beberapa mata kuliah.

## Fitur Utama

- **Papan Progres Tiga Kolom (`To Do`, `Doing`, `Done`)**
  - Memindahkan tugas dari `To Do` ke `Doing` (*Mulai kerjakan*) dan menandai selesai (*Tandai selesai*).
  - Jumlah tugas di setiap kolom diperbarui secara otomatis.
  - Tugas yang sudah berada di kolom `Done` bersifat final (tanpa tombol *Kerjakan lagi*, *Ubah*, atau *Hapus*).
- **Manajemen Tugas & Checklist**
  - Tambah, ubah, dan hapus tugas aktif (nama, deadline, prioritas **Rendah / Sedang / Tinggi**, serta **Checklist Tugas** opsional).
  - Validasi input kosong pada form dengan pesan error yang jelas.
  - Item checklist dapat dicentang langsung di kartu tugas; tugas yang memiliki checklist hanya dapat dikonfirmasi selesai setelah seluruh item checklist dicentang.
- **Sistem Gamifikasi Otomatis & Pop-up Afirmasi**
  - XP diatur otomatis oleh sistem dan hanya diberikan satu kali per tugas setelah pengguna menekan **"Sudah selesai"** pada dialog konfirmasi *"Tugas sudah selesai?"*.
  - **XP Dasar:** Rendah `10 XP`, Sedang `15 XP`, Tinggi `20 XP`.
  - **Bonus / Penalti Waktu:** `≥ 2 hari` sebelum deadline (`+10 XP`), `0–1 hari` sebelum deadline (`+5 XP`), terlambat (`50%` dari XP dasar).
  - **Level:** Kebutuhan XP untuk naik level mengikuti rumus `100 + (level - 1) × 50`.
  - **Streak Harian:** Bertambah `1` jika kemarin juga menyelesaikan tugas, atau dimulai/kembali ke `1`.
  - **Pop-up Reward:** Menampilkan jumlah XP yang diperoleh, progres level/streak, dan *word of affirmation*.
- **Dasbor Ringkasan**
  - **Deadline Terdekat:** Menampilkan daftar tugas mendesak (dapat menampilkan lebih dari 3 judul tugas mendesak).
  - **Tugas Selesai:** Dilengkapi progress bar rasio tugas selesai serta jumlah tugas selesai dalam 7 hari terakhir.
  - **Poin (7 Hari Terakhir):** Menampilkan total XP 7 hari terakhir dan estimasi sisa XP yang dibutuhkan untuk naik ke level berikutnya.
- **Responsif & Aksesibel**
  - Tata letak adaptif (3 kolom di desktop, 1 kolom di HP) dengan target sentuh tombol minimal `44px`, fokus keyboard terlihat, dukungan `prefers-reduced-motion`, dan rendering teks aman menggunakan `textContent`.

## Struktur Folder

```text
TaskQuest-Live/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── utils.js
│   ├── state.js
│   ├── gamification.js
│   ├── tasks.js
│   ├── dialogs.js
│   ├── ui.js
│   └── main.js
├── PENJELASAN.md
├── PRD TaskQuest Web-App Manajemen Tugas Kuliah Berbasis Gamifikasi.md
└── README.md
```

Penjelasan detail tiap modul dan fungsi tersedia pada [PENJELASAN.md](PENJELASAN.md).

## Cara Menjalankan Secara Lokal

1. **Buka langsung di browser:**
   Klik dua kali file `index.html` untuk membukanya di Chrome, Edge, atau Firefox.
2. **Atau via VS Code Live Server:**
   Buka folder proyek di VS Code, klik kanan `index.html`, lalu pilih **Open with Live Server**.

## Deploy ke GitHub Pages

1. Push seluruh file proyek (`index.html`, `css/`, `js/`, `PENJELASAN.md`, `README.md`) ke branch `main` pada repository GitHub.
2. Buka repository di GitHub → **Settings** → **Pages**.
3. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu beberapa saat hingga tautan GitHub Pages aktif.

## Penyimpanan Data

Seluruh data tugas, XP, streak, dan tanggal penyelesaian terakhir disimpan di browser menggunakan `localStorage` dengan kunci `taskQuestState`. Aplikasi tetap dapat berjalan dengan state memori sementara apabila browser menonaktifkan `localStorage`.
