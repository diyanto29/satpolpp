-- ============================================================================
-- [SKRIPSI - BAB 3 & 4] MIGRATION: KONEKSI ZONASI TILOK, POSKO, DAN REGU
-- ============================================================================
-- Menghubungkan Titik Lokasi (Tilok / patrol_checkpoints) dengan:
-- 1. Posko Pangkalan / Sektor Wilayah (post_location_id -> post_locations)
-- 2. Regu Penanggung Jawab Default (assigned_team_id -> teams)
-- 3. Tingkat Prioritas Kerawanan (priority_level: tinggi, sedang, rutin)

ALTER TABLE patrol_checkpoints 
ADD COLUMN IF NOT EXISTS post_location_id INT NULL REFERENCES post_locations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS assigned_team_id INT NULL REFERENCES teams(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS priority_level VARCHAR(20) DEFAULT 'sedang' CHECK (priority_level IN ('tinggi', 'sedang', 'rutin'));

-- Update data Tilok yang sudah ada dengan zonasi sektor nyata Kabupaten Indramayu:
-- 1. Tilok Taman Cimanuk -> Sektor Pos Pendopo (Pos 1), Regu Pengampu: Regu 1 (Prioritas: Sedang / Wisata & Kuliner)
UPDATE patrol_checkpoints 
SET post_location_id = 1, assigned_team_id = 1, priority_level = 'sedang' 
WHERE id = 1 OR name ILIKE '%Cimanuk%';

-- 2. Tilok Pasar Baru -> Sektor Pos Pendopo (Pos 1), Regu Pengampu: Regu 1 (Prioritas: Tinggi / Rawan PKL Trotoar)
UPDATE patrol_checkpoints 
SET post_location_id = 1, assigned_team_id = 1, priority_level = 'tinggi' 
WHERE id = 2 OR name ILIKE '%Pasar Baru%';

-- 3. Tilok Sport Centre Singalodra -> Sektor Pos Mako (Pos 2), Regu Pengampu: Regu 2 (Prioritas: Sedang / Keramaian Pemuda)
UPDATE patrol_checkpoints 
SET post_location_id = 2, assigned_team_id = 2, priority_level = 'sedang' 
WHERE id = 3 OR name ILIKE '%Sport Centre%';

-- 4. Tilok Bundaran Simpang Lima -> Sektor Pos Mako (Pos 2), Regu Pengampu: Regu 2 (Prioritas: Tinggi / Reklame Liar & Arteri Kota)
UPDATE patrol_checkpoints 
SET post_location_id = 2, assigned_team_id = 2, priority_level = 'tinggi' 
WHERE id = 4 OR name ILIKE '%Simpang Lima%';

-- 5. Tilok Kantor Mako Satpol PP -> Sektor Pos Mako (Pos 2), Regu Pengampu: Regu 2 (Prioritas: Rutin / Penjagaan Gerbang)
UPDATE patrol_checkpoints 
SET post_location_id = 2, assigned_team_id = 2, priority_level = 'rutin' 
WHERE id = 5 OR name ILIKE '%Kantor%' OR name ILIKE '%Mako%';

-- Indeks Spasial & Relasional untuk Query Cepat CDC
CREATE INDEX IF NOT EXISTS idx_patrol_checkpoints_post ON patrol_checkpoints(post_location_id);
CREATE INDEX IF NOT EXISTS idx_patrol_checkpoints_team ON patrol_checkpoints(assigned_team_id);

