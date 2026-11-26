/* Kantong Rumah — main.js
   Satu tugas: logika aplikasi di peramban.
   Routing hash, pemilih bulan, formulir tambah/ubah transaksi,
   saringan, hapus, dan simpan anggaran. */

(function () {
  'use strict';

  var D = window.KantongData;
  var V = window.KantongViews;
  var state = D.loadState();
  var currentMonth = '2026-11';
  var currentRoute = 'dashboard';
  var filters = { search: '', type: '', category: '' };

  var ROUTES = ['dashboard', 'transaksi', 'anggaran', 'laporan'];

  function $(id) { return document.getElementById(id); }

  /* --- Pemilih bulan: dari Juni sampai November 2026 --- */
  function buildMonthPicker() {
    var sel = $('monthSelect');
    var months = D.AVAILABLE_MONTHS;
    sel.innerHTML = months.map(function (m) {
      return '<option value="' + m + '"' + (m === currentMonth ? ' selected' : '') + '>' + D.monthLabel(m) + '</option>';
    }).join('');
    sel.addEventListener('change', function () {
      currentMonth = sel.value;
      renderAll();
    });
  }

  function buildCategoryOptions() {
    var txCat = $('txCategory');
    var filterCat = $('filterCategory');
    filterCat.innerHTML = '<option value="">Semua kategori</option>' + D.CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '">' + c.label + '</option>';
    }).join('');
    fillTxCategories('keluar');
    $('txType').addEventListener('change', function () {
      fillTxCategories($('txType').value);
    });
    filterCat.addEventListener('change', function () {
      filters.category = filterCat.value;
      V.renderTransactions(state, currentMonth, filters);
    });
  }

  function fillTxCategories(type) {
    var ids = type === 'masuk' ? D.INCOME_CATEGORIES : D.EXPENSE_CATEGORIES;
    $('txCategory').innerHTML = ids.map(function (id) {
      return '<option value="' + id + '">' + D.categoryLabel(id) + '</option>';
    }).join('');
  }

  /* --- Routing hash --- */
  function parseRoute() {
    var hash = window.location.hash || '#/dashboard';
    var parts = hash.replace(/^#\//, '').split('?');
    var route = parts[0] || 'dashboard';
    if (ROUTES.indexOf(route) === -1) route = 'dashboard';
    var params = {};
    if (parts[1]) {
      parts[1].split('&').forEach(function (pair) {
        var kv = pair.split('=');
        params[kv[0]] = decodeURIComponent(kv[1] || '');
      });
    }
    return { route: route, params: params };
  }

  function showRoute() {
    var parsed = parseRoute();
    currentRoute = parsed.route;
    ROUTES.forEach(function (r) {
      $('view-' + r).hidden = r !== currentRoute;
    });
    var links = document.querySelectorAll('.mainnav a');
    links.forEach(function (a) {
      if (a.getAttribute('data-route') === currentRoute) a.classList.add('active');
      else a.classList.remove('active');
    });
    renderAll();
    if (currentRoute === 'transaksi' && parsed.params.baru === '1') {
      openForm(null);
    }
    window.scrollTo(0, 0);
  }

  function renderAll() {
    if (currentRoute === 'dashboard') V.renderDashboard(state, currentMonth);
    if (currentRoute === 'transaksi') V.renderTransactions(state, currentMonth, filters);
    if (currentRoute === 'anggaran') V.renderBudgets(state, currentMonth);
    if (currentRoute === 'laporan') V.renderReport(state, currentMonth);
  }

  /* --- Formulir transaksi --- */
  function openForm(tx) {
    var form = $('txForm');
    form.hidden = false;
    if (tx) {
      $('formTitle').textContent = 'Ubah transaksi';
      $('txId').value = tx.id;
      $('txType').value = tx.type;
      fillTxCategories(tx.type);
      $('txCategory').value = tx.category;
      $('txAmount').value = tx.amount;
      $('txDate').value = tx.date;
      $('txNote').value = tx.note;
    } else {
      $('formTitle').textContent = 'Transaksi baru';
      $('txId').value = '';
      $('txType').value = 'keluar';
      fillTxCategories('keluar');
      $('txAmount').value = '';
      $('txDate').value = currentMonth + '-26';
      $('txNote').value = '';
    }
    $('formError').hidden = true;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('txAmount').focus();
  }

  function closeForm() {
    $('txForm').hidden = true;
    $('txId').value = '';
  }

  function saveForm(event) {
    event.preventDefault();
    var err = $('formError');
    var amount = parseInt($('txAmount').value, 10);
    var date = $('txDate').value;
    var note = $('txNote').value.trim();
    if (!amount || amount <= 0) {
      err.textContent = 'Jumlah harus lebih dari Rp 0.';
      err.hidden = false;
      return;
    }
    if (!date) {
      err.textContent = 'Pilih tanggal transaksi.';
      err.hidden = false;
      return;
    }
    if (!note) {
      err.textContent = 'Tulis keterangan singkat transaksinya.';
      err.hidden = false;
      return;
    }
    var id = $('txId').value;
    if (id) {
      state.transactions.forEach(function (t) {
        if (t.id === id) {
          t.type = $('txType').value;
          t.category = $('txCategory').value;
          t.amount = amount;
          t.date = date;
          t.note = note;
        }
      });
    } else {
      state.transactions.push({
        id: 'u' + (state.nextId++),
        type: $('txType').value,
        category: $('txCategory').value,
        amount: amount,
        date: date,
        note: note
      });
    }
    D.saveState(state);
    closeForm();
    currentMonth = D.monthKey(date);
    $('monthSelect').value = currentMonth;
    renderAll();
  }

  function deleteTransaction(id) {
    var found = null;
    state.transactions.forEach(function (t) { if (t.id === id) found = t; });
    if (!found) return;
    if (!window.confirm('Hapus transaksi "' + found.note + '" (' + D.formatRupiah(found.amount) + ')?')) return;
    state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
    D.saveState(state);
    renderAll();
  }

  /* --- Anggaran: simpan batas baru --- */
  function saveBudget(id) {
    var input = document.querySelector('input[data-budget="' + id + '"]');
    if (!input) return;
    var value = parseInt(input.value, 10);
    if (isNaN(value) || value < 0) {
      input.focus();
      return;
    }
    state.budgets[id] = value;
    D.saveState(state);
    renderAll();
  }

  /* --- Pasang semua pendengar --- */
  function bindEvents() {
    window.addEventListener('hashchange', showRoute);
    $('txForm').addEventListener('submit', saveForm);
    $('cancelFormBtn').addEventListener('click', closeForm);
    $('openFormBtn').addEventListener('click', function () { openForm(null); });
    $('filterSearch').addEventListener('input', function (e) {
      filters.search = e.target.value;
      V.renderTransactions(state, currentMonth, filters);
    });
    $('filterType').addEventListener('change', function (e) {
      filters.type = e.target.value;
      V.renderTransactions(state, currentMonth, filters);
    });
    $('resetFiltersBtn').addEventListener('click', function () {
      filters = { search: '', type: '', category: '' };
      $('filterSearch').value = '';
      $('filterType').value = '';
      $('filterCategory').value = '';
      V.renderTransactions(state, currentMonth, filters);
    });
    $('resetDataBtn').addEventListener('click', function () {
      if (!window.confirm('Kembalikan semua data ke contoh awal keluarga Sartika? Perubahan Anda akan hilang.')) return;
      state = D.resetState();
      currentMonth = '2026-11';
      $('monthSelect').value = currentMonth;
      renderAll();
    });
    /* Delegasi klik untuk tombol Ubah/Hapus dan Simpan anggaran. */
    document.addEventListener('click', function (e) {
      var editBtn = e.target.closest('[data-edit]');
      if (editBtn) {
        var tx = null;
        state.transactions.forEach(function (t) { if (t.id === editBtn.getAttribute('data-edit')) tx = t; });
        if (tx) openForm(tx);
        return;
      }
      var delBtn = e.target.closest('[data-del]');
      if (delBtn) {
        deleteTransaction(delBtn.getAttribute('data-del'));
        return;
      }
      var saveBtn = e.target.closest('[data-save-budget]');
      if (saveBtn) saveBudget(saveBtn.getAttribute('data-save-budget'));
    });
  }

  buildMonthPicker();
  buildCategoryOptions();
  bindEvents();
  showRoute();
})();
