/* Kantong Rumah — views.js
   Satu tugas: mengubah state menjadi HTML di tiap halaman.
   Tidak menyimpan apa pun; semua hitung dari state yang diberikan. */

(function () {
  'use strict';

  var D = window.KantongData;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function txsInMonth(state, month) {
    return state.transactions.filter(function (t) { return D.monthKey(t.date) === month; });
  }

  function sumByType(list, type) {
    var total = 0;
    list.forEach(function (t) { if (t.type === type) total += t.amount; });
    return total;
  }

  function spentByCategory(state, month) {
    var out = {};
    D.EXPENSE_CATEGORIES.forEach(function (id) { out[id] = 0; });
    txsInMonth(state, month).forEach(function (t) {
      if (t.type === 'keluar' && out[t.category] !== undefined) out[t.category] += t.amount;
    });
    return out;
  }

  /* --- Dasbor --- */

  function renderDashboard(state, month) {
    var list = txsInMonth(state, month);
    var income = sumByType(list, 'masuk');
    var expense = sumByType(list, 'keluar');
    var balance = income - expense;
    var budgetTotal = 0;
    Object.keys(state.budgets).forEach(function (k) { budgetTotal += state.budgets[k]; });
    var saved = spentByCategory(state, month).tabungan || 0;

    document.getElementById('dashMonthLabel').textContent = '— ' + D.monthLabel(month);
    var cards = document.getElementById('summaryCards');
    cards.innerHTML =
      '<div class="card"><div class="label">Pemasukan</div><div class="value">' + D.formatRupiah(income) + '</div><div class="sub">' + list.filter(function (t) { return t.type === 'masuk'; }).length + ' pemasukan bulan ini</div></div>' +
      '<div class="card warn"><div class="label">Pengeluaran</div><div class="value">' + D.formatRupiah(expense) + '</div><div class="sub">' + Math.round((expense / Math.max(income, 1)) * 100) + '% dari pemasukan</div></div>' +
      '<div class="card' + (balance >= 0 ? ' good' : '') + '"><div class="label">Sisa bulan ini</div><div class="value' + (balance < 0 ? ' neg' : '') + '">' + D.formatRupiah(balance) + '</div><div class="sub">' + (balance >= 0 ? 'Masih aman — bisa ditabung' : 'Pengeluaran melebihi pemasukan') + '</div></div>' +
      '<div class="card good"><div class="label">Tabungan</div><div class="value">' + D.formatRupiah(saved) + '</div><div class="sub">dari target ' + D.formatRupiah(state.budgets.tabungan) + '</div></div>';

    /* Donat pengeluaran per kategori. */
    var spent = spentByCategory(state, month);
    var slices = [];
    D.EXPENSE_CATEGORIES.forEach(function (id) {
      if (spent[id] > 0) slices.push({ label: D.categoryLabel(id), value: spent[id], color: D.categoryColor(id) });
    });
    slices.sort(function (a, b) { return b.value - a.value; });
    window.KantongCharts.drawDonut(document.getElementById('donutChart'), slices);
    var legend = document.getElementById('donutLegend');
    var donutTotal = slices.reduce(function (sum, s) { return sum + s.value; }, 0);
    legend.innerHTML = slices.map(function (s) {
      return '<li><span class="dot" style="background:' + s.color + '"></span>' + esc(s.label) +
        '<span class="amt">' + D.formatRupiah(s.value) + ' · ' + Math.round((s.value / donutTotal) * 100) + '%</span></li>';
    }).join('') || '<li>Belum ada pengeluaran bulan ini.</li>';

    /* Pratinjau anggaran: 3 kategori dengan pemakaian terbesar. */
    var rows = D.EXPENSE_CATEGORIES.map(function (id) {
      return { id: id, spent: spent[id], budget: state.budgets[id] || 0 };
    }).filter(function (r) { return r.budget > 0; })
      .sort(function (a, b) { return (b.spent / b.budget) - (a.spent / a.budget); })
      .slice(0, 3);
    document.getElementById('budgetPreview').innerHTML = rows.map(function (r) {
      var pct = Math.round((r.spent / r.budget) * 100);
      var cls = pct > 100 ? 'over' : (pct >= 80 ? 'near' : '');
      return '<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between"><strong>' + esc(D.categoryLabel(r.id)) + '</strong><span class="pct ' + (pct > 100 ? 'over' : '') + '">' + pct + '%</span></div>' +
        '<div class="bar"><i class="' + cls + '" style="width:' + Math.min(pct, 100) + '%"></i></div>' +
        '<div class="muted" style="font-size:0.88rem">' + D.formatRupiah(r.spent) + ' dari ' + D.formatRupiah(r.budget) + '</div></div>';
    }).join('');

    /* Transaksi terbaru (5 terakhir). */
    var recent = list.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 5);
    document.getElementById('recentList').innerHTML = recent.map(function (t) {
      var sign = t.type === 'masuk' ? '+' : '−';
      return '<div class="txline"><div><div class="note">' + esc(t.note) + '</div><div class="meta">' + t.date + ' · ' + esc(D.categoryLabel(t.category)) + '</div></div>' +
        '<div class="amt" style="color:' + (t.type === 'masuk' ? '#2e7d4f' : '#b3372a') + '">' + sign + ' ' + D.formatRupiah(t.amount) + '</div></div>';
    }).join('') || '<p class="muted">Belum ada transaksi bulan ini.</p>';
  }

  /* --- Transaksi --- */

  function renderTransactions(state, month, filters) {
    var list = txsInMonth(state, month).slice().sort(function (a, b) {
      return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
    });
    if (filters.type) list = list.filter(function (t) { return t.type === filters.type; });
    if (filters.category) list = list.filter(function (t) { return t.category === filters.category; });
    if (filters.search) {
      var q = filters.search.toLowerCase();
      list = list.filter(function (t) { return t.note.toLowerCase().indexOf(q) !== -1; });
    }
    var totalIn = sumByType(list, 'masuk');
    var totalOut = sumByType(list, 'keluar');
    document.getElementById('txCount').textContent =
      list.length + ' transaksi · pemasukan ' + D.formatRupiah(totalIn) + ' · pengeluaran ' + D.formatRupiah(totalOut);
    if (!list.length) {
      document.getElementById('txTableWrap').innerHTML = '<p class="muted">Tidak ada transaksi yang cocok. Ubah saringan atau tambah transaksi baru.</p>';
      return;
    }
    var rows = list.map(function (t) {
      return '<tr><td>' + t.date + '</td><td>' + esc(t.note) + '</td>' +
        '<td><span class="tag">' + esc(D.categoryLabel(t.category)) + '</span></td>' +
        '<td class="num"><span class="' + t.type + '">' + (t.type === 'masuk' ? '+' : '−') + ' ' + D.formatRupiah(t.amount) + '</span></td>' +
        '<td><div class="row-actions"><button class="btn small" type="button" data-edit="' + t.id + '">Ubah</button>' +
        '<button class="btn small danger" type="button" data-del="' + t.id + '">Hapus</button></div></td></tr>';
    }).join('');
    document.getElementById('txTableWrap').innerHTML =
      '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th class="hide-mobile">Aksi</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  /* --- Anggaran --- */

  function renderBudgets(state, month) {
    var spent = spentByCategory(state, month);
    var totalBudget = 0;
    var totalSpent = 0;
    Object.keys(state.budgets).forEach(function (k) { totalBudget += state.budgets[k]; });
    D.EXPENSE_CATEGORIES.forEach(function (id) { totalSpent += spent[id]; });
    document.getElementById('budgetTotalLabel').textContent = D.formatRupiah(totalBudget);
    document.getElementById('budgetUsedLabel').textContent = D.formatRupiah(totalSpent);
    var left = totalBudget - totalSpent;
    var leftEl = document.getElementById('budgetLeftLabel');
    leftEl.textContent = D.formatRupiah(left);
    leftEl.style.color = left < 0 ? '#b3372a' : '#0a453e';

    document.getElementById('budgetList').innerHTML = D.EXPENSE_CATEGORIES.map(function (id) {
      var budget = state.budgets[id] || 0;
      var used = spent[id];
      var pct = budget > 0 ? Math.round((used / budget) * 100) : 0;
      var cls = pct > 100 ? 'over' : (pct >= 80 ? 'near' : '');
      return '<div class="budget-row"><div><div class="cat-name">' + esc(D.categoryLabel(id)) + '</div>' +
        '<div class="cat-nums">' + D.formatRupiah(used) + ' terpakai dari ' + D.formatRupiah(budget) +
        ' · sisa ' + D.formatRupiah(Math.max(budget - used, 0)) + '</div></div>' +
        '<div class="cat-edit"><label style="font-size:0.85rem">Batas baru (Rp) <input type="number" min="0" step="50000" value="' + budget + '" data-budget="' + id + '" aria-label="Batas anggaran ' + esc(D.categoryLabel(id)) + '"></label>' +
        '<button class="btn small" type="button" data-save-budget="' + id + '">Simpan</button></div>' +
        '<div class="bar"><i class="' + cls + '" style="width:' + Math.min(pct, 100) + '%"></i></div>' +
        '<div><span class="pct ' + (pct > 100 ? 'over' : '') + '">' + pct + '% terpakai</span>' +
        (pct > 100 ? ' — <span style="color:#b3372a">melewati batas ' + D.formatRupiah(used - budget) + '</span>' : '') + '</div></div>';
    }).join('');
  }

  /* --- Laporan --- */

  function renderReport(state, month) {
    var months = D.previousMonths(month, 6);
    var income = [];
    var expense = [];
    months.forEach(function (m) {
      var list = txsInMonth(state, m);
      income.push(sumByType(list, 'masuk'));
      expense.push(sumByType(list, 'keluar'));
    });
    window.KantongCharts.drawBars(
      document.getElementById('barChart'),
      months.map(D.monthKeyShort), income, expense
    );

    /* Kategori terbesar bulan ini. */
    var spent = spentByCategory(state, month);
    var top = D.EXPENSE_CATEGORIES.map(function (id) { return { id: id, v: spent[id] }; })
      .sort(function (a, b) { return b.v - a.v; }).slice(0, 5);
    document.getElementById('topCategories').innerHTML = top.map(function (r) {
      return '<li><strong>' + esc(D.categoryLabel(r.id)) + '</strong> — <span class="amt">' + D.formatRupiah(r.v) + '</span></li>';
    }).join('');

    /* Catatan yang bisa ditindaklanjuti. */
    var curIn = income[5];
    var curOut = expense[5];
    var prevOut = expense[4];
    var diff = curOut - prevOut;
    var notes = [];
    if (curIn > 0) {
      notes.push('Tingkat tabungan bulan ini ' + Math.round(((curIn - curOut) / curIn) * 100) + '% dari pemasukan — target keluarga yang sehat adalah 20%.');
    }
    if (diff > 0) {
      notes.push('Pengeluaran naik ' + D.formatRupiah(diff) + ' dibanding ' + D.monthLabel(months[4]) + '. Cek kategori ' + esc(D.categoryLabel(top[0].id)) + ' dulu.');
    } else {
      notes.push('Pengeluaran turun ' + D.formatRupiah(-diff) + ' dibanding ' + D.monthLabel(months[4]) + ' — pertahankan.');
    }
    var over = D.EXPENSE_CATEGORIES.filter(function (id) { return spent[id] > (state.budgets[id] || 0) && (state.budgets[id] || 0) > 0; });
    if (over.length) {
      notes.push('Kategori yang melewati anggaran: ' + over.map(D.categoryLabel).join(', ') + '. Pindahkan sisa dari kategori yang masih longgar.');
    } else {
      notes.push('Semua kategori masih di dalam anggaran bulan ini. Bagus — jangan tambah batas hanya karena ada sisa.');
    }
    document.getElementById('insightsList').innerHTML = notes.map(function (n) { return '<li>' + n + '</li>'; }).join('');

    /* Tabel ringkasan per bulan. */
    var rows = months.map(function (m, i) {
      var bal = income[i] - expense[i];
      return '<tr><td>' + D.monthLabel(m) + '</td><td class="num">' + D.formatRupiah(income[i]) + '</td>' +
        '<td class="num">' + D.formatRupiah(expense[i]) + '</td>' +
        '<td class="num" style="color:' + (bal >= 0 ? '#2e7d4f' : '#b3372a') + ';font-weight:700">' + D.formatRupiah(bal) + '</td></tr>';
    }).join('');
    document.getElementById('monthlyTableWrap').innerHTML =
      '<table><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  window.KantongViews = {
    renderDashboard: renderDashboard,
    renderTransactions: renderTransactions,
    renderBudgets: renderBudgets,
    renderReport: renderReport,
    esc: esc
  };
})();
