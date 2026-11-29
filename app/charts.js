// Charts drawn with the canvas 2D API — no library, no network.
// Each function takes a canvas element and plain data, and draws once.

function setup(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, width, height };
}

// Donut: share of spending by category. Centre shows the total.
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setup(canvas, 220);
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) return;
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) / 2 - 14;
  let a = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    a += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.fillStyle = '#faf7f0';
  ctx.fill();
  ctx.fillStyle = '#22312f';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Rp ' + (total / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt', cx, cy - 9);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#5d6b68';
  ctx.fillText('belanja bulan ini', cx, cy + 11);
}

// Horizontal bars: actual vs planned per category.
export function drawBudgetBars(canvas, rows) {
  const rowH = 34;
  const { ctx, width, height } = setup(canvas, rows.length * rowH + 8);
  const max = Math.max(...rows.map((r) => Math.max(r.planned, r.actual)), 1);
  const labelW = 118;
  const barW = width - labelW - 64;
  ctx.font = '12px system-ui, sans-serif';
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    ctx.fillStyle = '#22312f';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.label, 0, y + 9);
    const pw = (r.planned / max) * barW;
    const aw = (r.actual / max) * barW;
    ctx.fillStyle = '#e3ddd0';
    ctx.fillRect(labelW, y, pw, 12);
    ctx.fillStyle = r.actual > r.planned ? '#b4452f' : '#2e7d6b';
    ctx.fillRect(labelW, y, aw, 12);
    ctx.fillStyle = '#5d6b68';
    ctx.textAlign = 'right';
    ctx.fillText('Rp ' + (r.actual / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt', width, y + 9);
  });
}

// Grouped bars: income vs spending for the last six months.
export function drawTrend(canvas, months) {
  const { ctx, width, height } = setup(canvas, 220);
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spending)), 1) * 1.15;
  const padL = 34;
  const padB = 22;
  const plotW = width - padL - 8;
  const plotH = height - padB - 8;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#8a948f';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const v = (max / 4) * g;
    const y = 8 + plotH - (v / max) * plotH;
    ctx.fillText(v.toFixed(0), padL - 6, y + 4);
    ctx.strokeStyle = '#e8e2d4';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(width - 8, y);
    ctx.stroke();
  }
  const slot = plotW / months.length;
  const bw = Math.min(22, (slot - 14) / 2);
  months.forEach((m, i) => {
    const x0 = padL + i * slot + (slot - bw * 2 - 4) / 2;
    const ih = (m.income / max) * plotH;
    const sh = (m.spending / max) * plotH;
    ctx.fillStyle = '#0f5257';
    ctx.fillRect(x0, 8 + plotH - ih, bw, ih);
    ctx.fillStyle = '#e8a33d';
    ctx.fillRect(x0 + bw + 4, 8 + plotH - sh, bw, sh);
    ctx.fillStyle = '#5d6b68';
    ctx.textAlign = 'center';
    ctx.fillText(m.month, padL + i * slot + slot / 2, height - 6);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f5257';
  ctx.fillText('■ Pemasukan', padL, 12);
  ctx.fillStyle = '#c97b1e';
  ctx.fillText('■ Pengeluaran', padL + 92, 12);
}
