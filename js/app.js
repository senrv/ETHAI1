/* =====================================================================
   EthicAI Tracker — Main Application Controller (SPA)
   ===================================================================== */

(function () {
  const DATA = window.ETHICAI_DATA;
  const STORAGE = window.ETHICAI_STORAGE;
  const CHARTS = window.ETHICAI_CHARTS;
  const TOOLS = window.ETHICAI_TOOLS;
  const esc = TOOLS.escapeHtml;

  const VIEW_META = {
    dashboard: { title: 'Beranda', subtitle: 'Ringkasan progres tantangan 7 hari & indikator etika AI Anda' },
    baseline: { title: 'Baseline & Evaluasi', subtitle: 'Catat kebiasaan awal sebelum Hari ke-1 dan bandingkan di Hari ke-7' },
    missions: { title: 'Aksi 7 Hari & Checklist', subtitle: 'Misi harian bertahap beserta 8 prinsip AI Ethics' },
    vault: { title: 'Bukti (Evidence Vault)', subtitle: 'Dokumentasi prompt aman, cek silang sumber, transparansi, dan diskusi' },
    reflection: { title: 'Refleksi & Partner', subtitle: 'Jurnal refleksi akhir dan catatan kolaborasi bersama teman atau dosen' }
  };

  const app = {
    state: STORAGE.loadState(),
    activeView: 'dashboard',
    baselineTab: 'baseline', // 'baseline' | 'evaluation' | 'compare'
    selectedDay: 1,
    vaultFilter: 'Semua',
    vaultSearch: '',
    reminderIdx: 0,
    pendingImageData: '',

    init() {
      this.selectedDay = this.state.currentDay || 1;
      this.renderLandingTimeline();
      this.bindGlobalEvents();
      this.updateLandingButtons();
      this.updateProgressChrome();
    },

    persistAndRender() {
      const ok = STORAGE.saveState(this.state);
      if (!ok) {
        this.toast('Penyimpanan lokal penuh. Coba hapus beberapa foto bukti yang besar.');
      }
      this.updateLandingButtons();
      this.updateProgressChrome();
      this.renderActiveView();
    },

    computeMetrics() {
      const allTasks = DATA.missions.flatMap((m) => m.tasks);
      const checkedTaskCount = allTasks.filter((t) => this.state.checkedTasks[t.id]).length;
      const checkedPrincipleCount = DATA.principles.filter((p) => this.state.checkedPrinciples[p.id]).length;
      const totalChecklist = allTasks.length + DATA.principles.length;
      const checklistPct = Math.round(((checkedTaskCount + checkedPrincipleCount) / totalChecklist) * 100);

      // Privacy indicator: privacy tasks + privacy checks + baseline/eval bonus
      const privacyTasks = allTasks.filter((t) => t.metric === 'privacy');
      const privacyTasksDone = privacyTasks.filter((t) => this.state.checkedTasks[t.id]).length;
      const safeChecks = this.state.privacyChecks.filter((p) => p.status === 'Aman').length;
      const privacyPct = Math.min(100, Math.round(
        (privacyTasksDone / Math.max(1, privacyTasks.length)) * 65 +
        Math.min(1, safeChecks) * 35
      ));

      // Accuracy indicator: accuracy tasks + cross-checks (>=2 sources)
      const accTasks = allTasks.filter((t) => t.metric === 'accuracy');
      const accTasksDone = accTasks.filter((t) => this.state.checkedTasks[t.id]).length;
      const crossCount = this.state.crossChecks.length;
      const accuracyPct = Math.min(100, Math.round(
        (accTasksDone / Math.max(1, accTasks.length)) * 55 +
        Math.min(1, crossCount) * 45
      ));

      // Transparency indicator: transparency tasks + saved transparency logs
      const trTasks = allTasks.filter((t) => t.metric === 'transparency' || t.metric === 'copyright');
      const trTasksDone = trTasks.filter((t) => this.state.checkedTasks[t.id]).length;
      const trLogs = this.state.transparencyLogs.length;
      const transparencyPct = Math.min(100, Math.round(
        (trTasksDone / Math.max(1, trTasks.length)) * 60 +
        Math.min(1, trLogs) * 40
      ));

      // Overall weighted target
      const baselineBonus = this.state.baseline.completed ? 10 : 0;
      const evalBonus = this.state.evaluation.completed ? 10 : 0;
      const evidenceBonus = Math.min(10, this.state.evidence.length * 3.34);
      const overallPct = Math.min(100, Math.round(
        checklistPct * 0.7 + baselineBonus + evalBonus + evidenceBonus
      ));

      // Completed days count
      const completedDays = DATA.missions.filter((m) =>
        m.tasks.every((t) => this.state.checkedTasks[t.id])
      ).length;

      return {
        checkedTaskCount,
        totalTasks: allTasks.length,
        checkedPrincipleCount,
        totalPrinciples: DATA.principles.length,
        checklistPct,
        privacyPct,
        accuracyPct,
        transparencyPct,
        overallPct,
        completedDays
      };
    },

    updateLandingButtons() {
      const hasProgress = this.state.started || this.state.baseline.completed || Object.keys(this.state.checkedTasks).length > 0;
      const continueBtn = document.getElementById('btn-continue-challenge');
      if (continueBtn) continueBtn.hidden = !hasProgress;
    },

    updateProgressChrome() {
      const m = this.computeMetrics();
      const sidePct = document.getElementById('sidebar-pct');
      const sideBar = document.getElementById('sidebar-bar');
      const dayBadge = document.getElementById('topbar-day-badge');
      if (sidePct) sidePct.textContent = `${m.overallPct}%`;
      if (sideBar) sideBar.style.width = `${m.overallPct}%`;
      if (dayBadge) dayBadge.textContent = `Hari ${this.state.currentDay} / 7`;
    },

    enterApp(initialView) {
      this.state.started = true;
      STORAGE.saveState(this.state);
      document.getElementById('landing-view').hidden = true;
      document.getElementById('app-shell').hidden = false;
      this.navigate(initialView || (this.state.baseline.completed ? 'dashboard' : 'baseline'));
      window.scrollTo({ top: 0, behavior: 'instant' });
    },

    goLanding() {
      document.getElementById('app-shell').hidden = true;
      document.getElementById('landing-view').hidden = false;
      this.updateLandingButtons();
      window.scrollTo({ top: 0, behavior: 'instant' });
    },

    navigate(viewId) {
      if (!VIEW_META[viewId]) return;
      this.activeView = viewId;

      document.querySelectorAll('.nav-item, .mobile-nav-item').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.view === viewId);
      });
      document.querySelectorAll('.view').forEach((sec) => {
        sec.classList.toggle('active', sec.id === `view-${viewId}`);
      });

      document.getElementById('topbar-title').textContent = VIEW_META[viewId].title;
      document.getElementById('topbar-subtitle').textContent = VIEW_META[viewId].subtitle;

      this.renderActiveView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    renderActiveView() {
      switch (this.activeView) {
        case 'dashboard': this.renderDashboard(); break;
        case 'baseline': this.renderBaseline(); break;
        case 'missions': this.renderMissions(); break;
        case 'vault': this.renderVault(); break;
        case 'reflection': this.renderReflection(); break;
      }
    },

    openModal(title, eyebrow, bodyHtml) {
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-eyebrow').textContent = eyebrow || 'EthicAI Tracker';
      document.getElementById('modal-body').innerHTML = bodyHtml;
      document.getElementById('modal-backdrop').hidden = false;
    },

    closeModal() {
      document.getElementById('modal-backdrop').hidden = true;
      document.getElementById('modal-body').innerHTML = '';
    },

    toast(message) {
      const container = document.getElementById('toast-container');
      const el = document.createElement('div');
      el.className = 'toast';
      el.textContent = message;
      container.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(6px)';
        el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
        setTimeout(() => el.remove(), 220);
      }, 2800);
    },

    formatToday() {
      return new Date().toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric'
      });
    },

    /* ================= LANDING TIMELINE ================= */
    renderLandingTimeline() {
      const el = document.getElementById('landing-timeline');
      if (!el) return;
      el.innerHTML = DATA.missions.map((m) => `
        <div class="timeline-day">
          <div class="day-num">Hari ${m.day}</div>
          <h4>${esc(m.title)}</h4>
          <p>${esc(m.principle)}</p>
        </div>
      `).join('');
    },

    /* ================= GLOBAL EVENTS ================= */
    bindGlobalEvents() {
      document.getElementById('btn-start-challenge').addEventListener('click', () => {
        this.enterApp(this.state.baseline.completed ? 'dashboard' : 'baseline');
      });
      document.getElementById('btn-start-challenge-bottom').addEventListener('click', () => {
        this.enterApp(this.state.baseline.completed ? 'dashboard' : 'baseline');
      });
      document.getElementById('btn-continue-challenge').addEventListener('click', () => {
        this.enterApp('dashboard');
      });
      document.getElementById('btn-landing-dashboard').addEventListener('click', () => {
        this.enterApp('dashboard');
      });
      document.getElementById('btn-back-landing').addEventListener('click', () => this.goLanding());
      document.getElementById('btn-topbar-landing').addEventListener('click', () => this.goLanding());
      document.getElementById('btn-sidebar-landing').addEventListener('click', () => this.goLanding());

      document.querySelectorAll('.nav-item, .mobile-nav-item').forEach((btn) => {
        btn.addEventListener('click', () => this.navigate(btn.dataset.view));
      });

      document.querySelectorAll('[data-open-tool]').forEach((btn) => {
        btn.addEventListener('click', () => this.launchTool(btn.dataset.openTool));
      });

      document.getElementById('btn-quick-privacy').addEventListener('click', () => {
        this.launchTool('privacy');
      });

      document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
      document.getElementById('modal-backdrop').addEventListener('click', (e) => {
        if (e.target.id === 'modal-backdrop') this.closeModal();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !document.getElementById('modal-backdrop').hidden) {
          this.closeModal();
        }
      });

      document.getElementById('btn-reset-data').addEventListener('click', () => {
        if (confirm('Yakin ingin menghapus seluruh progres lokal dan memulai dari awal?')) {
          this.state = STORAGE.resetState();
          this.selectedDay = 1;
          this.updateLandingButtons();
          this.updateProgressChrome();
          this.toast('Seluruh data lokal telah direset.');
          this.renderActiveView();
        }
      });
    },

    launchTool(toolName) {
      if (toolName === 'privacy') TOOLS.openPrivacyChecker(this);
      else if (toolName === 'crosscheck') TOOLS.openCrossCheckLog(this);
      else if (toolName === 'transparency') TOOLS.openTransparencyGenerator(this);
    },

    /* ================= VIEW 1: BERANDA (DASHBOARD) ================= */
    renderDashboard() {
      const m = this.computeMetrics();
      const todayMission = DATA.missions.find((d) => d.day === this.state.currentDay) || DATA.missions[0];
      const reminder = DATA.reminders[this.reminderIdx % DATA.reminders.length];
      const recentEvidence = this.state.evidence.slice(0, 3);

      const baselineBanner = !this.state.baseline.completed ? `
        <div class="card-plum mb-2 row-between">
          <div>
            <span class="tag tag-coral mb-1">Langkah Awal Disarankan</span>
            <h3 style="font-size:1.05rem;">Belum mengisi data Baseline awal?</h3>
            <p class="text-sm text-muted">Catat kebiasaan penggunaan AI Anda sebelum Hari ke-1 agar grafik perbandingan Hari ke-7 akurat.</p>
          </div>
          <div class="row">
            <button class="btn btn-primary btn-sm" id="dash-go-baseline" type="button">Isi Baseline (1 mnt)</button>
          </div>
        </div>
      ` : '';

      const dayPills = DATA.missions.map((d) => {
        const done = d.tasks.every((t) => this.state.checkedTasks[t.id]);
        const isActive = d.day === this.state.currentDay;
        return `
          <button class="day-pill ${isActive ? 'active' : ''} ${done ? 'done' : ''}" data-pick-day="${d.day}" type="button">
            <strong>H${d.day}</strong>
            <span>${done ? 'Selesai' : isActive ? 'Aktif' : 'Buka'}</span>
          </button>
        `;
      }).join('');

      document.getElementById('view-dashboard').innerHTML = `
        ${baselineBanner}
        <div class="dash-hero">
          <div class="glass-card progress-overview-card">
            <div class="big-ring">
              ${CHARTS.renderProgressRing(m.overallPct, 126)}
              <div class="big-ring-center">
                <span class="big-ring-pct">${m.overallPct}%</span>
                <span class="big-ring-label">Target</span>
              </div>
            </div>
            <div style="flex:1;min-width:0;">
              <div class="row" style="margin-bottom:0.4rem;">
                <span class="tag tag-coral">Tantangan 7 Hari</span>
                <span class="tag tag-mauve">${m.completedDays} / 7 Hari Tuntas</span>
              </div>
              <h2 style="font-size:1.25rem;margin-bottom:0.35rem;">
                Fokus Hari ${todayMission.day}: ${esc(todayMission.title)}
              </h2>
              <p class="text-sm text-muted mb-2">${esc(todayMission.summary)}</p>
              <div class="row">
                <button class="btn btn-primary btn-sm" id="dash-open-mission" type="button">Kerjakan Misi Hari ${todayMission.day}</button>
                <button class="btn btn-secondary btn-sm" id="dash-open-compare" type="button">Lihat Evaluasi</button>
              </div>
            </div>
          </div>

          <div class="card-plum reminder-card">
            <div>
              <div class="row-between">
                <span class="eyebrow">Pengingat Harian AI Ethics</span>
                <button class="btn btn-ghost btn-xs" id="btn-next-reminder" type="button">Acak Tips</button>
              </div>
              <p class="reminder-quote">"${esc(reminder)}"</p>
            </div>
            <div class="row-between" style="border-top:1px solid rgba(174,125,172,0.2);padding-top:0.75rem;">
              <span class="text-xs text-muted">Prinsip tercentang: <strong>${m.checkedPrincipleCount}/${m.totalPrinciples}</strong></span>
              <span class="text-xs text-muted">Bukti Vault: <strong>${this.state.evidence.length}</strong></span>
            </div>
          </div>
        </div>

        <!-- 4 Indikator Keberhasilan -->
        <div class="grid-4">
          <div class="card kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Kelengkapan Checklist</span>
              <span class="tag tag-coral">${m.checklistPct}%</span>
            </div>
            <div class="kpi-value">${m.checkedTaskCount + m.checkedPrincipleCount}<span class="text-sm text-muted">/${m.totalTasks + m.totalPrinciples}</span></div>
            <div class="progress-track"><div class="progress-fill coral" style="width:${m.checklistPct}%"></div></div>
            <span class="kpi-sub">Misi harian + 8 prinsip</span>
          </div>
          <div class="card kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Perlindungan Privasi</span>
              <span class="tag tag-success">${m.privacyPct}%</span>
            </div>
            <div class="kpi-value">${this.state.privacyChecks.length}<span class="text-sm text-muted"> cek</span></div>
            <div class="progress-track"><div class="progress-fill success" style="width:${m.privacyPct}%"></div></div>
            <span class="kpi-sub">Prompt aman 0 data pribadi</span>
          </div>
          <div class="card kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Verifikasi Akurasi</span>
              <span class="tag tag-mauve">${m.accuracyPct}%</span>
            </div>
            <div class="kpi-value">${this.state.crossChecks.length}<span class="text-sm text-muted"> log</span></div>
            <div class="progress-track"><div class="progress-fill mauve" style="width:${m.accuracyPct}%"></div></div>
            <span class="kpi-sub">Cek silang ≥2 sumber primer</span>
          </div>
          <div class="card kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">Transparansi Tugas</span>
              <span class="tag tag-blush">${m.transparencyPct}%</span>
            </div>
            <div class="kpi-value">${this.state.transparencyLogs.length}<span class="text-sm text-muted"> catatan</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${m.transparencyPct}%"></div></div>
            <span class="kpi-sub">Deklarasi jujur penggunaan AI</span>
          </div>
        </div>

        <!-- 7-Day Strip -->
        <div class="card mt-2">
          <div class="row-between">
            <h3 style="font-size:1rem;">Peta Progres Hari 1 – 7</h3>
            <span class="text-xs text-muted">Klik hari untuk langsung menuju misinya</span>
          </div>
          <div class="day-strip">${dayPills}</div>
        </div>

        <!-- Quick Tools -->
        <div class="quick-tools-grid">
          <button class="quick-tool-card" data-dash-tool="privacy" type="button">
            <span class="tag tag-coral">Alat 1 • Privasi</span>
            <h4>Prompt Privacy Checker</h4>
            <p>Pindai data pribadi/sensitif dan lakukan centang mandiri sebelum memakai AI.</p>
          </button>
          <button class="quick-tool-card" data-dash-tool="crosscheck" type="button">
            <span class="tag tag-mauve">Alat 2 • Akurasi</span>
            <h4>Source Cross-Check Log</h4>
            <p>Catat klaim AI dan tautkan minimal 2 sumber primer terpercaya ke Vault.</p>
          </button>
          <button class="quick-tool-card" data-dash-tool="transparency" type="button">
            <span class="tag tag-blush">Alat 3 • Kejujuran</span>
            <h4>Generator Catatan Transparansi</h4>
            <p>Susun deklarasi penggunaan AI siap tempel untuk makalah, slide, atau footnote.</p>
          </button>
        </div>

        <!-- Recent Evidence -->
        <div class="card mt-2">
          <div class="row-between mb-2">
            <h3 style="font-size:1rem;">Bukti Terbaru di Evidence Vault</h3>
            <button class="btn btn-ghost btn-xs" id="dash-go-vault" type="button">Lihat Semua (${this.state.evidence.length})</button>
          </div>
          ${recentEvidence.length === 0 ? `
            <div class="empty-state">
              <strong>Belum ada dokumentasi tersimpan</strong>
              <p class="text-sm">Gunakan alat cepat di atas atau unggah tangkapan layar di menu Bukti (Vault).</p>
            </div>
          ` : `
            <div class="stack" style="gap:0.6rem;">
              ${recentEvidence.map((ev) => `
                <div class="row-between" style="padding:0.7rem 0.9rem;border-radius:12px;background:rgba(3,18,47,0.38);border:1px solid var(--border);">
                  <div>
                    <strong style="font-size:0.88rem;">${esc(ev.title)}</strong>
                    <div class="text-xs text-muted">${esc(ev.date)} • Hari ke-${ev.day}</div>
                  </div>
                  <span class="tag tag-mauve">${esc(ev.category)}</span>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;

      const goBase = document.getElementById('dash-go-baseline');
      if (goBase) goBase.addEventListener('click', () => { this.baselineTab = 'baseline'; this.navigate('baseline'); });

      document.getElementById('dash-open-mission').addEventListener('click', () => {
        this.selectedDay = this.state.currentDay;
        this.navigate('missions');
      });
      document.getElementById('dash-open-compare').addEventListener('click', () => {
        this.baselineTab = 'compare';
        this.navigate('baseline');
      });
      document.getElementById('btn-next-reminder').addEventListener('click', () => {
        this.reminderIdx = (this.reminderIdx + 1) % DATA.reminders.length;
        this.renderDashboard();
      });
      document.getElementById('dash-go-vault').addEventListener('click', () => this.navigate('vault'));

      document.querySelectorAll('[data-pick-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const d = Number(btn.dataset.pickDay);
          this.state.currentDay = d;
          this.selectedDay = d;
          this.persistAndRender();
          this.navigate('missions');
        });
      });
      document.querySelectorAll('[data-dash-tool]').forEach((btn) => {
        btn.addEventListener('click', () => this.launchTool(btn.dataset.dashTool));
      });
    },

    /* ================= VIEW 2: BASELINE & EVALUASI ================= */
    renderBaseline() {
      const b = this.state.baseline;
      const ev = this.state.evaluation;

      const avg = (scores) => {
        const vals = DATA.metrics.map((m) => Number(scores[m.id] || 0));
        return (vals.reduce((a, c) => a + c, 0) / vals.length).toFixed(1);
      };

      const baseAvg = avg(b.scores);
      const evalAvg = avg(ev.scores);
      const deltaAvg = (Number(evalAvg) - Number(baseAvg)).toFixed(1);

      let tabContent = '';

      if (this.baselineTab === 'baseline') {
        tabContent = `
          <form id="baseline-form" class="card">
            <div class="row-between mb-2">
              <div>
                <h2 style="font-size:1.15rem;">Formulir Kebiasaan Awal (Sebelum Hari ke-1)</h2>
                <p class="text-sm text-muted">Jujur saja — tidak ada skor salah. Ini menjadi titik ukur pertumbuhan Anda selama 7 hari.</p>
              </div>
              <span class="tag ${b.completed ? 'tag-success' : 'tag-warn'}">${b.completed ? 'Sudah Tersimpan' : 'Belum Disimpan'}</span>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="bl-name">Nama / Panggilan (Opsional)</label>
                <input id="bl-name" class="input" value="${esc(b.name)}" placeholder="Contoh: Nadia" />
              </div>
              <div class="form-group">
                <label class="form-label" for="bl-program">Program Studi / Kelas (Opsional)</label>
                <input id="bl-program" class="input" value="${esc(b.program)}" placeholder="Contoh: Informatika / Sem 4" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="bl-freq">Frekuensi Penggunaan AI</label>
                <select id="bl-freq" class="select">
                  ${['Jarang (1–2x/minggu)', 'Cukup sering (3–5x/minggu)', 'Harian (1–3x/hari)', 'Sangat sering (>4x/hari)'].map((opt) =>
                    `<option ${b.frequency === opt ? 'selected' : ''}>${opt}</option>`
                  ).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="bl-data-hist">Riwayat Input Data Pribadi ke AI</label>
                <select id="bl-data-hist" class="select">
                  ${['Tidak pernah', 'Pernah tidak sengaja', 'Kadang-kadang pernah menempelkan nama/NIM', 'Sering mengunggah dokumen utuh'].map((opt) =>
                    `<option ${b.dataHistory === opt ? 'selected' : ''}>${opt}</option>`
                  ).join('')}
                </select>
              </div>
            </div>

            <h3 style="font-size:0.98rem;margin:1rem 0 0.75rem;">Penilaian Diri Awal (Skala 1 – 5)</h3>
            ${DATA.metrics.map((m) => `
              <div class="slider-row">
                <div class="slider-head">
                  <strong>${esc(m.label)}</strong>
                  <span class="slider-score" id="bl-val-${m.id}">${b.scores[m.id]} / 5</span>
                </div>
                <p class="text-xs text-muted mb-1">${esc(m.desc)}</p>
                <input type="range" min="1" max="5" step="1" value="${b.scores[m.id]}" data-bl-score="${m.id}" />
                <div class="slider-scale"><span>1 • ${esc(m.low)}</span><span>5 • ${esc(m.high)}</span></div>
              </div>
            `).join('')}

            <div class="form-group mt-2">
              <label class="form-label" for="bl-notes">Catatan Kebiasaan Awal (Opsional)</label>
              <textarea id="bl-notes" class="textarea" placeholder="Ceritakan singkat tantangan terbesar Anda dalam memakai AI secara etis...">${esc(b.notes)}</textarea>
            </div>

            <div class="row-between mt-2">
              <button class="btn btn-ghost btn-sm" id="btn-load-demo" type="button">Muat Contoh Demo</button>
              <button class="btn btn-primary" type="submit">Simpan Baseline & Lanjut ke Misi</button>
            </div>
          </form>
        `;
      } else if (this.baselineTab === 'evaluation') {
        tabContent = `
          <form id="eval-form" class="card">
            <div class="row-between mb-2">
              <div>
                <h2 style="font-size:1.15rem;">Evaluasi Akhir (Kondisi Hari ke-7)</h2>
                <p class="text-sm text-muted">Nilai kembali 6 kebiasaan etika AI Anda setelah menjalani tantangan 7 hari.</p>
              </div>
              <span class="tag ${ev.completed ? 'tag-success' : 'tag-mauve'}">${ev.completed ? 'Evaluasi Tersimpan' : 'Siap Diisi'}</span>
            </div>

            ${DATA.metrics.map((m) => `
              <div class="slider-row">
                <div class="slider-head">
                  <strong>${esc(m.label)}</strong>
                  <span class="slider-score" id="ev-val-${m.id}">${ev.scores[m.id]} / 5</span>
                </div>
                <p class="text-xs text-muted mb-1">Baseline awal Anda: <strong>${b.scores[m.id]} / 5</strong></p>
                <input type="range" min="1" max="5" step="1" value="${ev.scores[m.id]}" data-ev-score="${m.id}" />
                <div class="slider-scale"><span>1 • ${esc(m.low)}</span><span>5 • ${esc(m.high)}</span></div>
              </div>
            `).join('')}

            <div class="form-group mt-2">
              <label class="form-label" for="ev-notes">Catatan Perkembangan Hari ke-7</label>
              <textarea id="ev-notes" class="textarea" placeholder="Apa perubahan paling nyata dalam cara Anda memakai AI minggu ini?">${esc(ev.notes)}</textarea>
            </div>

            <div class="row-between mt-2">
              <span class="text-xs text-muted">Setelah menyimpan, Anda akan diarahkan ke grafik perbandingan.</span>
              <button class="btn btn-primary" type="submit">Simpan Evaluasi & Lihat Grafik</button>
            </div>
          </form>
        `;
      } else {
        tabContent = `
          <div class="grid-3 mb-2">
            <div class="card">
              <span class="eyebrow">Rata-rata Baseline</span>
              <div class="kpi-value mt-1">${baseAvg} <span class="text-sm text-muted">/ 5.0</span></div>
              <span class="text-xs text-muted">Sebelum Hari ke-1</span>
            </div>
            <div class="card">
              <span class="eyebrow">Rata-rata Hari ke-7</span>
              <div class="kpi-value mt-1 text-coral">${evalAvg} <span class="text-sm text-muted">/ 5.0</span></div>
              <span class="text-xs text-muted">${ev.completed ? 'Evaluasi tersimpan' : 'Estimasi sementara (belum disimpan)'}</span>
            </div>
            <div class="card-plum">
              <span class="eyebrow">Pertumbuhan Etika AI</span>
              <div class="kpi-value mt-1" style="color:${Number(deltaAvg) >= 0 ? 'var(--success)' : 'var(--danger)'}">
                ${Number(deltaAvg) > 0 ? '+' : ''}${deltaAvg}
              </div>
              <span class="text-xs text-muted">Perubahan skor rata-rata</span>
            </div>
          </div>

          <div class="grid-2">
            <div class="card">
              <h3 style="font-size:1rem;margin-bottom:0.5rem;">Perbandingan per Dimensi (Bar Chart)</h3>
              <div class="chart-legend">
                <span class="legend-item"><span class="legend-swatch baseline"></span> Baseline (Hari 0)</span>
                <span class="legend-item"><span class="legend-swatch final"></span> Evaluasi (Hari 7)</span>
              </div>
              <div class="chart-box">
                ${CHARTS.renderComparisonBars(DATA.metrics, b.scores, ev.scores)}
              </div>
            </div>
            <div class="card">
              <h3 style="font-size:1rem;margin-bottom:0.5rem;">Profil Keseimbangan Etika (Radar Chart)</h3>
              <div class="chart-legend">
                <span class="legend-item"><span class="legend-swatch baseline"></span> Baseline</span>
                <span class="legend-item"><span class="legend-swatch final"></span> Hari ke-7</span>
              </div>
              <div class="chart-box">
                ${CHARTS.renderRadarChart(DATA.metrics, b.scores, ev.scores)}
              </div>
            </div>
          </div>

          <div class="card mt-2">
            <div class="row-between">
              <div>
                <h3 style="font-size:0.98rem;">Ringkasan Kondisi Awal & Akhir</h3>
                <p class="text-sm text-muted mt-1">
                  <strong>Frekuensi Awal:</strong> ${esc(b.frequency)} •
                  <strong>Riwayat Data Pribadi:</strong> ${esc(b.dataHistory)}
                </p>
                ${ev.notes ? `<p class="text-sm mt-1" style="color:var(--text);">"${esc(ev.notes)}"</p>` : ''}
              </div>
              <button class="btn btn-secondary btn-sm" id="btn-go-reflection-from-eval" type="button">Tulis Refleksi Akhir</button>
            </div>
          </div>
        `;
      }

      document.getElementById('view-baseline').innerHTML = `
        <div class="tabs">
          <button class="tab-btn ${this.baselineTab === 'baseline' ? 'active' : ''}" data-btab="baseline" type="button">1. Baseline Awal</button>
          <button class="tab-btn ${this.baselineTab === 'evaluation' ? 'active' : ''}" data-btab="evaluation" type="button">2. Evaluasi Hari ke-7</button>
          <button class="tab-btn ${this.baselineTab === 'compare' ? 'active' : ''}" data-btab="compare" type="button">3. Grafik Perbandingan</button>
        </div>
        ${tabContent}
      `;

      document.querySelectorAll('[data-btab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.baselineTab = btn.dataset.btab;
          this.renderBaseline();
        });
      });

      const blForm = document.getElementById('baseline-form');
      if (blForm) {
        blForm.querySelectorAll('[data-bl-score]').forEach((rng) => {
          rng.addEventListener('input', () => {
            document.getElementById(`bl-val-${rng.dataset.blScore}`).textContent = `${rng.value} / 5`;
          });
        });
        document.getElementById('btn-load-demo').addEventListener('click', () => {
          if (confirm('Muat contoh data demo untuk melihat tampilan lengkap grafik, Vault, dan refleksi?')) {
            this.state = STORAGE.getSampleDemoState();
            this.selectedDay = 7;
            this.persistAndRender();
            this.baselineTab = 'compare';
            this.renderBaseline();
            this.toast('Contoh data demo berhasil dimuat!');
          }
        });
        blForm.addEventListener('submit', (e) => {
          e.preventDefault();
          b.name = document.getElementById('bl-name').value.trim();
          b.program = document.getElementById('bl-program').value.trim();
          b.frequency = document.getElementById('bl-freq').value;
          b.dataHistory = document.getElementById('bl-data-hist').value;
          b.notes = document.getElementById('bl-notes').value.trim();
          blForm.querySelectorAll('[data-bl-score]').forEach((rng) => {
            b.scores[rng.dataset.blScore] = Number(rng.value);
          });
          b.completed = true;
          this.state.checkedTasks['d1-t1'] = true;
          this.persistAndRender();
          this.toast('Data Baseline berhasil disimpan! Mari mulai Hari ke-1.');
          this.navigate('missions');
        });
      }

      const evForm = document.getElementById('eval-form');
      if (evForm) {
        evForm.querySelectorAll('[data-ev-score]').forEach((rng) => {
          rng.addEventListener('input', () => {
            document.getElementById(`ev-val-${rng.dataset.evScore}`).textContent = `${rng.value} / 5`;
          });
        });
        evForm.addEventListener('submit', (e) => {
          e.preventDefault();
          ev.notes = document.getElementById('ev-notes').value.trim();
          evForm.querySelectorAll('[data-ev-score]').forEach((rng) => {
            ev.scores[rng.dataset.evScore] = Number(rng.value);
          });
          ev.completed = true;
          this.state.checkedTasks['d7-t1'] = true;
          this.baselineTab = 'compare';
          this.persistAndRender();
          this.toast('Evaluasi Hari ke-7 disimpan! Lihat grafik perbandingan Anda.');
        });
      }

      const goRef = document.getElementById('btn-go-reflection-from-eval');
      if (goRef) goRef.addEventListener('click', () => this.navigate('reflection'));
    },

    /* ================= VIEW 3: AKSI 7 HARI & CHECKLIST ================= */
    renderMissions() {
      const mission = DATA.missions.find((d) => d.day === this.selectedDay) || DATA.missions[0];
      const doneCount = mission.tasks.filter((t) => this.state.checkedTasks[t.id]).length;
      const dayPct = Math.round((doneCount / mission.tasks.length) * 100);

      const dayButtons = DATA.missions.map((d) => {
        const dc = d.tasks.filter((t) => this.state.checkedTasks[t.id]).length;
        const complete = dc === d.tasks.length;
        return `
          <button class="day-select-btn ${d.day === this.selectedDay ? 'active' : ''}" data-select-day="${d.day}" type="button">
            <div>
              <small>Hari ke-${d.day}</small>
              <strong>${esc(d.title)}</strong>
            </div>
            <span class="day-count ${complete ? 'complete' : ''}">${dc}/${d.tasks.length}</span>
          </button>
        `;
      }).join('');

      document.getElementById('view-missions').innerHTML = `
        <div class="missions-layout">
          <div class="day-selector-list">
            ${dayButtons}
          </div>

          <div class="stack">
            <div class="glass-card" style="padding:1.4rem;">
              <div class="row-between mb-1">
                <div class="row">
                  <span class="tag tag-coral">Hari ke-${mission.day}</span>
                  <span class="tag tag-mauve">${esc(mission.principle)}</span>
                </div>
                <button class="btn btn-ghost btn-xs" id="btn-set-active-day" type="button">
                  ${this.state.currentDay === mission.day ? 'Hari Aktif Saat Ini' : 'Jadikan Hari Aktif'}
                </button>
              </div>
              <h2 style="font-size:1.35rem;margin-bottom:0.35rem;">${esc(mission.title)}</h2>
              <p class="text-sm text-muted mb-2">${esc(mission.summary)}</p>

              <div class="row-between text-xs mb-1">
                <span>Progres Misi Hari ke-${mission.day}</span>
                <strong class="text-coral">${doneCount}/${mission.tasks.length} (${dayPct}%)</strong>
              </div>
              <div class="progress-track lg mb-2">
                <div class="progress-fill coral" style="width:${dayPct}%"></div>
              </div>

              <div class="stack" style="gap:0.65rem;">
                ${mission.tasks.map((t) => {
                  const checked = !!this.state.checkedTasks[t.id];
                  return `
                    <label class="checklist-item ${checked ? 'checked' : ''}">
                      <input type="checkbox" data-task-id="${t.id}" ${checked ? 'checked' : ''} />
                      <div class="checklist-text">
                        <strong>${esc(t.text)}</strong>
                        <span class="tag tag-blush">${esc(t.tag)}</span>
                      </div>
                    </label>
                  `;
                }).join('')}
              </div>

              <div class="card-plum mt-2">
                <span class="eyebrow">Bukti yang Disarankan</span>
                <p class="text-sm mt-1">${esc(mission.evidenceHint)}</p>
                <div class="row mt-2">
                  <button class="btn btn-primary btn-sm" id="btn-mission-upload" type="button">Unggah ke Evidence Vault</button>
                  ${mission.day === 1 ? '<button class="btn btn-secondary btn-sm" data-m-tool="privacy" type="button">Buka Privacy Checker</button>' : ''}
                  ${mission.day === 3 ? '<button class="btn btn-secondary btn-sm" data-m-tool="crosscheck" type="button">Buka Cross-Check Log</button>' : ''}
                  ${mission.day === 5 ? '<button class="btn btn-secondary btn-sm" data-m-tool="transparency" type="button">Buka Generator Transparansi</button>' : ''}
                  ${mission.day === 7 ? '<button class="btn btn-secondary btn-sm" id="btn-mission-eval" type="button">Buka Evaluasi Hari ke-7</button>' : ''}
                </div>
              </div>

              <p class="text-xs text-muted mt-2">
                <strong>Pertanyaan Refleksi:</strong> "${esc(mission.reflectionPrompt)}"
              </p>
            </div>

            <!-- Checklist 8 Prinsip AI Ethics -->
            <div class="card">
              <div class="row-between mb-2">
                <div>
                  <span class="eyebrow">Global Citizenship Action Map</span>
                  <h3 style="font-size:1.1rem;">Checklist 8 Prinsip AI Ethics</h3>
                </div>
                <span class="tag tag-coral">
                  ${DATA.principles.filter((p) => this.state.checkedPrinciples[p.id]).length} / 8 Dipraktikkan
                </span>
              </div>
              <div class="principles-grid">
                ${DATA.principles.map((p) => {
                  const checked = !!this.state.checkedPrinciples[p.id];
                  return `
                    <label class="principle-card ${checked ? 'checked' : ''}">
                      <input type="checkbox" data-principle-id="${p.id}" ${checked ? 'checked' : ''} />
                      <div>
                        <span class="tag tag-mauve" style="margin-bottom:0.25rem;">${esc(p.group)}</span>
                        <strong style="display:block;font-size:0.86rem;">${esc(p.title)}</strong>
                        <p class="text-xs text-muted mt-1">${esc(p.desc)}</p>
                      </div>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      document.querySelectorAll('[data-select-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedDay = Number(btn.dataset.selectDay);
          this.renderMissions();
        });
      });

      document.getElementById('btn-set-active-day').addEventListener('click', () => {
        this.state.currentDay = this.selectedDay;
        this.persistAndRender();
        this.toast(`Hari ke-${this.selectedDay} ditetapkan sebagai hari aktif.`);
      });

      document.querySelectorAll('[data-task-id]').forEach((cb) => {
        cb.addEventListener('change', () => {
          this.state.checkedTasks[cb.dataset.taskId] = cb.checked;
          this.persistAndRender();
          if (cb.checked) this.toast('Misi dicentang! Progres diperbarui.');
        });
      });

      document.querySelectorAll('[data-principle-id]').forEach((cb) => {
        cb.addEventListener('change', () => {
          this.state.checkedPrinciples[cb.dataset.principleId] = cb.checked;
          this.persistAndRender();
        });
      });

      document.getElementById('btn-mission-upload').addEventListener('click', () => this.navigate('vault'));
      document.querySelectorAll('[data-m-tool]').forEach((btn) => {
        btn.addEventListener('click', () => this.launchTool(btn.dataset.mTool));
      });
      const evalBtn = document.getElementById('btn-mission-eval');
      if (evalBtn) evalBtn.addEventListener('click', () => { this.baselineTab = 'evaluation'; this.navigate('baseline'); });
    },

    /* ================= VIEW 4: BUKTI (EVIDENCE VAULT) ================= */
    renderVault() {
      const categories = ['Semua', ...DATA.evidenceCategories];
      const q = this.vaultSearch.trim().toLowerCase();
      const filtered = this.state.evidence.filter((ev) => {
        const matchCat = this.vaultFilter === 'Semua' || ev.category === this.vaultFilter;
        const matchQ = !q || ev.title.toLowerCase().includes(q) || (ev.note || '').toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      document.getElementById('view-vault').innerHTML = `
        <form id="vault-form" class="card">
          <div class="row-between mb-2">
            <div>
              <h2 style="font-size:1.12rem;">Tambah Dokumentasi / Bukti Aksi</h2>
              <p class="text-sm text-muted">Unggah tangkapan layar prompt aman, cek silang sumber primer, keterangan transparansi, atau catatan diskusi.</p>
            </div>
            <span class="tag tag-coral">${this.state.evidence.length} Bukti Tersimpan</span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="ev-title">Judul Bukti *</label>
              <input id="ev-title" class="input" required placeholder="Contoh: Screenshot Prompt Aman Tugas Etika TI" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="ev-cat">Kategori</label>
                <select id="ev-cat" class="select">
                  ${DATA.evidenceCategories.map((c) => `<option value="${c}">${c}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="ev-day">Hari ke-</label>
                <select id="ev-day" class="select">
                  ${[1, 2, 3, 4, 5, 6, 7].map((d) => `<option value="${d}" ${d === this.state.currentDay ? 'selected' : ''}>Hari ${d}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="ev-note">Catatan / Ringkasan / Tautan Sumber</label>
            <textarea id="ev-note" class="textarea" placeholder="Tuliskan penjelasan singkat, tautan sumber primer, atau kutipan catatan transparansi..."></textarea>
          </div>

          <div class="dropzone" id="vault-dropzone">
            <input type="file" id="ev-file" accept="image/*" />
            <div id="vault-drop-text">
              <strong style="color:var(--text);">Klik atau seret gambar tangkapan layar di sini</strong>
              <p class="text-xs text-muted mt-1">Opsional • Format JPG/PNG/WebP (otomatis dikompres agar ringan disimpan lokal)</p>
            </div>
            <div id="vault-img-preview" hidden></div>
          </div>

          <div class="row-between mt-2">
            <div class="row">
              <button class="btn btn-ghost btn-xs" type="button" data-v-tool="privacy">+ Cek Privasi</button>
              <button class="btn btn-ghost btn-xs" type="button" data-v-tool="crosscheck">+ Cek Silang</button>
              <button class="btn btn-ghost btn-xs" type="button" data-v-tool="transparency">+ Transparansi</button>
            </div>
            <button class="btn btn-primary" type="submit">Simpan ke Vault</button>
          </div>
        </form>

        <div class="filter-bar">
          <div class="filter-chips">
            ${categories.map((c) => `
              <button class="filter-chip ${this.vaultFilter === c ? 'active' : ''}" data-vcat="${c}" type="button">${c}</button>
            `).join('')}
          </div>
          <input id="vault-search" class="input" style="max-width:250px;" value="${esc(this.vaultSearch)}" placeholder="Cari judul atau catatan..." />
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state mt-2">
            <strong>Belum ada bukti yang cocok</strong>
            <p class="text-sm">Tambahkan dokumentasi baru di formulir atas atau ubah filter kategori.</p>
          </div>
        ` : `
          <div class="vault-grid">
            ${filtered.map((ev) => `
              <article class="evidence-card">
                ${ev.imageData ? `<img class="evidence-thumb" src="${ev.imageData}" alt="${esc(ev.title)}" data-preview-id="${ev.id}" />` : ''}
                <div class="evidence-body">
                  <div class="row-between">
                    <span class="tag tag-mauve">${esc(ev.category)}</span>
                    <span class="text-xs text-muted">Hari ${ev.day}</span>
                  </div>
                  <h4>${esc(ev.title)}</h4>
                  <p style="white-space:pre-line;">${esc((ev.note || 'Tanpa catatan tambahan.').slice(0, 180))}${(ev.note || '').length > 180 ? '...' : ''}</p>
                  <div class="evidence-meta">
                    <span class="text-xs text-muted">${esc(ev.date)}</span>
                    <div class="row" style="gap:0.35rem;">
                      ${ev.imageData ? `<button class="btn btn-ghost btn-xs" data-preview-id="${ev.id}" type="button">Lihat</button>` : ''}
                      <button class="btn btn-danger-ghost btn-xs" data-del-ev="${ev.id}" type="button">Hapus</button>
                    </div>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        `}
      `;

      const dropzone = document.getElementById('vault-dropzone');
      const fileInput = document.getElementById('ev-file');
      const previewEl = document.getElementById('vault-img-preview');
      const dropText = document.getElementById('vault-drop-text');

      const handleFile = async (file) => {
        if (!file) return;
        try {
          const dataUrl = await STORAGE.compressImage(file, 900, 0.7);
          this.pendingImageData = dataUrl;
          dropText.hidden = true;
          previewEl.hidden = false;
          previewEl.innerHTML = `<img src="${dataUrl}" alt="Preview" style="max-height:140px;border-radius:10px;border:1px solid var(--border);" /><div class="text-xs text-muted mt-1">${esc(file.name)} siap disimpan</div>`;
        } catch (err) {
          this.toast(err.message || 'Gagal memuat gambar.');
        }
      };

      dropzone.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));
      dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        handleFile(e.dataTransfer.files[0]);
      });

      document.getElementById('vault-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('ev-title').value.trim();
        if (!title) return;
        this.state.evidence.unshift({
          id: 'ev-' + Date.now(),
          title,
          category: document.getElementById('ev-cat').value,
          day: Number(document.getElementById('ev-day').value),
          note: document.getElementById('ev-note').value.trim(),
          imageData: this.pendingImageData || '',
          date: this.formatToday()
        });
        this.pendingImageData = '';
        this.persistAndRender();
        this.toast('Bukti berhasil disimpan ke Evidence Vault!');
      });

      document.querySelectorAll('[data-vcat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.vaultFilter = btn.dataset.vcat;
          this.renderVault();
        });
      });

      document.getElementById('vault-search').addEventListener('input', (e) => {
        this.vaultSearch = e.target.value;
        this.renderVault();
        const inp = document.getElementById('vault-search');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      });

      document.querySelectorAll('[data-del-ev]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.delEv;
          this.state.evidence = this.state.evidence.filter((ev) => ev.id !== id);
          this.persistAndRender();
          this.toast('Bukti dihapus dari Vault.');
        });
      });

      document.querySelectorAll('[data-preview-id]').forEach((el) => {
        el.addEventListener('click', () => {
          const item = this.state.evidence.find((ev) => ev.id === el.dataset.previewId);
          if (!item) return;
          this.openModal(
            item.title,
            `${item.category} • Hari ke-${item.day} • ${item.date}`,
            `
              ${item.imageData ? `<img src="${item.imageData}" alt="${esc(item.title)}" style="width:100%;border-radius:12px;border:1px solid var(--border);margin-bottom:1rem;" />` : ''}
              <div class="output-box">${esc(item.note || 'Tidak ada catatan tambahan.')}</div>
            `
          );
        });
      });

      document.querySelectorAll('[data-v-tool]').forEach((btn) => {
        btn.addEventListener('click', () => this.launchTool(btn.dataset.vTool));
      });
    },

    /* ================= VIEW 5: REFLEKSI & PARTNER ================= */
    renderReflection() {
      const r = this.state.reflection;
      document.getElementById('view-reflection').innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <form id="reflection-form" class="card">
            <span class="eyebrow">Jurnal Akhir Tantangan 7 Hari</span>
            <h2 style="font-size:1.15rem;margin-bottom:0.3rem;">Refleksi Diri & Strategi Ke Depan</h2>
            <p class="text-sm text-muted mb-2">Tuliskan pembelajaran utama setelah menerapkan 8 prinsip Etika AI selama 7 hari.</p>

            <div class="form-group">
              <label class="form-label" for="ref-lesson">Pelajaran Terbesar Minggu Ini</label>
              <input id="ref-lesson" class="input" value="${esc(r.biggestLesson)}" placeholder="Contoh: Cek silang 2 sumber primer membuat argumen jauh lebih kuat." />
            </div>
            <div class="form-group">
              <label class="form-label" for="ref-journal">Jurnal Refleksi Akhir</label>
              <textarea id="ref-journal" class="textarea" style="min-height:140px;" placeholder="Bagaimana perubahan kebiasaan saya dalam hal privasi, akurasi, bias, transparansi, dan efisiensi energi?">${esc(r.finalJournal)}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="ref-plan">Strategi Perbaikan Minggu Berikutnya</label>
              <textarea id="ref-plan" class="textarea" placeholder="Komitmen konkret apa yang akan terus saya pertahankan di mata kuliah selanjutnya?">${esc(r.nextWeekPlan)}</textarea>
            </div>
            <div class="row-between">
              <span class="text-xs text-muted">Tersimpan aman di perangkat Anda</span>
              <button class="btn btn-primary" type="submit">Simpan Refleksi</button>
            </div>
          </form>

          <div class="stack">
            <form id="partner-form" class="card-plum">
              <span class="eyebrow">Kolaborasi & Umpan Balik</span>
              <h2 style="font-size:1.15rem;margin-bottom:0.3rem;">Catatan Partner & Pembimbing</h2>
              <p class="text-sm text-muted mb-2">Simpan saran atau diskusi dari teman sekelas, ketua kelas, atau dosen pembimbing.</p>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="pt-name">Nama Partner *</label>
                  <input id="pt-name" class="input" required placeholder="Contoh: Dimas / Bu Sinta" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="pt-role">Peran</label>
                  <select id="pt-role" class="select">
                    <option>Teman Sekelas</option>
                    <option>Ketua Kelas</option>
                    <option>Dosen Pembimbing</option>
                    <option>Anggota Kelompok</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="pt-feedback">Catatan Diskusi / Umpan Balik *</label>
                <textarea id="pt-feedback" class="textarea" required placeholder="Tuliskan masukan etika AI, kesepakatan transparansi kelompok, atau apresiasi..."></textarea>
              </div>
              <button class="btn btn-secondary w-full" type="submit">Tambahkan Catatan Partner</button>
            </form>

            <div class="card">
              <div class="row-between mb-2">
                <h3 style="font-size:1rem;">Riwayat Kolaborasi (${this.state.partners.length})</h3>
              </div>
              ${this.state.partners.length === 0 ? `
                <div class="empty-state">
                  <strong>Belum ada catatan partner</strong>
                  <p class="text-sm">Bagikan progres Anda ke teman sekelas atau dosen dan catat masukannya di sini.</p>
                </div>
              ` : `
                <div class="stack" style="gap:0.65rem;">
                  ${this.state.partners.map((p) => `
                    <div class="partner-note">
                      <div class="partner-note-head">
                        <div class="row" style="gap:0.45rem;">
                          <strong style="font-size:0.9rem;">${esc(p.name)}</strong>
                          <span class="tag tag-mauve">${esc(p.role)}</span>
                        </div>
                        <button class="btn btn-danger-ghost btn-xs" data-del-pt="${p.id}" type="button">Hapus</button>
                      </div>
                      <p class="text-sm text-muted">${esc(p.feedback)}</p>
                      <span class="text-xs text-muted">${esc(p.date)}</span>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>
        </div>
      `;

      document.getElementById('reflection-form').addEventListener('submit', (e) => {
        e.preventDefault();
        this.state.reflection.biggestLesson = document.getElementById('ref-lesson').value.trim();
        this.state.reflection.finalJournal = document.getElementById('ref-journal').value.trim();
        this.state.reflection.nextWeekPlan = document.getElementById('ref-plan').value.trim();
        if (this.state.reflection.finalJournal) {
          this.state.checkedTasks['d7-t3'] = true;
        }
        this.persistAndRender();
        this.toast('Jurnal refleksi & rencana minggu depan berhasil disimpan!');
      });

      document.getElementById('partner-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('pt-name').value.trim();
        const role = document.getElementById('pt-role').value;
        const feedback = document.getElementById('pt-feedback').value.trim();
        if (!name || !feedback) return;
        this.state.partners.unshift({
          id: 'pt-' + Date.now(),
          name,
          role,
          feedback,
          date: this.formatToday()
        });
        this.state.checkedTasks['d6-t3'] = true;
        this.persistAndRender();
        this.toast('Catatan umpan balik partner berhasil ditambahkan!');
      });

      document.querySelectorAll('[data-del-pt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.partners = this.state.partners.filter((p) => p.id !== btn.dataset.delPt);
          this.persistAndRender();
          this.toast('Catatan partner dihapus.');
        });
      });
    }
  };

  window.ETHICAI_APP = app;
  document.addEventListener('DOMContentLoaded', () => app.init());
})();
