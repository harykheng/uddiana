// ============================================================
// UTILITY FUNCTIONS
// ============================================================

// Klik di mana saja pada input tanggal langsung buka date picker
document.addEventListener('click', e => {
  if (e.target.type === 'date') {
    try { e.target.showPicker(); } catch (_) {}
  }
});

function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount || 0);
}

// Harga per lusin (1 lusin = 12 pcs), dibulatkan NAIK ke kelipatan 100 —
// sama seperti subtotal faktur (Math.ceil), bukan dibulatkan ke terdekat.
// Formula sama dengan yang dipakai di products.html & sales.html, dan dengan
// lusinPrice() di katalog per-toko (repo katalog-diana-kosmetik).
function hargaLusin(price) {
  return Math.ceil((Number(price || 0) * 12) / 100) * 100;
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric'
  }).format(new Date(dateStr));
}


function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '✓', error: '✕', warning: '⚠' };
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.success}</span><span>${message}</span>`;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function showConfirm(message) {
  return confirm(message);
}

function showFullLoading(message) {
  let el = document.getElementById('full-loading-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'full-loading-overlay';
    el.className = 'full-loading-overlay';
    el.innerHTML = '<div class="full-loading-box"><span class="spinner spinner-lg"></span><span class="full-loading-text"></span><span class="full-loading-sub">Mohon tunggu, jangan tutup halaman ini</span></div>';
    document.body.appendChild(el);
  }
  el.querySelector('.full-loading-text').textContent = message || 'Memproses...';
  el.classList.add('show');
}

function hideFullLoading() {
  const el = document.getElementById('full-loading-overlay');
  if (el) el.classList.remove('show');
}

// ── DATA SELALU TERBARU SAAT PINDAH HALAMAN ──────────────────
// Tombol Back/Forward browser sering memulihkan halaman dari bfcache — snapshot
// lama, init() tidak jalan lagi, jadi data yang tampil basi (mis. faktur yang
// baru disetujui masih kelihatan "menunggu"). Dimuat ulang supaya ambil data baru.
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

// Balik ke tab ini setelah ditinggal (pindah tab browser / aplikasi lain) →
// panggil fn untuk ambil ulang data. Sengaja BUKAN reload halaman penuh, dan
// dilewati kalau ada modal terbuka / proses yang sedang jalan, supaya isian
// form yang belum disimpan tidak hilang. Halaman yang mau ikut tinggal panggil
// refreshOnReturn(() => loadData()).
function refreshOnReturn(fn, minHiddenMs = 10000) {
  let hiddenAt = null;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    const lama = hiddenAt !== null && Date.now() - hiddenAt >= minHiddenMs;
    hiddenAt = null;
    if (!lama) return;
    if (document.querySelector('.modal-overlay.open, .full-loading-overlay.show')) return;
    fn();
  });
}

function setLoading(btn, loading) {
  if (!btn) return;
  if (loading) {
    btn.disabled = true;
    btn.dataset.original = btn.innerHTML;
    btn.innerHTML = '<span class="spinner"></span> Memproses...';
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.original || btn.innerHTML;
  }
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('open'); document.body.style.overflow = 'hidden'; }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('open'); document.body.style.overflow = ''; }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str || ''));
  return div.innerHTML;
}

// Gabung nama customer + nama toko tanpa dobel. Sales sering mengisi dua kolom
// dengan isi sama ("Toko Sejahtera" - "Toko Sejahtera") atau nama customer cuma
// "TOKO" / "Bu" lalu nama lengkapnya di nama toko. Aturan (dibandingkan per kata,
// abaikan huruf besar/kecil & tanda baca):
//  - salah satu kosong → yang terisi
//  - nama customer cuma kata umum (toko, tk, bu, pak, ...) → nama toko saja
//  - semua kata (selain kata umum) yang satu sudah ada di yang lain → yang lebih lengkap saja
//  - selain itu → "customer - toko" (format lama)
// Mengembalikan teks polos — pemanggil tetap wajib escapeHtml().
const NAMA_UMUM = new Set(['toko','tk','tok','warung','wr','kios','agen','ibu','bu','bpk','pak','bapak','mbak','mba','kak','cv','ud','pt']);
function namaCustomerToko(customerName, storeName, sep = ' - ') {
  const cust  = (customerName || '').trim();
  const store = (storeName || '').trim();
  const kata  = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  // Kata umum dibuang dulu sebelum dibandingkan: "TOKO ASTRIA" vs "Astria Kosmetik"
  // → "astria" sudah ada di nama toko → cetak nama toko saja
  const inti = arr => arr.filter(w => !NAMA_UMUM.has(w));
  if (!kata(store).length) return cust;
  const kc = inti(kata(cust)), ks = inti(kata(store));
  if (!kc.length) return store;
  const setC = new Set(kc), setS = new Set(ks);
  if (kc.every(w => setS.has(w))) return store;
  if (ks.every(w => setC.has(w))) return cust;
  return cust + sep + store;
}

// Nama pembeli di PRINT faktur: nama toko saja (nama customer cuma cadangan kalau
// nama toko kosong), ditambah "Toko " di depan kalau belum ada kata jenis usaha.
// Jenis usaha lain (apotek, salon, warung, cv, ...) tidak ditambah "Toko" supaya
// tidak jadi "Toko Apotek Sehat". Huruf besar semua → "TOKO ".
// Mengembalikan teks polos — pemanggil tetap wajib escapeHtml().
const JENIS_USAHA = new Set(['toko','tk','tok','warung','wr','kios','agen','grosir','apotek','apotik',
  'salon','minimarket','swalayan','mart','koperasi','kop','cv','ud','pt']);
function namaTokoFaktur(storeName, customerName) {
  let nama = ((storeName || '').trim() || (customerName || '').trim()).replace(/\s+/g, ' ');
  if (!nama) return '';
  const hurufBesar = /[A-Z]/.test(nama) && nama === nama.toUpperCase();
  const toko = hurufBesar ? 'TOKO' : 'Toko';
  // Singkatan "TK" / "Tk." di AWAL nama ditulis lengkap: "Tk. Makmur" → "Toko Makmur"
  nama = nama.replace(/^tk\b\.?\s*/i, toko + ' ').trim();
  const kata = nama.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  if (kata.some(w => JENIS_USAHA.has(w))) return nama;
  return toko + ' ' + nama;
}

// Nama customer lama yang memang berisi info lain dari nama toko (mis. nama pemilik
// "Bu Ani" di toko "Toko Sejahtera"). Customer baru disimpan name = store_name,
// jadi ini kosong untuk mereka. Dipakai sebagai baris kecil di bawah nama toko.
function namaPemilikLain(c) {
  const n = (c?.name || '').trim(), s = (c?.store_name || '').trim();
  if (!n || !s) return '';
  return namaCustomerToko(n, s) === s ? '' : n;
}

function stockBadge(qty, min) {
  if (qty <= 0) return `<span class="badge badge-danger">Habis</span>`;
  if (qty <= min) return `<span class="badge badge-warning">Menipis</span>`;
  return `<span class="badge badge-success">Normal</span>`;
}

function debounce(fn, delay = 400) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
}

// ── NUMBER FORMAT (1.000 / 10.000 / 100.000) ─────────────────
// Tambahkan atribut data-number pada input untuk auto-format
// Gunakan parseFormattedNumber() saat membaca nilainya
function parseFormattedNumber(val) {
  return parseFloat(String(val || '').replace(/\./g, '').replace(',', '.')) || 0;
}

function applyNumberFormat(input) {
  const raw = input.value.replace(/[^0-9]/g, '');
  if (!raw) { input.value = ''; return; }
  // Simpan posisi cursor relatif dari kanan agar tidak loncat
  const rightOffset = input.value.length - (input.selectionStart || 0);
  const formatted = parseInt(raw, 10).toLocaleString('id-ID');
  input.value = formatted;
  // Kembalikan posisi cursor
  const newPos = Math.max(0, formatted.length - rightOffset);
  try { input.setSelectionRange(newPos, newPos); } catch (_) {}
}

// Global handler: input dengan data-number otomatis diformat
document.addEventListener('input', e => {
  if (e.target.hasAttribute('data-number')) applyNumberFormat(e.target);
});

// ── FETCH ALL (bypass Supabase 1000 row limit) ────────────────
// Usage: const { data, error } = await fetchAll(() =>
//   supabase.from('products').select('*').eq('is_active', true).order('name')
// );
async function fetchAll(queryFn, pageSize = 1000) {
  let from = 0, all = [];
  while (true) {
    const { data, error } = await queryFn().range(from, from + pageSize - 1);
    if (error) return { data: null, error };
    all = all.concat(data || []);
    if (!data || data.length < pageSize) break;
    from += pageSize;
  }
  return { data: all, error: null };
}

// ── TOMSELECT DROPDOWN: tinggi adaptif + auto-flip ke atas ────
// Patch global — berlaku ke semua instance TomSelect di semua halaman,
// tidak perlu ubah kode init di masing-masing halaman.
// Masalah yang dibenahi: dropdown fixed 220px (cuma ~6 baris) dan kalau
// baris item ada di bawah layar, list-nya kepotong viewport jadi susah discroll.
(function patchTomSelectDropdown() {
  if (typeof TomSelect === 'undefined') return;

  const MIN_H = 180;  // minimal tinggi list sebelum memutuskan flip ke atas
  const MAX_H = 420;  // batas atas biar nggak makan seluruh layar
  const GAP   = 12;   // jarak aman ke tepi viewport

  function fit(ts) {
    const dd = ts.dropdown;
    if (!dd || !ts.isOpen) return;
    const content = ts.dropdown_content || dd.querySelector('.ts-dropdown-content');
    if (!content) return;

    const rect  = ts.control.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - GAP;
    const above = rect.top - GAP;
    const flip  = below < MIN_H && above > below;
    const avail = flip ? above : below;

    // Clamp terakhir ke tinggi viewport supaya di layar pendek pun tidak meluber
    const h = Math.min(MAX_H, Math.max(MIN_H, avail), window.innerHeight - 2 * GAP);
    content.style.maxHeight = h + 'px';

    if (ts.settings.dropdownParent === 'body') {
      // TomSelect sudah menaruhnya tepat di bawah control; kalau flip, geser ke atas
      if (flip) dd.style.top = (rect.top + window.scrollY - dd.offsetHeight - 2) + 'px';
    } else {
      // Dropdown absolute di dalam .ts-wrapper
      dd.style.top    = flip ? 'auto' : '';
      dd.style.bottom = flip ? '100%' : '';
    }
  }

  const _position = TomSelect.prototype.positionDropdown;
  TomSelect.prototype.positionDropdown = function () {
    const r = _position.apply(this, arguments);
    fit(this);
    return r;
  };

  // Jumlah opsi berubah tiap ketik → tinggi & posisi dihitung ulang
  const _refresh = TomSelect.prototype.refreshOptions;
  TomSelect.prototype.refreshOptions = function () {
    const r = _refresh.apply(this, arguments);
    if (this.isOpen) this.positionDropdown();
    return r;
  };

  // Dropdown dengan dropdownParent:'body' tidak ikut scroll container-nya.
  // Reposisi selama terbuka supaya tidak "lepas" dari input saat modal discroll.
  let openTS = null;
  const reposition = () => { if (openTS && openTS.isOpen) openTS.positionDropdown(); };

  const _open = TomSelect.prototype.open;
  TomSelect.prototype.open = function () {
    const r = _open.apply(this, arguments);
    if (this.isOpen) {
      openTS = this;
      this.positionDropdown();
      window.addEventListener('scroll', reposition, true);
      window.addEventListener('resize', reposition);
    }
    return r;
  };

  const _close = TomSelect.prototype.close;
  TomSelect.prototype.close = function () {
    const r = _close.apply(this, arguments);
    if (openTS === this) {
      openTS = null;
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
    }
    return r;
  };
})();

// ── TOMSELECT PILIH PRODUK DI BARIS ITEM FAKTUR ───────────────
// Daftar produk diberikan sebagai data ke TomSelect, BUKAN sebagai <option>
// di HTML. Dulu tiap baris item membuat <select> berisi semua produk, jadi
// faktur 50 item = 50 × ribuan <option> di DOM: modal edit faktur besar lama
// dibuka, dan tiap ketik qty ikut berat karena sel.value / querySelector di
// baris harus menyisir ribuan <option> itu. Sekarang <select>-nya cuma berisi
// opsi kosong + produk yang terpilih (dibuat TomSelect sendiri saat memilih).
//
// Akibatnya <option> terpilih TIDAK punya data-price/data-stock lagi — ambil
// data produk dari array produk halaman berdasarkan sel.value.
//
// productList: array produk ({ id, name }). Objek option dibuat baru per
// instance karena TomSelect menulis $order/$id ke objek itu.
// opts.blockNoPrice = produk yang harga jualnya belum diisi tidak bisa dipilih
// (sales.html). Tanpa itu cuma diberi tanda di dropdown. Label tanda dirender
// terpisah dari `text` — `text` dipakai sebagai product_name saat simpan faktur.
// opts.tagOf(id) = label kecil di dropdown (mis. '🎁 12+1'), dirender terpisah juga.
function createProductTomSelect(sel, productList, onChange, opts = {}) {
  return new TomSelect(sel, {
    placeholder: '— Cari & pilih produk —',
    maxOptions: 200,
    dropdownParent: 'body',
    options: productList.map(p => {
      // Baris tanpa kolom price (mis. produk nonaktif yang disisipkan verify-invoices) tidak ditandai
      const noPrice = p != null && 'price' in p && belumAdaHargaJual(p);
      return { value: p.id, text: p.name, noPrice, disabled: !!(opts.blockNoPrice && noPrice) };
    }),
    render: {
      option: (d, esc) => `<div${d.disabled ? ' style="opacity:.55"' : ''}>${esc(d.text)}${d.noPrice
        ? ' <span style="font-size:10.5px;font-weight:700;color:#92400e;background:#fef3c7;padding:1px 5px;border-radius:4px;white-space:nowrap">⚠️ harga belum diisi</span>'
        : ''}${opts.tagOf?.(d.value)
        ? ` <span style="font-size:10.5px;font-weight:700;color:#9d174d;background:#fce7f3;padding:1px 5px;border-radius:4px;white-space:nowrap">${esc(opts.tagOf(d.value))}</span>`
        : ''}</div>`,
    },
    onChange,
  });
}

// Harga jual produk belum diisi (0 / kosong). Produk seperti ini bisa dibuat dari
// form Pembelian (harga menyusul); disembunyikan dari katalog online (migration49),
// tidak bisa dipilih sales, dan ditandai di products.html.
function belumAdaHargaJual(p) {
  return !(Number(p?.price) > 0);
}

// SKU otomatis berikutnya: UDD-0001, UDD-0002, ... (nomor terbesar + 1).
// Dipakai products.html & form Pembelian. Kalau insert bentrok (23505) karena admin
// lain menyimpan produk di jeda yang sama, panggil ulang sekali.
async function generateSKU() {
  const { data, error } = await fetchAll(() =>
    supabase.from('products').select('sku').ilike('sku', 'UDD-%').order('sku')
  );
  if (error) throw new Error('Gagal ambil nomor SKU terakhir: ' + error.message);
  let max = 0;
  for (const p of (data || [])) {
    const m = (p.sku || '').match(/^UDD-(\d+)$/i);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `UDD-${String(max + 1).padStart(4, '0')}`;
}

// ── RETUR vs FAKTUR ───────────────────────────────────────────
// Retur TIDAK mengubah invoices.total — nilai faktur asli harus tetap utuh untuk
// audit & cetak ulang. Konsekuensinya setiap halaman yang menghitung tagihan,
// piutang, atau omzet wajib mengurangkan nilai retur sendiri lewat helper ini.
//
// Hanya retur 'approved' yang mengurangi tagihan:
//   pending  = belum tentu diterima, stoknya juga belum dikembalikan
//   rejected = jelas tidak mengurangi apa pun
// (Tabel returns tidak punya status 'cancelled'. Filter lama .neq('status','cancelled')
//  lolos semua, jadi retur yang DITOLAK pun ikut memotong tagihan.)

// Map { invoice_id: total_nilai_retur } untuk sekumpulan faktur.
// Harga per pcs yang benar-benar ditagih di satu baris faktur: subtotal / qty.
// Sudah termasuk diskon item (%/nominal/bertingkat), subtotal yang diedit manual,
// dan baris bonus Rp 0. Dipakai untuk nilai retur — JANGAN pakai invoice_items.price
// (harga sebelum diskon). Rumus sama dengan RPC create_store_return (migration46).
function netUnitPrice(item) {
  const qty = Number(item?.quantity || 0);
  if (item?.subtotal != null && qty > 0) {
    return Math.round((Number(item.subtotal) / qty) * 100) / 100;
  }
  return Number(item?.price || 0);
}

// Subtotal satu baris retur — dibulatkan NAIK ke kelipatan 100, sama seperti
// subtotal di faktur. Dibulatkan ke rupiah utuh dulu supaya sisa desimal harga
// net (cth 35.000/3 = 11.666,67 × 3 = 35.000,01) tidak ikut naik jadi 35.100.
// Rumus sama dengan RPC create_store_return (migration46).
function returLineSubtotal(qty, unitPrice) {
  return Math.ceil(Math.round(Number(qty || 0) * Number(unitPrice || 0)) / 100) * 100;
}

async function fetchReturnTotals(invoiceIds) {
  const map = {};
  const ids = (invoiceIds || []).filter(Boolean);
  if (!ids.length) return map;
  const CHUNK = 200;   // jaga panjang URL query .in()
  // Potongan diambil paralel (dulu berurutan: 2000 faktur = 10 round-trip antri)
  const reqs = [];
  for (let i = 0; i < ids.length; i += CHUNK) {
    reqs.push(supabase.from('returns')
      .select('invoice_id,total_return_value')
      .in('invoice_id', ids.slice(i, i + CHUNK))
      .eq('status', 'approved'));
  }
  const results = await Promise.all(reqs);
  for (const { data, error } of results) {
    if (error) { console.error('fetchReturnTotals:', error.message); return map; }
    (data || []).forEach(r => {
      if (!r.invoice_id) return;
      map[r.invoice_id] = (map[r.invoice_id] || 0) + Number(r.total_return_value || 0);
    });
  }
  return map;
}

// Rincian retur satu faktur: total, qty per produk, dan daftar returnya.
async function fetchReturnDetail(invoiceId) {
  const kosong = { total: 0, qtyByProduct: {}, list: [] };
  if (!invoiceId) return kosong;
  const { data, error } = await supabase.from('returns')
    .select('id,return_number,return_date,total_return_value,return_items(product_id,product_name,quantity,unit_price,subtotal)')
    .eq('invoice_id', invoiceId)
    .eq('status', 'approved');
  if (error) { console.error('fetchReturnDetail:', error.message); return kosong; }

  const out = { total: 0, qtyByProduct: {}, list: data || [] };
  (data || []).forEach(r => {
    out.total += Number(r.total_return_value || 0);
    (r.return_items || []).forEach(it => {
      if (!it.product_id) return;
      out.qtyByProduct[it.product_id] = (out.qtyByProduct[it.product_id] || 0) + Number(it.quantity || 0);
    });
  });
  return out;
}

// ── SUBTOTAL BARIS FAKTUR ─────────────────────────────────────
// Satu formula dipakai SEMUA halaman (invoices, sales, verify-invoices) supaya
// faktur yang dibuat sales dan yang dibuat admin menghasilkan angka yang sama.
//
// Dulu sales.html menurunkan subtotal dari harga satuan yang sudah dibulatkan ke
// rupiah (karena kolom Harga Satuan di sana menampilkan harga setelah diskon),
// jadi ada DUA pembulatan: round() harga satuan lalu ceil() ke kelipatan 100.
// invoices.html cuma satu. Hasilnya beda Rp 100 pada ~14% kombinasi harga/qty/diskon.
// Sekarang subtotal selalu diturunkan dari harga katalog + diskon, sekali pembulatan.
//
// Diskon persen bertingkat/compound, bukan dijumlah: 20%+5% != 25%.
// Diskon nominal itu per-pcs: dikurangi dari harga satuan dulu, baru dikali qty.
function hitungSubtotalBaris(qty, price, discType, disc, disc2) {
  const q  = Number(qty)   || 0;
  const p  = Number(price) || 0;
  const d1 = Math.max(0, Number(disc)  || 0);
  const d2 = Math.max(0, Number(disc2) || 0);
  if (discType === 'nominal') {
    return Math.max(0, Math.ceil((q * Math.max(0, p - d1)) / 100) * 100);
  }
  const a = Math.min(d1, 100), b = Math.min(d2, 100);
  return Math.max(0, Math.ceil((q * p * (1 - a / 100) * (1 - b / 100)) / 100) * 100);
}

// Dipakai invoices.html (edit subtotal) & discounts.html (Harga Khusus Toko).
// Persen (tier berikutnya, di atas tier1 yang sudah ada) supaya subtotal = target.
// Dicoba dari 0 sampai 4 desimal, dibulatkan NAIK supaya hasil sebelum
// pembulatan ke 100 tidak melebihi target; ambil yang pertama pas.
function cariPersenUntukSubtotal(qty, price, tier1, target) {
  const afterTier1 = qty * price * (1 - tier1 / 100);
  if (afterTier1 <= 0) return 0;
  const exact = Math.max(0, Math.min(100, (1 - target / afterTier1) * 100));
  for (let dec = 0; dec <= 4; dec++) {
    const f = Math.pow(10, dec);
    const p = Math.min(100, Math.ceil(exact * f - 1e-9) / f);
    const hasil = tier1 > 0
      ? hitungSubtotalBaris(qty, price, 'percent', tier1, p)
      : hitungSubtotalBaris(qty, price, 'percent', p, 0);
    if (hasil === target) return p;
  }
  return Math.round(exact * 10000) / 10000;
}

// Potongan per pcs dalam rupiah (belum dibulatkan ke 100) untuk diskon % atau Rp.
function potonganPerPcs(price, discType, disc, disc2) {
  const p = Number(price) || 0;
  const d1 = Math.max(0, Number(disc) || 0);
  if (discType === 'nominal') return Math.min(p, d1);
  const a = Math.min(d1, 100), b = Math.min(Math.max(0, Number(disc2) || 0), 100);
  return p - p * (1 - a / 100) * (1 - b / 100);
}

// Pembanding diskon: diisi % → tampil Rp/pcs, diisi Rp → tampil setara %.
// Kosong kalau harga atau diskon 0. Dipakai invoices.html & discounts.html.
function labelSetaraDiskon(price, discType, disc, disc2) {
  const p = Number(price) || 0;
  const pot = potonganPerPcs(p, discType, disc, disc2);
  if (p <= 0 || pot <= 0) return '';
  if (discType === 'nominal') {
    return '≈ ' + (pot / p * 100).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%';
  }
  return '= Rp ' + Math.round(pot).toLocaleString('id-ID') + '/pcs';
}

// Diskon % bisa desimal (1,25). Input data-number memakai titik = ribuan, jadi
// nilai mentah 1.25 terbaca 125 — selalu tampilkan ke input lewat fungsi ini.
function formatPersen(n) {
  return Number(n || 0).toLocaleString('id-ID', { maximumFractionDigits: 4 });
}

// ── TANDA TOKO BARU ───────────────────────────────────────────
// Faktur "toko baru" = tidak ada faktur SAH lain dari customer yang sama yang dibuat
// lebih dulu. Sah = bukan 'cancelled' dan verification_status NULL/'approved' — aturan
// yang sama dengan isTokoBaru() di sales.html (toko baru wajib COD). Faktur pertama
// yang masih menunggu verifikasi belum membuat toko jadi "lama".
// invoices: baris faktur dengan id, customer_id, created_at. Return: Set id faktur.
async function fetchTokoBaruInvoiceIds(invoices) {
  const list = (invoices || []).filter(i => i.customer_id && i.created_at);
  const custIds = [...new Set(list.map(i => i.customer_id))];
  const firstSah = new Map();   // customer_id → { created_at, id } faktur sah paling awal
  const CHUNK = 150;            // jaga panjang URL query .in()
  const chunks = [];
  for (let i = 0; i < custIds.length; i += CHUNK) chunks.push(custIds.slice(i, i + CHUNK));
  const results = await Promise.all(chunks.map(ids => fetchAll(() => supabase.from('invoices')
    .select('id,customer_id,created_at')
    .in('customer_id', ids)
    .neq('status', 'cancelled')
    .or('verification_status.is.null,verification_status.eq.approved')
    .order('created_at').order('id'))));
  for (const r of results) {
    if (r.error) throw r.error;
    r.data.forEach(row => {
      const cur = firstSah.get(row.customer_id);
      if (!cur || row.created_at < cur.created_at) firstSah.set(row.customer_id, row);
    });
  }
  const out = new Set();
  list.forEach(inv => {
    const first = firstSah.get(inv.customer_id);
    // Tidak ada faktur sah sama sekali, atau faktur sah paling awal = faktur ini sendiri
    // / dibuat sesudahnya → faktur ini termasuk faktur toko baru
    if (!first || first.id === inv.id || first.created_at > inv.created_at) out.add(inv.id);
  });
  return out;
}

// Badge kecil untuk faktur toko baru. Termin bukan COD = merah (melanggar aturan COD).
// ── IKON GARIS (tema v2) ─────────────────────────────────────
// Pengganti emoji di daftar faktur (invoices.html, verify-invoices.html):
// warnanya ikut currentColor, jadi seragam dengan teks tombolnya.
const _ico = d => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const INV_ICO = {
  pay:   _ico('<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 10h19"/>'),
  edit:  _ico('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  eye:   _ico('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  trash: _ico('<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>'),
  user:  _ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'),
  print: _ico('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'),
  check: _ico('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  x:     _ico('<path d="M6 6l12 12M18 6 6 18"/>'),
  cal:   _ico('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  refresh: _ico('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>'),
};

function badgeTokoBaru(inv) {
  const notCod = inv.payment_term && inv.payment_term !== 'cod';
  return notCod
    ? `<span title="Faktur pertama toko ini, tapi termin bukan COD" style="font-size:11px;font-weight:700;color:#b91c1c;background:#fee2e2;border:1px solid #fca5a5;border-radius:4px;padding:1px 6px;white-space:nowrap">🆕 Toko baru · bukan COD</span>`
    : `<span title="Faktur pertama toko ini — wajib COD" style="font-size:11px;font-weight:700;color:#1d4ed8;background:#dbeafe;border:1px solid #93c5fd;border-radius:4px;padding:1px 6px;white-space:nowrap">🆕 Toko baru</span>`;
}


// ── FILTER RENTANG TANGGAL (1 kolom) ─────────────────────────
// Satu kalender flatpickr mode range: klik tanggal awal lalu akhir. Tombol cepat
// di bawah kalender, tombol ✕ (.date-range-clear di .date-range-wrap yang sama)
// untuk hapus. Pilih 1 tanggal lalu tutup = 1 hari itu saja.
// onChange(from, to) dipanggil dengan 'YYYY-MM-DD' (atau '' kalau dihapus).
// Halaman wajib memuat flatpickr + l10n/id.js dari CDN; kalau CDN gagal,
// filter tanggal tidak tersedia tapi halaman tetap jalan.
// extraPresets: [['Label', () => [Date, Date]], ...] ditambahkan setelah bawaan.
function createDateRangeFilter(inputEl, onChange, { extraPresets = [] } = {}) {
  const wrap = inputEl.closest('.date-range-wrap');
  const state = { from: '', to: '' };
  const set = (from, to, emit = true) => {
    if (state.from === from && state.to === to) return;
    state.from = from; state.to = to;
    wrap?.classList.toggle('has-value', !!from);
    if (emit) onChange(from, to);
  };

  let fp = null;
  if (typeof flatpickr === 'function') {
    const ymd = d => flatpickr.formatDate(d, 'Y-m-d');
    const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
    const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
    const presets = [
      ['Hari ini',   () => [today(), today()]],
      ['Kemarin',    () => [addDays(today(), -1), addDays(today(), -1)]],
      ['7 hari',     () => [addDays(today(), -6), today()]],
      ['Bulan ini',  () => { const t = today(); return [new Date(t.getFullYear(), t.getMonth(), 1), t]; }],
      ['Bulan lalu', () => { const t = today(); return [new Date(t.getFullYear(), t.getMonth() - 1, 1), new Date(t.getFullYear(), t.getMonth(), 0)]; }],
      ...extraPresets,
    ];
    fp = flatpickr(inputEl, {
      mode: 'range',
      locale: (flatpickr.l10ns && flatpickr.l10ns.id) || 'default',
      dateFormat: 'Y-m-d',
      disableMobile: true,
      formatDate: d => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      onChange(dates) {
        if (dates.length === 2) set(ymd(dates[0]), ymd(dates[1]));
      },
      onClose(dates, _str, inst) {
        if (dates.length === 1) {
          inst.setDate([dates[0], dates[0]], false);
          set(ymd(dates[0]), ymd(dates[0]));
        }
      },
      onReady(_d, _s, inst) {
        const box = document.createElement('div');
        box.className = 'dr-presets';
        presets.forEach(([label, fn]) => {
          const b = document.createElement('button');
          b.type = 'button'; b.textContent = label;
          b.addEventListener('click', () => {
            const [a, z] = fn();
            inst.setDate([a, z], false);
            set(ymd(a), ymd(z));
            inst.close();
          });
          box.appendChild(b);
        });
        inst.calendarContainer.appendChild(box);
      },
    });
  } else {
    inputEl.placeholder = 'Filter tanggal tidak tersedia';
    inputEl.disabled = true;
  }

  wrap?.querySelector('.date-range-clear')?.addEventListener('click', () => {
    fp?.clear(false);
    set('', '');
  });

  return {
    get from() { return state.from; },
    get to()   { return state.to; },
    clear(emit = true) { fp?.clear(false); set('', '', emit); },
    // Isi rentang dari kode (mis. default "bulan ini" saat halaman dibuka)
    setRange(from, to, emit = true) {
      if (!from) { fp?.clear(false); set('', '', emit); return; }
      fp?.setDate([from, to || from], false);
      set(from, to || from, emit);
    },
  };
}
