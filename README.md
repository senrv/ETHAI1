# EthicAI Tracker (AI Ethics Companion)

**EthicAI Tracker** adalah aplikasi web/mobile pelacak tantangan 7 hari untuk membantu mahasiswa menggunakan AI secara etis, kritis, aman, jujur, dan ramah lingkungan berdasarkan prinsip **Global Citizenship Action Map (Etika AI)**.

Aplikasi ini berjalan sepenuhnya di sisi klien (*client-side*) menggunakan HTML, CSS, dan JavaScript murni tanpa dependensi eksternal maupun registrasi rumit — seluruh progres tersimpan otomatis di `localStorage` perangkat pengguna.

---

## ✨ Fitur Utama

### Halaman & Navigasi
- **Landing Page**: Pengantar singkat masalah etika penggunaan AI oleh mahasiswa, ringkasan alur program Hari 1–7, serta tombol **"Mulai Tantangan 7 Hari"** yang langsung mengarahkan ke pengisian Baseline atau Dashboard.
- **Beranda (Dashboard)**: Lingkaran progres target 7 hari, pengingat harian *AI Ethics*, peta cepat Hari 1–7, daftar bukti terbaru, dan **4 indikator keberhasilan otomatis**:
  1. Kelengkapan Checklist (Misi harian + 8 prinsip)
  2. Perlindungan Privasi
  3. Verifikasi Akurasi
  4. Transparansi Tugas
- **Baseline & Evaluasi**: Formulir kebiasaan awal sebelum Hari ke-1, formulir evaluasi Hari ke-7, tombol **"Muat Contoh Demo"**, serta grafik perbandingan (*Grouped Bar Chart* dan *Radar Chart* SVG).
- **Aksi 7 Hari & Checklist**: Misi harian bertahap dari Hari ke-1 hingga Hari ke-7 lengkap dengan **Checklist 8 Prinsip AI Ethics** (*Purpose & Impact*, *Accuracy & Bias*, *Privacy & Keamanan Data*, *Copyright & Transparency*, serta *Human Oversight & Eco*).
- **Bukti (Evidence Vault)**: Tempat mengunggah dan mengelola dokumentasi aksi (tangkapan layar dengan fitur *drag & drop* & kompresi otomatis), catatan cek silang sumber primer, keterangan transparansi tugas, dan catatan diskusi — lengkap dengan filter kategori, pencarian, dan pratinjau lightbox.
- **Refleksi & Partner**: Jurnal refleksi akhir, rencana perbaikan minggu berikutnya, serta catatan kolaborasi dan umpan balik dari *Teman Sekelas*, *Ketua Kelas*, *Dosen Pembimbing*, atau *Anggota Kelompok*.
- **Navigasi Kembali ke Halaman Depan**: Tombol **Halaman Depan** di *topbar* (desktop & mobile), tombol **Kembali ke Halaman Depan** di *sidebar footer* (desktop), serta logo aplikasi di *sidebar*.

### Alat Cepat Etika AI
- **Prompt Privacy Checker**: Pemindai lokal berbasis pola teks (mendeteksi email, nomor HP/WA, 16 digit mirip NIK, kata kunci sensitif seperti NIM/password/token, dan API key) disertai centang mandiri.
- **Source Cross-Check Log**: Formulir pencatatan klaim AI yang mewajibkan minimal 2 sumber primer terpercaya dan otomatis tersimpan ke *Evidence Vault*.
- **Generator Catatan Transparansi**: Pembuat kalimat deklarasi penggunaan AI dalam 3 format (*Formal Akademik*, *Ringkas / Footnote*, dan *Kolom Metodologi / Presentasi*) dengan tombol **Salin Teks** dan **Simpan ke Evidence Vault**.

---

## 🎨 Palet Warna (Twilight / Dark-Soft UI)

| Peran | Warna | Kode Hex |
| :--- | :--- | :--- |
| Latar Utama (Background) | Biru gelap malam | `#03122F` |
| Kartu / Panel & Navbar | Biru navy | `#19305C` |
| Kartu Sekunder / Panel | Ungu gelap | `#413B61` |
| Aksen Sekunder (Tag, Border, Highlight) | Ungu mauve lembut | `#AE7DAC` |
| Teks Utama & Kontainer Terang | Merah muda pucat / blush | `#F3DADF` |
| Aksen Utama (CTA, Progress Bar, Target) | Oranye peach / coral | `#F1916D` |

---

## 🗂️ Struktur Proyek

```text
ethicai-tracker/
├── index.html       # Struktur utama: Landing Page, App Shell, Sidebar, Mobile Nav, & Modal
├── manifest.json    # Manifest web app (nama, ikon/warna tema, tampilan standalone)
├── README.md        # Dokumentasi proyek
├── css/
│   └── styles.css   # Desain responsif & tema twilight dark-soft UI
└── js/
    ├── data.js      # 8 prinsip AI Ethics, 7 misi harian, metrik Baseline/Evaluasi, & templat transparansi
    ├── storage.js   # Persistensi localStorage, kompresi gambar canvas, reset, & data demo
    ├── charts.js    # Grafik SVG mandiri (Progress Ring, Bar Chart, & Radar Chart)
    ├── tools.js     # Prompt Privacy Checker, Source Cross-Check Log, & Generator Transparansi
    └── app.js       # Controller SPA, routing view, kalkulasi indikator, & event handler
```

---

## 🚀 Cara Menjalankan

Tidak perlu instalasi `npm` atau server backend.

1. Buka folder `ethicai-tracker`.
2. Klik dua kali file `index.html` atau buka melalui browser modern (Chrome, Edge, Firefox, Safari).
3. Klik **"Mulai Tantangan 7 Hari"** untuk mulai mengisi Baseline dan menjalankan misi harian.

> **Tips:** Jika ingin mencoba tampilan lengkap berisi grafik perbandingan, bukti di Vault, dan contoh refleksi secara instan, buka menu **Baseline & Evaluasi** lalu klik tombol **"Muat Contoh Demo"**.

---

## 💾 Penyimpanan Data & Privasi

- Semua data (Baseline, checklist, catatan, umpan balik partner, dan gambar bukti yang dikompres) disimpan secara lokal di browser pengguna menggunakan `localStorage` dengan kunci `ethicai_tracker_state_v1`.
- Tidak ada data pengguna atau isi prompt yang dikirim ke server eksternal.
- Untuk menghapus seluruh progres lokal, klik tombol **Reset Data Lokal** di bagian bawah *sidebar*.

---

## 📜 Lisensi & Kredit

Dikembangkan untuk mendukung praktik penggunaan AI yang bertanggung jawab di lingkungan mahasiswa, terinspirasi dari kerangka **Global Citizenship Action Map (Etika AI)**.
