/* Kantong Rumah — data.js
   Satu tugas: data keluarga dan penyimpanan.
   Kategori, anggaran bulanan, transaksi contoh keluarga Sartika,
   plus baca/tulis localStorage. Tidak ada network request di sini. */

(function () {
  'use strict';

  var STORE_KEY = 'kantong-rumah-v1';

  /* Bulan-bulan yang punya data contoh, dipakai pemilih bulan. */
  var AVAILABLE_MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

  /* Kategori pengeluaran dan pemasukan, lengkap dengan warna diagram. */
  var CATEGORIES = [
    { id: 'belanja',    label: 'Belanja Harian', color: '#0e5f56' },
    { id: 'tagihan',    label: 'Tagihan Rumah',  color: '#e8a33d' },
    { id: 'transport',  label: 'Transport',      color: '#4a7fb5' },
    { id: 'makan',      label: 'Makan di Luar',  color: '#d95d39' },
    { id: 'sekolah',    label: 'Sekolah Anak',   color: '#7a5ea8' },
    { id: 'hiburan',    label: 'Hiburan',        color: '#3d9b8f' },
    { id: 'kesehatan',  label: 'Kesehatan',      color: '#b3372a' },
    { id: 'tabungan',   label: 'Tabungan',       color: '#2e7d4f' },
    { id: 'lainnya',    label: 'Lainnya',        color: '#8a8378' },
    { id: 'gaji',       label: 'Gaji',           color: '#2e7d4f' },
    { id: 'usaha',      label: 'Usaha Sampingan', color: '#0e5f56' },
    { id: 'lain-masuk', label: 'Pemasukan Lain', color: '#8a8378' }
  ];

  var EXPENSE_CATEGORIES = ['belanja', 'tagihan', 'transport', 'makan', 'sekolah', 'hiburan', 'kesehatan', 'tabungan', 'lainnya'];
  var INCOME_CATEGORIES = ['gaji', 'usaha', 'lain-masuk'];

  /* Anggaran bulanan keluarga (rupiah) — batas tiap kategori. */
  var DEFAULT_BUDGETS = {
    belanja: 2400000,
    tagihan: 1250000,
    transport: 900000,
    makan: 800000,
    sekolah: 1500000,
    hiburan: 400000,
    kesehatan: 500000,
    tabungan: 2000000,
    lainnya: 300000
  };

  /* Transaksi contoh: keluarga Sartika, empat orang, November 2026
     dan lima bulan sebelumnya untuk laporan enam bulan. */
  function seedTransactions() {
    var rows = [
      /* --- November 2026: pemasukan --- */
      ['2026-11-01', 'masuk', 'gaji', 8200000, 'Gaji bulanan — Ayah (kantor)'],
      ['2026-11-01', 'masuk', 'gaji', 5400000, 'Gaji bulanan — Ibu (guru)'],
      ['2026-11-08', 'masuk', 'usaha', 1250000, 'Jualan kue pesanan tetangga'],
      ['2026-11-15', 'masuk', 'usaha', 860000, 'Jasa les privat anak tetangga'],
      ['2026-11-22', 'masuk', 'lain-masuk', 450000, 'Uang kembali dari arisan'],
      /* --- November 2026: pengeluaran --- */
      ['2026-11-02', 'keluar', 'belanja', 486000, 'Belanja mingguan pasar Minggu'],
      ['2026-11-03', 'keluar', 'tagihan', 412000, 'Listrik PLN November'],
      ['2026-11-03', 'keluar', 'tagihan', 185000, 'Air PDAM November'],
      ['2026-11-04', 'keluar', 'transport', 100000, 'Bensin motor — minggu 1'],
      ['2026-11-05', 'keluar', 'makan', 132000, 'Makan malam keluarga di warteg'],
      ['2026-11-06', 'keluar', 'sekolah', 750000, 'SPP anak pertama November'],
      ['2026-11-06', 'keluar', 'sekolah', 650000, 'SPP anak kedua November'],
      ['2026-11-07', 'keluar', 'tabungan', 2000000, 'Setor tabungan pendidikan'],
      ['2026-11-09', 'keluar', 'belanja', 523000, 'Belanja mingguan pasar Minggu'],
      ['2026-11-10', 'keluar', 'hiburan', 175000, 'Nonton bioskop berempat'],
      ['2026-11-11', 'keluar', 'transport', 100000, 'Bensin motor — minggu 2'],
      ['2026-11-12', 'keluar', 'makan', 98000, 'Jajan sore anak-anak'],
      ['2026-11-13', 'keluar', 'kesehatan', 215000, 'Periksa gigi Ibu'],
      ['2026-11-14', 'keluar', 'belanja', 445000, 'Belanja mingguan + gas LPG'],
      ['2026-11-15', 'keluar', 'tagihan', 325000, 'Internet rumah November'],
      ['2026-11-16', 'keluar', 'makan', 156000, 'Makan siang keluarga hari Minggu'],
      ['2026-11-18', 'keluar', 'transport', 100000, 'Bensin motor — minggu 3'],
      ['2026-11-19', 'keluar', 'belanja', 398000, 'Belanja mingguan pasar Minggu'],
      ['2026-11-20', 'keluar', 'hiburan', 120000, 'Langganan streaming keluarga'],
      ['2026-11-21', 'keluar', 'lainnya', 85000, 'Potong rambut anak pertama'],
      ['2026-11-23', 'keluar', 'makan', 142000, 'Beli ayam goreng untuk bekal'],
      ['2026-11-24', 'keluar', 'transport', 100000, 'Bensin motor — minggu 4'],
      ['2026-11-25', 'keluar', 'belanja', 372000, 'Belanja mingguan pasar Minggu'],
      ['2026-11-26', 'keluar', 'kesehatan', 96000, 'Obat flu + vitamin anak'],
      /* --- Ringkasan bulan-bulan sebelumnya (untuk laporan) --- */
      ['2026-06-05', 'masuk', 'gaji', 13200000, 'Gaji bulanan Juni'],
      ['2026-06-20', 'masuk', 'usaha', 1400000, 'Usaha sampingan Juni'],
      ['2026-06-28', 'keluar', 'belanja', 2350000, 'Belanja Juni'],
      ['2026-06-28', 'keluar', 'tagihan', 1180000, 'Tagihan Juni'],
      ['2026-06-28', 'keluar', 'transport', 840000, 'Transport Juni'],
      ['2026-06-28', 'keluar', 'makan', 720000, 'Makan di luar Juni'],
      ['2026-06-28', 'keluar', 'sekolah', 1400000, 'Sekolah Juni'],
      ['2026-06-28', 'keluar', 'hiburan', 380000, 'Hiburan Juni'],
      ['2026-06-28', 'keluar', 'kesehatan', 310000, 'Kesehatan Juni'],
      ['2026-06-28', 'keluar', 'tabungan', 1800000, 'Tabungan Juni'],
      ['2026-07-05', 'masuk', 'gaji', 13400000, 'Gaji bulanan Juli'],
      ['2026-07-20', 'masuk', 'usaha', 1750000, 'Usaha sampingan Juli'],
      ['2026-07-28', 'keluar', 'belanja', 2480000, 'Belanja Juli'],
      ['2026-07-28', 'keluar', 'tagihan', 1210000, 'Tagihan Juli'],
      ['2026-07-28', 'keluar', 'transport', 860000, 'Transport Juli'],
      ['2026-07-28', 'keluar', 'makan', 690000, 'Makan di luar Juli'],
      ['2026-07-28', 'keluar', 'sekolah', 1400000, 'Sekolah Juli'],
      ['2026-07-28', 'keluar', 'hiburan', 420000, 'Hiburan Juli'],
      ['2026-07-28', 'keluar', 'kesehatan', 450000, 'Kesehatan Juli'],
      ['2026-07-28', 'keluar', 'tabungan', 2000000, 'Tabungan Juli'],
      ['2026-08-05', 'masuk', 'gaji', 13400000, 'Gaji bulanan Agustus'],
      ['2026-08-20', 'masuk', 'usaha', 1980000, 'Usaha sampingan Agustus'],
      ['2026-08-28', 'keluar', 'belanja', 2610000, 'Belanja Agustus'],
      ['2026-08-28', 'keluar', 'tagihan', 1260000, 'Tagihan Agustus'],
      ['2026-08-28', 'keluar', 'transport', 880000, 'Transport Agustus'],
      ['2026-08-28', 'keluar', 'makan', 810000, 'Makan di luar Agustus'],
      ['2026-08-28', 'keluar', 'sekolah', 1650000, 'Sekolah Agustus (buku baru)'],
      ['2026-08-28', 'keluar', 'hiburan', 350000, 'Hiburan Agustus'],
      ['2026-08-28', 'keluar', 'kesehatan', 280000, 'Kesehatan Agustus'],
      ['2026-08-28', 'keluar', 'tabungan', 2000000, 'Tabungan Agustus'],
      ['2026-09-05', 'masuk', 'gaji', 13600000, 'Gaji bulanan September'],
      ['2026-09-20', 'masuk', 'usaha', 1620000, 'Usaha sampingan September'],
      ['2026-09-28', 'keluar', 'belanja', 2390000, 'Belanja September'],
      ['2026-09-28', 'keluar', 'tagihan', 1190000, 'Tagihan September'],
      ['2026-09-28', 'keluar', 'transport', 870000, 'Transport September'],
      ['2026-09-28', 'keluar', 'makan', 740000, 'Makan di luar September'],
      ['2026-09-28', 'keluar', 'sekolah', 1400000, 'Sekolah September'],
      ['2026-09-28', 'keluar', 'hiburan', 390000, 'Hiburan September'],
      ['2026-09-28', 'keluar', 'kesehatan', 520000, 'Kesehatan September'],
      ['2026-09-28', 'keluar', 'tabungan', 2000000, 'Tabungan September'],
      ['2026-10-05', 'masuk', 'gaji', 13600000, 'Gaji bulanan Oktober'],
      ['2026-10-20', 'masuk', 'usaha', 2100000, 'Usaha sampingan Oktober'],
      ['2026-10-28', 'keluar', 'belanja', 2520000, 'Belanja Oktober'],
      ['2026-10-28', 'keluar', 'tagihan', 1230000, 'Tagihan Oktober'],
      ['2026-10-28', 'keluar', 'transport', 900000, 'Transport Oktober'],
      ['2026-10-28', 'keluar', 'makan', 780000, 'Makan di luar Oktober'],
      ['2026-10-28', 'keluar', 'sekolah', 1400000, 'Sekolah Oktober'],
      ['2026-10-28', 'keluar', 'hiburan', 410000, 'Hiburan Oktober'],
      ['2026-10-28', 'keluar', 'kesehatan', 340000, 'Kesehatan Oktober'],
      ['2026-10-28', 'keluar', 'tabungan', 2000000, 'Tabungan Oktober']
    ];
    return rows.map(function (r, i) {
      return { id: 't' + (i + 1), date: r[0], type: r[1], category: r[2], amount: r[3], note: r[4] };
    });
  }

  function defaultState() {
    return {
      budgets: Object.assign({}, DEFAULT_BUDGETS),
      transactions: seedTransactions(),
      nextId: 1000
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) return defaultState();
      return parsed;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(state) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* penyimpanan penuh: tetap jalan di memori */ }
  }

  function resetState() {
    try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* abaikan */ }
    return defaultState();
  }

  /* --- Pembantu angka dan tanggal --- */

  function formatRupiah(n) {
    return 'Rp ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function monthKey(dateStr) { return dateStr.slice(0, 7); }

  function monthLabel(key) {
    var months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var parts = key.split('-');
    return months[parseInt(parts[1], 10) - 1] + ' ' + parts[0];
  }

  function monthKeyShort(key) {
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var parts = key.split('-');
    return months[parseInt(parts[1], 10) - 1] + ' ' + parts[0].slice(2);
  }

  function previousMonths(key, count) {
    var parts = key.split('-');
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var out = [];
    for (var i = count - 1; i >= 0; i--) {
      var d = new Date(y, m - 1 - i, 1);
      var mm = String(d.getMonth() + 1).padStart(2, '0');
      out.push(d.getFullYear() + '-' + mm);
    }
    return out;
  }

  function categoryLabel(id) {
    var found = null;
    CATEGORIES.forEach(function (c) { if (c.id === id) found = c; });
    return found ? found.label : id;
  }

  function categoryColor(id) {
    var found = null;
    CATEGORIES.forEach(function (c) { if (c.id === id) found = c; });
    return found ? found.color : '#8a8378';
  }

  window.KantongData = {
    CATEGORIES: CATEGORIES,
    AVAILABLE_MONTHS: AVAILABLE_MONTHS,
    EXPENSE_CATEGORIES: EXPENSE_CATEGORIES,
    INCOME_CATEGORIES: INCOME_CATEGORIES,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    formatRupiah: formatRupiah,
    monthKey: monthKey,
    monthLabel: monthLabel,
    monthKeyShort: monthKeyShort,
    previousMonths: previousMonths,
    categoryLabel: categoryLabel,
    categoryColor: categoryColor
  };
})();
