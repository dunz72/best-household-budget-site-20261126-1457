// DompetKeluarga — router and wiring. Hash routes:
//
//   #/             dashboard
//   #/transaksi    transactions (list, search, add, delete)
//   #/anggaran     budgets by category (planned vs actual, editable)
//   #/tujuan       savings goals (add a deposit, add a goal)
//   #/grafik       charts: share by category, six-month trend
//   #/perencana    what-if budget planner
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, MONTHLY_HISTORY } from './data.js';
import { loadState, saveState, spentByCategory } from './storage.js';
import { drawBudgetBars, drawDonut, drawTrend } from './charts.js';
import { bindPlanner } from './planner.js';
import { budgets, chartsPage, dashboard, goals, missing, planner, transactions } from './views.js';

const app = document.getElementById('app');
let state = loadState();
let txFilter = { q: '', cat: '' };

function parseHash() {
  const [path, query] = location.hash.slice(1).split('?');
  const params = new URLSearchParams(query || '');
  return { path: path || '/', q: params.get('q') || '', cat: params.get('cat') || '' };
}

function navLinks(active) {
  const items = [
    ['#/', 'Dasbor'],
    ['#/transaksi', 'Transaksi'],
    ['#/anggaran', 'Anggaran'],
    ['#/tujuan', 'Tujuan'],
    ['#/grafik', 'Grafik'],
    ['#/perencana', 'Perencana'],
  ];
  return items
    .map(([href, label]) => `<a href="${href}" ${href === active ? 'aria-current="page"' : ''}>${label}</a>`)
    .join('');
}

function drawCharts(route) {
  const byCat = spentByCategory(state);
  const donut = document.getElementById('donut');
  if (donut) {
    drawDonut(
      donut,
      CATEGORIES.filter((c) => c.name !== 'Tabungan' && byCat[c.name]).map((c) => ({
        label: c.name,
        value: byCat[c.name],
        color: c.color,
      })),
    );
  }
  const trend = document.getElementById('trend');
  if (trend) drawTrend(trend, MONTHLY_HISTORY);
  const bars = document.getElementById('budgetbars');
  if (bars) {
    drawBudgetBars(
      bars,
      CATEGORIES.map((c) => ({
        label: c.name,
        planned: state.budgets[c.name] || 0,
        actual: byCat[c.name] || 0,
      })),
    );
  }
}

function wire(route) {
  const filterForm = document.getElementById('tx-filter');
  if (filterForm) {
    filterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(filterForm);
      const q = String(fd.get('q') || '').trim();
      const cat = String(fd.get('cat') || '');
      location.hash = '#/transaksi' + (q || cat ? `?q=${encodeURIComponent(q)}&cat=${encodeURIComponent(cat)}` : '');
    });
  }
  const addForm = document.getElementById('tx-add');
  if (addForm) {
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(addForm);
      const amount = Number(fd.get('amount'));
      if (!Number.isFinite(amount) || amount <= 0) return;
      state.transactions.push({
        id: 't' + Date.now().toString(36),
        date: String(fd.get('date')),
        desc: String(fd.get('desc')).trim(),
        category: String(fd.get('category')),
        amount,
      });
      saveState(state);
      render();
    });
  }
  document.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== btn.getAttribute('data-del'));
      saveState(state);
      render();
    });
  });
  document.querySelectorAll('.bedit').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = Number(new FormData(form).get('planned'));
      if (Number.isFinite(v) && v >= 0) {
        state.budgets[form.getAttribute('data-cat')] = v;
        saveState(state);
        render();
      }
    });
  });
  document.querySelectorAll('.gadd').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = Number(new FormData(form).get('amount'));
      const goal = state.goals.find((g) => g.id === form.getAttribute('data-goal'));
      if (goal && Number.isFinite(v) && v > 0) {
        goal.saved += v;
        saveState(state);
        render();
      }
    });
  });
  const goalForm = document.getElementById('goal-add');
  if (goalForm) {
    goalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(goalForm);
      const target = Number(fd.get('target'));
      const saved = Number(fd.get('saved'));
      const name = String(fd.get('name')).trim();
      if (!name || !Number.isFinite(target) || target <= 0) return;
      state.goals.push({
        id: 'g' + Date.now().toString(36),
        name,
        target,
        saved: Number.isFinite(saved) && saved > 0 ? saved : 0,
        note: 'Tujuan baru keluarga.',
      });
      saveState(state);
      render();
    });
  }
  const plannerForm = document.getElementById('planner-form');
  if (plannerForm) bindPlanner(plannerForm);
}

function render() {
  window.__shotReady = false;
  const { path, q, cat } = parseHash();
  txFilter = { q, cat };
  const route = '#/' + (path === '/' ? '' : path.slice(1));
  document.getElementById('nav').innerHTML = navLinks(route === '#/' ? '#/' : route);
  let html;
  let title;
  if (path === '/' || path === '') {
    html = dashboard(state);
    title = 'DompetKeluarga — Anggaran Rumah Tangga';
  } else if (path === '/transaksi') {
    html = transactions(state, txFilter);
    title = 'Transaksi | DompetKeluarga';
  } else if (path === '/anggaran') {
    html = budgets(state);
    title = 'Anggaran | DompetKeluarga';
  } else if (path === '/tujuan') {
    html = goals(state);
    title = 'Tujuan Tabungan | DompetKeluarga';
  } else if (path === '/grafik') {
    html = chartsPage(state);
    title = 'Grafik & Tren | DompetKeluarga';
  } else if (path === '/perencana') {
    html = planner(state);
    title = 'Perencana Anggaran | DompetKeluarga';
  } else {
    html = missing();
    title = 'Tidak ditemukan | DompetKeluarga';
  }
  document.title = title;
  app.innerHTML = html;
  drawCharts(route);
  wire(route);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
