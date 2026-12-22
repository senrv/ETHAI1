/* =====================================================================
   EthicAI Tracker — Structured Data (Global Citizenship Action Map)
   ===================================================================== */

window.ETHICAI_DATA = {
  // 8 Prinsip AI Ethics berdasarkan Global Citizenship Action Map
  principles: [
    {
      id: 'purpose',
      group: 'Purpose & Impact',
      title: 'Tujuan & Dampak Positif',
      desc: 'Menggunakan AI sebagai alat bantu belajar yang memperkuat pemikiran sendiri, bukan menggantikan proses belajar.'
    },
    {
      id: 'accuracy',
      group: 'Accuracy & Bias',
      title: 'Akurasi & Cek Silang Fakta',
      desc: 'Memverifikasi setiap klaim, angka, dan referensi dari AI dengan minimal 2 sumber primer terpercaya.'
    },
    {
      id: 'bias',
      group: 'Accuracy & Bias',
      title: 'Keadilan & Mitigasi Bias',
      desc: 'Mengenali potensi bias budaya, gender, atau bahasa pada keluaran AI sebelum mengutipnya.'
    },
    {
      id: 'privacy',
      group: 'Privacy & Keamanan Data',
      title: 'Privasi & Nol Data Pribadi',
      desc: 'Tidak mengunggah NIM, NIK, nomor telepon, email, data responden, atau informasi sensitif ke prompt AI.'
    },
    {
      id: 'security',
      group: 'Privacy & Keamanan Data',
      title: 'Keamanan Akun & Tautan',
      desc: 'Menghindari unggah kata sandi, API key, atau dokumen rahasia kampus ke layanan AI publik.'
    },
    {
      id: 'copyright',
      group: 'Copyright & Transparency',
      title: 'Hak Cipta & Kejujuran Akademik',
      desc: 'Tidak menyalin mentah karya AI sebagai karya orisinal dan tetap menghargai hak cipta penulis asli.'
    },
    {
      id: 'transparency',
      group: 'Copyright & Transparency',
      title: 'Transparansi Penggunaan AI',
      desc: 'Mencantumkan keterangan jujur mengenai alat AI yang dipakai dan peran AI pada draf tugas kuliah.'
    },
    {
      id: 'oversight',
      group: 'Human Oversight & Eco',
      title: 'Kendali Manusia & Ramah Lingkungan',
      desc: 'Menyunting hasil secara kritis dan menulis prompt yang ringkas/efisien untuk menghemat energi komputasi.'
    }
  ],

  // 6 Metrik Baseline vs Evaluasi Hari ke-7
  metrics: [
    {
      id: 'privacy',
      label: 'Privasi & Keamanan Data',
      short: 'Privasi',
      desc: 'Seberapa konsisten Anda menyaring data pribadi/sensitif sebelum mengetik prompt AI.',
      low: 'Sering unggah data mentah',
      high: 'Selalu 0 data sensitif'
    },
    {
      id: 'accuracy',
      label: 'Verifikasi Fakta (Sumber Primer)',
      short: 'Verifikasi',
      desc: 'Kebiasaan mengecek ulang jawaban AI ke jurnal, buku, atau situs resmi.',
      low: 'Langsung percaya AI',
      high: 'Selalu cek ≥2 sumber'
    },
    {
      id: 'transparency',
      label: 'Transparansi Penggunaan AI',
      short: 'Transparansi',
      desc: 'Keterbukaan mencantumkan catatan penggunaan AI di tugas atau diskusi kelas.',
      low: 'Tidak pernah dicantumkan',
      high: 'Selalu jujur & jelas'
    },
    {
      id: 'oversight',
      label: 'Kendali Kritis Manusia',
      short: 'Kritis',
      desc: 'Menulis ulang dengan suara sendiri dan mengkritisi logika/bias keluaran AI.',
      low: 'Copy-paste mentah',
      high: 'Selalu kurasi & sunting'
    },
    {
      id: 'copyright',
      label: 'Integritas & Hak Cipta',
      short: 'Hak Cipta',
      desc: 'Menghormati sumber asli dan aturan akademik dosen saat memakai bantuan AI.',
      low: 'Tidak memperhatikan',
      high: 'Sangat patuh & atribusi'
    },
    {
      id: 'eco',
      label: 'Efisiensi Prompt & Ramah Lingkungan',
      short: 'Eco-AI',
      desc: 'Menggunakan AI seperlunya dengan prompt terstruktur agar tidak boros iterasi & energi.',
      low: 'Coba-coba tanpa arah',
      high: 'Sangat ringkas & terukur'
    }
  ],

  // Misi Harian Hari ke-1 hingga Hari ke-7
  missions: [
    {
      day: 1,
      title: 'Audit Privasi & Prompt Aman',
      principle: 'Privacy & Keamanan Data',
      summary: 'Kenali kebiasaan awal Anda dan praktikkan nol data pribadi saat berinteraksi dengan AI.',
      evidenceHint: 'Unggah tangkapan layar hasil Prompt Privacy Checker yang berstatus Aman.',
      reflectionPrompt: 'Data sensitif apa yang paling sering tanpa sadar hampir saya bagikan ke AI?',
      tasks: [
        { id: 'd1-t1', text: 'Selesaikan pengisian data Baseline awal sebelum memakai AI hari ini.', tag: 'Baseline', metric: 'privacy' },
        { id: 'd1-t2', text: 'Gunakan Prompt Privacy Checker untuk memeriksa minimal 1 prompt tugas.', tag: 'Privacy', metric: 'privacy' },
        { id: 'd1-t3', text: 'Anonimkan nama orang, NIM, atau nama instansi pada draf teks sebelum diunggah.', tag: 'Security', metric: 'privacy' }
      ]
    },
    {
      day: 2,
      title: 'Tujuan Belajar & Prompt Efisien',
      principle: 'Purpose & Eco-Awareness',
      summary: 'Gunakan AI sebagai teman diskusi kritis dengan prompt jelas dan hemat energi komputasi.',
      evidenceHint: 'Unggah tangkapan layar prompt terstruktur (tujuan, konteks, batasan).',
      reflectionPrompt: 'Apakah prompt yang lebih jelas mengurangi jumlah percobaan ulang ke AI?',
      tasks: [
        { id: 'd2-t1', text: 'Tulis tujuan belajar dulu sebelum membuka alat AI (brainstorming, bukan joki).', tag: 'Purpose', metric: 'oversight' },
        { id: 'd2-t2', text: 'Rancang 1 prompt lengkap agar cukup 1–2 iterasi (hemat energi server).', tag: 'Eco-AI', metric: 'eco' },
        { id: 'd2-t3', text: 'Hapus pertanyaan tidak perlu & hindari memakai AI untuk hitung sederhana.', tag: 'Eco-AI', metric: 'eco' }
      ]
    },
    {
      day: 3,
      title: 'Cek Silang Fakta & Sumber Primer',
      principle: 'Accuracy & Fact-Check',
      summary: 'Uji keandalan klaim AI dengan mencocokkannya ke minimal 2 sumber primer terpercaya.',
      evidenceHint: 'Simpan 1 entri Source Cross-Check Log berisi minimal 2 tautan/judul sumber primer.',
      reflectionPrompt: 'Adakah fakta, tahun, atau referensi buatan AI yang ternyata kurang akurat?',
      tasks: [
        { id: 'd3-t1', text: 'Catat 1 klaim atau data penting dari jawaban AI di Source Cross-Check Log.', tag: 'Accuracy', metric: 'accuracy' },
        { id: 'd3-t2', text: 'Tautkan minimal 2 sumber primer (jurnal, buku teks, atau situs resmi).', tag: 'Accuracy', metric: 'accuracy' },
        { id: 'd3-t3', text: 'Perbaiki kalimat di catatan kuliah berdasarkan sumber yang paling valid.', tag: 'Oversight', metric: 'accuracy' }
      ]
    },
    {
      day: 4,
      title: 'Deteksi Bias & Sudut Pandang',
      principle: 'Bias & Fairness',
      summary: 'Latih kepekaan kritis untuk menemukan asumsi sepihak, stereotip, atau bias konteks lokal.',
      evidenceHint: 'Unggah catatan singkat tentang bias yang ditemukan dan perspektif tandingannya.',
      reflectionPrompt: 'Apakah jawaban AI sudah mewakili konteks Indonesia/lokal secara adil?',
      tasks: [
        { id: 'd4-t1', text: 'Minta AI memberi 2 sudut pandang berbeda atas sebuah topik kuliah.', tag: 'Bias', metric: 'oversight' },
        { id: 'd4-t2', text: 'Periksa apakah ada bahasa stereotip atau rujukan yang hanya Barat-sentris.', tag: 'Fairness', metric: 'oversight' },
        { id: 'd4-t3', text: 'Tambahkan minimal 1 contoh atau perspektif lokal versi pemikiran Anda sendiri.', tag: 'Human', metric: 'oversight' }
      ]
    },
    {
      day: 5,
      title: 'Hak Cipta & Transparansi Tugas',
      principle: 'Copyright & Transparency',
      summary: 'Buat deklarasi penggunaan AI yang jujur dan siap ditempelkan ke draf tugas kuliah.',
      evidenceHint: 'Simpan contoh catatan transparansi dari Generator Catatan Transparansi ke Vault.',
      reflectionPrompt: 'Bagaimana perasaan saya ketika jujur mencantumkan bantuan AI di tugas?',
      tasks: [
        { id: 'd5-t1', text: 'Gunakan Generator Catatan Transparansi untuk membuat kalimat deklarasi jujur.', tag: 'Transparency', metric: 'transparency' },
        { id: 'd5-t2', text: 'Cantumkan atribusi sumber asli (bukan AI) untuk kutipan teori atau data.', tag: 'Copyright', metric: 'copyright' },
        { id: 'd5-t3', text: 'Tempelkan catatan transparansi di bagian akhir atau footnote draf tugas Anda.', tag: 'Transparency', metric: 'transparency' }
      ]
    },
    {
      day: 6,
      title: 'Kendali Manusia & Diskusi Partner',
      principle: 'Human Oversight & Kolaborasi',
      summary: 'Diskusikan praktik etis penggunaan AI dengan teman sekelas, ketua kelas, atau dosen.',
      evidenceHint: 'Unggah catatan diskusi atau tulis umpan balik di menu Refleksi & Partner.',
      reflectionPrompt: 'Saran terbaik apa yang saya terima dari teman atau dosen mengenai etika AI?',
      tasks: [
        { id: 'd6-t1', text: 'Sunting ulang 1 paragraf hasil brainstorming AI dengan gaya bahasa Anda sendiri.', tag: 'Oversight', metric: 'oversight' },
        { id: 'd6-t2', text: 'Bagikan 1 tips prompt aman/transparan kepada teman sekelas atau grup studi.', tag: 'Kolaborasi', metric: 'transparency' },
        { id: 'd6-t3', text: 'Catat umpan balik partner/dosen di tab Refleksi & Partner.', tag: 'Feedback', metric: 'transparency' }
      ]
    },
    {
      day: 7,
      title: 'Evaluasi Akhir & Komitmen Lanjutan',
      principle: 'Global Citizenship Reflection',
      summary: 'Bandingkan skor Baseline vs Hari ke-7, tinjau seluruh bukti, dan tulis rencana minggu depan.',
      evidenceHint: 'Pastikan grafik perbandingan terisi dan jurnal refleksi akhir telah tersimpan.',
      reflectionPrompt: 'Perubahan kebiasaan apa yang paling terasa setelah 7 hari ini?',
      tasks: [
        { id: 'd7-t1', text: 'Isi penilaian Evaluasi Hari ke-7 di menu Baseline & Evaluasi.', tag: 'Evaluasi', metric: 'oversight' },
        { id: 'd7-t2', text: 'Pastikan minimal 3 bukti terdokumentasi rapi di Evidence Vault.', tag: 'Vault', metric: 'accuracy' },
        { id: 'd7-t3', text: 'Tulis jurnal refleksi akhir dan strategi perbaikan untuk minggu berikutnya.', tag: 'Refleksi', metric: 'eco' }
      ]
    }
  ],

  reminders: [
    'AI adalah asisten berpikir, bukan pengganti nalar kritis Anda.',
    'Cek privasi dulu sebelum klik kirim: nol NIM, nol email, nol data pribadi.',
    'Satu klaim AI belum valid sebelum dicek silang dengan minimal 2 sumber primer.',
    'Transparansi kecil di footnote jauh lebih berharga daripada menyembunyikan bantuan AI.',
    'Prompt yang ringkas dan jelas bukan hanya hemat waktu, tetapi juga ramah lingkungan.',
    'Pertanyakan setiap jawaban: apakah ada bias, asumsi tersembunyi, atau data usang?'
  ],

  evidenceCategories: [
    'Prompt Aman',
    'Cek Silang Sumber',
    'Transparansi Tugas',
    'Catatan Diskusi',
    'Lainnya'
  ],

  transparencyTemplates: [
    {
      id: 'akademik',
      label: 'Formal Akademik (Akhir Tugas / Makalah)',
      build: ({ tool, course, purpose, verification, date }) =>
        `Catatan Transparansi Penggunaan AI\nDalam penyusunan tugas mata kuliah ${course || '[Nama Mata Kuliah]'} (${date}), penulis menggunakan ${tool || '[Nama Alat AI]'} secara terbatas untuk ${purpose || 'membantu brainstorming ide dan merapikan struktur kalimat'}. Seluruh fakta, argumen, kutipan, dan kesimpulan telah ${verification || 'diverifikasi secara mandiri dengan sumber primer serta disunting ulang menggunakan pemahaman pribadi penulis'}. Penulis bertanggung jawab penuh atas keakuratan dan integritas isi karya ini.`
    },
    {
      id: 'footnote',
      label: 'Ringkas / Footnote',
      build: ({ tool, course, purpose, verification }) =>
        `*Keterangan AI: Alat bantu ${tool || '[Nama Alat AI]'} digunakan untuk ${purpose || 'eksplorasi awal ide'} pada tugas ${course || 'ini'}. Seluruh isi telah ${verification || 'dicek silang dengan sumber primer dan ditulis ulang secara mandiri'}.`
    },
    {
      id: 'metodologi',
      label: 'Kolom Metodologi / Presentasi',
      build: ({ tool, course, purpose, verification, date }) =>
        `Pengungkapan Alat Digital (${date}) — ${course || 'Tugas Kuliah'}\n• Alat AI: ${tool || '[Nama Alat AI]'}\n• Peran AI: ${purpose || 'Membuat kerangka diskusi dan umpan balik kejelasan bahasa'}\n• Verifikasi Manusia: ${verification || 'Pengecekan fakta dengan minimal 2 jurnal/buku teks dan revisi mandiri'}\n• Komitmen Privasi: Tidak ada data pribadi atau sensitif yang dimasukkan ke dalam prompt.`
    }
  ]
};
