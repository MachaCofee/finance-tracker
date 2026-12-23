# Finance Planner

Perancang kewangan peribadi. Catat duit keluar, baki bulan itu ditolak terus.

- **Ringkasan (komputer)**: dashboard lebar dengan sidebar: Budjet Bulanan, pendapatan, perbelanjaan, simpanan bersih, graf aliran tunai (3/6/12 bulan, ketik bulan untuk tukar), pelan perbelanjaan, transaksi terkini dan tabung. Di telefon, app kekal satu lajur dengan navigasi bawah.
- **Perancang**: Budjet Bulanan, jumlah perbelanjaan terkumpul (bulan & tahun), had harian, butang Rekod Perbelanjaan dengan notifikasi berjaya/gagal (baki tidak mencukupi atau ralat), senarai transaksi.
- **Belanjawan**: jumlah diperuntukkan dan baki belum diagihkan, had setiap kategori (progress bar berubah terus semasa menaip), sunting nama/ikon kategori, padam kategori dengan cara yang sama untuk semua, pendapatan bulanan, amaran 80%.
- **Statistik**: graf belanja vs simpanan 12 bulan (ketik bulan untuk lihat butiran, tapis Belanja/Simpanan), pecahan pendapatan, jumlah simpanan keseluruhan, peratus setiap kategori (ketik untuk lihat transaksi), kategori dan transaksi terbesar, ringkasan tahun, arkib bulanan, tabung simpanan.
- **Tetapan**: tema gelap/cerah/auto, bahasa (Melayu, English, 中文, தமிழ்), eksport/import data, data contoh, padam semua data.
- **Tahun & sejarah**: pilih bulan dan tahun (1990 hingga 5 tahun ke depan) di header. Data tahun lepas boleh dicatat dan dilihat semula.

## Jalankan

Tiada proses build. Buka `index.html` dalam pelayar, atau:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Perlu sambungan internet untuk memuat Tailwind (CDN), fon dan ikon Google.

## Data

Semua data disimpan dalam `localStorage` pelayar (kunci `finance-planner-v1`). Tiada pelayan dan tiada akaun.
Data tidak dikongsi antara peranti. Guna **Tetapan > Eksport Data** untuk salinan sandaran.

## Hos percuma

GitHub Pages: Settings > Pages > Deploy from a branch > `main` / root.

## Struktur

```
index.html           susun atur dan konfigurasi Tailwind
js/
  utils.js           pemalar dan fungsi bantu (format RM, tarikh)
  locales/           terjemahan: ms.js, en.js, zh.js, ta.js
  state.js           data, localStorage, pengiraan (baki, jumlah bulan/tahun)
  i18n.js            fungsi t(), nama bulan, tukar bahasa
  theme.js           tema gelap/cerah/auto
  toast.js           notifikasi kecil
  views/
    overview.js      dashboard Ringkasan (skrin lebar)
    planner.js       halaman Perancang
    budget.js        halaman Belanjawan
    stats.js         halaman Statistik dan tabung
    settings.js      halaman Tetapan
  layout.js          header, navigasi, renderAll
  actions.js         tambah/padam transaksi, tabung, kategori, eksport/import
  main.js            event, routing, permulaan
```

Fail dimuat mengikut tertib dalam `index.html`. Semuanya berkongsi satu objek `window.FP`,
jadi app masih boleh dibuka terus dengan `index.html` tanpa pelayan atau build.
