/* =====================================================================
   EthicAI Tracker — LocalStorage Persistence & Image Compression
   ===================================================================== */

(function () {
  const STORAGE_KEY = 'ethicai_tracker_state_v1';

  function createDefaultState() {
    return {
      started: false,
      currentDay: 1,
      baseline: {
        completed: false,
        name: '',
        program: '',
        frequency: 'Harian (1–3x/hari)',
        dataHistory: 'Kadang-kadang',
        notes: '',
        scores: {
          privacy: 2,
          accuracy: 2,
          transparency: 1,
          oversight: 2,
          copyright: 2,
          eco: 2
        }
      },
      evaluation: {
        completed: false,
        notes: '',
        scores: {
          privacy: 4,
          accuracy: 4,
          transparency: 4,
          oversight: 4,
          copyright: 4,
          eco: 4
        }
      },
      checkedTasks: {},       // { 'd1-t1': true }
      checkedPrinciples: {},  // { 'purpose': true }
      privacyChecks: [],      // [{ id, date, promptSummary, status, score }]
      crossChecks: [],        // [{ id, date, claim, source1, source2, verdict }]
      transparencyLogs: [],   // [{ id, date, course, tool, text }]
      evidence: [],           // [{ id, title, category, day, note, imageData, date }]
      reflection: {
        finalJournal: '',
        nextWeekPlan: '',
        biggestLesson: ''
      },
      partners: []            // [{ id, name, role, feedback, date }]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        baseline: {
          ...base.baseline,
          ...(parsed.baseline || {}),
          scores: { ...base.baseline.scores, ...((parsed.baseline && parsed.baseline.scores) || {}) }
        },
        evaluation: {
          ...base.evaluation,
          ...(parsed.evaluation || {}),
          scores: { ...base.evaluation.scores, ...((parsed.evaluation && parsed.evaluation.scores) || {}) }
        },
        reflection: { ...base.reflection, ...(parsed.reflection || {}) }
      };
    } catch (err) {
      console.warn('Gagal membaca data lokal, menggunakan state default.', err);
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      console.warn('Penyimpanan lokal penuh atau gagal.', err);
      return false;
    }
  }

  function resetState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn(err);
    }
    return createDefaultState();
  }

  function compressImage(file, maxWidth = 960, quality = 0.72) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('File bukan gambar.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          try {
            resolve(canvas.toDataURL('image/jpeg', quality));
          } catch (err) {
            reject(err);
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getSampleDemoState() {
    const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    return {
      started: true,
      currentDay: 7,
      baseline: {
        completed: true,
        name: 'Mahasiswa Demo',
        program: 'Sistem Informasi',
        frequency: 'Harian (1–3x/hari)',
        dataHistory: 'Kadang-kadang pernah menempelkan nama/NIM',
        notes: 'Awalnya sering memakai AI tanpa cek silang sumber primer dan belum terbiasa menambahkan catatan transparansi.',
        scores: { privacy: 2, accuracy: 2, transparency: 1, oversight: 2, copyright: 2, eco: 2 }
      },
      evaluation: {
        completed: true,
        notes: 'Setelah 7 hari, kebiasaan cek privasi dan verifikasi minimal 2 sumber primer terasa jauh lebih mudah dan membuat tugas lebih meyakinkan.',
        scores: { privacy: 5, accuracy: 4, transparency: 5, oversight: 4, copyright: 4, eco: 4 }
      },
      checkedTasks: {
        'd1-t1': true, 'd1-t2': true, 'd1-t3': true,
        'd2-t1': true, 'd2-t2': true,
        'd3-t1': true, 'd3-t2': true, 'd3-t3': true,
        'd4-t1': true, 'd4-t2': true,
        'd5-t1': true, 'd5-t2': true, 'd5-t3': true,
        'd6-t1': true, 'd6-t2': true,
        'd7-t1': true
      },
      checkedPrinciples: {
        purpose: true, accuracy: true, bias: true, privacy: true,
        security: true, copyright: true, transparency: true
      },
      privacyChecks: [
        { id: 'pc-demo-1', date: today, promptSummary: 'Ringkas artikel etika AI tanpa nama/NIM...', status: 'Aman', score: 100 }
      ],
      crossChecks: [
        {
          id: 'cc-demo-1',
          date: today,
          claim: 'UNESCO merekomendasikan pendekatan human-centered pada AI di pendidikan tinggi.',
          source1: 'UNESCO Guidance for Generative AI in Education and Research (2023)',
          source2: 'Situs resmi unesco.org/en/digital-education',
          verdict: 'Terverifikasi'
        }
      ],
      transparencyLogs: [
        {
          id: 'tr-demo-1',
          date: today,
          course: 'Etika Profesi & TI',
          tool: 'Asisten AI',
          text: 'Catatan Transparansi: Alat AI digunakan untuk membantu brainstorming struktur makalah. Seluruh argumen telah diverifikasi dengan sumber primer.'
        }
      ],
      evidence: [
        {
          id: 'ev-demo-1',
          title: 'Hasil Cek Privasi Prompt Hari 1',
          category: 'Prompt Aman',
          day: 1,
          note: 'Prompt sudah dianonimkan, status Aman (0 data sensitif terdeteksi).',
          imageData: '',
          date: today
        },
        {
          id: 'ev-demo-2',
          title: 'Verifikasi Klaim UNESCO (2 Sumber Primer)',
          category: 'Cek Silang Sumber',
          day: 3,
          note: 'Mencocokkan klaim AI ke dokumen UNESCO 2023 dan laman resmi unesco.org.',
          imageData: '',
          date: today
        },
        {
          id: 'ev-demo-3',
          title: 'Footnote Transparansi Makalah Etika TI',
          category: 'Transparansi Tugas',
          day: 5,
          note: 'Berhasil menempelkan keterangan jujur penggunaan AI di bagian akhir makalah.',
          imageData: '',
          date: today
        }
      ],
      reflection: {
        biggestLesson: 'Kualitas tugas justru lebih baik ketika AI dipakai untuk brainstorming dan diakhiri cek silang manusia.',
        finalJournal: 'Selama 7 hari ini saya menyadari betapa seringnya kita terburu-buru mengandalkan AI. Dengan Prompt Privacy Checker dan Source Cross-Check Log, saya lebih percaya diri bahwa tugas saya aman, akurat, dan jujur.',
        nextWeekPlan: 'Membuat templat catatan transparansi di setiap folder mata kuliah dan rutin menguji 1 klaim AI dengan jurnal ilmiah.'
      },
      partners: [
        {
          id: 'pt-demo-1',
          name: 'Rani Putri',
          role: 'Ketua Kelas',
          feedback: 'Ide menempelkan catatan transparansi di footnote sangat membantu menyamakan standar etika AI di kelas.',
          date: today
        }
      ]
    };
  }

  window.ETHICAI_STORAGE = {
    loadState,
    saveState,
    resetState,
    createDefaultState,
    compressImage,
    getSampleDemoState
  };
})();
