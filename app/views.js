// HTML for each page, built from the household's state. Every value is escaped
// before it goes into the page. Pages are reached by hash links in the nav.

import { CATEGORIES, MONTHLY_HISTORY, MONTH_LABEL, TIPS } from './data.js';
import { fmtDate, fmtPct, fmtRp, fmtShort } from './format.js';
import { spentByCategory, totalIncome, totalSaved, totalSpent } from './storage.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function catColor(name) {
  return (CATEGORIES.find((c) => c.name === name) || {}).color || '#666';
}

function health(income, spent, saved) {
  const rate = saved / income;
  if (rate >= 0.2) return { label: 'Sehat', cls: 'good', note: 'Tabungan di atas 20% penghasilan — keuangan keluarga dalam kondisi baik.' };
  if (rate >= 0.1) return { label: 'Cukup', cls: 'ok', note: 'Tabungan 10–20% penghasilan. Masih ada ruang untuk menaikkan dana darurat.' };
  return { label: 'Perlu perhatian', cls: 'bad', note: 'Tabungan di bawah 10% penghasilan. Cek kategori yang lewat anggaran.' };
}

export function dashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const saved = totalSaved(state);
  const left = income - spent - saved;
  const h = health(income, spent, saved);
  const byCat = spentByCategory(state);
  const slices = CATEGORIES.filter((c) => c.name !== 'Tabungan' && byCat[c.name])
    .map((c) => ({ label: c.name, value: byCat[c.name], color: c.color }));
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const over = CATEGORIES.filter((c) => c.name !== 'Tabungan' && (byCat[c.name] || 0) > state.budgets[c.name]);

  return `
<h1>Dasbor Anggaran — ${escape(MONTH_LABEL)}</h1>
<p class="lede">Satu layar untuk seluruh uang keluarga bulan ini: masuk, keluar, ditabung, dan sisa yang masih bisa diatur.</p>
<section class="cards">
  <div class="card"><span class="k">Pemasukan</span><strong>${fmtRp(income)}</strong><span class="s">${state.income.map((i) => escape(i.label)).join(' + ')}</span></div>
  <div class="card"><span class="k">Pengeluaran</span><strong>${fmtRp(spent)}</strong><span class="s">${state.transactions.filter((t) => t.category !== 'Tabungan').length} transaksi</span></div>
  <div class="card"><span class="k">Ditabung</span><strong>${fmtRp(saved)}</strong><span class="s">Tingkat tabungan ${fmtPct(saved / income)}</span></div>
  <div class="card"><span class="k">Sisa bulan ini</span><strong>${fmtRp(left)}</strong><span class="s">Belum terpakai dari penghasilan</span></div>
</section>
<section class="panel health ${h.cls}">
  <h2>Kesehatan anggaran: ${h.label}</h2>
  <p>${h.note}${over.length ? ` Kategori lewat anggaran: ${over.map((c) => escape(c.name)).join(', ')}.` : ' Tidak ada kategori yang lewat anggaran.'}</p>
</section>
<div class="grid2">
  <section class="panel">
    <h2>Belanja per kategori</h2>
    <canvas id="donut" aria-label="Diagram belanja per kategori"></canvas>
    <ul class="legend">${slices.map((s) => `<li><i style="background:${s.color}"></i>${escape(s.label)} <b>${fmtShort(s.value)}</b></li>`).join('')}</ul>
  </section>
  <section class="panel">
    <h2>Tren enam bulan</h2>
    <canvas id="trend" aria-label="Grafik pemasukan dan pengeluaran enam bulan"></canvas>
    <p class="note">Pemasukan stabil di Rp 14,3 jt sejak Agustus; pengeluaran November Rp 8,6 jt, terendah dalam enam bulan.</p>
  </section>
</div>
<section class="panel">
  <h2>Transaksi terakhir</h2>
  <table class="tx">
    <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="r">Jumlah</th></tr></thead>
    <tbody>${recent.map((t) => `<tr><td>${fmtDate(t.date)}</td><td>${escape(t.desc)}</td><td><span class="chip" style="--c:${catColor(t.category)}">${escape(t.category)}</span></td><td class="r">${fmtRp(t.amount)}</td></tr>`).join('')}</tbody>
  </table>
  <p><a class="btn" href="#/transaksi">Lihat semua transaksi &rarr;</a></p>
</section>
<section class="panel tips">
  <h2>Tiga hal yang bisa dilakukan bulan ini</h2>
  <ol>${TIPS.map((t) => `<li><b>${escape(t.title)}.</b> ${escape(t.body)}</li>`).join('')}</ol>
</section>`;
}

export function transactions(state, filter) {
  const byCat = spentByCategory(state);
  const q = (filter.q || '').toLowerCase();
  const cat = filter.cat || '';
  const rows = [...state.transactions]
    .filter((t) => (!cat || t.category === cat) && (!q || t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const options = CATEGORIES.map((c) => `<option value="${escape(c.name)}" ${c.name === cat ? 'selected' : ''}>${escape(c.name)}</option>`).join('');

  return `
<h1>Transaksi</h1>
<p class="lede">Semua pemasukan dan pengeluaran ${escape(MONTH_LABEL)} — ${state.transactions.length} transaksi, total keluar ${fmtRp(totalSpent(state))} dan ditabung ${fmtRp(totalSaved(state))}.</p>
<form id="tx-filter" class="filter">
  <label>Cari <input type="search" name="q" value="${escape(filter.q || '')}" placeholder="mis. pasar, bensin, resto"></label>
  <label>Kategori
    <select name="cat"><option value="">Semua kategori</option>${options}</select>
  </label>
  <button class="btn" type="submit">Terapkan</button>
</form>
<table class="tx">
  <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="r">Jumlah</th><th></th></tr></thead>
  <tbody>${rows.length ? rows.map((t) => `<tr>
    <td>${fmtDate(t.date)}</td><td>${escape(t.desc)}</td>
    <td><span class="chip" style="--c:${catColor(t.category)}">${escape(t.category)}</span></td>
    <td class="r">${fmtRp(t.amount)}</td>
    <td><button class="del" data-del="${t.id}" type="button">Hapus</button></td>
  </tr>`).join('') : '<tr><td colspan="5">Tidak ada transaksi yang cocok.</td></tr>'}</tbody>
</table>
<section class="panel">
  <h2>Tambah transaksi</h2>
  <form id="tx-add" class="addform">
    <label>Tanggal <input type="date" name="date" value="2026-11-28" required></label>
    <label>Keterangan <input type="text" name="desc" placeholder="mis. Belanja sayur" required></label>
    <label>Kategori <select name="category">${CATEGORIES.map((c) => `<option>${escape(c.name)}</option>`).join('')}</select></label>
    <label>Jumlah (Rp) <input type="number" name="amount" min="1000" step="500" placeholder="150000" required></label>
    <button class="btn primary" type="submit">Simpan transaksi</button>
  </form>
  <p class="note">Tersimpan di peramban ini dan langsung mengubah dasbor, anggaran, dan grafik.</p>
</section>`;
}

export function budgets(state) {
  const byCat = spentByCategory(state);
  const rows = CATEGORIES.map((c) => {
    const planned = state.budgets[c.name] || 0;
    const actual = byCat[c.name] || 0;
    const pct = planned ? actual / planned : 0;
    const cls = pct > 1 ? 'over' : pct > 0.9 ? 'warn' : 'ok';
    return { ...c, planned, actual, pct, cls };
  });
  const totalPlanned = rows.reduce((s, r) => s + r.planned, 0);
  const totalActual = rows.reduce((s, r) => s + r.actual, 0);

  return `
<h1>Anggaran per Kategori</h1>
<p class="lede">Rencana lawan kenyataan bulan ini. Total rencana ${fmtRp(totalPlanned)}, sudah terpakai ${fmtRp(totalActual)} (${fmtPct(totalActual / totalPlanned)}).</p>
<section class="panel">
  <canvas id="budgetbars" aria-label="Grafik anggaran lawan realisasi"></canvas>
  <p class="note">Batang hijau berarti masih dalam anggaran, merah berarti lewat. Garis abu-abu adalah batas rencana.</p>
</section>
<ul class="budgetlist">
  ${rows.map((r) => `<li class="budget ${r.cls}">
    <div class="bhead"><b>${escape(r.name)}</b><span>${fmtRp(r.actual)} dari ${fmtRp(r.planned)}</span></div>
    <div class="bar"><i style="width:${Math.min(r.pct * 100, 100)}%"></i></div>
    <div class="bfoot"><span>${fmtPct(r.pct)} terpakai</span><span>${r.pct > 1 ? 'Lewat ' + fmtRp(r.actual - r.planned) : 'Sisa ' + fmtRp(r.planned - r.actual)}</span></div>
    <form class="bedit" data-cat="${escape(r.name)}">
      <label>Ubah rencana <input type="number" name="planned" min="0" step="50000" value="${r.planned}"> <button class="btn" type="submit">Simpan</button></label>
    </form>
  </li>`).join('')}
</ul>
<p class="note">Satu kategori lewat anggaran bulan ini: Makan di Luar, 109% dari rencana. Mengurangi dua kali makan di luar bisa mengembalikan Rp 250.000 ke tabungan.</p>`;
}

export function goals(state) {
  return `
<h1>Tujuan Tabungan</h1>
<p class="lede">Tiga tujuan keluarga beserta kemajuannya. Setiap setor langsung menggerakkan batang dan tanggal perkiraan tercapai.</p>
<ul class="goals">
  ${state.goals.map((g) => {
    const pct = g.saved / g.target;
    const left = g.target - g.saved;
    return `<li class="panel goal">
    <div class="bhead"><h2>${escape(g.name)}</h2><b>${fmtPct(pct)}</b></div>
    <p>${escape(g.note)}</p>
    <div class="bar big"><i style="width:${Math.min(pct * 100, 100)}%"></i></div>
    <div class="bfoot"><span>Terkumpul ${fmtRp(g.saved)}</span><span>Target ${fmtRp(g.target)}</span></div>
    <p class="note">Kurang ${fmtRp(left)} lagi.</p>
    <form class="gadd" data-goal="${g.id}">
      <label>Tambah setoran (Rp) <input type="number" name="amount" min="10000" step="10000" placeholder="250000" required></label>
      <button class="btn primary" type="submit">Setor</button>
    </form>
  </li>`;
  }).join('')}
</ul>
<section class="panel">
  <h2>Tambah tujuan baru</h2>
  <form id="goal-add" class="addform">
    <label>Nama tujuan <input type="text" name="name" placeholder="mis. Renovasi dapur" required></label>
    <label>Target (Rp) <input type="number" name="target" min="100000" step="100000" placeholder="5000000" required></label>
    <label>Sudah terkumpul (Rp) <input type="number" name="saved" min="0" step="100000" value="0" required></label>
    <button class="btn primary" type="submit">Buat tujuan</button>
  </form>
</section>`;
}

export function chartsPage(state) {
  const byCat = spentByCategory(state);
  const slices = CATEGORIES.filter((c) => c.name !== 'Tabungan' && byCat[c.name])
    .map((c) => ({ label: c.name, value: byCat[c.name], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const biggest = slices[0];
  const total = slices.reduce((s, x) => s + x.value, 0);

  return `
<h1>Grafik &amp; Tren</h1>
<p class="lede">Ke mana uang keluarga pergi, dan bagaimana polanya dalam enam bulan terakhir.</p>
<div class="grid2">
  <section class="panel">
    <h2>Porsi belanja per kategori</h2>
    <canvas id="donut" aria-label="Diagram belanja per kategori"></canvas>
    <ul class="legend">${slices.map((s) => `<li><i style="background:${s.color}"></i>${escape(s.label)} <b>${fmtShort(s.value)} · ${fmtPct(s.value / total)}</b></li>`).join('')}</ul>
  </section>
  <section class="panel">
    <h2>Enam bulan terakhir</h2>
    <canvas id="trend" aria-label="Grafik pemasukan dan pengeluaran enam bulan"></canvas>
    <p class="note">Pemasukan stabil di Rp 14,3 jt; pengeluaran bergerak antara Rp 8,6–9,4 jt.</p>
  </section>
</div>
<section class="panel">
  <h2>Yang paling besar</h2>
  <p><b>${escape(biggest.label)}</b> adalah pos terbesar bulan ini: ${fmtRp(biggest.value)}, ${fmtPct(biggest.value / total)} dari seluruh pengeluaran. Di dalamnya ada sewa Rp 2,5 jt, listrik &amp; air Rp 486.000, dan internet Rp 349.000 — ketiganya biaya tetap yang hampir tidak bisa dipangkas, jadi penghematan paling masuk akal ada di pos kedua dan ketiga.</p>
  <table class="tx">
    <thead><tr><th>#</th><th>Kategori</th><th class="r">Jumlah</th><th class="r">Porsi</th></tr></thead>
    <tbody>${slices.map((s, i) => `<tr><td>${i + 1}</td><td><span class="chip" style="--c:${s.color}">${escape(s.label)}</span></td><td class="r">${fmtRp(s.value)}</td><td class="r">${fmtPct(s.value / total)}</td></tr>`).join('')}</tbody>
  </table>
</section>`;
}

export function planner(state) {
  const income = totalIncome(state);
  const byCat = spentByCategory(state);
  const spent = totalSpent(state);
  const fields = CATEGORIES.filter((c) => c.name !== 'Tabungan').map((c) => `
    <label>${escape(c.name)}
      <input type="number" name="cat-${escape(c.name)}" min="0" step="50000" value="${byCat[c.name] || 0}">
    </label>`).join('');

  return `
<h1>Perencana Anggaran</h1>
<p class="lede">Coba-coba sebelum bulan berjalan: ubah angka di bawah dan lihat langsung berapa yang tersisa untuk ditabung, berapa lama dana darurat tercapai, dan apakah rencanamu mengikuti aturan 50/30/20.</p>
<section class="panel">
  <form id="planner-form" class="addform">
    <label>Penghasilan bulanan (Rp) <input type="number" name="income" min="0" step="100000" value="${income}"></label>
    ${fields}
    <label>Target tabungan bulanan (Rp) <input type="number" name="save" min="0" step="100000" value="${totalSaved(state)}"></label>
    <label>Dana darurat yang kurang (Rp) <input type="number" name="goalLeft" min="0" step="100000" value="11500000"></label>
  </form>
</section>
<section class="panel" id="planner-result" aria-live="polite"></section>
<section class="panel">
  <h2>Aturan 50/30/20 sebagai patokan</h2>
  <p>Untuk penghasilan ${fmtRp(income)}: kebutuhan pokok sebaiknya di bawah ${fmtRp(income * 0.5)}, keinginan di bawah ${fmtRp(income * 0.3)}, dan tabungan minimal ${fmtRp(income * 0.2)}. Bulan ini kebutuhan pokok keluarga (sewa, utilitas, belanja, transport, kesehatan, pendidikan) mencapai ${fmtRp(spent - (byCat['Makan di Luar'] || 0) - (byCat.Hiburan || 0))} — sekitar ${fmtPct((spent - (byCat['Makan di Luar'] || 0) - (byCat.Hiburan || 0)) / income)} dari penghasilan, masih di bawah batas 50%.</p>
</section>`;
}

export function missing() {
  return `<h1>Halaman tidak ditemukan</h1>
<p>Tidak ada halaman di alamat ini. <a href="#/">Kembali ke dasbor</a>.</p>`;
}

export { MONTHLY_HISTORY };
