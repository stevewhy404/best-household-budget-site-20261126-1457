# Kantong Rumah

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/stevewhy404/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/stevewhy404/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga yang berjalan offline di peramban desktop maupun HP, dari file statis tanpa network request. Catat pemasukan dan pengeluaran keluarga Sartika, atur anggaran tiap kategori, dan baca laporan enam bulan — semua tersimpan di peramban Anda sendiri.

## Memakai

Buka `app/index.html` langsung, atau jalankan server lokal lalu kunjungi http://localhost:8080:

```
node serve.ts
```

## Halaman

- **Dasbor** — pemasukan, pengeluaran, sisa bulan ini, diagram donat per kategori, pratinjau anggaran, dan lima transaksi terbaru.
- **Transaksi** — tambah, ubah, dan hapus pemasukan/pengeluaran; cari berdasarkan keterangan; saring berdasarkan jenis dan kategori.
- **Anggaran** — batas belanja tiap kategori dengan bilah persen terpakai; ubah batasnya dan simpan.
- **Laporan** — diagram batang pemasukan vs pengeluaran enam bulan, kategori terbesar, catatan yang bisa ditindaklanjuti, dan tabel ringkasan per bulan.

Data contoh keluarga Sartika tersimpan di localStorage dan bisa diubah atau dihapus kapan saja. Tombol "Kembalikan data contoh" di kaki halaman mengembalikan data awal. Situs ini tidak mengirim apa pun ke internet: tanpa fetch, tanpa cookie, tanpa service worker.

## Layout

- `app/` — situsnya: `index.html`, `style.css`, `data.js` (kategori, anggaran, data contoh, penyimpanan), `charts.js` (donat dan batang di canvas), `views.js` (render tiap halaman), `main.js` (routing hash, formulir, saringan)
- `main.ts` — menyalin `app/` dan `screenshots/` ke direktori output dan menulis `dossier.json` dengan `buildDossier`
- `vendor/makefun-frontend.ts` — pustaka dossier dari kit, tanpa diubah
- `screenshots/` — render nyata situs ini di peramban
- `serve.ts` — server statis kecil untuk mencoba situs secara lokal

## Entry

Kompetisi: [best-household-budget-site-20261126-1457](https://make.fun/c/best-household-budget-site-20261126-1457) — 10 tempat terbaik berbagi $50 USDC.
