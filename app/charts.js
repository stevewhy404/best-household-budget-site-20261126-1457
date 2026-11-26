/* Kantong Rumah — charts.js
   Satu tugas: menggambar diagram di canvas, tanpa library luar.
   Donat pengeluaran per kategori dan batang pemasukan vs pengeluaran. */

(function () {
  'use strict';

  /* Gambar donat: slices = [{label, value, color}]. */
  function drawDonut(canvas, slices) {
    var ctx = canvas.getContext('2d');
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    var total = 0;
    slices.forEach(function (s) { total += s.value; });
    if (total <= 0) {
      ctx.fillStyle = '#6b7a75';
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Belum ada pengeluaran bulan ini.', w / 2, h / 2);
      return;
    }
    var cx = w / 2;
    var cy = h / 2;
    var outer = Math.min(w, h) / 2 - 14;
    var inner = outer * 0.58;
    var start = -Math.PI / 2;
    slices.forEach(function (s) {
      var sweep = (s.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, start, start + sweep);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      start += sweep;
    });
    /* Lubang tengah + total di tengah donat. */
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0a453e';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Total', cx, cy - 8);
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(window.KantongData.formatRupiah(total), cx, cy + 18);
  }

  /* Gambar batang berkelompok: months = [label], income = [...], expense = [...]. */
  function drawBars(canvas, months, income, expense) {
    var ctx = canvas.getContext('2d');
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    var padL = 74;
    var padR = 16;
    var padT = 18;
    var padB = 34;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var maxVal = 0;
    income.concat(expense).forEach(function (v) { if (v > maxVal) maxVal = v; });
    if (maxVal <= 0) maxVal = 1;
    maxVal = maxVal * 1.1;

    /* Garis grid + label sumbu Y (jutaan rupiah). */
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#6b7a75';
    var steps = 4;
    for (var g = 0; g <= steps; g++) {
      var gy = padT + plotH - (plotH * g) / steps;
      ctx.strokeStyle = g === 0 ? '#c9c2b2' : '#e3ddd0';
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(w - padR, gy);
      ctx.stroke();
      var val = (maxVal * g) / steps;
      ctx.fillText('Rp ' + Math.round(val / 1000000) + ' jt', padL - 8, gy + 4);
    }

    var n = months.length;
    var groupW = plotW / n;
    var barW = Math.min(34, groupW * 0.32);
    months.forEach(function (label, i) {
      var gx = padL + groupW * i + groupW / 2;
      var inH = (income[i] / maxVal) * plotH;
      var exH = (expense[i] / maxVal) * plotH;
      ctx.fillStyle = '#2e7d4f';
      ctx.fillRect(gx - barW - 3, padT + plotH - inH, barW, inH);
      ctx.fillStyle = '#d95d39';
      ctx.fillRect(gx + 3, padT + plotH - exH, barW, exH);
      /* Nilai singkat di atas tiap batang, dalam jutaan rupiah. */
      ctx.fillStyle = '#22302d';
      ctx.textAlign = 'center';
      ctx.font = '11px sans-serif';
      ctx.fillText((Math.round(income[i] / 100000) / 10) + '', gx - barW / 2 - 3, padT + plotH - inH - 5);
      ctx.fillText((Math.round(expense[i] / 100000) / 10) + '', gx + barW / 2 + 3, padT + plotH - exH - 5);
      ctx.fillStyle = '#22302d';
      ctx.textAlign = 'center';
      ctx.font = '12px sans-serif';
      ctx.fillText(label, gx, h - 12);
    });

    /* Legenda. */
    ctx.textAlign = 'left';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#2e7d4f';
    ctx.fillRect(padL, 2, 12, 12);
    ctx.fillStyle = '#22302d';
    ctx.fillText('Pemasukan', padL + 18, 13);
    ctx.fillStyle = '#d95d39';
    ctx.fillRect(padL + 118, 2, 12, 12);
    ctx.fillStyle = '#22302d';
    ctx.fillText('Pengeluaran', padL + 136, 13);
  }

  window.KantongCharts = {
    drawDonut: drawDonut,
    drawBars: drawBars
  };
})();
