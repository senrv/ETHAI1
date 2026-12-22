/* =====================================================================
   EthicAI Tracker — Crisp Inline SVG Charts (Zero Dependencies)
   ===================================================================== */

window.ETHICAI_CHARTS = {
  /**
   * Circular Progress Ring SVG
   */
  renderProgressRing(percent, size = 126) {
    const r = (size / 2) - 10;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    const offset = c - (clamped / 100) * c;
    return `
      <svg viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <defs>
          <linearGradient id="ethicRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#AE7DAC" />
            <stop offset="100%" stop-color="#F1916D" />
          </linearGradient>
        </defs>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}"
          fill="none" stroke="rgba(174,125,172,0.22)" stroke-width="10"></circle>
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}"
          fill="none" stroke="url(#ethicRingGrad)" stroke-width="10"
          stroke-linecap="round"
          stroke-dasharray="${c.toFixed(1)}"
          stroke-dashoffset="${offset.toFixed(1)}"></circle>
      </svg>
    `;
  },

  /**
   * Grouped Comparison Bar Chart: Baseline (Hari 0) vs Evaluasi (Hari 7)
   */
  renderComparisonBars(metrics, baselineScores, evalScores) {
    const width = 560;
    const rowH = 44;
    const topPad = 14;
    const leftPad = 128;
    const chartW = width - leftPad - 52;
    const height = topPad + metrics.length * rowH + 22;

    const gridLines = [0, 1, 2, 3, 4, 5].map((tick) => {
      const x = leftPad + (tick / 5) * chartW;
      return `
        <line x1="${x}" y1="${topPad - 4}" x2="${x}" y2="${height - 22}" stroke="rgba(174,125,172,0.16)" stroke-dasharray="3 3" />
        <text x="${x}" y="${height - 6}" text-anchor="middle" fill="rgba(243,218,223,0.55)" font-size="11">${tick}</text>
      `;
    }).join('');

    const bars = metrics.map((m, i) => {
      const yBase = topPad + i * rowH;
      const bVal = Number(baselineScores[m.id] || 0);
      const eVal = Number(evalScores[m.id] || 0);
      const bW = Math.max(4, (bVal / 5) * chartW);
      const eW = Math.max(4, (eVal / 5) * chartW);
      const diff = eVal - bVal;
      const diffText = diff > 0 ? `+${diff}` : `${diff}`;
      const diffColor = diff > 0 ? '#7EE2B8' : diff < 0 ? '#F28B82' : 'rgba(243,218,223,0.6)';

      return `
        <text x="${leftPad - 12}" y="${yBase + 19}" text-anchor="end" fill="#F3DADF" font-size="12" font-weight="600">${m.short}</text>
        <rect x="${leftPad}" y="${yBase + 4}" width="${bW}" height="10" rx="5" fill="#AE7DAC" opacity="0.88" />
        <rect x="${leftPad}" y="${yBase + 18}" width="${eW}" height="10" rx="5" fill="#F1916D" />
        <text x="${width - 10}" y="${yBase + 20}" text-anchor="end" fill="${diffColor}" font-size="12" font-weight="700">${diffText}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik perbandingan skor Baseline dan Hari ke-7">
        ${gridLines}
        ${bars}
      </svg>
    `;
  },

  /**
   * Radar / Spider Chart comparing Baseline vs Evaluasi
   */
  renderRadarChart(metrics, baselineScores, evalScores) {
    const size = 310;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = 104;
    const n = metrics.length;
    const angleStep = (Math.PI * 2) / n;

    function point(index, value) {
      const angle = -Math.PI / 2 + index * angleStep;
      const r = (value / 5) * maxR;
      return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
    }

    const webs = [1, 2, 3, 4, 5].map((level) => {
      const pts = metrics.map((_, i) => point(i, level).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(174,125,172,0.22)" stroke-width="1" />`;
    }).join('');

    const spokes = metrics.map((m, i) => {
      const [x, y] = point(i, 5);
      const [lx, ly] = point(i, 6.08);
      return `
        <line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(174,125,172,0.2)" stroke-width="1" />
        <text x="${lx}" y="${ly + 4}" text-anchor="middle" fill="#F3DADF" font-size="11" font-weight="600">${m.short}</text>
      `;
    }).join('');

    const basePts = metrics.map((m, i) => point(i, Number(baselineScores[m.id] || 0)).join(',')).join(' ');
    const evalPts = metrics.map((m, i) => point(i, Number(evalScores[m.id] || 0)).join(',')).join(' ');

    const evalDots = metrics.map((m, i) => {
      const [x, y] = point(i, Number(evalScores[m.id] || 0));
      return `<circle cx="${x}" cy="${y}" r="4" fill="#F1916D" stroke="#03122F" stroke-width="1.5" />`;
    }).join('');

    return `
      <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:320px;margin-inline:auto;display:block;" role="img" aria-label="Radar chart perbandingan etika AI">
        ${webs}
        ${spokes}
        <polygon points="${basePts}" fill="rgba(174,125,172,0.22)" stroke="#AE7DAC" stroke-width="2" stroke-dasharray="5 3" />
        <polygon points="${evalPts}" fill="rgba(241,145,109,0.28)" stroke="#F1916D" stroke-width="2.5" />
        ${evalDots}
      </svg>
    `;
  }
};
