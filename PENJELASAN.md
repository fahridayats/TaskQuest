# Penjelasan Struktur dan Fungsi TaskQuest

Dokumen ini menjelaskan struktur kode, model data, dan tanggung jawab masing-masing modul JavaScript pada prototipe **TaskQuest**.

## 1. Struktur Folder

- `index.html` — Halaman utama SPA, memuat header gamifikasi, dasbor ringkasan, papan tiga kolom (`To Do`, `Doing`, `Done`), dialog tambah/ubah tugas (dengan checklist), dialog konfirmasi, pop-up reward & afirmasi, dan kontainer notifikasi.
- `css/style.css` — Gaya antarmuka responsif dengan palet warna: Purple (`#7C3AED`) untuk tombol utama, Indigo (`#4F46E5`) untuk navigasi aktif, Light Gray (`#F3F4F6`) untuk latar, White (`#FFFFFF`) untuk kartu, Slate (`#475569`) untuk To Do, Blue (`#2563EB`) untuk Doing, Green (`#16A34A`) untuk Done, Amber (`#F59E0B`) untuk XP/Reward, dan Soft Red (`#F87171` / `#FEF2F2`) untuk status mendesak; dilengkapi chart progres tugas selesai, target sentuh minimal `44px`, fokus keyboard `:focus-visible`, dan dukungan `prefers-reduced-motion`.
- `js/utils.js` — Fungsi pembantu tanggal lokal (`YYYY-MM-DD`), validasi tanggal kalender, selisih hari, pemformatan tanggal Indonesia, dan generator ID unik.
- `js/state.js` — Pengelolaan state aplikasi dan persistensi `localStorage` dengan kunci `taskQuestState`, versi skema, sanitasi tugas beserta checklist, dan fallback aman.
- `js/gamification.js` — Pengaturan XP otomatis oleh sistem berdasarkan prioritas dan ketepatan waktu, perhitungan level, estimasi XP menuju level berikutnya, streak harian, serta kumpulan *word of affirmation*.
- `js/tasks.js` — Operasi CRUD tugas, pengelolaan checklist per tugas, perpindahan status (`todo`/`doing`), pengurutan tugas, dan perhitungan ringkasan dasbor.
- `js/dialogs.js` — Pengelolaan dialog form tambah/ubah tugas beserta input checklist, dialog konfirmasi, dan pop-up reward dengan *word of affirmation*.
- `js/ui.js` — Rendering DOM secara aman menggunakan `textContent` untuk mencegah injeksi HTML, kartu tugas (tanpa tombol ubah/hapus/kerjakan lagi saat selesai), daftar deadline mendesak, chart tugas selesai, estimasi XP level berikutnya, serta notifikasi toast.
- `js/main.js` — Inisialisasi aplikasi saat `DOMContentLoaded` dan penghubung event pengguna ke modul terkait.

## 2. Model Data (`localStorage`: `taskQuestState`)

```json
{
  "version": 1,
  "tasks": [
    {
      "id": "uuid-atau-id-unik",
      "title": "Nama tugas",
      "deadline": "2026-12-05",
      "priority": "low | medium | high",
      "status": "todo | doing | done",
      "checklist": [
        {
          "id": "id-item",
          "text": "Langkah persiapan",
          "done": false
        }
      ],
      "xpGiven": false,
      "xpEarned": 0,
      "doneAt": null
    }
  ],
  "xp": 0,
  "streak": 0,
  "lastDoneDate": null
}
```

## 3. Ringkasan Fungsi per Modul

### `js/utils.js` (`TaskQuest.utils`)
- `toLocalDateString(date)` — Mengubah `Date` menjadi `YYYY-MM-DD` berdasarkan waktu lokal browser.
- `getTodayDateString()` — Mengembalikan tanggal lokal hari ini (`YYYY-MM-DD`).
- `isValidDateString(dateStr)` — Memastikan format `YYYY-MM-DD` dan validitas tanggal pada kalender.
- `addDaysToDateString(dateStr, days)` — Menambah atau mengurangi jumlah hari pada tanggal lokal.
- `getDaysDifference(fromDateStr, toDateStr)` — Menghitung selisih hari antar dua tanggal kalender lokal.
- `formatDeadlineDisplay(dateStr)` — Memformat tanggal menjadi tampilan ringkas (contoh: `4 Des 2026`).
- `getDeadlineStatus(dateStr, todayStr)` — Menghasilkan label status (`Terlambat X hari`, `Hari ini`, `Besok`, `X hari lagi`) beserta penanda mendesak (`isUrgent`).
- `generateId()` — Membuat ID unik untuk tugas dan item checklist.

### `js/state.js` (`TaskQuest.state`)
- `createDefaultState()` — Mengembalikan state awal kosong dengan `version: 1`.
- `loadState()` — Memuat data dari `localStorage` (`taskQuestState`), melakukan sanitasi tugas & checklist, dan fallback aman ke memori bila `localStorage` tidak tersedia.
- `saveState(nextState)` — Memvalidasi dan menyimpan state ke `localStorage`.
- `getState()` / `isStorageAvailable()` — Mengambil state aktif dan status ketersediaan `localStorage`.

### `js/gamification.js` (`TaskQuest.gamification`)
- `calculateTaskReward(priority, deadlineStr, referenceDateStr)` — Menghitung XP otomatis oleh sistem: dasar (`low`: 10, `medium`: 15, `high`: 20) ditambah bonus waktu (`>= 2 hari`: +10 XP, `0–1 hari`: +5 XP) atau penalti terlambat (50% XP dasar, dibulatkan dengan `Math.round`).
- `getXpForNextLevel(level)` — Menghitung kebutuhan XP untuk naik dari `level` saat ini: `100 + (level - 1) * 50`.
- `getLevelInfo(totalXp)` — Menghitung level saat ini, sisa XP level berjalan, `xpNeededToNext` (estimasi XP yang masih dibutuhkan untuk naik level), dan persentase progres bar XP.
- `getEffectiveStreak(streak, lastDoneDate, todayStr)` — Menampilkan streak aktif jika penyelesaian terakhir terjadi hari ini atau kemarin.
- `computeNextStreak(currentStreak, lastDoneDate, todayStr)` — Memperbarui streak saat tugas diselesaikan.
- `getWordOfAffirmation(leveledUp, taskTitle)` — Memilih kalimat afirmasi positif untuk pop-up reward.
- `applyTaskCompletionReward(state, taskId, nowDate)` — Menandai tugas selesai dan memberikan poin oleh sistem satu kali per tugas setelah konfirmasi.

### `js/tasks.js` (`TaskQuest.tasks`)
- `addTask(input)`, `updateTask(taskId, updates)`, `deleteTask(taskId)` — Operasi CRUD tugas beserta daftar checklist.
- `moveTaskStatus(taskId, nextStatus)` — Memindahkan tugas antara `todo` dan `doing`.
- `toggleChecklistItem(taskId, itemId)` — Mengubah status centang item checklist pada tugas aktif.
- `getIncompleteChecklistCount(task)` — Menghitung sisa item checklist yang belum dicentang sebelum konfirmasi tugas selesai.
- `completeTask(taskId)` — Memproses penyelesaian tugas melalui `applyTaskCompletionReward` dan menyimpan state.
- `getTasksGroupedByStatus()` — Mengelompokkan tugas ke `todo`, `doing`, `done` dan mengurutkannya.
- `getDashboardSummary()` — Menghasilkan seluruh tugas mendesak (termasuk lebih dari 3 judul), rasio & persentase progres tugas selesai, serta jumlah tugas selesai dan poin 7 hari terakhir.

### `js/dialogs.js` (`TaskQuest.dialogs`)
- `openAddTaskDialog()` / `openEditTaskDialog(task)` — Membuka dialog form tugas dengan pengelolaan daftar checklist dinamis dan validasi input.
- `openConfirmDialog(options)` — Membuka dialog konfirmasi untuk menyelesaikan atau menghapus tugas.
- `openRewardDialog(result)` — Membuka pop-up reward berisi perolehan XP, status level/streak, dan *word of affirmation*.

### `js/ui.js` (`TaskQuest.ui`)
- `renderAll()` — Memperbarui header, dasbor ringkasan (daftar deadline mendesak, chart progres tugas selesai, poin 7 hari & estimasi XP naik level), onboarding, dan papan tugas.
- `showToast(options)` — Menampilkan notifikasi status dengan `aria-live="polite"`.

### `js/main.js`
- `bootstrap()` — Memuat state, menginisialisasi UI serta dialog, memasang event listener tombol dan delegasi aksi papan (termasuk centang checklist dan validasi checklist sebelum konfirmasi selesai).
