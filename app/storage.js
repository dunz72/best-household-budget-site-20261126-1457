// Persistence: the household's data lives in localStorage, seeded from data.js
// on first visit. Every add, edit and delete writes back here, so changes
// survive a reload. Nothing leaves the browser.

import { INCOME, SEED_BUDGETS, SEED_GOALS, SEED_TRANSACTIONS } from './data.js';

const KEY = 'dompetkeluarga-v1';

function seed() {
  return {
    income: INCOME.map((i) => ({ ...i })),
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SEED_BUDGETS },
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(KEY, JSON.stringify(s));
      return s;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object') return seed();
    return parsed;
  } catch {
    return seed();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  const s = seed();
  saveState(s);
  return s;
}

// ---- derived figures, computed from the stored state ----

export function totalIncome(state) {
  return state.income.reduce((sum, i) => sum + i.amount, 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const t of state.transactions) out[t.category] = (out[t.category] || 0) + t.amount;
  return out;
}

export function totalSpent(state) {
  return state.transactions
    .filter((t) => t.category !== 'Tabungan')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSaved(state) {
  return state.transactions
    .filter((t) => t.category === 'Tabungan')
    .reduce((sum, t) => sum + t.amount, 0);
}
