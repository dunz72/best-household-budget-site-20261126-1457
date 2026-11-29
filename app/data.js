// DompetKeluarga — seed data for one Indonesian household, November 2026.
// Every figure is realistic for a family of four in Jakarta: amounts in rupiah.
// The site keeps this as the starting point; edits live in localStorage (see storage.js).

export const MONTH_LABEL = 'November 2026';

export const CATEGORIES = [
  { name: 'Belanja Harian', color: '#2e7d6b' },
  { name: 'Sewa & Utilitas', color: '#0f5257' },
  { name: 'Transport', color: '#c97b1e' },
  { name: 'Makan di Luar', color: '#b4452f' },
  { name: 'Hiburan', color: '#7a5ea3' },
  { name: 'Kesehatan', color: '#3d7ea6' },
  { name: 'Pendidikan', color: '#5a7d2a' },
  { name: 'Tabungan', color: '#8a6d1b' },
];

export const INCOME = [
  { label: 'Gaji bulanan', amount: 12500000 },
  { label: 'Freelance desain', amount: 1800000 },
];

export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Sewa apartemen', category: 'Sewa & Utilitas', amount: 2500000 },
  { id: 't02', date: '2026-11-01', desc: 'Listrik & air', category: 'Sewa & Utilitas', amount: 486000 },
  { id: 't03', date: '2026-11-02', desc: 'Belanja pasar minggu 1', category: 'Belanja Harian', amount: 412000 },
  { id: 't04', date: '2026-11-03', desc: 'Bensin motor', category: 'Transport', amount: 85000 },
  { id: 't05', date: '2026-11-04', desc: 'Internet & TV kabel', category: 'Sewa & Utilitas', amount: 349000 },
  { id: 't06', date: '2026-11-05', desc: 'Makan siang keluarga', category: 'Makan di Luar', amount: 186500 },
  { id: 't07', date: '2026-11-06', desc: 'Langganan streaming', category: 'Hiburan', amount: 54000 },
  { id: 't08', date: '2026-11-07', desc: 'Belanja bulanan supermarket', category: 'Belanja Harian', amount: 1128000 },
  { id: 't09', date: '2026-11-09', desc: 'Ojek online', category: 'Transport', amount: 42000 },
  { id: 't10', date: '2026-11-10', desc: 'Obat & vitamin apotek', category: 'Kesehatan', amount: 178000 },
  { id: 't11', date: '2026-11-11', desc: 'Buku & alat tulis anak', category: 'Pendidikan', amount: 235000 },
  { id: 't12', date: '2026-11-12', desc: 'Makan malam di resto', category: 'Makan di Luar', amount: 342000 },
  { id: 't13', date: '2026-11-14', desc: 'Belanja pasar minggu 2', category: 'Belanja Harian', amount: 386000 },
  { id: 't14', date: '2026-11-15', desc: 'Tol & parkir', category: 'Transport', amount: 96000 },
  { id: 't15', date: '2026-11-16', desc: 'Bioskop akhir pekan', category: 'Hiburan', amount: 210000 },
  { id: 't16', date: '2026-11-18', desc: 'Servis motor', category: 'Transport', amount: 320000 },
  { id: 't17', date: '2026-11-19', desc: 'Belanja pasar minggu 3', category: 'Belanja Harian', amount: 402000 },
  { id: 't18', date: '2026-11-21', desc: 'Kursus bahasa anak', category: 'Pendidikan', amount: 450000 },
  { id: 't19', date: '2026-11-22', desc: 'Makan siang kantor', category: 'Makan di Luar', amount: 128000 },
  { id: 't20', date: '2026-11-24', desc: 'Belanja pasar minggu 4', category: 'Belanja Harian', amount: 368000 },
  { id: 't21', date: '2026-11-25', desc: 'Check-up gigi', category: 'Kesehatan', amount: 250000 },
  { id: 't22', date: '2026-11-27', desc: 'Transfer ke tabungan', category: 'Tabungan', amount: 2000000 },
];

export const SEED_BUDGETS = {
  'Belanja Harian': 3000000,
  'Sewa & Utilitas': 3400000,
  Transport: 700000,
  'Makan di Luar': 600000,
  Hiburan: 300000,
  Kesehatan: 500000,
  Pendidikan: 800000,
  Tabungan: 2000000,
};

export const SEED_GOALS = [
  { id: 'g1', name: 'Dana Darurat', target: 30000000, saved: 18500000, note: 'Enam bulan biaya hidup, disimpan di deposito.' },
  { id: 'g2', name: 'Liburan Keluarga ke Bali', target: 8000000, saved: 3200000, note: 'Berangkat Juni 2027, empat orang, lima hari.' },
  { id: 'g3', name: 'DP Motor Baru', target: 12000000, saved: 7800000, note: 'Ganti motor lama yang sudah sepuluh tahun.' },
];

// Income vs spending (millions of rupiah) for the last six months.
export const MONTHLY_HISTORY = [
  { month: 'Jun', income: 13.8, spending: 9.1 },
  { month: 'Jul', income: 14.1, spending: 8.9 },
  { month: 'Agu', income: 14.3, spending: 9.4 },
  { month: 'Sep', income: 14.3, spending: 8.7 },
  { month: 'Okt', income: 14.3, spending: 9.0 },
  { month: 'Nov', income: 14.3, spending: 8.6 },
];

export const TIPS = [
  { title: 'Makan di Luar sudah lewat anggaran', body: 'Rp 656.500 dari Rp 600.000 (109%). Masak dua kali seminggu lagi bisa menghemat sekitar Rp 250.000 bulan depan.' },
  { title: 'Tabungan tepat sasaran', body: 'Rp 2.000.000 sudah masuk tabungan bulan ini — 14% dari penghasilan. Naikkan ke 15% dengan memangkas hiburan Rp 50.000.' },
  { title: 'Sisa anggaran masih longgar', body: 'Sisa Rp 3.692.500 belum terpakai. Pindahkan Rp 500.000 ke Dana Darurat selagi masih awal bulan.' },
];
