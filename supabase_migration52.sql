-- Migration 52: Jadwal Kunjungan per TANGGAL (bukan lagi jalur mingguan berulang)
--
-- Sebelumnya (migration42) jadwal = jalur per hari dalam seminggu (Senin, Selasa, ...)
-- yang berulang otomatis tiap minggu, plus centang "Selalu tiap minggu". Di lapangan
-- jadwal tiap hari bisa beda, jadi sekarang penyusun jadwal mengisi daftar toko
-- untuk tanggal tertentu (mis. besok), per sales. Kolom baru: visit_date.
--
--   * Baris lama (day_of_week terisi, visit_date NULL) TIDAK dipakai lagi oleh
--     jadwal-kunjungan.html maupun sales.html. Tidak dihapus otomatis — hapus
--     manual kalau mau (query di bawah file).
--   * every_week tidak dipakai lagi (kolom dibiarkan, tidak ada yang membaca).
--   * Satu toko tidak boleh dobel di sales & tanggal yang sama.
--
-- Jalankan di Supabase SQL Editor, setelah migration42. Aman dijalankan ulang.

alter table visit_schedules add column if not exists visit_date date;

-- Urutan toko dalam satu hari (urutan rute) — diatur dengan tombol ▲▼.
-- NULL (mis. toko baru dari sales) tampil paling bawah.
alter table visit_schedules add column if not exists sort_order integer;

-- Baris baru tidak mengisi hari dalam seminggu lagi
alter table visit_schedules alter column day_of_week drop not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'visit_schedules_cust_sales_date_key'
  ) then
    -- NULL dianggap beda satu sama lain, jadi baris lama (visit_date NULL) tidak bentrok
    alter table visit_schedules
      add constraint visit_schedules_cust_sales_date_key unique (customer_id, sales_id, visit_date);
  end if;
end $$;

create index if not exists visit_schedules_sales_date_idx on visit_schedules (sales_id, visit_date);
create index if not exists visit_schedules_date_idx on visit_schedules (visit_date);

-- ─────────────────────────────────────────────────────────────
-- OPSIONAL — bersihkan jadwal mingguan lama (tidak dipakai lagi):
-- delete from visit_schedules where visit_date is null;
