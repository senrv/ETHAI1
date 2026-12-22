/* =====================================================================
   EthicAI Tracker — Interactive Ethics Tools
   1) Prompt Privacy Checker
   2) Source Cross-Check Log
   3) Generator Catatan Transparansi
   ===================================================================== */

window.ETHICAI_TOOLS = (function () {
  function escapeHtml(str = '') {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function formatToday() {
    return new Date().toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  function scanPromptText(text) {
    const findings = [];
    if (!text.trim()) return findings;

    if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text)) {
      findings.push('Terdeteksi pola alamat email');
    }
    if (/(\+62|62|0)8[1-9][0-9\s-]{6,11}/.test(text)) {
      findings.push('Terdeteksi pola nomor telepon / WhatsApp');
    }
    if (/\b\d{16}\b/.test(text)) {
      findings.push('Terdeteksi deretan 16 digit (mirip NIK)');
    }
    if (/\b(nim|nik|ktp|password|kata\s*sandi|pin|api[_\s-]?key|token|rahasia)\b/i.test(text)) {
      findings.push('Terdapat kata kunci data sensitif (NIM/NIK/password/token)');
    }
    if (/sk-[a-zA-Z0-9]{12,}/.test(text)) {
      findings.push('Terdeteksi pola API key');
    }
    return findings;
  }

  /* ---------------- 1. PROMPT PRIVACY CHECKER ---------------- */
  function openPrivacyChecker(app) {
    const html = `
      <p class="text-sm text-muted mb-2">
        Tempelkan draf prompt Anda untuk pemindaian lokal (tidak dikirim ke server mana pun) dan lengkapi centang mandiri sebelum memakai AI.
      </p>
      <div class="form-group">
        <label class="form-label" for="privacy-prompt-input">Draf Prompt yang Akan Dipakai</label>
        <textarea id="privacy-prompt-input" class="textarea" placeholder="Contoh: Bantu saya membuat outline diskusi tentang etika AI untuk mahasiswa tanpa menyebut nama atau NIM..."></textarea>
      </div>
      <div id="privacy-scan-result" class="status-banner safe">
        Siap memeriksa! Mulai ketik atau tempel draf prompt di atas.
      </div>
      <div class="stack mb-2" style="gap:0.55rem;">
        <label class="checklist-item">
          <input type="checkbox" class="priv-check" />
          <div class="checklist-text"><strong>Tanpa identitas pribadi</strong><span class="text-xs text-muted">Tidak memuat nama lengkap orang lain, NIM, NIK, atau alamat.</span></div>
        </label>
        <label class="checklist-item">
          <input type="checkbox" class="priv-check" />
          <div class="checklist-text"><strong>Tanpa kontak & akun</strong><span class="text-xs text-muted">Tidak memuat email, nomor HP/WA, password, atau API key.</span></div>
        </label>
        <label class="checklist-item">
          <input type="checkbox" class="priv-check" />
          <div class="checklist-text"><strong>Data riset sudah dianonimkan</strong><span class="text-xs text-muted">Tidak mengunggah data mentah responden atau dokumen rahasia kampus.</span></div>
        </label>
      </div>
      <div class="row-between mt-2">
        <span id="privacy-check-count" class="tag tag-mauve">0 / 3 centang mandiri</span>
        <button class="btn btn-primary" id="btn-save-privacy-check" type="button">Simpan Bukti Aman ke Vault</button>
      </div>
    `;

    app.openModal('Prompt Privacy Checker', 'Alat Etika AI • Privasi', html);

    const input = document.getElementById('privacy-prompt-input');
    const result = document.getElementById('privacy-scan-result');
    const countTag = document.getElementById('privacy-check-count');
    const checks = Array.from(document.querySelectorAll('.priv-check'));
    const saveBtn = document.getElementById('btn-save-privacy-check');

    function updateStatus() {
      const findings = scanPromptText(input.value);
      const checkedCount = checks.filter((c) => c.checked).length;
      countTag.textContent = `${checkedCount} / ${checks.length} centang mandiri`;
      countTag.className = `tag ${checkedCount === checks.length ? 'tag-success' : 'tag-mauve'}`;

      if (findings.length > 0) {
        result.className = 'status-banner danger';
        result.innerHTML = `<strong>Perlu Diperbaiki (${findings.length} temuan):</strong><br>${findings.map((f) => `• ${escapeHtml(f)}`).join('<br>')}`;
        return { status: 'Berisiko', score: Math.max(15, 60 - findings.length * 20), findings };
      }
      if (checkedCount < checks.length) {
        result.className = 'status-banner warn';
        result.innerHTML = '<strong>Belum lengkap:</strong> Tidak ada pola sensitif terdeteksi secara otomatis. Silakan lengkapi semua centang mandiri.';
        return { status: 'Perlu Cek', score: Math.round(50 + (checkedCount / checks.length) * 40), findings };
      }
      result.className = 'status-banner safe';
      result.innerHTML = '<strong>Prompt Aman!</strong> Nol data pribadi/sensitif terdeteksi dan semua centang mandiri terpenuhi.';
      return { status: 'Aman', score: 100, findings };
    }

    input.addEventListener('input', updateStatus);
    checks.forEach((c) => {
      c.addEventListener('change', () => {
        c.closest('.checklist-item').classList.toggle('checked', c.checked);
        updateStatus();
      });
    });

    saveBtn.addEventListener('click', () => {
      const { status, score } = updateStatus();
      const summary = input.value.trim()
        ? input.value.trim().slice(0, 120) + (input.value.trim().length > 120 ? '...' : '')
        : 'Pemeriksaan centang mandiri sebelum penggunaan AI';
      const today = formatToday();
      app.state.privacyChecks.unshift({
        id: 'pc-' + Date.now(),
        date: today,
        promptSummary: summary,
        status,
        score
      });
      if (status === 'Aman') {
        app.state.evidence.unshift({
          id: 'ev-' + Date.now(),
          title: `Prompt Aman — Hari ${app.state.currentDay}`,
          category: 'Prompt Aman',
          day: app.state.currentDay,
          note: `Status: ${status} (Skor ${score}%). Ringkasan: "${summary}"`,
          imageData: '',
          date: today
        });
      }
      app.persistAndRender();
      app.closeModal();
      app.toast(status === 'Aman'
        ? 'Prompt aman tercatat & disimpan ke Evidence Vault!'
        : `Catatan pemeriksaan disimpan (Status: ${status}).`);
    });
  }

  /* ---------------- 2. SOURCE CROSS-CHECK LOG ---------------- */
  function openCrossCheckLog(app) {
    const html = `
      <p class="text-sm text-muted mb-2">
        Catat satu klaim penting dari jawaban AI dan tautkan <strong>minimal 2 sumber primer terpercaya</strong> (jurnal, buku teks, regulasi, atau situs resmi).
      </p>
      <form id="crosscheck-form">
        <div class="form-group">
          <label class="form-label" for="cc-claim">Klaim / Fakta dari Jawaban AI *</label>
          <textarea id="cc-claim" class="textarea" required placeholder="Contoh: Menurut AI, tingkat literasi digital Indonesia meningkat menjadi ... pada tahun ..."></textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="cc-source1">Sumber Primer 1 (Judul / Tautan) *</label>
          <input id="cc-source1" class="input" required placeholder="Contoh: Jurnal Kominfo 2024 / https://..." />
        </div>
        <div class="form-group">
          <label class="form-label" for="cc-source2">Sumber Primer 2 (Judul / Tautan) *</label>
          <input id="cc-source2" class="input" required placeholder="Contoh: Laporan Resmi BPS / Buku Teks Bab 3" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="cc-verdict">Hasil Verifikasi</label>
            <select id="cc-verdict" class="select">
              <option value="Terverifikasi">Terverifikasi (Sesuai sumber)</option>
              <option value="Sebagian Akurat">Sebagian Akurat (Perlu koreksi)</option>
              <option value="Keliru / Halusinasi">Keliru / Halusinasi AI</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="cc-day">Untuk Hari ke-</label>
            <select id="cc-day" class="select">
              ${[1, 2, 3, 4, 5, 6, 7].map((d) => `<option value="${d}" ${d === app.state.currentDay ? 'selected' : ''}>Hari ${d}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="row-between mt-2">
          <span class="text-xs text-muted">Otomatis masuk ke Evidence Vault</span>
          <button class="btn btn-primary" type="submit">Simpan Cek Silang</button>
        </div>
      </form>
    `;

    app.openModal('Source Cross-Check Log', 'Alat Etika AI • Akurasi', html);

    document.getElementById('crosscheck-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const claim = document.getElementById('cc-claim').value.trim();
      const source1 = document.getElementById('cc-source1').value.trim();
      const source2 = document.getElementById('cc-source2').value.trim();
      const verdict = document.getElementById('cc-verdict').value;
      const day = Number(document.getElementById('cc-day').value);
      const today = formatToday();

      if (!claim || !source1 || !source2) {
        app.toast('Lengkapi klaim dan minimal 2 sumber primer terlebih dahulu.');
        return;
      }

      app.state.crossChecks.unshift({
        id: 'cc-' + Date.now(),
        date: today,
        claim,
        source1,
        source2,
        verdict
      });

      app.state.evidence.unshift({
        id: 'ev-' + Date.now(),
        title: `Cek Silang (${verdict}) — Hari ${day}`,
        category: 'Cek Silang Sumber',
        day,
        note: `Klaim: "${claim}"\nSumber 1: ${source1}\nSumber 2: ${source2}`,
        imageData: '',
        date: today
      });

      app.persistAndRender();
      app.closeModal();
      app.toast('Log cek silang tersimpan & ditambahkan ke Evidence Vault!');
    });
  }

  /* ---------------- 3. GENERATOR CATATAN TRANSPARANSI ---------------- */
  function openTransparencyGenerator(app) {
    const templates = window.ETHICAI_DATA.transparencyTemplates;
    const today = formatToday();
    const html = `
      <p class="text-sm text-muted mb-2">
        Buat kalimat deklarasi penggunaan AI yang jujur dan siap ditempelkan ke makalah, presentasi, atau laporan praktikum.
      </p>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="tr-style">Pilih Format Templat</label>
          <select id="tr-style" class="select">
            ${templates.map((t) => `<option value="${t.id}">${escapeHtml(t.label)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="tr-tool">Nama Alat AI</label>
          <input id="tr-tool" class="input" placeholder="Contoh: ChatGPT / Gemini / Claude" value="Asisten AI generatif" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="tr-course">Mata Kuliah / Nama Tugas</label>
        <input id="tr-course" class="input" placeholder="Contoh: Etika Profesi & TI — Makalah Minggu 4" />
      </div>
      <div class="form-group">
        <label class="form-label" for="tr-purpose">Peran / Tujuan Penggunaan AI</label>
        <input id="tr-purpose" class="input" value="brainstorming kerangka tulisan dan mengecek kejelasan bahasa" />
      </div>
      <div class="form-group">
        <label class="form-label" for="tr-verification">Bagaimana Anda Memverifikasi?</label>
        <input id="tr-verification" class="input" value="dicek silang dengan minimal 2 sumber primer dan ditulis ulang secara mandiri" />
      </div>
      <div class="form-group">
        <label class="form-label">Pratinjau Catatan Transparansi</label>
        <div id="tr-output" class="output-box"></div>
      </div>
      <div class="row-between mt-2">
        <button class="btn btn-secondary" id="btn-save-tr" type="button">Simpan ke Evidence Vault</button>
        <button class="btn btn-primary" id="btn-copy-tr" type="button">Salin Teks</button>
      </div>
    `;

    app.openModal('Generator Catatan Transparansi', 'Alat Etika AI • Transparansi', html);

    const styleEl = document.getElementById('tr-style');
    const toolEl = document.getElementById('tr-tool');
    const courseEl = document.getElementById('tr-course');
    const purposeEl = document.getElementById('tr-purpose');
    const verEl = document.getElementById('tr-verification');
    const outEl = document.getElementById('tr-output');

    function updatePreview() {
      const tpl = templates.find((t) => t.id === styleEl.value) || templates[0];
      const text = tpl.build({
        tool: toolEl.value.trim(),
        course: courseEl.value.trim(),
        purpose: purposeEl.value.trim(),
        verification: verEl.value.trim(),
        date: today
      });
      outEl.textContent = text;
      return text;
    }

    [styleEl, toolEl, courseEl, purposeEl, verEl].forEach((el) => {
      el.addEventListener('input', updatePreview);
      el.addEventListener('change', updatePreview);
    });
    updatePreview();

    document.getElementById('btn-copy-tr').addEventListener('click', async () => {
      const text = updatePreview();
      try {
        await navigator.clipboard.writeText(text);
        app.toast('Catatan transparansi berhasil disalin!');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(outEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        app.toast('Teks dipilih — tekan Ctrl+C untuk menyalin.');
      }
    });

    document.getElementById('btn-save-tr').addEventListener('click', () => {
      const text = updatePreview();
      const course = courseEl.value.trim() || 'Tugas Kuliah';
      app.state.transparencyLogs.unshift({
        id: 'tr-' + Date.now(),
        date: today,
        course,
        tool: toolEl.value.trim() || 'AI',
        text
      });
      app.state.evidence.unshift({
        id: 'ev-' + Date.now(),
        title: `Transparansi: ${course}`,
        category: 'Transparansi Tugas',
        day: app.state.currentDay,
        note: text,
        imageData: '',
        date: today
      });
      app.persistAndRender();
      app.closeModal();
      app.toast('Catatan transparansi disimpan ke Evidence Vault!');
    });
  }

  return {
    openPrivacyChecker,
    openCrossCheckLog,
    openTransparencyGenerator,
    escapeHtml
  };
})();
