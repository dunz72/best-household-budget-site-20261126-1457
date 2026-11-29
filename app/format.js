// Formatting helpers: rupiah amounts and Indonesian dates.

export function fmtRp(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function fmtShort(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return fmtRp(n);
}

export function fmtPct(n) {
  return Math.round(n * 100) + '%';
}

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_ID[m - 1]} ${y}`;
}
