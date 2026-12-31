# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**StokManager** — sistem manajemen stok untuk **DIANA KOSMETIK** (sebelumnya UD. DIANA). Pure static frontend (HTML + CSS + Vanilla JS) dengan backend Supabase (PostgreSQL + Auth). Tidak ada build step, bundler, atau framework JS.

**Repo:** https://github.com/harykheng/uddiana  
**Deployed:** Vercel (auto-deploy dari main)

## No Build System

Tidak ada `npm`, `package.json`, `node_modules`, atau compile step. Semua JS/CSS ditulis langsung di file HTML atau di `css/style.css` dan `js/*.js`. Untuk develop: buka file HTML langsung di browser, atau pakai Live Server extension di VS Code.

## Architecture

### File Structure
```
/
├── js/
│   ├── config.js          ← Supabase URL + anon key, inisialisasi client
│   ├── auth.js            ← requireAdmin(), requireSuperAdmin(), requireSales(), requireGudang(),
│   │                        homePageForRole(), signOut(), updateSidebarUser(), mobile sidebar (hamburger)
│   ├── utils.js           ← formatCurrency, formatDate, modal, toast, number format, debounce,
│   │                        hitungSubtotalBaris, cariPersenUntukSubtotal, formatPersen,
│   │                        potonganPerPcs, labelSetaraDiskon, generateSKU, belumAdaHargaJual
│   └── jadwal.js          ← helper Jadwal Kunjungan: HARI, localDateISO, fetchVisitFacts, computeVisitStatus
├── css/
│   └── style.css          ← CSS global + mobile responsive + sidebar overlay
├── supabase_schema.sql        ← Schema awal
├── supabase_migration.sql     ← Migration 1: customers, price_shopee, invoice fields
├── supabase_migration2.sql    ← Migration 2: purchases, stock_transfers, cost_price
├── supabase_migration3.sql    ← Migration 3: user_profiles, auth columns di invoices
├── supabase_migration5.sql    ← Migration 5: wishlist_items table
├── supabase_migration6.sql    ← Migration 6: cash_paid & transfer_paid di invoices
├── supabase_migration7.sql    ← Migration 7: role super_admin di user_profiles
├── supabase_migration44.sql   ← Migration 44: foto faktur supplier di purchases (bucket purchase-photos)
├── reset_demo_data.sql        ← Reset semua data demo (jalankan di Supabase SQL Editor)
├── koreksi_stok_faktur_ditolak.sql ← Koreksi sekali-jalan stok kelebihan dari bug tolak faktur 2x (pratinjau dulu, flag `jalankan`)
├── split-csv.html             ← Tool pecah file CSV besar (public, no auth)
├── setup.html         ← Dipakai sekali untuk buat akun admin pertama
├── login.html
├── index.html         ← Dashboard
├── products.html      ← Kelola produk (admin + super_admin)
├── katalog-cetak.html ← Brosur PDF produk terlaris (admin + super_admin), buat toko yang belum terbiasa link katalog online
├── customers.html
├── invoices.html      ← Faktur penjualan (admin + super_admin)
├── sales.html         ← Buat faktur (sales role, mobile-first)
├── verify-invoices.html
├── purchases.html
├── stock-out.html
├── retur.html         ← Retur barang
├── retur-toko.html    ← Input retur dari toko oleh karyawan gudang (role gudang, layout tablet)
├── reports.html       ← Laporan stok (super_admin only)
├── restock.html       ← Perlu Restock: barang laku yang habis / hampir habis, tampilan HP (super_admin only)
├── profit-loss.html   ← Laba rugi (super_admin only)
├── piutang.html       ← Piutang (super_admin only)
├── laporan-sales.html ← Laporan sales (super_admin only)
├── jadwal-kunjungan.html ← Jadwal kunjungan per tanggal per sales, tampilan HP (super_admin only)
├── wishlist.html      ← Kelola wishlist dari sales (admin + super_admin)
├── discounts.html     ← Aturan diskon per produk (admin + super_admin)
└── settings.html      ← Pengaturan akun & target omzet (super_admin only)
```

### Script Load Order
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<!-- CDN lain jika dibutuhkan -->
<script src="js/config.js"></script>
<script src="js/utils.js"></script>
<script src="js/auth.js"></script>
<script>
  async function init() {
    const auth = await requireAdmin(); // atau requireSuperAdmin() / requireSales()
    if (!auth) return;
    // updateSidebarUser sudah dipanggil otomatis di requireAdmin/requireSuperAdmin
    // load data...
  }
  init();
</script>
```

### Sidebar Layout
Setiap halaman admin punya sidebar HTML yang di-hardcode. **JANGAN** pakai `sidebar-placeholder`.  
Menu `data-super-admin` hanya tampil untuk `super_admin` (CSS + `body.is-super-admin`).

```html
<div class="layout">
  <aside class="sidebar">
    <div class="sidebar-logo">
      <div class="logo-icon"><img src="img/logo-mark.png" alt="DIANA"></div>
      <div>
        <h2>DIANA KOSMETIK</h2>
        <span>Sistem Manajemen Stok</span>
      </div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-label">Menu Utama</div>
      <a href="index.html" class="nav-item">🏠 Dashboard</a>
      <a href="products.html" class="nav-item">📦 Produk</a>
      <a href="customers.html" class="nav-item">👥 Customers</a>
      <div class="nav-label">Transaksi</div>
      <a href="invoices.html" class="nav-item">🧾 Faktur Penjualan</a>
      <a href="verify-invoices.html" class="nav-item">✅ Verifikasi Faktur</a>
      <a href="purchases.html" class="nav-item">🛒 Pembelian Barang</a>
      <a href="stock-out.html" class="nav-item">📤 Keluar Barang</a>
      <a href="retur.html" class="nav-item">↩️ Retur Barang</a>
      <div class="nav-label">Laporan</div>
      <a href="reports.html" class="nav-item" data-super-admin>📊 Laporan Stok</a>
      <a href="restock.html" class="nav-item" data-super-admin>🛍️ Perlu Restock</a>
      <a href="profit-loss.html" class="nav-item" data-super-admin>💹 Laba Rugi</a>
      <a href="piutang.html" class="nav-item" data-super-admin>💰 Piutang</a>
      <a href="laporan-sales.html" class="nav-item" data-super-admin>👤 Laporan Sales</a>
      <a href="jadwal-kunjungan.html" class="nav-item" data-super-admin>📅 Jadwal Kunjungan</a>
      <div class="nav-label">Admin</div>
      <a href="wishlist.html" class="nav-item">⭐ Wishlist</a>
      <a href="discounts.html" class="nav-item">🏷️ Diskon Produk</a>
      <a href="settings.html" class="nav-item" data-super-admin>⚙️ Pengaturan</a>
    </nav>
    <div class="sidebar-footer">© 2025 StokManager</div>
  </aside>
  <div class="main">
    <header class="topbar">...</header>
    <main class="page">...</main>
  </div>
</div>
```

### Tema V2 (hitam + merah marun logo)
- **Sidebar & topbar** (semua halaman bersidebar) sudah tema baru, langsung di `css/style.css` — tidak perlu class apa pun. Warna `--brand: #9D152C` (diambil dari `logo2.png`) dan `--chrome-ink: #141414` di `:root`. `.sidebar` menimpa `--primary` jadi merah brand di dalam sidebar saja (avatar footer dari `auth.js` pakai inline `var(--primary)`). Tombol di `.topbar` ikut tema (`btn-primary` hitam, `btn-ghost`/`btn-secondary` bergaris); tombol di isi halaman **belum** diubah
- **Ikon & nama aplikasi HP** (`manifest.json`): nama `Diana Kosmetik`, label di bawah ikon `Diana` (`short_name` + `apple-mobile-web-app-title` di `login.html`/`sales.html` — nama panjang terpotong di layar HP). Ikon = huruf D merah di latar putih: `icon-v2-192.png`/`icon-v2-512.png` (512 dipakai juga sebagai `maskable`, D di zona aman 80% tengah), `apple-touch-icon.png` (180, iPhone), `favicon.ico` (D tanpa latar). Nama file baru (bukan menimpa `icon-192.png`) supaya cache lama tidak dipakai. `theme_color` `#141414`, `background_color` (layar pembuka Android) putih. Ikon dibuat dari `logo2.png` — kalau ganti ikon lagi, pakai nama file baru juga. **iPhone tidak memperbarui ikon/nama yang sudah dipasang** — harus hapus dari layar utama lalu Add to Home Screen lagi; Android Chrome memperbarui sendiri (bisa sampai beberapa hari)
- Logo sidebar = `img/logo-mark.png` (huruf D dari `logo2.png`, latar transparan), markup `.sidebar-logo` sama di semua halaman (lihat Sidebar Layout). `logo.png` (kotak tosca "UD") tidak dipakai sidebar lagi
- Emoji ikon menu dibuat abu-abu (`filter: grayscale(1)`), yang aktif tetap berwarna + garis merah di kiri. `updateSidebarUser()` memanggil `scrollSidebarToActive()` supaya menu aktif di bawah (Piutang, Pengaturan) tidak tertutup di layar laptop
- **Isi halaman** tema baru: `css/theme-v2.css` dimuat setelah `style.css`, aktif kalau `<body class="ui-v2">` (di-scope ke `body.ui-v2`). Sudah dipakai `index.html`, `invoices.html`, `verify-invoices.html`, `products.html`, `restock.html` & `retur.html`. Ikon garis `INV_ICO` (SVG, warna ikut teks) ada di `utils.js`; class daftar faktur bersama (`.inv-no`, `.inv-meta`, `.inv-flags`, `.inv-term`) dan tab segmen `.seg-tabs` (+ `.seg-count`) ada di `theme-v2.css`. `verify-invoices.html`: aksi slot tetap `[Setujui][Edit][Detail][Tolak]` (`act-approve/act-edit/act-view/act-reject`), status `st-pending` Menunggu / `st-paid` Disetujui / `st-rejected` Ditolak (abu-abu dicoret). Aturan warna: aksi utama (`btn-primary`) = **hitam**, pilihan/aktif/aksen (`--primary`) = **merah brand**, uang masuk (`btn-success`) = hijau. Status faktur pakai `<span class="st st-paid|st-pending|st-cancelled">` (titik + teks). Aturan tabel tema di-scope ke `.layout table` dan `#print-area` dikembalikan ke variabel lama — **jangan** pakai selector `body.ui-v2 table` polos, nanti tabel cetak dot matrix ikut berubah. Input yang memakai `var(--primary)` sebagai tanda "bisa diedit" (mis. Subtotal di `invoices.html`) jadi merah = terbaca error → timpa `--primary` ke `var(--ink)` di elemen itu. Status naik/turun/menunggu sengaja **bukan** merah brand (`--up` hijau, `--down` oranye, `--wait` amber) supaya "turun/habis" tidak tertukar dengan aksen brand. Migrasi isi halaman lain satu per satu: tambah `<link>` + class `ui-v2`

### Mobile Sidebar
`auth.js` otomatis inject hamburger button ke `.topbar` dan overlay backdrop saat `updateSidebarUser()` dipanggil. Tidak perlu kode tambahan di halaman.

### Badge Retur Pending
`updateSidebarUser()` juga memanggil `refreshReturPendingBadge()` — badge oranye jumlah retur `pending` di menu **↩️ Retur Barang** semua halaman admin (cari link `.nav-item[href="retur.html"]`, 1 query `count` head-only). Tidak perlu kode di halaman; `retur.html` memanggil `setReturPendingBadge(n)` sendiri setelah `loadReturns()` supaya badge langsung ikut berubah setelah setujui/tolak.

### Supabase — Bypass Limit 1000 Rows
PostgREST default max 1000 rows. Gunakan pagination loop:
```js
let all = [], from = 0, CHUNK = 1000;
while (true) {
  const { data } = await supabase.from('tabel').select('*').range(from, from + CHUNK - 1);
  if (!data?.length) break;
  all = all.concat(data);
  if (data.length < CHUNK) break;
  from += CHUNK;
}
```

## Auth & Roles

### Role System
| Role | Akses |
|---|---|
| `sales` | `sales.html` saja (tidak bisa input retur — dikunci di database) |
| `gudang` | `retur-toko.html` saja (input retur dari toko, tanpa harga) |
| `admin` | Semua halaman KECUALI yang `data-super-admin` |
| `super_admin` | Semua halaman tanpa terkecuali |

### Auth Guard Functions
- `requireAdmin()` — allow `admin` + `super_admin`, redirect ke `sales.html` jika bukan
- `requireSuperAdmin()` — hanya `super_admin`, redirect ke `index.html` jika bukan
- `requireSales()` — cek sesi aktif saja, semua role boleh (`sales.html` sendiri melempar role `gudang` ke `retur-toko.html`)
- `requireGudang()` — `gudang` + `admin` + `super_admin`; sales dilempar ke `sales.html`
- `homePageForRole(role)` — halaman awal per role (dipakai `login.html` & redirect guard): admin/super_admin → `index.html`, gudang → `retur-toko.html`, sales → `sales.html`
- `requireAuth()` — **TIDAK ADA**, jangan gunakan

### Super Admin CSS (di style.css)
```css
.nav-item[data-super-admin] { display: none; }
body.is-super-admin .nav-item[data-super-admin] { display: flex; }
```
`auth.js` set `document.body.classList.add('is-super-admin')` untuk `super_admin`.

### Upgrade ke super_admin
Jalankan `supabase_migration7.sql`, lalu:
```sql
UPDATE user_profiles SET role = 'super_admin' WHERE id = 'UUID_USER';
```

## Critical Conventions

### Modal System
```js
openModal('modal-id');
closeModal('modal-id');
```
**JANGAN** pakai `el.style.display` — modal tidak akan muncul.

### Loading Besar & Data Selalu Terbaru
- Proses yang menulis ke database (simpan/setujui/tolak) pakai `showFullLoading('pesan...')` → `hideFullLoading()` di `finally`. Overlay ditahan sampai daftar **selesai dimuat ulang** (`await loadX()`), baru toast sukses — supaya user tidak melihat daftar lama sesaat setelah proses selesai. Contoh: Setujui/Tolak/Edit faktur & Konfirmasi Bayar di `verify-invoices.html`
- `utils.js` otomatis `location.reload()` kalau halaman dipulihkan dari bfcache (tombol Back/Forward) — tanpa ini halaman tampil sebagai snapshot lama dan `init()` tidak jalan lagi
- `refreshOnReturn(fn)` (opt-in per halaman): balik ke tab setelah ≥ 10 detik ditinggal → `fn()` ambil ulang data. **Bukan** reload penuh, dan dilewati kalau ada modal terbuka / overlay loading tampil, supaya isian form tidak hilang (admin sering bolak-balik ke tab WhatsApp). Saat ini dipakai `verify-invoices.html`

### Edit Faktur — WAJIB lewat RPC `edit_invoice()` (migration50)
`sales.html`, `invoices.html` (Edit Faktur) dan `verify-invoices.html` (Edit & Setujui) memanggil `supabase.rpc('edit_invoice', { p_invoice_id, p_items, p_header })`. Satu transaksi: baris item dengan `id` milik faktur = update, tanpa id = insert, yang tidak disebut = dihapus; stok cuma digeser sebesar **selisih qty bersih per produk** ("cek + kurangi" atomik) dan dicatat 1 baris `stock_movements` `reference_type = 'invoice_edit'`. `p_header` cuma mengubah kunci yang dikirim; `approve: true` = setujui sekaligus (admin/super_admin). Sales cuma boleh faktur miliknya yang masih `pending`, tanpa `sales_name`/`created_by_id`/`approve`. Ditolak saat ada sesi stock opname aktif.
- **JANGAN** kembali ke pola "set `status='cancelled'` → hapus item → insert ulang" atau menulis `products.stock_quantity` absolut dari browser untuk edit faktur
- Insert `invoice_items` di dalam fungsi itu tidak dipotong trigger: `decrease_stock_on_invoice_item()` melewati dirinya kalau GUC transaction-local `app.invoice_edit = 'on'`
- **Tolak faktur** (`verify-invoices.html`): cukup set `status='cancelled'` — trigger `restore_stock_on_cancel` sudah mengembalikan stok. Jangan tambah stok lagi dari browser (dulu begitu → stok kembali 2×). Data lama dikoreksi lewat `koreksi_stok_faktur_ditolak.sql`: default cuma pratinjau, `jalankan := true` untuk mengoreksi; produk yang punya `adjustment` (opname / Sesuaikan Stok / set massal) sesudah faktur ditolak dilewati; tiap koreksi dicatat `reference_type = 'invoice_reject_fix'` (aman di-Run ulang). Kartu Stok: baris `invoice_reject` ber-badge ⚠️ merah, jadi ✔️ hijau kalau faktur itu sudah punya baris `invoice_reject_fix`

### Number Formatting (Indonesian)
```html
<input type="text" inputmode="numeric" data-number id="my-input">
```
```js
const nilai = parseFormattedNumber(document.getElementById('my-input').value);
input.value = Number(angka).toLocaleString('id-ID');
```

### Dropdown Produk di Baris Item Faktur
Pakai `createProductTomSelect(sel, productList, onChange)` dari `utils.js` (dipakai `invoices.html`, `sales.html`, `verify-invoices.html`). **JANGAN** tulis semua produk sebagai `<option>` di tiap baris — faktur 60 item × 3000 produk bikin modal edit butuh ~8 detik dibuka dan ~0,7 detik per ketikan qty. `<select>`-nya cukup berisi opsi kosong + produk terpilih; karena itu `<option>` **tidak punya** `data-price`/`data-stock` — ambil data produk dari Map (`productById` / `editProductById`) berdasarkan `sel.value`.

### Currency & Date
```js
formatCurrency(amount)    // → "Rp 1.500.000"
formatDate(dateStr)       // → "14 Mei 2026"
formatDateInput(dateStr)  // → "2026-05-14"
todayISO()                // → "2026-05-14"
```

### Subtotal & Harga Lusin
```js
// Subtotal auto-calc — Math.ceil (selalu round UP ke kelipatan 100)
const sub = Math.ceil((qty * price) / 100) * 100;

// Harga lusin di list produk — Math.ceil juga (round UP), sama seperti
// subtotal di atas. Bukan Math.round — jangan diubah sepihak, harus tetap
// sama dengan lusinPrice() di repo katalog (katalog-diana-kosmetik)
const hargaLusin = Math.ceil((p.price * 12) / 100) * 100;

// Stok format lusin
const lusin = Math.floor(qty / 12);
const sisa  = qty % 12;
// Tampil: "144 pcs (12 lsn)" atau "15 pcs (1 lsn + 3)"
```

**Subtotal editable di form Buat Faktur & modal Edit Faktur `invoices.html`** (admin + super_admin, fungsi sama `recalcRowFromSubtotal(rowId, e)` — `e = 'e'` untuk modal Edit). Di `sales.html` & `verify-invoices.html` subtotal readonly.  
Saat edit subtotal (harga khusus toko, mis. 12 pcs Rp 240.000 → 237.000) → **harga satuan tetap, diskon yang dihitung ulang** (`recalcRowFromSubtotal()`), mengikuti tipe diskon yang dipilih:
- `%`: tier 1 yang sudah ada dipertahankan, selisihnya masuk tier 2 (`10%+1,25%`); tier 1 kosong → masuk tier 1. Persen dicari dengan desimal sesedikit mungkin (maks 4) yang menghasilkan subtotal persis (`cariPersenUntukSubtotal()` di `utils.js`, dipakai juga Harga Khusus Toko di `discounts.html`)
- `Rp`: diskon per pcs = `Math.ceil((qty×harga − subtotal) / qty)`
- Baris jadi terkunci manual (`discAuto = '0'`). Subtotal di atas qty×harga atau harga 0 → cara lama: back-calc harga satuan `Math.round(subtotal / (qty * (1 - disc%)))`
- Kenapa bukan harga satuan: harga di faktur dipakai jadi harga jual produk saat Edit & Setujui di `verify-invoices.html`
- Diskon % bisa desimal → saat dimuat ke input (`data-number`, titik = ribuan) **wajib** lewat `formatPersen()` (`1,25`), jangan nilai mentah `1.25` (terbaca 125%). Mengetik ulang di kolom diskon tetap cuma bisa angka bulat

## Database Schema Summary

**Core:** `categories`, `products`, `customers`, `invoices`, `invoice_items`, `stock_movements`  
**Transactions:** `purchases`, `purchase_items`, `stock_transfers`, `stock_transfer_items`  
**Auth:** `user_profiles` (role: `'admin'` | `'sales'` | `'super_admin'` | `'gudang'`) — role cuma boleh diubah super_admin (trigger `guard_user_profile_role`, migration43)  
**Returns:** `returns`, `return_items` — `returns.source` (`'admin'` | `'gudang'`), `created_by_id`, `photo_path` (bucket privat `return-photos`). **RLS aktif** (migration43): baca bebas, tulis langsung cuma admin/super_admin, gudang lewat RPC `create_store_return()`, sales tidak bisa sama sekali  
**Settings:** `app_settings`, `sales_targets`  
**Wishlist:** `wishlist_items`  
**Pembayaran:** `invoice_payments` (invoice_id, amount, method `cash`|`transfer`, payment_date, source, created_by_*, voided_at/voided_by_*/void_reason) — ditulis cuma lewat RPC (migration47), RLS baca admin/super_admin  
**Jadwal Kunjungan:** `visit_schedules` (customer_id, sales_id, **visit_date**, sort_order, needs_review, added_by_id) — jadwal **per tanggal** (migration52), unik per (customer, sales, visit_date). Kolom lama `day_of_week`/`every_week` tidak dipakai lagi; baris lama ber-`visit_date` NULL diabaikan  
**Discounts:** `product_discount_rules` (product_id, min_qty, min_amount, discount_type, discount_value, is_active)  

### Key invoice columns
- `status`: `'pending'` | `'paid'` | `'cancelled'`
- `verification_status`: `NULL` | `'pending'` | `'approved'` | `'rejected'`
- `payment_term`: `'cod'` | `'14_days'` | `'15_days'` | `'30_days'` *(7_days dihapus)*
- `price_mode`: `'regular'` | `'shopee'` | `'custom'`
- `paid_amount`: akumulasi pembayaran parsial
- `cash_paid`, `transfer_paid`: tracking per metode (migration6)
- `additional_charges`: JSONB `[{name, type:'nominal'|'percent', value, amount}]`
- `sales_name`, `created_by_id`: diisi saat sales buat faktur

### Supabase Triggers
- Insert `invoice_items` → kurangi stok + catat `stock_movements`
- Update `invoices.status = 'cancelled'` → kembalikan stok
- Insert `purchase_items` → tambah stok + `products.cost` = **rata-rata tertimbang** (migration51, lihat bagian purchases.html)
- Auto-generate `invoice_number` (`INV-YYMM-0001`), `purchase_number` (`PO-`), `transfer_number` (`OUT-`)

## CDN Dependencies

- **Supabase JS v2:** `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2` — semua halaman
- **TomSelect v2:** `https://cdn.jsdelivr.net/npm/tom-select@2` — `invoices.html`, `sales.html`, `products.html`
- **SheetJS:** `https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js` — `products.html`, `split-csv.html`
- **flatpickr 4.6.13** (+ `l10n/id.js`): `https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/` — `invoices.html`, `piutang.html`, `retur.html` (filter rentang tanggal lewat `createDateRangeFilter()` di `utils.js`; halaman yang memakainya wajib memuat CSS + JS + `l10n/id.js`)
- **Chart.js v4:** `https://cdn.jsdelivr.net/npm/chart.js` — `laporan-sales.html`, `index.html`

## Git Workflow

**WAJIB branch + PR untuk fitur baru.** Minor fix boleh langsung ke main.

```bash
git checkout main && git pull --rebase origin main
git checkout -b feat/nama-fitur
git add file1 file2
git commit -m "feat: deskripsi"
git push -u origin feat/nama-fitur
```

## Branch Status (per Juni 2026)

| Branch | Status | Keterangan |
|---|---|---|
| `main` | **Live** | Semua fitur terbaru sudah merged |
| `fix/payment-method-split` | **Pending PR** | Fix cash/transfer split di laba rugi — perlu merge + jalankan migration6 |
| `feat/retur-customer-flow` | **Pending** | Perlu dicek statusnya |
| `feat/invoice-edit-and-ui-fixes` | **Pending** | Perlu dicek statusnya |

## Fitur per Halaman (kondisi terkini di main)

### products.html
- Sort nama & stok (▲▼↕), search nama/SKU/deskripsi
- Kolom harga biasa: 2 baris (harga/pcs + harga lusin rounded)
- Stok: format `X pcs (Y lsn + Z sisa)`
- Import CSV: SKU opsional, auto-generate jika kosong, batch upsert, bypass 1000 row limit
- Import: strip BOM, fallback alias kolom SKU, error detail tabel scrollable + download xlsx
- Export XLS termasuk harga lusin — tombol toolbar = semua produk hasil filter; tombol **⬇️ Export XLS** di bar aksi seleksi = cuma produk yang dicentang (urutan sesuai urutan dicentang, diambil dari `allProducts` jadi centangan di luar filter aktif tetap ikut). Kolom sama persis, lewat `tulisXlsProduk()` bersama
- **Update Harga Massal**: checkbox pilih produk di tabel (desktop only, belum ada di mobile card view) → bar aksi muncul → modal set Harga Modal & Harga Jual sekaligus untuk semua produk terpilih, mode "Set nilai baru" atau "Naik/Turun %/Rp" (dihitung dari harga masing-masing produk saat ini, bukan disamakan)
- **Riwayat Harga Modal**: tab 💰 di modal Info Produk (ℹ️), **super_admin only** — daftar perubahan `products.cost` dari `product_cost_logs` (migration36) + ringkasan di atas ("3× berubah sejak ... Rp X → Rp Y ▲ naik Rp Z" / "belum pernah berubah"). Label sumber: Data awal / Produk baru / Dari pembelian (+ nomor PO) / Edit pembelian / Diubah manual, plus nama user dari `user_profiles`. Log ditulis trigger database, jadi import CSV, update massal, sampai UPDATE dari SQL Editor ikut tercatat
- **Foto Produk**: tombol 📷/🖼️ per baris (dan menu ··· di mobile) → modal unggah foto. Foto dikecilkan **di browser** jadi dua ukuran sebelum diunggah — thumb 400px & large 900px, WebP (fallback JPEG kalau browser tidak bisa encode WebP), rotasi EXIF diterapkan lewat `createImageBitmap(..., {imageOrientation:'from-image'})`. Disimpan di bucket publik `product-photos` (migration41) dengan path ber-timestamp `<id>/<ts>-thumb.webp` supaya ganti foto = URL baru, tidak ada cache CDN basi. Kolom `products.photo_thumb_path`/`photo_large_path`. Foto lama dihapus **setelah** baris produk menunjuk foto baru. Bucket dibatasi 1 MB/file & webp/jpeg saja sebagai pengaman kuota Supabase gratis
- **Foto Massal**: dari bar aksi seleksi (checkbox) → modal dengan dua cara isi: (1) **1 foto untuk semua produk terpilih** — untuk beberapa SKU yang fotonya memang sama; fotonya diunggah **sekali** ke `bersama/<kode>-thumb.webp` lalu path-nya dipakai semua produk terpilih, jadi 10 SKU = 1 file bukan 10 salinan; (2) **input file per baris** untuk SKU yang fotonya beda — baris yang diisi sendiri menang atas foto bersama. Batas **20 produk per batch**. Unggah berurutan, bukan paralel; kalau satu produk gagal sisanya tetap jalan dan yang gagal dilaporkan per SKU
- **PENTING — foto bisa dipakai bersama**: jangan pernah `storage.remove()` foto lama begitu saja. Pakai `hapusFotoKalauSudahYatim(paths)` yang menghitung dulu berapa baris `products` yang masih menunjuk path tsb (kolom thumb + large); file baru dihapus kalau hitungannya 0. Dipanggil **setelah** baris produk diperbarui, supaya hitungannya sudah mencerminkan keadaan baru. Berlaku di unggah satuan, hapus satuan, maupun massal
- **Kartu Stok (modal Info Produk ℹ️)**: sebelum migration50, edit faktur di `sales.html` = batalkan faktur (stok kembali, `reference_type = 'invoice_cancel'`) lalu insert ulang item (stok dipotong lagi), jadi tiap edit menulis 2 baris `stock_movements` — data lama itu tetap ada. Edit baru tercatat 1 baris `invoice_edit` per produk (catatan `Edit faktur: qty X → Y`), tampil sebagai nomor faktur + `(edit: qty 12 → 6)`. Di tampilan Kartu Stok, baris **berurutan** (tidak diselingi transaksi lain) dengan faktur yang sama & ada `invoice_cancel`-nya digabung jadi 1 baris nilai bersih + badge `✏️ diedit N×` / `faktur dibatalkan`, saldo = saldo baris terakhirnya, klik = rincian asli (`groupKartuStok()`). Data di database tidak diubah. Tab Masuk memberi label `Faktur dibatalkan/diedit — INV-...` untuk baris `invoice_cancel`
- **Edit Nama/SKU Massal**: dari bar aksi yang sama → modal list produk terpilih dengan input nama & SKU per baris (pre-filled), simpan sekaligus. Validasi: nama/SKU wajib diisi, SKU harus unik (dicek terhadap sesama baris terpilih & produk lain di luar seleksi) sebelum submit
- **Buat PDF**: dari bar aksi yang sama → buka `katalog-cetak.html?ids=<uuid1,uuid2,...>` (produk terpilih via query string, bukan sessionStorage — supaya reload halaman & window.open tanpa opener tetap jalan) di tab baru. Ini mode "manual" dari `katalog-cetak.html`, lihat halaman itu
- **Tema V2** (`ui-v2`): tabel daftar produk 7 kolom (☐ / Produk / Harga Jual / Shopee / Modal / Stok / Aksi) supaya muat tanpa geser samping — SKU · kategori · deskripsi ditumpuk di bawah nama (`.pt-meta`/`.pt-desc`), satuan + lusin + status (`stockState()`: Normal hijau / Menipis amber / Habis oranye, aturan sama dengan `stockBadge()`) + min stok + badge opname di bawah angka stok. Kolom #, Kategori, Min., Satuan, Status, Deskripsi tidak lagi berdiri sendiri. Aksi = 6 tombol ikon SVG slot tetap (`.pa-row`, ikon `PRD_ICO` = `INV_ICO` + ikon halaman ini; `<span data-ico>` di HTML diisi `fillIcons()` setelah DOMContentLoaded). Bar aksi seleksi hitam, tombol utama Update Harga Massal putih. `body.ui-v2 .main { min-width: 0 }` di halaman ini supaya tabel lebar tidak mendorong tombol Tambah Produk keluar layar
- **Modal Tambah/Edit Produk (Tema V2)**: dikelompokkan jadi bagian Produk / Harga / Stok / Deskripsi (`.pf-sec`), harga pakai prefix `Rp` (`.pf-money`). Semua id input lama tetap. `setProductFormMode('add'|'dup'|'edit', p)` mengisi subjudul & label stok (Edit = **Stok Sekarang**, diubah = penyesuaian stok; Tambah/Duplikat = Stok Awal), lalu `updateProductHints()` menulis info live di bawah input: harga lusin, untung/rugi per pcs + %, selisih stok. Cuma tampilan, logika simpan tidak berubah
- **Modal Info Produk (ℹ️)**: ringkasan atas `#pi-summary` (stok + status, harga jual + lusin, harga modal + untung % — kotak modal cuma super_admin), tab `.seg-tabs.pi-tabs` (id `pi-tab-in/out/card/cost` sama). Baris Masuk/Keluar = `.mv-row` (ikon +/−, tanggal, sumber, chip batch/exp, qty hijau/oranye) lewat `movRow(m)`. Kartu Stok: chip ringkasan `.ks-chip`, tabel di `.ks-wrap`; di HP kolom tanggal disembunyikan dan tanggal tampil di atas keterangan (`.ks-m-date`) supaya kolom Saldo tidak terpotong. Tombol Tutup disembunyikan di HP (ada ×)

### invoices.html
- **Daftar faktur dipaginasi di database** (25/halaman lewat `.range()` + `count: 'exact'`), bukan ambil semua lalu dipotong di browser — dulu juga diam-diam terpotong di 1000 faktur (batas PostgREST). `allInvoices` = baris halaman aktif saja. Pencarian (no. faktur / pelanggan / toko / nama barang) mengambil kolom ringan semua hasil (`searchInvoiceRows()`), isi lengkap tetap per halaman. Total nilai + dropdown filter sales dihitung dari query 3 kolom (`loadInvoiceSummary()`) yang jalan di belakang, tidak menahan tabel. Semua query daftar lewat `applyInvoiceFilters()` supaya halaman, jumlah, dan total konsisten
- Daftar faktur: kolom **Toko** saja (kolom Pelanggan dihapus), isinya sama dengan baris pembeli di print (`namaTokoFaktur()`)
- **Daftar faktur di HP (≤ 768px) jadi kartu** — CSS saja (`.inv-table` + grid di `tr.inv-row`, sel ber-class `inv-c-*`), isi & tombol sama dengan tabel desktop: No. faktur + sales | Status, Toko | Total, Tanggal · Termin, lalu tombol aksi satu baris (`nowrap`): Lunasi/Bayar Lagi, Edit, Detail ber-tulisan (`.inv-m-only`), Hapus ikon 🗑 saja, dipisah ke kanan & outline supaya tidak kepencet. Kalau menambah kolom di tabel, beri class `inv-c-*` + `grid-area` juga di CSS mobile
- Price mode: Regular / Shopee / Custom
- **Diskon per item**: toggle `%` (persentase) atau `Rp` (nominal, **per pcs** — otomatis dikali qty) per baris item
  - `item_discount`: nilai diskon tier pertama (angka % atau Rp per pcs)
  - `discount_type`: `'percent'` | `'nominal'` (migration8)
  - `item_discount2`: diskon tier kedua opsional, cuma berlaku kalau `discount_type = 'percent'` (migration28) — contoh "20%+5%". Dihitung **bertingkat/compound**, bukan dijumlah: `harga * (1 - d1/100) * (1 - d2/100)`. Field tier 2 otomatis disembunyikan kalau tipe diskon nominal.
  - Auto-apply dari `product_discount_rules` **dievaluasi ulang tiap qty / harga satuan / customer berubah**, bukan cuma sekali saat produk dipilih (`reapplyAllDiscounts()` di form buat faktur, `reapplyAllDiscountsEdit()` di modal edit). Aturan khusus customer diprioritaskan di atas aturan umum; aturan produk menang atas aturan grup — semua lewat satu fungsi bersama `findBestDiscountRule()`
  - **Kunci manual**: begitu kolom diskon (tipe/tier1/tier2) disentuh tangan, baris itu ditandai `tr.dataset.discAuto = '0'` dan berhenti ikut evaluasi otomatis. Ganti produk di baris itu = balik ke auto
  - Di modal edit, baris item yang sudah tersimpan default-nya terkunci. `seedEditAutoFlags()` melepas kunci cuma untuk baris yang diskon tersimpannya **sama persis** dengan hasil aturan pada qty & harga tersimpannya — jadi angka yang diketik tangan waktu faktur dibuat tidak ketimpa, tapi diskon yang memang datang dari aturan tetap ikut update kalau qty diubah
  - Tampil di detail view & print jika ada item ber-diskon (format `20%+5%` kalau ada tier kedua)
- **Biaya tambahan**: nama bebas, tipe nominal atau persentase, disimpan ke `additional_charges` JSONB
- **Cegah salah pilih toko** (form Buat Faktur): dropdown customer menampilkan & bisa dicari dari **alamat + HP** (`customerOptionData()`/`renderCustomerOption()`), setelah dipilih muncul kartu biru **✔ Faktur untuk: ...** berisi alamat, HP, dan faktur terakhir toko itu (nomor, tanggal, nilai, sales) — atau peringatan kalau belum pernah ada faktur (`renderCustomerCard()`). Kolom Nama/Toko/HP/Alamat **dikunci readonly** selama customer dipilih (`setCustomerFieldsLocked()`) — dulu bisa diketik toko lain sementara `customer_id` tetap toko pertama. Mengosongkan pilihan customer = kolom ikut dikosongkan & dibuka untuk ketik manual
- **Ganti customer di Edit Faktur** (`setupEditCustomer()` + `editCustomerHeader()`): untuk membetulkan faktur yang salah toko tanpa batal & buat ulang. Dikirim lewat `p_header` `edit_invoice()` (`customer_id` + nama/toko/HP/alamat disalin dari data customer), konfirmasi "Dari → Ke" sebelum simpan, aturan diskon khusus toko dievaluasi ulang untuk baris yang tidak dikunci manual. **Dikunci kalau faktur sudah punya retur** selain `rejected` (`returns.customer_id` menyalin customer faktur). Faktur tanpa `customer_id` tampil sebagai opsi `__keep__` dan tidak diubah kalau tidak dipilih ulang. Tiap ganti customer otomatis menambah baris jejak di `invoices.notes`: `[Customer diganti dari X → Y oleh <nama admin>, <waktu>]` — satu-satunya catatan audit, `edit_invoice()` tidak mencatat perubahan header
- **Edit faktur**: admin bisa ubah termin pembayaran dan **Sales** (dropdown `edit-inv-sales`, isi sama dengan `inv-sales`) — menulis `sales_name` + `created_by_id`, jadi faktur ikut pindah ke Riwayat sales.html & Laporan Sales sales yang dipilih. Sales lama yang tidak ada di daftar sales aktif ditampilkan sebagai opsi sementara (`__keep__`) dan tidak diubah kalau tidak dipilih ulang
- **Bayar sebagian**: akumulasi `cash_paid` + `transfer_paid` per metode pembayaran
- **Riwayat & Batalkan Pembayaran** (migration47): tiap pembayaran (cicilan/pelunasan) disimpan 1 baris di `invoice_payments`. **Semua pencatatan pembayaran WAJIB lewat RPC `record_invoice_payment()`** — dipakai `invoices.html`, `piutang.html` (`p_amount` NULL = lunasi sisa), `verify-invoices.html` (`p_clear_claim` = kosongkan klaim sales). **JANGAN** update `paid_amount`/`cash_paid`/`transfer_paid`/`status='paid'` langsung dari browser. Sisa & status lunas dihitung di database: `total − retur approved − sudah dibayar`. Detail faktur menampilkan tabel Riwayat Pembayaran; super_admin bisa **↩️ Batalkan** per baris (alasan wajib) → `void_invoice_payment()` menandai `voided_at` (tidak dihapus) lalu `recalc_invoice_payment()` menghitung ulang kolom pembayaran di `invoices` dari baris yang aktif — cicilan lain tetap utuh, faktur kembali Belum Lunas kalau kurang. Kolom di `invoices` tetap jadi sumber laporan (piutang, laba rugi), jadi halaman laporan tidak berubah. Pembayaran sebelum migration47 jadi baris `source='backfill'` (gabungan per metode). `sync_invoice_payment_rows()` dijalankan tiap record/void: angka di faktur yang lebih besar dari riwayat (diubah lewat SQL) dibuatkan baris backfill; kalau riwayat lebih besar dari faktur, ditolak dengan pesan error
- Subtotal per baris editable, back-calc harga satuan
- **Tambah Stok Cepat** (tombol **+** di kolom Stok tiap baris item, form Buat maupun Edit Faktur): untuk produk yang stok di sistem 0/kurang padahal barangnya ada — modal kecil `modal-quick-stock` terbuka **di atas** form faktur, jadi draft tidak perlu ditutup & dibuat ulang. Kolom Stok + tombol jadi merah kalau qty > stok (`markStockShortage()`). Modal mengambil stok **live** dulu (bisa jadi sudah ditambah dari tab lain — kalau sudah cukup, cuma menyegarkan angka tanpa menambah), qty terisi otomatis sebesar kekurangan (total qty produk itu di semua baris; di modal Edit qty yang sudah dipakai faktur itu ikut dihitung lewat `editOwnedByProduct`). Alasan wajib. Simpan = `products.stock_quantity` diupdate bersyarat `.eq('stock_quantity', stokLama)` (kalau ada transaksi lain di jeda itu, tidak menimpa — admin klik Simpan lagi) + `stock_movements` tipe `in` dengan catatan `Tambah stok dari form faktur: <alasan>`. Diblok saat ada sesi stock opname aktif, sama seperti Sesuaikan Stok di `products.html`. Pengecekan stok saat simpan faktur & trigger database **tidak dilonggarkan** — faktur tetap tidak bisa membuat stok minus
- **Filter tanggal 1 kolom rentang** (`createDateRangeFilter()` di `utils.js`, dipakai juga `piutang.html`; flatpickr `mode: 'range'` dari CDN, locale `id`, CSS `.date-range-wrap` di `style.css`): klik tanggal awal lalu akhir di satu kalender, tombol cepat Hari ini / Kemarin / 7 hari / Bulan ini / Bulan lalu, ✕ untuk hapus. Pilih 1 tanggal lalu tutup = 1 hari itu. Nilainya ditulis ke input hidden `filter-date-from`/`filter-date-to`, jadi `applyInvoiceFilters()` tidak berubah
- Print: nama **DIANA KOSMETIK**, layout dot matrix LQ-310
- **Baris pembeli di print faktur = nama toko saja** lewat `namaTokoFaktur(store_name, customer_name)` di `utils.js` — nama customer cuma cadangan kalau nama toko kosong. Kalau belum ada kata jenis usaha (`JENIS_USAHA`: toko, tk, warung, apotek, salon, mart, cv, ud, dst.) ditambah `Toko ` di depan (`TOKO ` kalau nama huruf besar semua): `Astria Kosmetik` → `Toko Astria Kosmetik`, `Apotek Sehat` tetap. Singkatan `TK`/`Tk.` di **awal** nama ditulis lengkap (`Tk. Makmur` → `Toko Makmur`). Data di tabel tidak diubah, jadi faktur lama ikut
- Tampilan lain yang menggabung customer + toko (modal Bayar, pilih customer, catatan ganti customer) lewat `namaCustomerToko(customer_name, store_name)` — tidak dobel kalau isinya sama, nama customer cuma kata umum (`TOKO`, `Bu`, `Pak` — `NAMA_UMUM`) → nama toko saja, semua kata (selain kata umum) yang satu ada di yang lain → yang lebih lengkap saja. Dibandingkan per kata utuh, bukan substring
- **Tanda & filter cetak**: faktur yang `printed_at` masih NULL (dan bukan `cancelled`) diberi pill amber **Belum dicetak** (`.inv-flags`, bersama badge Toko baru) di bawah nomor faktur; yang sudah dicetak tampil teks kecil `🖨 Nx` di baris `.inv-meta` (bersama nama sales — teks biasa, bukan chip). Ikon di daftar faktur = SVG garis `INV_ICO`, bukan emoji. Tombol aksi laptop pakai slot grid tetap `[Bayar][Edit][Detail][Hapus]` (class `act-pay/act-edit/act-view/act-del`) supaya ikon sejajar di semua baris; di HP kembali flex. Dropdown `filter-print` (Semua / Belum Dicetak / Sudah Dicetak) ikut lewat `applyInvoiceFilters()` — "Belum Dicetak" mengecualikan faktur batal. Setelah cetak, daftar dimuat ulang jadi faktur langsung keluar dari filter Belum Dicetak
- Kop print: baris `Telp/WA: 08xx-xxxx-xxxx` di bawah nama perusahaan, diambil dari `app_settings.catalog_whatsapp_number` (sama dengan nomor WA katalog, diedit di `settings.html` tab 🔗 Katalog Toko) — disimpan `628xxx`, dicetak `08xx`. Kosong = baris tidak dicetak (`loadCompanyPhone()`)
- Auto-update harga jual produk saat approve faktur (Edit & Setujui di `verify-invoices.html`) — baris berharga Rp 0 (bonus) **dilewati**, supaya harga jual produk tidak ikut jadi 0
- **Import dari Teks WA** (tombol di form Buat Faktur, `openWaImport()`): admin tempel teks order WA (1 baris = 1 barang), `parseAndImportWaText()` parse tiap baris jadi qty+produk lalu panggil `addItemRow()` + `tomSelectInstances[id].setValue()` + `onQtyChange()` **yang sama dengan input manual** — bukan jalur baru ke `invoice_items`, cuma mengotomatisasi pengisian draft form. Qty: satuan `lusin/lsn/dz/dozen` dikonversi pasti ke pcs (×12), `pcs/pc/buah/biji/unit/botol/btl` dipakai apa adanya — dua ini dianggap pasti (posisi angka di awal/akhir baris sama-sama kena, cth "6 pcs Produk X" maupun "Produk X 6 pcs"). Satuan ambigu (`dus/box/karton/pack/pak`), notasi `x3`/`3x`, atau angka polos di akhir baris tanpa satuan tetap diisi sebagai perkiraan tapi ditandai `assumed=true`
  - Qty: angka polos di akhir baris tanpa satuan sama sekali **dilewati** (tidak dianggap qty) kalau berpadding nol (`01`, `02`, `05`, dst.) — itu hampir pasti kode varian/shade kosmetik (lazim di nama produk), bukan qty yang diketik manusia (orang nulis qty "5", bukan "05"). Penting kalau admin paste **nama produk asli apa adanya** (tanpa "x pcs" sama sekali) — kalau kode variannya salah terbaca sebagai qty lalu terpotong dari nama, beberapa varian produk (misal "...Matte 01/02/03/05") jadi punya sisa nama yang SAMA, dianggap ambigu oleh `cariProdukTerbaik()`, dan baris itu jadi TIDAK ketemu sama sekali walau nama sumbernya sama persis dengan nama produk di database
  - Pencocokan produk (`cariProdukTerbaik()`): skor = **recall dari sisi teks WA saja** (berapa % kata di WA ketemu di nama produk, pakai `kataCocok()` yang toleran typo 1 huruf via Levenshtein + sinonim slang `cewe/cewek/perempuan→wanita`, `cowo/cowok/laki→pria`) — BUKAN dinormalisasi ke sisi terpanjang, karena nama produk di database nyaris selalu lebih deskriptif daripada singkatan toko (cth WA "Pixy Refill 05" vs DB "Pixy UV Whitening Two Way Cake Refill 05") — kalau dihukum karena nama produk lebih panjang, singkatan apa pun jadi hampir tidak pernah cocok. Minimal 60% kata WA nyambung (`cariKandidat()`)
  - **Ambigu** = kandidat terbaik TIDAK punya satu pun kata pembeda dibanding kandidat lain yang juga lolos ambang 60% (bukan sekadar skornya mepet secara persentase) — kalau tiap kata yang bikin dia "terbaik" ikut dipunyai kandidat lain itu juga, dianggap TIDAK ketemu (misal "Pasta Gigi Kecil" nyangkut ke Pepsodent & CloseUp sama rata, ga ada kata pembeda sama sekali). Sebaliknya kalau ada 1 kata pembeda nyata — meski nama produknya panjang & cuma beda itu doang (cth "...Extra **Vitamin E** 100ml" vs "...Extra **Lidah Buaya** 100ml", beda di 1 dari 7 kata) — tetap dianggap ketemu, BUKAN ditolak cuma karena skor kandidat ke-2 kebetulan ikut tinggi (6/7). Threshold rasio murni (skorKedua/skorTerbaik) sempat dicoba lebih dulu tapi gagal di kasus nama panjang yang cuma beda 1 kata, makanya diganti ke cek "kata pembeda" ini
  - **Tanda kurung TIDAK dibuang mentah-mentah** sebelum dicocokkan — isinya kadang catatan ("(ALL warna)", "(harga dikonfirmasi)") tapi kadang justru **nama varian asli produk** ("(Creme)"/"(Invisible)"/"(Natural Beige)"/"(Rose)" di "Marcks Bedak Beauty Powder ( ... ) 40gr", atau "(Kecil)"/"(Besar)" dkk) — kalau dibuang begitu saja, beberapa varian produk yang bedanya CUMA di isi kurung jadi punya sisa teks IDENTIK dan dianggap ambigu, walau teks WA-nya sama persis dengan nama produk di database. `cariProdukTerbaik()` coba **2 cara baca sekaligus** lewat `cariKandidat()`: isi kurung dipertahankan sebagai kata biasa, DAN isi kurung dibuang total (`stripKurung()`) — kalau cuma salah satu yang dapat kandidat, pakai itu; kalau KEDUANYA dapat kandidat tapi produknya beda, baru dianggap ambigu
  - Baris yang mengandung kata **"all"/"semua"** (varian warna dkk) ditandai perlu dicek juga meski produknya ketemu — 1 baris cuma bisa isi 1 produk, jadi tidak auto-expand jadi banyak SKU warna
  - Baris yang produknya tidak ketemu ATAU qty/satuannya tidak pasti ATAU ada kata "all/semua" ditandai **kuning** (`tr.style.background` + `title` berisi teks WA asli) — **tidak pernah auto-submit**, admin wajib cek/lengkapi manual sebelum klik Simpan Faktur, exact sama dengan prinsip katalog online: salah satuan/qty adalah kegagalan paling fatal, jadi langkah verifikasi manusia terakhir tidak pernah dilewati

### discounts.html
- CRUD aturan diskon per produk (`product_discount_rules` table)
- Syarat berlaku: `min_qty` (disimpan dalam pcs, tapi **input & tampilan di UI dalam lusin** — 1 lusin = 12 pcs, dikonversi otomatis) dan/atau `min_amount` (Rp) — 0 = tanpa syarat
- Tipe diskon: `percent` (%) atau `nominal` (Rp per pcs)
- Diskon bertingkat opsional (`discount_value2`, migration29) khusus tipe `percent` — contoh "20%+5%", ikut ke-auto-apply ke faktur (tier 1 & 2)
- **Diskon khusus customer** (tabel junction `product_discount_rule_customers`, migration30+31) — opsional, bisa pilih beberapa toko sekaligus per aturan. Kosong = berlaku semua toko (aturan umum), diisi 1+ toko = cuma berlaku toko-toko itu. Kalau ada aturan umum & khusus toko yang sama-sama cocok, yang khusus toko diprioritaskan (di `invoices.html` & `sales.html`)
- Jika beberapa rule cocok untuk satu produk → prioritas: khusus customer dulu, baru `min_qty` tertinggi
- Accessible: admin + super_admin (`requireAdmin()`)
- **🏪 Harga Khusus Toko** (tombol topbar, atau klik badge 🏪 toko di tabel aturan): pilih 1 toko → tabel banyak produk sekaligus, tiap baris = Min. Qty (lusin, boleh desimal) + Min. Beli (Rp) + Diskon (%/Rp, tier 2 opsional) + **Harga Jadi /pcs & /lusin**. Ketik harga jadi → diskon dihitung balik sesuai tipe (rumus /lusin = `cariPersenUntukSubtotal()` di `utils.js`, sama dengan edit subtotal di `invoices.html`, jadi faktur 12 pcs keluar persis angka itu); ganti %↔Rp = harga jadi dipertahankan, diskon dikonversi. Tiap baris disimpan sebagai `product_discount_rules` biasa + 1 baris `product_discount_rule_customers` — **tidak ada tabel/logika faktur baru**. Yang dikelola modal ini cuma aturan **eksklusif** toko itu (target produk, customer tepat 1); aturan bersama beberapa toko / aturan grup cuma ditampilkan sebagai info (mengubahnya di sini diam-diam ikut mengubah toko lain). Aturan baru di-insert **nonaktif** dulu → ditautkan ke toko → baru diaktifkan; kalau penautan gagal, aturan dihapus lagi (aturan tanpa customer = aturan umum untuk semua toko). Diskon tetap relatif ke harga normal: harga normal naik → harga toko ikut naik
- **Simpan daftar toko sebuah aturan tidak boleh sempat kosong** (aturan tanpa baris `product_discount_rule_customers` = aturan UMUM untuk semua toko). Form Tambah/Edit Aturan & Harga Khusus Toko sama-sama lewat `insertRuleWithCustomers()` (insert nonaktif → tautkan → aktifkan; gagal tautkan = aturan dihapus) dan `updateRuleWithCustomers()` (daftar toko lama diambil live dari database → toko baru di-upsert DULU → baru toko yang dilepas dihapus). **JANGAN** kembali ke pola "hapus semua toko lalu insert ulang"
- **Pembanding % ↔ Rp**: di mana pun diskon diisi, tampil angka setaranya — diisi % → `= Rp X/pcs`, diisi Rp → `≈ Y%` (`labelSetaraDiskon()` + `potonganPerPcs()` di `utils.js`). Muncul di kolom Diskon tabel aturan (cuma aturan produk — grup tidak, harga tiap varian bisa beda), modal Tambah/Edit Aturan (kotak hijau + harga jadi /pcs & /lusin), modal Harga Khusus Toko (+ hemat per lusin), dan di bawah kolom diskon tiap baris item Buat/Edit Faktur `invoices.html` (`updateDiscEq()`). `init()` memanggil `renderRules()` lagi setelah semua data termuat karena pembanding butuh harga produk
- **Edit per toko, bukan satu per satu**: **✏️ Edit** pada aturan produk yang khusus **tepat 1 toko** → membuka Harga Khusus Toko untuk toko itu (`openStoreRules(cid, ruleId)`, baris yang diklik disorot kuning). Tombol **⚙️** di sebelahnya = modal Edit Aturan lama (satu aturan) untuk mengubah daftar toko / deskripsi. **Sengaja tidak ada edit massal lintas toko** — harga produk yang sama bisa beda per toko
- **Pecah aturan bersama per toko**: di kotak kuning "Aturan bersama" modal Harga Khusus Toko, tombol **Jadikan khusus toko ini** (`splitSharedToStore()`) menyalin aturan bersama (produk, bukan grup) jadi baris baru toko itu. Saat Simpan, tiap baris baru yang produk & min qty-nya sama dengan aturan bersama berisi toko ini (`sharedRulesToDetach()`) → aturan baru dibuat DULU, BARU toko ini dilepas dari aturan bersama (hapus 1 baris `product_discount_rule_customers`) — toko lain tetap. Alasannya: aturan bersama yang memuat toko ini juga dihitung "khusus toko" oleh `findBestDiscountRule()`, jadi kalau dua-duanya ada dengan min qty sama, harga yang menang tidak jelas
- **Tampilan daftar dikelompokkan per toko** (default, dropdown `view-mode`, pilihan diingat di `localStorage` `discounts_view_mode`): aturan produk yang khusus **tepat 1 toko** jadi 1 baris per toko (`storeGroupRowHtml()` — nama toko, jumlah produk, 4 produk pertama + diskonnya, ✏️ Edit = `openStoreRules(cid)`, **▸ Rincian** membuka baris per aturan di bawahnya, `expandedStores`). Aturan umum, bersama beberapa toko & grup varian tetap per aturan di bagian bawah. Pilihan **☰ Semua aturan satu per satu** = tampilan lama. Baris per aturan dibuat oleh `ruleRowHtml()` (dipakai kedua tampilan). Kotak cari juga mencocokkan **nama toko**
- **🎁 Promo Bonus** (12+1 dst., tabel `product_bonus_promos`, migration53): 1 promo per produk, `buy_qty`+`free_qty` dalam pcs, berlaku kelipatan & untuk semua toko. Bisa pilih banyak produk sekaligus (upsert per `product_id`). Dipakai `sales.html` untuk pengingat + menentukan baris bonus mana yang otomatis Rp 0; tidak mengubah harga produk, stok, atau aturan diskon. Baca: semua akun login; tulis: admin/super_admin (RLS)
- Filter **Semua Customer** di atas tabel aturan
- Diskon % desimal ditampilkan lewat `formatPersen()` (tabel & modal edit) — sebelumnya `1.25` di modal edit terbaca 125%

### customers.html
- **Form customer tidak punya kolom Nama Customer lagi** (sales sering bingung / isi sama dengan nama toko / cuma "TOKO"). Cuma **Nama Toko *** + catatan; kolom `customers.name` (NOT NULL) diisi **sama dengan nama toko** saat simpan. Berlaku di form Tambah/Edit `customers.html`, modal customer baru `sales.html`, dan modal tambah toko `jadwal-kunjungan.html`. Nama pemilik ditulis di Catatan (`customers.notes`). Edit customer lama yang nama customernya berisi info lain (`namaPemilikLain()` di `utils.js`, mis. `Bu Ani` di `Toko Sejahtera`) → otomatis diisikan `Pemilik: Bu Ani` di kotak Catatan supaya tidak hilang saat disimpan. Customer lama tanpa nama toko → nama customernya diisikan ke Nama Toko
- Daftar customer: 1 kolom **Nama Toko** (sort ikut nama toko), nama pemilik lama (`namaPemilikLain()`, disembunyikan kalau sudah tertulis di catatan) + catatan kecil di bawahnya. Tabel `.cust-table` dibuat muat tanpa scroll samping: sel pendek `nowrap`, kolom Lokasi = badge Maps + ikon sumber (📍 absen / 📌 manual / `alamat`, keterangan lengkap di `title`), tombol aksi ikon saja (🔗 📲 📋 ✏️ 🗑) dengan tooltip langsung `.tippy` + `data-tip` (bukan `title` yang muncul telat), tombol terakhir tooltip-nya rata kanan. Di HP/tablet (`@media (hover: none), (max-width: 768px)`) tulisan `.act-label` tampil di tombol (Link, Kirim WA, Riwayat, Edit, Hapus) dan tooltip dimatikan. **Di HP (≤ 768px) daftar customer jadi kartu** — CSS saja, pola sama dengan daftar faktur (`tr.cust-row` grid, sel ber-class `cc-*`): Nama toko | Piutang, Telepon | Belanja, Maps | N faktur, lalu tombol ikon + tulisan 🔗 Link, 📋 Riwayat, ✏️ Edit + 🗑 ikon di kanan. Tombol Kirim WA katalog (`.act-wa`) disembunyikan di kartu karena belum dipakai — tetap ada di tabel laptop. `—` kosong (`.cc-dash`) disembunyikan; angka diberi keterangan lewat `::before`, header `Transaksi`/`Belanja`. Dropdown pilih customer di semua halaman pakai `namaCustomerToko(name, store_name, ' — ')` supaya customer baru (name = toko) tidak tampil `Toko X — Toko X`
- Kolom **Lokasi**: link Buka Maps per customer — pakai koordinat GPS kalau ada (label `📍 dari absen` / `📌 manual`), fallback pencarian teks alamat kalau belum ada
- Field **Titik Lokasi (GPS)** di modal edit: paste `lat, lng` dari Google Maps. Diisi tangan = `location_source = 'manual'` (dikunci, absen sales tidak menimpanya); dikosongkan = koordinat dihapus dan boleh diisi absen lagi. Koordinat cuma ikut tersimpan kalau memang diubah, jadi edit nama/telepon tidak diam-diam mengunci titik hasil absen
- Export XLS termasuk kolom Latitude & Longitude
- Tombol **🔗 Link** per baris: salin link katalog toko ke clipboard. Link = `app_settings.catalog_base_url` + `/t/` + `customers.catalog_token` — dua-duanya dari database, tidak ada domain atau token yang di-hardcode. Token dibuat otomatis untuk customer baru lewat trigger (migration38); kalau domain atau token belum ada, tombolnya memberi tahu apa yang kurang, bukan menyalin link rusak. Fallback `document.execCommand('copy')` dipakai kalau ERP dibuka lewat http biasa (`navigator.clipboard` cuma jalan di HTTPS)
- Tombol **📲 Kirim WA** di sebelah 🔗 Link: buka `wa.me` langsung ke nomor HP toko (`customers.phone`) dengan pesan link katalog sudah terisi — tanpa menyalin/tempel manual. Validasi link-nya sama dengan 🔗 Link (lewat `catalogLinkFor()` bersama), plus cek nomor HP toko sudah terisi. Nomor `08xx...` dikonversi ke format `62xxx` (wa.me tidak terima `0` di depan) lewat `normalizeIndoPhone()`
- Nama distributor, nomor WA kantor, dan domain katalog (`app_settings.catalog_distributor_name`/`catalog_whatsapp_number`/`catalog_base_url`) diedit lewat tab **🔗 Katalog Toko** di `settings.html` (super_admin) — sebelumnya cuma bisa diubah lewat SQL Editor
- **Sort kolom** (pola sama dengan `products.html`): header **Nama**, **Total Transaksi**, **Total Belanja** bisa diklik (`setSort()` + `sort-icon` ▲▼↕). "Total Transaksi" = jumlah faktur penjualan toko itu — ini yang dipakai untuk lihat toko mana paling sering PO. Klik pertama kali di kolom angka langsung urut besar→kecil (bukan kecil→besar) supaya toko paling aktif langsung kelihatan di atas tanpa klik dua kali; kolom Nama tetap A→Z di klik pertama. Sort jalan di data yang sudah ke-filter pencarian, dari `invoiceStats` yang sama dengan yang dipakai kolom Total Transaksi/Total Belanja — bukan query ulang ke database

### sales.html
- Desain mobile-first dengan top nav (bukan sidebar)
- Tab: Hari Ini, Buat Faktur, Riwayat, Produk, Customer, Absen, Wishlist
- **Layar loading awal** (`#init-loading`, statis di HTML jadi muncul sebelum JS jalan) menutup halaman sampai `init()` selesai — termasuk jadwal Hari Ini — supaya tidak tampil tab Buat Faktur dulu lalu loncat. Semua query awal yang tidak saling bergantung dijalankan paralel di satu `Promise.all`. Dibuka di `finally` (plus pengaman 20 detik) supaya tidak pernah macet menutupi halaman. CSS `.full-loading-overlay` untuk `showFullLoading()` didefinisikan sendiri di halaman ini karena `css/style.css` tidak dimuat
- **Tab 📅 Hari Ini** *(masih uji coba — cuma tampil untuk akun yang dipilih di `jadwal-kunjungan.html`, key `app_settings.jadwal_tab_visible_for`: `''` = belum ke siapa pun, `<user id>` = satu akun mis. akun test sales, `'all'` = semua sales. Akun lain: tombol tab disembunyikan, data jadwal tidak dimuat, tab default tetap Buat Faktur)* (jadwal kunjungan per tanggal, dibuka otomatis kalau sales punya jadwal **hari ini** di `visit_schedules`): daftar toko jadwal tanggal itu untuk sales yang login, urut sesuai `sort_order` (urutan rute yang disusun di `jadwal-kunjungan.html`) + pilihan tanggal (Hari ini, Besok, lalu tanggal lain s/d 13 hari ke depan yang ada jadwalnya). **Semua toko di jadwal wajib didatangi** — tidak ada lagi yang dilewati otomatis karena sudah PO; penyusun jadwal yang memilih. Keterangan per toko dari `computeVisitStatus()` di `js/jadwal.js` (tidak disimpan):
  - **Tagihan jatuh tempo** (sisa > 0 setelah retur approved, jatuh tempo = `invoice_date` + termin, sama seperti `piutang.html`) dan **PO terakhir** (faktur sebelum tanggal itu, sumber mana pun; `cancelled` & `rejected` tidak dihitung)
  - Yang sudah ✅ diabsen hari ini (`sales_visits`, oleh siapa pun) atau 🧾 PO hari ini turun ke bawah. Ringkasan "Sudah dikunjungi X/Y" + "Kurang N toko dari target" (`app_settings.visit_target_per_day`, default 12)
  - Tanggal pakai **tanggal lokal** (`localDateISO()`), bukan `todayISO()` yang UTC — sales berangkat sebelum jam 07:00 WIB
  - Tombol per toko: 🧾 Buat Faktur (pindah tab + pilih customer), 📍 Absen (kalau tab Absen tampil), 🗺️ Maps, 📞
- **Toko baru dari sales otomatis masuk jadwal**: customer baru yang dibuat **role sales** di halaman ini (dari form faktur maupun tombol "➕ Daftarkan toko baru" di tab Hari Ini) langsung di-insert ke `visit_schedules` untuk sales itu dengan `visit_date` = hari ini dan `needs_review = true` — **hanya kalau tab Hari Ini aktif untuk akun itu** (lihat `jadwal_tab_visible_for`) — muncul di banner "🆕 toko baru didaftarkan sales" `jadwal-kunjungan.html`. Admin/super_admin yang membuka sales.html tidak ikut mengisi jadwal. Gagal masuk jadwal tidak membatalkan customer yang sudah tersimpan
- **Toko baru langsung dari tab Absen**: dropdown toko di tab Absen bisa "➕ Tambah toko baru" (ketik nama yang tidak ada) atau lewat tombol **➕ Toko baru** di bawahnya — modal & `confirmNewCustomer()` yang sama dengan form faktur (termasuk masuk jadwal otomatis di atas), toko baru langsung terpilih untuk diabsen. Sales tidak perlu bolak-balik ke tab Buat Faktur
- **Bonus & produk kembar** (form Buat Faktur maupun Edit Faktur): tiap baris item punya toggle **🎁 Bonus**. Bonus (mis. beli 12 gratis 1, boleh produk lain) tetap diinput sebagai baris biasa supaya stok terpotong; bonus sesuai jatah promo otomatis Rp 0 (lihat bawah), selain itu admin yang menjadikan harganya Rp 0 saat verifikasi. Di sales.html baris bonus di luar promo cuma **ditandai** (badge kuning + baris `BONUS (harga Rp 0): <produk qty satuan>, ...` yang otomatis ditulis ulang di `invoices.notes` saat simpan) — **tidak ada kolom database**, harga & subtotal tidak diubah. Memilih produk yang sudah ada di baris reguler lain → `modal-duplikat` (tanpa tombol tutup, wajib pilih): **Jadikan Bonus** / **Gabung qty** / **Salah input, hapus** (`cekProdukKembar()` + `dupPilih()`). Baris bonus tidak memicu modal dan **dikeluarkan dari `cartRows()`** supaya qty-nya tidak ikut syarat diskon grup. Saat kirim: dua baris reguler produk sama ditolak, dan cek stok dijumlah **per produk** (reguler + bonus). Penyalinan faktur ditolak & muat Edit Faktur mematikan modal (`suppressDupCheck`) dan menganggap baris ber-subtotal 0 sebagai bonus
- **Pengingat promo bonus 12+1** (`promoByProduct` dari `product_bonus_promos`): banner di tab Buat Faktur (→ tab Produk tersaring promo), badge `🎁 12+1` di daftar produk & dropdown (`tagOf` di `createProductTomSelect()`), dan kotak di tiap baris item (`renderPromoHints()`): kurang berapa lagi / tombol **+ Tambah bonus N pcs** (`tambahBonusPromo()`, membuat baris 🎁 Bonus biasa) / sudah lengkap / kelebihan. Saat kirim & simpan edit, bonus yang kurang ditanyakan lagi (`konfirmasiBonusKurang()`), boleh dilewati. Dihitung per produk, varian tidak digabung
- **Bonus dalam jatah promo otomatis Rp 0** (`bonusGratis()`, `tr.dataset.gratis`): disimpan `price` 0, tanpa diskon, `subtotal` 0. Berlaku selama total bonus produk itu ≤ jatah promonya dan produknya sama; bonus di luar jatah / tanpa promo / produk lain tetap harga normal dan admin yang menjadikannya Rp 0 di `verify-invoices.html`. Promo dimatikan setelah faktur dibuat → baris yang sudah tersimpan Rp 0 tetap Rp 0 saat diedit (qty tidak boleh naik)
- Baris bonus di faktur tersimpan dikenali lewat `cariItemBonus()`: subtotal 0 **atau** tercantum di baris `BONUS (harga Rp 0): ...` di catatan (sebelum admin menjadikannya Rp 0, catatan itu satu-satunya tanda)
- Subtotal readonly (auto-round `Math.ceil` ke kelipatan 100)
- Payment term: COD, 14 Hari, 15 Hari, 30 Hari
- **Toko baru wajib COD** (form Buat Faktur & Edit Faktur): "toko baru" = customer yang belum punya satu pun faktur sah (bukan `cancelled`, `verification_status` NULL/`approved`; faktur yang sedang diedit tidak dihitung) — `isTokoBaru()`. Faktur pertama yang masih menunggu verifikasi **belum** membuat toko jadi "lama". Saat customer dipilih, dropdown Termin dikunci ke COD + catatan biru (`applyNewStoreTermRule()`); dicek ulang ke database saat Kirim/Simpan (`enforceNewStoreCOD()`). Cuma di `sales.html` — admin di `invoices.html` tetap bebas pilih termin, dan tidak ada constraint database
- **Tanda 🆕 Toko baru** di daftar `invoices.html` (di bawah nomor faktur, cuma 25 baris halaman aktif, **cuma faktur belum lunas** — `status = 'pending'`; yang lunas/batal tidak diberi tanda) dan `verify-invoices.html` (kolom toko, kartu mobile, modal Detail — dimuat menyusul setelah tabel tampil): `fetchTokoBaruInvoiceIds()` + `badgeTokoBaru()` di `utils.js`. Faktur ditandai kalau tidak ada faktur sah lain dari customer yang sama yang dibuat **lebih dulu** (`created_at`) — aturan sama dengan `isTokoBaru()`, jadi di `verify-invoices.html` faktur pertama toko yang sudah disetujui tetap bertanda. Badge merah **🆕 Toko baru · bukan COD** kalau termin faktur itu bukan COD
- Simpan `customer_phone` & `customer_address` saat submit
- Tab customer: link **🗺️ Buka Maps** per customer — pakai titik GPS hasil absen kalau ada (badge `titik GPS`), fallback pencarian teks alamat (`cari dari alamat`)
- Tab produk: search, scroll horizontal mobile
  - Badge diskon 🏷️ di bawah nama produk kalau ada aturan diskon aktif dari `product_discount_rules` (cuma rule per-produk, bukan grup — diskon grup butuh konteks isi keranjang jadi belum ditampilkan di sini; juga cuma aturan **umum**, aturan khusus customer nggak muncul di list ini karena belum ada konteks customer), format sama dengan `discounts.html` (contoh "20%+5% (≥72pcs)")
  - Di kartu item Buat Faktur & Edit Faktur: begitu qty memenuhi syarat rule, **Harga Satuan otomatis berubah ke harga setelah diskon** (badge yang aktif jadi ✅ hijau, evaluasi ulang tiap qty berubah). Badge di sini menampilkan aturan umum **dan** aturan khusus customer yang lagi dipilih (label 🏪 buat yang khusus toko), dievaluasi ulang tiap ganti customer juga — plus baris kecil "Harga normal: Rp X" di bawahnya. Yang disubmit ke `invoice_items` tetap `price` = harga katalog asli + `item_discount`/`item_discount2`/`discount_type` tercatat terpisah (bukan harga baru begitu aja) — biar laporan margin & histori diskon tetap akurat
- **Tab Absen** *(masih tahap testing — default cuma tampil buat admin/super_admin, di-ON-kan ke semua sales lewat toggle "Tampilkan tab Absen ke semua sales" di settings.html, key `app_settings.absen_tab_enabled`)*: bukti kunjungan sales — pilih customer, GPS + reverse-geocode alamat (OpenStreetMap Nominatim, gratis) diambil begitu tab dibuka, foto di-ambil lalu di-stempel nama toko+alamat+jam langsung ke pixel canvas (nggak bisa dihapus tanpa keliatan diedit) sambil di-compress, submit → simpan ke `sales_visits` (`supabase_migration27.sql`) + foto ke Storage bucket privat `visit-photos`, lalu foto asli (bukan link) di-attach otomatis ke share sheet WhatsApp HP via Web Share API (`navigator.share`) berisi teks lokasi+jam — sales pilih grup/kontak tujuan sendiri (nggak ada nomor/grup tetap, karena Web Share API cuma bisa buka share sheet umum, bukan target spesifik). Kalau browser nggak dukung file share (jarang, biasanya desktop), foto dibuka di tab baru via signed URL (30 hari) buat di-share manual. Jam yang tercatat di database pakai `default now()` server (bukan jam device) sebagai sumber kebenaran utama — stempel di foto pakai jam device, jadi kalau beda jauh dari jam server itu tanda kecurigaan. Koordinat kunjungan sekaligus ditempel ke `customers.latitude/longitude` lewat RPC `set_customer_location_from_visit()` (migration35) — kecuali titiknya sudah dikunci admin (`location_source = 'manual'`) — supaya link Buka Maps di tab Customer nunjuk titik toko yang sebenarnya, bukan nebak dari teks alamat. Gagal update koordinat tidak bikin absen dianggap gagal (absen sudah tersimpan duluan). Thumbnail foto (signed URL, expired 1 jam, di-generate ulang tiap load — cuma buat foto di halaman yang lagi ditampilkan) juga tampil di tabel "Riwayat Kunjungan" `laporan-sales.html`, dengan pagination 10 per halaman.

### jadwal-kunjungan.html
- Pengganti jadwal kunjungan sales yang dulu dicetak di kertas HVS. `requireSuperAdmin()`. **Dirancang untuk HP** (penyusunnya tidak pakai laptop): satu kolom, tombol & tulisan besar, tanpa tabel, modal Tambah Toko jadi layar penuh di layar ≤ 768px. Di desktop konten cukup dipusatkan (maks 720px)
- **Jadwal per TANGGAL** (migration52, `visit_schedules.visit_date`), **bukan** jalur mingguan berulang — tiap hari bisa beda, jadi tiap tanggal diisi sendiri. Tidak ada centang "Selalu tiap minggu" dan tidak ada toko yang dilewati otomatis karena sudah PO. **JANGAN** kembali ke `day_of_week`/`every_week`
- Alur: **1. pilih sales** (chip, pilihan diingat di `localStorage` `jk_sales`; yang tampil role sales + akun lain yang sudah punya jadwal) → **2. pilih tanggal** (strip 7 hari ke belakang s/d 14 hari ke depan + 📅 tanggal lain; angka = jumlah toko, kuning kalau di bawah target) → daftar toko tanggal itu sebagai kartu
- Kartu toko: nomor urut, nama, HP, alamat, tagihan jatuh tempo + PO terakhir (`fetchVisitFacts()` relatif tanggal itu, dimuat menyusul). Tanggal ≤ hari ini juga menampilkan hasil: 🧾 PO di hari itu / ✅ sudah dikunjungi (`sales_visits`) / ✗ tidak ada absen-PO. Tombol **▲▼** = urutan rute (`sort_order`, ditulis ulang 1..n), **📆 Pindah** (ke tanggal/sales lain; 23505 = sudah ada di sana), **🗑️ Hapus** (customer tidak ikut terhapus)
- **➕ Tambah Toko**: cari + centang banyak toko; urutan dicentang = urutan kunjungan (nomor di kanan) → `sort_order` lanjut dari yang sudah ada. Urutkan A–Z / Paling lama tidak PO / Toko terbaru. Tiap baris menampilkan PO terakhir (query ringan `invoices` 90 hari) + jadwal terdekat sebelum/sesudah tanggal itu. Bisa tambah customer baru dari modal. Simpan via `upsert(..., { onConflict: 'customer_id,sales_id,visit_date', ignoreDuplicates: true })`
- **📋 Salin**: salin daftar toko (urutan ikut) dari tanggal lain — default hari yang sama minggu lalu, tombol cepat kemarinnya / minggu lalu / 2 minggu lalu, boleh dari sales lain. Toko yang sudah ada di tanggal tujuan dilewati
- Jadwal dimuat untuk 35 hari ke belakang s/d 30 hari ke depan; tanggal di luar itu dimuat saat dipilih (`ensureDateLoaded()`). `refreshOnReturn(loadAll)` — balik dari WA dll. data diambil ulang
- Banner **🆕 N toko baru didaftarkan sales** (`needs_review = true`, tanggal berapa pun) → modal: ✓ Oke (`needs_review = false`) atau hapus dari jadwal
- **⚙️ Pengaturan jadwal** (lipat): target toko per hari (`app_settings.visit_target_per_day`) dan **🧪 Tab "Hari Ini" di HP tampil untuk**: satu akun (uji coba) / Semua sales / belum ke siapa pun → `app_settings.jadwal_tab_visible_for`
- **🖨️ Cetak**: sales + tanggal terpilih, A4, kolom No/Toko/Alamat/Telepon/Ket. (tagihan)/✓

### retur.html
- Print layout mirip invoice (3 kolom TTD)
- **Nilai retur = harga yang benar-benar ditagih**, bukan harga katalog: `netUnitPrice(item)` di `utils.js` = `subtotal / quantity` baris faktur (sudah termasuk diskon %/nominal/bertingkat, subtotal edit manual, bonus Rp 0). Subtotal tiap baris retur dibulatkan **naik** ke kelipatan 100 lewat `returLineSubtotal(qty, harga)` (sama seperti subtotal faktur; dibulatkan ke rupiah utuh dulu supaya 11.666,67 × 3 tidak jadi 35.100) — dipakai saat buat retur, edit qty retur, dan di RPC gudang. Harga sebelum diskon ditampilkan dicoret di tabel pilih barang. **JANGAN** pakai `invoice_items.price` untuk nilai retur
- Retur **pending selalu tampil** di tabel walau di luar filter tanggal (default filter = bulan berjalan), dan diurutkan paling atas
- Retur dari gudang ditandai **🏬 Gudang** (+ 📷 kalau ada foto) di tabel; detail menampilkan siapa yang input + foto barang (signed URL 1 jam dari bucket privat `return-photos`). Disetujui/ditolak dengan tombol yang sama seperti retur buatan admin
- **Tema V2** (`ui-v2`): 4 kotak statistik diganti tab `.seg-tabs` Semua / Menunggu / Disetujui / Ditolak (angka = isi tab dengan cari + tanggal yang sama; `#filter-status` jadi input hidden yang diisi `setStatusTab()`) + teks "Bulan ini: N retur · Rp X" — **retur ditolak tidak ikut dihitung** di ringkasan bulan ini (dulu ikut). Filter tanggal = `createDateRangeFilter()` (flatpickr, default bulan berjalan lewat method baru `setRange()` di `utils.js`), nilainya tetap ke input hidden `filter-from`/`filter-to`. Tabel 6 kolom (No. Retur + tanggal/pcs + flag Gudang/Foto · Toko + alasan · Faktur Asal · Nilai · Status `.st` · Aksi slot tetap `[Setujui][Detail][Tolak]`); HP (≤ 768px) = kartu `#retur-mobile` (`renderMobileCards()`). Modal Buat Retur: di HP baris barang jadi kartu (CSS `nth-child` di `.retur-items-wrap`). Modal Detail: kotak info `.dt-info` + catatan gudang/penolakan `.dt-note`. Ikon `RT_ICO` (= `INV_ICO` + download/search/box/camera/doc). Logika setujui/tolak/edit qty/print tidak berubah

### retur-toko.html
- Halaman **terpisah** untuk karyawan gudang/toko input retur barang dari toko pelanggan — sengaja tidak di `sales.html` supaya sales tidak bisa retur sembarangan. `requireGudang()`; tidak ada di sidebar admin (admin tetap memproses retur di `retur.html`)
- Layout untuk **tablet** (tombol & baris besar, dua kolom ≥ 900px: pilih barang | daftar retur; menumpuk di layar lebih kecil). Top bar sendiri, bukan sidebar. Dua tab: ➕ Input Retur, 📋 Riwayat
- Alur: pilih toko (TomSelect, dropdown di `body` karena `.card` ber-`overflow:hidden`) → **pilih faktur** (kartu ⚡ Otomatis + faktur toko itu yang masih ada sisa, terbaru dulu; kotak cari nomor faktur muncul kalau > 8 faktur) → muncul **barang** + sisa yang masih bisa diretur (format lusin) — mode Otomatis: gabungan semua faktur; faktur dipilih: cuma isi faktur itu ("Dibeli X di faktur ini"). Ganti faktur = daftar retur dikosongkan → + Retur, atur qty (stepper, maks = sisa, tombol "Semua") → alasan (chip sama dengan `retur.html`; "Lainnya" wajib diisi teks) → catatan & **foto opsional** → Kirim
- **Tidak ada harga** di halaman ini — query tidak mengambil kolom harga sama sekali
- Faktur dipilih → RPC `create_store_return(..., p_invoice_id)` cuma memakai faktur itu (qty melebihi sisanya = ditolak; faktur bukan milik toko / batal / ditolak verifikasi = ditolak)
- **Otomatis** (`p_invoice_id` NULL) → faktur dicari di database oleh RPC `create_store_return()` (migration43): faktur terbaru toko itu yang berisi barang tsb dulu, kalau qty-nya melebihi sisa di faktur itu sisanya diambil dari faktur sebelumnya → **1 retur per faktur** (satu pengajuan bisa jadi beberapa nomor RTR). Aturan sisa sama dengan `retur.html`: faktur bukan `cancelled`, verifikasi NULL/`approved`, sisa = terjual − retur `pending`+`approved`; harga retur = harga **net per pcs** `invoice_items.subtotal / quantity` (setelah diskon — migration46; sebelumnya `price` sebelum diskon sehingga retur barang berdiskon kebesaran), rumus sama dengan `netUnitPrice()` di `utils.js` yang dipakai `retur.html`. Semua dalam satu transaksi + advisory lock per toko — gagal satu barang = tidak ada yang tersimpan. Daftar sisa di layar (`fetchStoreData()` + `buildReturnable()`) cuma tampilan, rumusnya harus tetap sama dengan RPC
- Retur masuk `pending`, `source = 'gudang'` — stok & piutang baru berubah setelah admin menyetujui di `retur.html`
- Setelah retur terkirim, **seluruh form dikosongkan** (`resetInputForm()`): toko, faktur, pencarian barang, daftar retur, alasan, catatan, foto — retur berikutnya mulai dari pilih toko lagi supaya tidak salah toko/faktur karena sisa isian sebelumnya. Kalau kirim gagal, isian tetap utuh (cuma sisa qty dimuat ulang)
- Foto dikecilkan di browser (maks 1200px, WebP/JPEG, pola sama dengan foto produk) → bucket privat `return-photos` (1 MB, webp/jpeg). Diunggah sebelum RPC; kalau RPC gagal, foto dihapus lagi (policy owner delete)
- Riwayat: retur milik akun yang login (`created_by_id`), dikelompokkan per pengajuan (`created_at` + toko — satu transaksi, jadi sama persis), nomor RTR + nomor faktur + status per retur + alasan kalau ditolak
- Akun gudang dibuat super_admin di `settings.html` tab **👥 Akun Sales & Gudang** (pilih Jenis Akun saat tambah). `allSales` di halaman itu tetap cuma role sales (dipakai Target Omzet)

### purchases.html
- **Tambah produk baru dari baris PO** (form Buat & Edit PO): ketik nama yang belum ada di dropdown produk → pilihan **➕ Tambah produk baru: ...** → modal kecil `modal-quick-product` terbuka **di atas** form PO (draft tetap utuh) → Simpan & Pilih = produk langsung terpilih di baris itu dan ikut ditambahkan ke semua dropdown baris lain (`pakaiProdukDiBaris()`). Isian: nama, SKU (kosong = `generateSKU()` di `utils.js`, diulang sekali kalau bentrok 23505), satuan, kategori, harga jual **opsional**
  - Produk dibuat **stok 0 & harga modal 0** — stok masuk lewat trigger `purchase_items` saat PO disimpan, harga modal diisi trigger dari baris PO. **JANGAN** isi stok di modal ini (stok jadi dobel)
  - Nama persis sama (tidak peka huruf besar/spasi ganda, dicek live ke database) sudah ada → produk itu yang dipilih, tidak dibuat kembar
  - Produk tersimpan begitu modal disimpan, bukan saat PO disimpan — PO batal = produk tetap ada stok 0 (hapus manual dari Produk)
  - `addPrecedence: false` di TomSelect: Enter tetap memilih produk yang cocok, bukan membuat produk baru
- **Angka modal cuma untuk super_admin** di seluruh halaman: harga modal, subtotal & total modal disembunyikan dari admin di daftar PO (kolom Total Modal + ringkasan total), form Buat/Edit PO (kolom Subtotal + TOTAL MODAL), Detail PO (kolom Harga Modal & Subtotal + TOTAL MODAL), dan cetak Surat Jalan. Lewat class `po-cost-only` + `body.hide-modal-cost` — `<body>` **mulai** dengan class itu dan baru dilepas di `init()` kalau role super_admin (gagal = tetap tersembunyi). Elemen baru yang menampilkan angka modal/subtotal **wajib** diberi class `po-cost-only`. Cuma tampilan: data cost tetap terkirim ke browser, dan foto faktur supplier tetap bisa dibuka admin
- **Harga modal = rata-rata tertimbang** (migration51): tiap PO masuk, `products.cost = (stok sebelum × modal sebelum + qty × harga beli) / (stok sebelum + qty)` lewat `avg_cost_after_purchase()` di trigger `increase_stock_on_purchase`. Stok sebelum ≤ 0 atau modal sebelum ≤ 0 → langsung harga beli. Harga beli 0 (bonus supplier) ikut dirata-rata. **Bukan** lagi ditimpa harga PO terakhir, dan **bukan** FIFO
  - Tiap baris `purchase_items` mencatat `cost_before`/`cost_after`/`cost_applied_at` (diisi trigger). **Edit PO** (`edit_purchase()`) & **Batal PO** (`restore_stock_on_purchase_cancel`) mengembalikan modal ke `cost_before` lewat `purchase_cost_base()` — **cuma kalau** sejak PO itu tidak ada PO lain yang menerapkan modal dan modal belum diubah manual. Selain itu modal tidak disentuh (stok tetap disesuaikan). PO sebelum migration51 tidak punya catatan ini → edit/batal tidak mengubah modal
  - Edit PO meneruskan modal dasar ke trigger lewat GUC transaction-local `app.avg_base_<uuid tanpa ->` (dipakai baris pertama produk itu lalu dikosongkan) atau `app.avg_skip_<...>` = `'1'` (stok saja)
  - **Hapus PO** yang belum batal = `update status 'cancelled'` dulu (trigger mengurangi stok + mengembalikan modal), baru hapus baris. **JANGAN** kembali mengurangi `stock_quantity` langsung dari browser — modal rata-rata jadi tetap memuat harga PO yang dihapus
  - Edit Harga Modal manual di Produk tetap bisa (super_admin) tapi jadi dasar rata-rata PO berikutnya — pakai untuk koreksi saja. Label log: `purchase_cancel` = "Batal pembelian"
- **Tanda harga modal naik/turun** (super_admin saja — di form kolomnya memang tersembunyi untuk admin): label kecil di **samping** harga modal, lebar tetap (ruangnya selalu disediakan, jadi baris tidak bergeser saat harga diketik): `▲ 25%` merah, `▼ 8,1%` hijau, `= Sama`, `Baru` (belum ada modal sebelumnya), `Kosong` (modal 0). Rincian Rp + harga pembanding muncul saat label **diketuk/diklik** (kotak `#cost-tip` di `<body>`, `openCostTip()`/`closeCostTip()`), bukan hover/`title` — supaya jalan di HP/tablet. Tertutup saat diketuk ulang, ketuk di luar, scroll, Esc, atau isi label berubah. Fungsi bersama `costChange()` (class `.cost-chg`, teks rincian di `data-tip`)
  - **Form Buat & Edit PO**: pembanding = `products.cost` saat produk dipilih (modal rata-rata sekarang); baris lama di Edit PO dibanding harga yang **tersimpan** di PO itu (`setCostBase()`, `renderCostChange()`)
  - **Detail PO**: pembanding = harga modal produk yang sama di **pembelian sebelumnya** — PO lain yang tidak `cancelled`, tanggal lebih awal (tanggal sama → `created_at` lebih awal). Tooltip menyebut nomor PO pembandingnya. Dimuat setelah modal tampil (`renderViewPoCostChanges()`), jadi detail tidak tertahan
  - Cuma tampilan, tidak menyimpan apa pun
- **Harga jual menyusul** (`price = 0`, cek lewat `belumAdaHargaJual(p)` di `utils.js`): disembunyikan dari katalog online (view `public_catalog_products` + `price > 0`, migration49), **tidak bisa dipilih di `sales.html`** (`createProductTomSelect(..., { blockNoPrice: true })` + cek di `updateItemPrice()` & saat kirim/simpan edit), di `invoices.html` cuma peringatan (admin boleh ketik harga manual), dilewati brosur otomatis `katalog-cetak.html` (mode manual tampil "Harga menyusul"). `products.html`: badge **⚠️ Harga jual belum diisi**, banner jumlahnya, filter **⚠️ Belum Ada Harga Jual**. Tambah/Edit produk manual di `products.html` tetap wajib harga > 0
- **Foto Faktur Supplier** (migration44): form Buat Pembelian bisa lampirkan **beberapa foto** (maks 10/PO) — faktur, nota, atau surat jalan supplier. Dikecilkan di browser (maks 1600px, WebP/JPEG; lebih besar dari foto retur supaya tulisan faktur terbaca) → bucket **privat** `purchase-photos` (2 MB/file, baca/tulis/hapus cuma admin+super_admin lewat `current_app_role()`). Path disimpan di `purchases.photo_paths text[]`
- Foto diunggah **sebelum** insert PO; kalau insert PO / item gagal, foto yang terlanjur terunggah dihapus lagi (`removePoPhotoFiles()`)
- Modal **Detail PO**: thumbnail (signed URL 1 jam, klik = buka ukuran penuh), **+ Tambah Foto** & ✕ hapus per foto — untuk foto yang lupa dilampirkan saat input. Daftar foto diambil ulang dari database sebelum ditulis supaya tidak menimpa perubahan dari tab lain; file dihapus **setelah** baris PO tidak lagi menunjuknya. Hapus PO = file fotonya ikut dihapus
- Daftar PO: badge `📷 N` di sebelah nomor PO

### profit-loss.html
- Rekap kas: gunakan `cash_paid`/`transfer_paid` langsung (bukan `payment_method × total`)
- Fallback untuk faktur lama yang belum punya kolom baru

### piutang.html
- **Tabel faktur & Ringkasan per Customer dipaginasi 30 baris/halaman di browser** (`PAGE_SIZE`, `renderPager()`). Data tetap diambil **semua faktur belum lunas** (kolom ringan saja, `fetchUnpaidInvoices()` — halaman 1000 baris, halaman ke-2 dst paralel) karena kartu aging, ringkasan per customer, Export XLS & Print PDF menghitung seluruh piutang. Dulu satu query tanpa `.range()` → diam-diam terpotong di 1000 faktur. Ganti cari/filter = balik ke halaman 1
- **Filter rentang tanggal** + dropdown basis **Tgl Faktur / Jatuh Tempo** (`filter-date-basis`), tombol cepat tambahan "7 hari ke depan" (berguna dengan Jatuh Tempo). Disaring di browser (data sudah dimuat semua) dan berlaku seperti filter lain: tabel + "Total filter" saja — kartu aging, Ringkasan per Customer, Export XLS & Print PDF tetap seluruh piutang
- `loadData()` pakai `showFullLoading()`; Lunasi menunggu daftar dimuat ulang baru toast
- `fetchReturnTotals()` di `utils.js` mengambil potongan 200 faktur secara **paralel** (dulu berurutan)

### reports.html
- Pagination tabel pergerakan stok (20 per halaman)
- Super_admin only

### restock.html
- **Daftar belanja restock untuk pemilik** (super_admin, `requireSuperAdmin()`), dirancang untuk **HP**: kartu per produk, bukan tabel (grid kartu di layar lebar). Cuma daftar — **sengaja tidak ada** tombol daftar belanja / kirim WA / saran jumlah beli, dan tidak ada tanda "sudah dipesan" (pembelian dibeli hari H & diinput di Pembelian besoknya, jadi daftar berubah sendiri)
- Yang tampil: produk **aktif** yang terjual dalam **90 hari** (`WINDOW_DAYS`) dan **Habis** (stok ≤ 0) atau **Menipis** (stok ÷ laju harian ≤ **7 hari**, `MENIPIS_HARI`). Terjual = `invoice_items` dengan `invoices!inner` `invoice_date` ≥ 90 hari lalu, bukan `cancelled`, bukan `verification_status = 'rejected'` (faktur menunggu verifikasi ikut — stoknya sudah terpotong)
- **Laju jual dihitung dari hari stoknya ada**, bukan seluruh 90 hari: barang habis tidak bisa terjual (trigger menolak stok minus), jadi pembagi biasa membuat barang yang lama kosong tampak kurang laku. Lama kosong direkonstruksi dari `stock_movements` (`quantity_before`/`quantity_after`, segmen terakhir pakai `products.stock_quantity`); pembagi minimal 7 hari (`MIN_HARI_ADA`). "Habis sejak" = movement terakhir yang menurunkan stok dari > 0 ke ≤ 0. Barang yang kosong > 90 hari tidak muncul (tidak ada penjualan untuk dihitung)
- Riwayat stok cuma diambil untuk kandidat `stok ≤ total terjual` (laju maksimum = terjual / 7 hari, jadi produk dengan stok lebih besar pasti masih > 7 hari) — query `.in()` dipecah 150 id, paralel
- Urutan: semua Habis dulu (paling laku per minggu di atas), lalu Menipis (paling cepat habis di atas). Tab Semua / Habis / Menipis + cari nama/SKU
- **Terakhir beli di**: supplier + tanggal pembelian terakhir yang tidak `cancelled` (`purchase_items` + `purchases!inner`), dimuat menyusul setelah daftar tampil. `supplier_name` kosong → "Nama supplier tidak diisi"
- Tidak ada migration / fungsi SQL — semua dihitung di browser. Tombol 🔄 Muat ulang (tidak pakai `refreshOnReturn`, query 90 hari cukup berat)
- Tema V2 (`ui-v2`): tab `.seg-tabs` dengan jumlah per tab (Habis = angka hitam, Menipis = amber) menggantikan kotak ringkasan Sudah habis / Habis ≤ 7 hari (isinya sama, dulu dobel). Pill status: Habis hitam, Sisa N amber — bukan merah brand

### split-csv.html
- Tool mandiri pecah CSV besar, tidak butuh auth

### katalog-cetak.html
- **Brosur PDF (via print browser) untuk toko yang belum terbiasa pakai link katalog online.** Sengaja bukan cara pesan baru — cuma "lihat-lihat", supaya jaminan satuan/jumlah yang benar dari katalog online tidak hilang lagi (toko tetap pesan lewat link pribadinya). Tiap kartu produk tampil **harga satuan DAN harga lusin** (harga lusin cuma kalau `unit = 'pcs'`, sama seperti aturan di `pricing.js`/`hargaLusin()`)
- **Dua mode**, ditentukan oleh query string `?ids=`:
  - **Otomatis** (tanpa `?ids=`, diakses dari tombol **🖨️ Cetak Katalog Terlaris** di toolbar `products.html`): produk **terlaris company-wide** (bukan per toko, satu brosur untuk semua) — diranking dari total `quantity` terjual di `invoice_items` lintas semua faktur (faktur `cancelled`/`verification_status = 'rejected'` tidak ikut dihitung, sama seperti aturan di katalog online). Produk nonaktif atau `stock_quantity <= 0` **disaring keluar** — brosur tidak boleh menawarkan yang tidak bisa dibeli. Jumlah produk yang ditampilkan bisa diatur (default 24). Diagregasi di browser (dua `fetchAll()`: `invoices` + `invoice_items`) — **tidak ada fungsi SQL/migration baru**
  - **Manual** (`?ids=uuid1,uuid2,...`, diakses dari tombol **🖨️ Buat PDF** di bar aksi seleksi `products.html`): persis produk yang dicentang admin, urutan sesuai urutan dicentang. **Tidak disaring** aktif/stok — dicentang tangan berarti memang mau ditampilkan; kalau ada yang tidak ketemu (sudah dihapus), pesan status bilang berapa yang hilang tapi sisanya tetap tampil. Kontrol "Jumlah produk" disembunyikan di mode ini (jumlahnya sudah pasti dari yang dicentang)
- Foto pakai `photo_thumb_path` dari bucket `product-photos` (fallback kotak inisial kalau belum ada foto)
- **Harga coret (PROMO)**: sebuah produk dapat badge 🔴 PROMO + harga asli dicoret kalau punya aturan diskon aktif dari `product_discount_rules` yang **tanpa syarat qty/nominal minimum sungguhan** (`min_qty <= 1` dihitung tanpa syarat juga — 1 pcs adalah jumlah pesanan terkecil yang memang bisa dipesan, jadi bukan syarat nyata; `min_amount` harus `0`) **dan umum** (bukan khusus 1-2 customer via `product_discount_rule_customers`) — cuma kombinasi itu yang harganya pasti sama untuk siapa pun yang lihat brosur, tanpa perlu tahu qty pesanan atau siapa customernya. Berlaku untuk aturan **PRODUK maupun GRUP VARIAN** (lewat `discount_group_members`) — grup **tidak** otomatis dilewati, cuma grup yang **ada syarat qty/nominal** yang dilewati (itu dihitung dari total qty satu grup **di satu faktur**, lihat `findBestDiscountRule()` di `invoices.html` — tidak ada artinya tanpa keranjang; tapi kalau grupnya sendiri tanpa syarat, keanggotaannya tidak relevan lagi, diskonnya memang pasti berlaku ke tiap anggota). Aturan produk menang atas aturan grup kalau produk itu punya keduanya (sama seperti prioritas di `findBestDiscountRule()`). Kalau ada beberapa aturan yang cocok, dipilih yang harganya paling rendah. Rumus hitung (`hargaSetelahDiskon()`) sama persis dengan `invoices.html`: `percent` dihitung bertingkat (`discount_value2` dari hasil `discount_value`, bukan dijumlah), `nominal` dipotong langsung per pcs (dibatasi minimal 0) — hasilnya dibulatkan NAIK ke kelipatan 100 (`Math.ceil`, sama seperti aturan subtotal & harga lusin di seluruh ERP ini), karena persentase dikali harga jarang pas ratusan. Harga lusin ikut dicoret & dihitung ulang lewat `hargaLusin()` dari harga pcs promo yang **sudah dibulatkan** itu, bukan dari angka mentah sebelum dibulatkan
- Cetak/simpan PDF pakai `window.print()` bawaan browser (`@page { size: A4 }`) — pola sama dengan print faktur, area di luar `#print-area` (sidebar, topbar, kontrol) otomatis disembunyikan lewat `@media print`
- Tidak lewat nav sidebar utama di kedua mode
- `requireAdmin()`

## Page–Role Matrix

| Halaman | Auth | Role |
|---|---|---|
| `login.html`, `setup.html`, `split-csv.html` | — | Public |
| `sales.html` | `requireSales()` | Semua role kecuali gudang (dilempar ke `retur-toko.html`) |
| `retur-toko.html` | `requireGudang()` | gudang + admin + super_admin |
| `index.html`, `products.html`, `customers.html`, `invoices.html`, `verify-invoices.html`, `purchases.html`, `stock-out.html`, `retur.html`, `wishlist.html`, `discounts.html`, `katalog-cetak.html` | `requireAdmin()` | admin + super_admin |
| `reports.html`, `restock.html`, `profit-loss.html`, `piutang.html`, `laporan-sales.html`, `settings.html`, `jadwal-kunjungan.html` | `requireSuperAdmin()` | super_admin only |

## Print Invoice

Nama perusahaan di print: **DIANA KOSMETIK**.  
`@page { size: 8.5in 11.5in; margin: 0.3in 0.4in; }` — Continuous Form Epson LQ-310.  
**JANGAN** pakai `<img>` logo di print area — browser tidak load gambar dari `display:none`.

Faktur yang punya retur **approved**: tiap barang yang diretur diberi teks `(diretur N pcs)` di bawah nama barang (qty retur per produk dibagi ke baris sesuai urutan cetak, lewat `fetchReturnDetail()`), dan baris total menampilkan `Retur (RTR-...)` lalu `TAGIHAN`. Teks polos tanpa warna/ikon karena dicetak dot matrix.

## Pending Migrations

| File | Keterangan |
|---|---|
| `supabase_migration6.sql` | cash_paid + transfer_paid — jalankan jika belum (terkait fix/payment-method-split) |
| `supabase_migration7.sql` | role super_admin — jalankan jika belum dijalankan sebelumnya |
| `supabase_migration8.sql` | discount_type di invoice_items + tabel product_discount_rules |
| `supabase_migration23.sql` | Bikin trigger `decrease_stock_on_invoice_item` atomik (cek+kurangi stok 1 statement) — cegah oversell kalau 2 faktur untuk produk sama di-insert nyaris bersamaan |
| `supabase_migration24.sql` | Sama seperti migration23 tapi untuk `decrease_stock_on_transfer` (Keluar Barang) |
| `supabase_migration25.sql` | Perbaiki akurasi quantity_before/after di `increase_stock_on_purchase` (bukan bug oversell, cuma akurasi catatan) |
| `supabase_migration26.sql` | View `public_catalog_products` (read-only, kolom aman saja) untuk katalog publik di domain terpisah (`diana-kosmetik-katalog`) |
| `supabase_migration27.sql` | Tabel `sales_visits` + bucket Storage privat `visit-photos` untuk fitur Absen Kunjungan (foto+GPS+jam) di `sales.html` |
| `supabase_migration28.sql` | Kolom `item_discount2` di `invoice_items` — diskon bertingkat per item (contoh 20%+5%) di `invoices.html` |
| `supabase_migration29.sql` | Kolom `discount_value2` di `product_discount_rules` — diskon bertingkat di aturan diskon `discounts.html`, ikut ke-auto-apply ke faktur |
| `supabase_migration30.sql` | (Digantikan migration31) Kolom `customer_id` tunggal di `product_discount_rules` — diskon khusus 1 customer |
| `supabase_migration31.sql` | Ganti pendekatan migration30 jadi tabel junction `product_discount_rule_customers` (many-to-many) — 1 aturan diskon bisa berlaku buat beberapa toko sekaligus. Kolom `customer_id` lama di-drop |
| `supabase_migration35.sql` | Kolom `latitude`/`longitude`/`location_updated_at`/`location_source` di `customers` + fungsi `set_customer_location_from_visit()` — titik GPS toko ditempel otomatis dari Absen Kunjungan, dipakai link "Buka Maps" di `sales.html` & `customers.html` |
| `supabase_migration36.sql` | Tabel `product_cost_logs` + trigger `log_product_cost_change` di `products` — catat tiap perubahan `products.cost` (lama→baru, sumber, siapa, kapan). Sumber ditandai lewat GUC transaction-local `app.cost_source` (`increase_stock_on_purchase` → `purchase`, `edit_purchase()` ditulis ulang + `set_config()` → `purchase_edit`, sisanya `manual`). Termasuk backfill 1 baris awal per produk. Jalankan setelah migration34 |
| `supabase_migration34.sql` | **Wajib untuk Edit PO.** Fungsi `edit_purchase()` — seluruh rangkaian edit pembelian jadi satu transaksi (sebelumnya 4 panggilan terpisah dari browser: koneksi putus di tengah = stok berkurang + item PO hilang). Sekaligus `increase_stock_on_purchase()` cuma menulis `products.cost` kalau PO itu memang pembelian terbaru untuk produk tsb — sebelumnya edit PO lama menarik mundur harga modal |
| `supabase_migration43.sql` | **Wajib untuk Retur Toko.** Role `gudang`, kolom `returns.source`/`created_by_id`/`photo_path`, RPC `create_store_return()` (faktur dipilih karyawan atau dicari otomatis; `p_invoice_id` — versi awal 5 parameter di-DROP, aman dijalankan ulang), **RLS di `returns` & `return_items`** (sales tidak bisa menulis retur), trigger `guard_user_profile_role` (role akun cuma bisa diubah super_admin — `settings.html` sekarang menyimpan profil akun baru setelah sesi super_admin dipulihkan), bucket privat `return-photos`. Jalankan setelah migration22 |
| `supabase_migration44.sql` | **Wajib untuk Foto Faktur Supplier** di `purchases.html`. Kolom `purchases.photo_paths text[]` + bucket privat `purchase-photos` (policy admin/super_admin). Jalankan setelah migration43 (pakai `current_app_role()`) |
| `supabase_migration46.sql` | Fix nilai retur dari gudang (`create_store_return()`) pakai harga setelah diskon. Retur lama tidak diubah otomatis — query audit ada di bawah file. Jalankan setelah migration43 |
| `supabase_migration47.sql` | **Wajib untuk Riwayat & Batalkan Pembayaran.** Tabel `invoice_payments` + RPC `record_invoice_payment()`/`void_invoice_payment()` + backfill pembayaran lama. Jalankan **segera setelah** merge (sebelum ada yang mencatat pembayaran — tanpa migration ini tombol Bayar error). Jalankan setelah migration43 |
| `supabase_migration49.sql` | **Wajib sebelum memakai "harga jual menyusul"** di form Pembelian. View `public_catalog_products` ditambah `price > 0` supaya produk tanpa harga jual tidak tampil Rp 0 di katalog online. Kolom view tidak berubah; migration batal sendiri kalau kolom view live sudah beda dari migration26 |
| `supabase_migration50.sql` | **Wajib sebelum deploy edit faktur baru.** Fungsi `edit_invoice()` + trigger `decrease_stock_on_invoice_item` bisa dilewati lewat `app.invoice_edit`. Tanpa ini Simpan edit faktur di sales.html / invoices.html / verify-invoices.html error. Berisi query audit faktur ditolak yang stoknya dikembalikan 2×. Jalankan setelah migration43 |
| `supabase_migration51.sql` | **Harga modal rata-rata tertimbang.** Kolom `purchase_items.cost_before`/`cost_after`/`cost_applied_at`, fungsi `avg_cost_after_purchase()` & `purchase_cost_base()`, tulis ulang `increase_stock_on_purchase`, `restore_stock_on_purchase_cancel`, `edit_purchase()`. Jalankan setelah migration34 & 36. Urutan dengan deploy `purchases.html` tidak masalah (Hapus PO lewat trigger batal juga jalan dengan trigger migration33). Produk yang modalnya sudah tertimpa harga PO terakhir tidak dihitung ulang otomatis — koreksi manual kalau perlu |
| `supabase_migration52.sql` | **Wajib untuk Jadwal Kunjungan per tanggal.** Kolom `visit_schedules.visit_date` + `sort_order`, `day_of_week` jadi boleh NULL, unique `(customer_id, sales_id, visit_date)`. Baris jadwal mingguan lama tidak dihapus otomatis (query hapus opsional di bawah file). Jalankan setelah migration42 |
| `supabase_migration53.sql` | **Wajib untuk Promo Bonus 12+1.** Tabel `product_bonus_promos` + RLS. Tanpa ini kartu Promo Bonus di `discounts.html` menampilkan pesan error dan `sales.html` jalan seperti biasa tanpa pengingat. Jalankan setelah migration43 |
| `supabase_migration42.sql` | **Wajib untuk Jadwal Kunjungan.** Tabel `visit_schedules` + setting `visit_target_per_day` (default 12) + `jadwal_tab_visible_for` (default kosong = tab Hari Ini belum tampil ke siapa pun). Tanpa ini tab Hari Ini di `sales.html` kosong dan `jadwal-kunjungan.html` menampilkan pesan error |
