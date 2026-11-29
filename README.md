# DompetKeluarga — Household Budget Site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/dunz72/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/dunz72/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A working household budget site for one Indonesian family, built for the
[make.fun best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## What it does

- **Dashboard** — monthly income vs spending, balance, savings rate and budget
  health, spending by category (donut chart), a six-month trend, recent
  transactions, and three actions worth taking this month.
- **Transactions** — every transaction with real figures, search and category
  filter, add a transaction, delete one. Stored in localStorage, so edits
  survive reloads and flow into the dashboard, budgets and charts.
- **Budgets** — planned vs actual per category with progress bars and an
  over-budget warning; each plan is editable.
- **Savings goals** — three family goals with progress, deposits, and a form
  to add a new goal.
- **Charts** — spending share per category and the six-month income-vs-spending
  trend, drawn with the site's own canvas code.
- **Planner** — a what-if calculator: change income, category spending and the
  monthly savings target, and see the 50/30/20 split, the leftover, and how
  many months until the emergency fund is full.

All figures are realistic for a family of four in Jakarta, in rupiah, for
November 2026. The design is original: warm paper, deep teal and amber, with
a layout that works on a phone as well as a desktop.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files under `app/`, no build step, no network request: vanilla JS and
CSS, source split into single-job files (`data.js`, `storage.js`, `format.js`,
`views.js`, `charts.js`, `planner.js`, `main.js`). Charts are drawn with the
canvas 2D API; no library is vendored.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored `buildDossier` library.

## License

MIT — see [LICENSE](LICENSE).
