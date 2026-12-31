-- Migration 53: Promo Bonus (mis. 12+1 = beli 12 gratis 1)
-- Diatur admin di discounts.html, dipakai sales.html sebagai pengingat saat input faktur.
-- Cuma daftar promo: tidak mengubah stok, harga, atau faktur yang sudah ada.
-- Jalankan di Supabase SQL Editor (setelah migration43 — pakai current_app_role()).
-- Aman dijalankan ulang.

CREATE TABLE IF NOT EXISTS product_bonus_promos (
  id          uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id  uuid        NOT NULL UNIQUE REFERENCES products(id) ON DELETE CASCADE,  -- 1 promo per produk
  buy_qty     integer     NOT NULL DEFAULT 12 CHECK (buy_qty  > 0),   -- beli sekian (satuan produk, biasanya pcs)
  free_qty    integer     NOT NULL DEFAULT 1  CHECK (free_qty > 0),   -- gratis sekian, berlaku kelipatan
  is_active   boolean     NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE product_bonus_promos ENABLE ROW LEVEL SECURITY;

-- Semua akun yang login boleh baca; cuma admin/super_admin yang boleh mengubah
DROP POLICY IF EXISTS bonus_promos_select ON product_bonus_promos;
DROP POLICY IF EXISTS bonus_promos_admin  ON product_bonus_promos;
CREATE POLICY bonus_promos_select ON product_bonus_promos
  FOR SELECT TO authenticated USING (true);
CREATE POLICY bonus_promos_admin ON product_bonus_promos
  FOR ALL TO authenticated
  USING (current_app_role() IN ('admin', 'super_admin'))
  WITH CHECK (current_app_role() IN ('admin', 'super_admin'));
