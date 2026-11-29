// Perencana anggaran: membaca angka dari formulir, menghitung hasilnya,
// dan menuliskannya ke #planner-result setiap kali sebuah angka berubah.

import { CATEGORIES } from './data.js';
import { fmtPct, fmtRp } from './format.js';

function num(form, name) {
  const v = Number(new FormData(form).get(name));
  return Number.isFinite(v) && v > 0 ? v : 0;
}

export function computePlan(form) {
  const income = num(form, 'income');
  const save = num(form, 'save');
  const goalLeft = num(form, 'goalLeft');
  let needs = 0;
  let wants = 0;
  const wantCats = new Set(['Makan di Luar', 'Hiburan']);
  for (const c of CATEGORIES) {
    if (c.name === 'Tabungan') continue;
    const v = num(form, 'cat-' + c.name);
    if (wantCats.has(c.name)) wants += v;
    else needs += v;
  }
  const spent = needs + wants;
  const left = income - spent - save;
  const months = save > 0 && goalLeft > 0 ? Math.ceil(goalLeft / save) : null;
  return { income, save, goalLeft, needs, wants, spent, left, months };
}

export function renderPlan(form, box) {
  const p = computePlan(form);
  const verdict =
    p.left < 0
      ? `<p class="verdict bad">Rencana ini tekor ${fmtRp(-p.left)} — potong keinginan atau turunkan target tabungan.</p>`
      : p.left === 0
        ? `<p class="verdict ok">Rencana ini pas: semua penghasilan sudah dialokasikan, tidak ada sisa longgar.</p>`
        : `<p class="verdict good">Rencana ini jalan: sisa ${fmtRp(p.left)} masih longgar setiap bulan.</p>`;
  const monthsLine =
    p.months === null
      ? 'Isi target tabungan dan sisa dana darurat untuk melihat perkiraan waktunya.'
      : `Dengan tabungan ${fmtRp(p.save)} per bulan, dana darurat yang kurang ${fmtRp(p.goalLeft)} tercapai dalam <b>${p.months} bulan</b>.`;
  box.innerHTML = `
<h2>Hasil rencanamu</h2>
<div class="cards">
  <div class="card"><span class="k">Kebutuhan pokok</span><strong>${fmtRp(p.needs)}</strong><span class="s">${p.income ? fmtPct(p.needs / p.income) : '—'} dari penghasilan (patokan ≤ 50%)</span></div>
  <div class="card"><span class="k">Keinginan</span><strong>${fmtRp(p.wants)}</strong><span class="s">${p.income ? fmtPct(p.wants / p.income) : '—'} dari penghasilan (patokan ≤ 30%)</span></div>
  <div class="card"><span class="k">Ditabung</span><strong>${fmtRp(p.save)}</strong><span class="s">${p.income ? fmtPct(p.save / p.income) : '—'} dari penghasilan (patokan ≥ 20%)</span></div>
  <div class="card"><span class="k">Sisa longgar</span><strong>${fmtRp(p.left)}</strong><span class="s">Penghasilan − belanja − tabungan</span></div>
</div>
${verdict}
<p>${monthsLine}</p>`;
}

export function bindPlanner(form) {
  const box = document.getElementById('planner-result');
  if (!form || !box) return;
  const update = () => renderPlan(form, box);
  form.addEventListener('input', update);
  update();
}
