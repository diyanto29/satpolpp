-- ==============================================================
-- SISTEM PEMANTAUAN PENJAGAAN & LAPORAN KEGIATAN SATPOL PP
-- STUDI KASUS: SATPOL PP KABUPATEN INDRAMAYU
-- Skrip DDL Database PostgreSQL / Supabase + PostGIS
-- Terverifikasi & Selaras dengan Admin Web & Mobile Flutter
-- ==============================================================

-- 0. Aktifkan Ekstensi Spasial PostGIS untuk Geofencing
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Tabel Master Regu (8 Regu Operasional Satpol PP Indramayu)
CREATE TABLE IF NOT EXISTS teams (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL, -- "Regu 1", "Regu 2", dst.
    description VARCHAR(255) NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Master Jabatan Kedinasan
CREATE TABLE IF NOT EXISTS positions (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL UNIQUE,
    role VARCHAR(20) NOT NULL DEFAULT 'anggota' CHECK (role IN ('admin', 'pimpinan', 'anggota')),
    department VARCHAR(100) DEFAULT 'Bidang Trantibum & Ketenteraman Masyarakat',
    description TEXT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Master Pengguna (Personil Satpol PP & Admin)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    auth_id UUID NULL,
    team_id INT NULL REFERENCES teams(id) ON DELETE SET NULL,
    nip VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NULL,
    phone VARCHAR(20) NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'anggota' CHECK (role IN ('admin', 'pimpinan', 'anggota')),
    position_title VARCHAR(100) DEFAULT 'Anggota Patroli',
    invite_status VARCHAR(20) DEFAULT 'invited' CHECK (invite_status IN ('invited', 'active', 'inactive')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Penyesuaian Kolom Otomatis (Jika tabel users sudah pernah dibuat sebelumnya di Supabase)
ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_id UUID NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(150) NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS position_title VARCHAR(100) DEFAULT 'Anggota Patroli';
ALTER TABLE users ADD COLUMN IF NOT EXISTS invite_status VARCHAR(20) DEFAULT 'invited';
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20) NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS team_id INT NULL REFERENCES teams(id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'uq_users_email'
  ) THEN
    ALTER TABLE users ADD CONSTRAINT uq_users_email UNIQUE (email);
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_users_email ON users(LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_auth_id ON users(auth_id);

-- 4. Tabel Master Posko (Pos Pendopo & Pos Mako Satpol PP Indramayu)
CREATE TABLE IF NOT EXISTS post_locations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255) NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    radius_meters INT NOT NULL DEFAULT 150, -- Toleransi Geofencing check-in
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabel Master Titik Lokasi Patroli (Target Tilok Wilayah Indramayu)
CREATE TABLE IF NOT EXISTS patrol_checkpoints (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    radius_meters INT NOT NULL DEFAULT 60, -- Radius deteksi kunjungan tilok
    description TEXT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabel Master Shift Kerja
CREATE TABLE IF NOT EXISTS shifts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL, -- "Shift Pagi", "Shift Malam"
    start_time TIME NOT NULL,  -- 08:00:00
    end_time TIME NOT NULL,    -- 20:00:00
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabel Roster Penjadwalan Piket (Dikelola Web Admin)
CREATE TABLE IF NOT EXISTS schedules (
    id SERIAL PRIMARY KEY,
    schedule_date DATE NOT NULL,
    team_id INT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    shift_id INT NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
    post_location_id INT NOT NULL REFERENCES post_locations(id) ON DELETE CASCADE,
    notes TEXT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_schedule UNIQUE (schedule_date, team_id, shift_id)
);

-- 8. Tabel Presensi Dinas Piket (Check-in & Check-out Anggota via Geofencing)
CREATE TABLE IF NOT EXISTS attendances (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    schedule_id INT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
    check_in_time TIMESTAMPTZ NOT NULL,
    check_out_time TIMESTAMPTZ NULL,
    check_in_lat DOUBLE PRECISION NOT NULL,
    check_in_lng DOUBLE PRECISION NOT NULL,
    check_out_lat DOUBLE PRECISION NULL,
    check_out_lng DOUBLE PRECISION NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_attendances_user_status ON attendances(user_id, status);

-- 9. Tabel Log Titik Pergerakan GPS (Tracking Realtime & Linimasa)
CREATE TABLE IF NOT EXISTS location_logs (
    id BIGSERIAL PRIMARY KEY,
    attendance_id INT NOT NULL REFERENCES attendances(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    speed REAL NULL,
    accuracy REAL NULL,
    battery_level INT NULL,
    recorded_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_location_logs_attendance_time ON location_logs(attendance_id, recorded_at);

-- 10. Tabel Laporan Kegiatan Patroli / Insiden Lapangan
CREATE TABLE IF NOT EXISTS activity_reports (
    id SERIAL PRIMARY KEY,
    attendance_id INT NOT NULL REFERENCES attendances(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL CHECK (category IN ('patroli_rutin', 'penertiban_pkl', 'trantibum', 'miras_asusila', 'pengamanan_giat', 'lainnya')),
    location_name VARCHAR(150) NULL,
    reported_person VARCHAR(150) NULL,
    reported_person_contact VARCHAR(50) NULL,
    description TEXT NOT NULL,
    action_taken TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    photo_path VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'follow_up')),
    admin_notes TEXT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_activity_reports_attendance ON activity_reports(attendance_id);

-- 11. Tabel Sinyal SOS / Tombol Darurat
CREATE TABLE IF NOT EXISTS emergency_alerts (
    id SERIAL PRIMARY KEY,
    attendance_id INT NOT NULL REFERENCES attendances(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    message VARCHAR(255) DEFAULT 'Butuh Bantuan Personil di Lokasi!',
    is_resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================
-- FUNGSI VALIDASI SPASIAL GEOFENCING (POSTGIS)
-- ==============================================================
CREATE OR REPLACE FUNCTION validate_geofence_checkin(
  p_user_lat DOUBLE PRECISION,
  p_user_lng DOUBLE PRECISION,
  p_post_id INT
) RETURNS JSON AS $$
DECLARE
  v_post_geom GEOGRAPHY;
  v_post_radius INT;
  v_user_geom GEOGRAPHY;
  v_distance_meters DOUBLE PRECISION;
  v_is_valid BOOLEAN;
BEGIN
  SELECT 
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::GEOGRAPHY, 
    radius_meters
  INTO v_post_geom, v_post_radius
  FROM post_locations WHERE id = p_post_id;

  v_user_geom := ST_SetSRID(ST_MakePoint(p_user_lng, p_user_lat), 4326)::GEOGRAPHY;
  v_distance_meters := ST_Distance(v_user_geom, v_post_geom);
  v_is_valid := (v_distance_meters <= v_post_radius);

  RETURN json_build_object(
    'is_valid', v_is_valid,
    'distance_meters', round(v_distance_meters::numeric, 2),
    'allowed_radius_meters', v_post_radius
  );
END;
$$ LANGUAGE plpgsql;

-- ==============================================================
-- TRIGGER SINKRONISASI OTOMATIS GOOGLE AUTH KE TABEL USERS
-- ==============================================================
CREATE OR REPLACE FUNCTION handle_google_auth_sync()
RETURNS TRIGGER AS $$
BEGIN
  -- 1. Cek apakah email pengguna cocok dengan tabel public.users
  UPDATE public.users 
  SET auth_id = NEW.id,
      updated_at = NOW(),
      invite_status = 'active'
  WHERE LOWER(email) = LOWER(NEW.email);

  -- 2. Khusus jika email adalah satpolpp883@gmail.com, pastikan terdaftar sebagai Admin Master
  IF LOWER(NEW.email) = 'satpolpp883@gmail.com' THEN
    INSERT INTO public.users (
      auth_id, nip, name, email, phone, role, position_title, invite_status, is_active
    )
    VALUES (
      NEW.id, 
      '198503152009021001', 
      COALESCE(NEW.raw_user_meta_data->>'full_name', 'Administrator Satpol PP Indramayu'), 
      'satpolpp883@gmail.com', 
      '081122334455', 
      'admin', 
      'Super Admin Command Center', 
      'active', 
      true
    )
    ON CONFLICT (nip) DO UPDATE SET
      auth_id = NEW.id,
      email = 'satpolpp883@gmail.com',
      role = 'admin',
      position_title = 'Super Admin Command Center',
      invite_status = 'active',
      is_active = true,
      updated_at = NOW();
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Pasang trigger pada auth.users (aman jika dieksekusi berulang kali)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'auth' AND tablename = 'users') THEN
    DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT OR UPDATE ON auth.users
      FOR EACH ROW EXECUTE FUNCTION handle_google_auth_sync();
  END IF;
END $$;

-- ==============================================================
-- ROW LEVEL SECURITY (RLS) & ACCESS POLICIES
-- ==============================================================
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE patrol_checkpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendances ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_alerts ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  -- Teams
  DROP POLICY IF EXISTS "Public all teams" ON teams;
  CREATE POLICY "Public all teams" ON teams FOR ALL USING (true) WITH CHECK (true);

  -- Positions
  DROP POLICY IF EXISTS "Public all positions" ON positions;
  CREATE POLICY "Public all positions" ON positions FOR ALL USING (true) WITH CHECK (true);

  -- Users
  DROP POLICY IF EXISTS "Public all users" ON users;
  CREATE POLICY "Public all users" ON users FOR ALL USING (true) WITH CHECK (true);

  -- Post Locations
  DROP POLICY IF EXISTS "Public all post_locations" ON post_locations;
  CREATE POLICY "Public all post_locations" ON post_locations FOR ALL USING (true) WITH CHECK (true);

  -- Patrol Checkpoints
  DROP POLICY IF EXISTS "Public all patrol_checkpoints" ON patrol_checkpoints;
  CREATE POLICY "Public all patrol_checkpoints" ON patrol_checkpoints FOR ALL USING (true) WITH CHECK (true);

  -- Shifts
  DROP POLICY IF EXISTS "Public all shifts" ON shifts;
  CREATE POLICY "Public all shifts" ON shifts FOR ALL USING (true) WITH CHECK (true);

  -- Schedules
  DROP POLICY IF EXISTS "Public all schedules" ON schedules;
  CREATE POLICY "Public all schedules" ON schedules FOR ALL USING (true) WITH CHECK (true);

  -- Attendances
  DROP POLICY IF EXISTS "Public all attendances" ON attendances;
  CREATE POLICY "Public all attendances" ON attendances FOR ALL USING (true) WITH CHECK (true);

  -- Location Logs
  DROP POLICY IF EXISTS "Public all location_logs" ON location_logs;
  CREATE POLICY "Public all location_logs" ON location_logs FOR ALL USING (true) WITH CHECK (true);

  -- Activity Reports
  DROP POLICY IF EXISTS "Public all activity_reports" ON activity_reports;
  CREATE POLICY "Public all activity_reports" ON activity_reports FOR ALL USING (true) WITH CHECK (true);

  -- Emergency Alerts
  DROP POLICY IF EXISTS "Public all emergency_alerts" ON emergency_alerts;
  CREATE POLICY "Public all emergency_alerts" ON emergency_alerts FOR ALL USING (true) WITH CHECK (true);
END $$;

-- ==============================================================
-- AKTIFKAN SUPABASE REALTIME REPLICATION (SAFE DO BLOCK)
-- ==============================================================
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE location_logs;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE activity_reports;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE emergency_alerts;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
END $$;

-- ==============================================================
-- STORAGE BUCKET UNTUK FOTO BUKTI LAPORAN (REPORT-PHOTOS)
-- ==============================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('report-photos', 'report-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Public Read Report Photos" ON storage.objects;
  CREATE POLICY "Public Read Report Photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'report-photos');

  DROP POLICY IF EXISTS "Public Insert Report Photos" ON storage.objects;
  CREATE POLICY "Public Insert Report Photos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'report-photos');

  DROP POLICY IF EXISTS "Public Update Report Photos" ON storage.objects;
  CREATE POLICY "Public Update Report Photos" ON storage.objects
  FOR UPDATE USING (bucket_id = 'report-photos');
END $$;

-- ==============================================================
-- DATA AWAL LENGKAP KABUPATEN INDRAMAYU (SEEDER RESMI)
-- ==============================================================

-- 1. Insert 8 Regu Satpol PP Indramayu (Idempotent tanpa duplikasi)
INSERT INTO teams (name, description)
SELECT v.name, v.description
FROM (VALUES
  ('Regu 1', 'Regu Operasional 1 Satpol PP Indramayu'),
  ('Regu 2', 'Regu Operasional 2 Satpol PP Indramayu'),
  ('Regu 3', 'Regu Operasional 3 Satpol PP Indramayu'),
  ('Regu 4', 'Regu Operasional 4 Satpol PP Indramayu'),
  ('Regu 5', 'Regu Operasional 5 Satpol PP Indramayu'),
  ('Regu 6', 'Regu Operasional 6 Satpol PP Indramayu'),
  ('Regu 7', 'Regu Operasional 7 Satpol PP Indramayu'),
  ('Regu 8', 'Regu Operasional 8 Satpol PP Indramayu')
) AS v(name, description)
WHERE NOT EXISTS (SELECT 1 FROM teams t WHERE t.name = v.name);

-- 2. Insert Master Jabatan Kedinasan
INSERT INTO positions (title, role, department, description) VALUES
('Super Admin Command Center', 'admin', 'Bidang Pengendalian Operasional', 'Pengelola sistem, penjadwalan roster, dan verifikasi laporan'),
('Komandan Mako Indramayu', 'admin', 'Markas Komando Satpol PP', 'Pimpinan pengawasan siaga markas dan koordinasi penertiban'),
('Kepala Satuan Polisi Pamong Praja', 'pimpinan', 'Pimpinan Satpol PP Indramayu', 'Pemantauan umum, disposisi arahan pimpinan, dan persetujuan SPJ'),
('Komandan Regu (Danru) Patroli', 'anggota', 'Seksi Patroli & Pengamanan', 'Pemimpin regu lapangan saat piket dinas berlangsung'),
('Anggota Patroli Reaksi Cepat', 'anggota', 'Seksi Trantibum', 'Petugas penindakan pelanggaran Perda & penertiban PKL'),
('Anggota Siaga Posko Pendopo', 'anggota', 'Seksi Pengamanan Fasilitas Daerah', 'Petugas penjagaan objek vital Pendopo Bupati')
ON CONFLICT (title) DO NOTHING;

-- 3. Insert Pos Penjagaan Resmi di Indramayu (Tunggal: Pos Pendopo)
INSERT INTO post_locations (name, address, latitude, longitude, radius_meters)
SELECT 'Pos Pendopo Indramayu', 'Alun-Alun Indramayu, Jl. Mayjen Sutoyo No. 1', -6.32620000, 108.32350000, 150
WHERE NOT EXISTS (SELECT 1 FROM post_locations WHERE name = 'Pos Pendopo Indramayu');

-- 4. Insert Titik Lokasi (Tilok) Target Patroli Wilayah Indramayu
INSERT INTO patrol_checkpoints (name, latitude, longitude, radius_meters, description)
SELECT v.name, v.latitude, v.longitude, v.radius_meters, v.description
FROM (VALUES
  ('Tilok 1: Taman Cimanuk', -6.32800000, 108.32250000, 60, 'Area publik bantaran Kali Cimanuk & kuliner'),
  ('Tilok 2: Pasar Baru Indramayu', -6.34170000, 108.32980000, 80, 'Pantauan penertiban PKL trotoar Jl. Sudirman'),
  ('Tilok 3: Sport Centre Singalodra', -6.34500000, 108.32300000, 70, 'Pusat olahraga & keramaian pemuda'),
  ('Tilok 4: Bundaran Simpang Lima', -6.35270000, 108.32500000, 70, 'Tugu Mangga, pantauan reklame liar & trantibum')
) AS v(name, latitude, longitude, radius_meters, description)
WHERE NOT EXISTS (SELECT 1 FROM patrol_checkpoints p WHERE p.name = v.name);

-- 5. Insert 2 Shift Kerja Dinas (Idempotent)
INSERT INTO shifts (name, start_time, end_time)
SELECT v.name, v.start_time::TIME, v.end_time::TIME
FROM (VALUES
  ('Shift Pagi', '08:00:00', '20:00:00'),
  ('Shift Malam', '20:00:00', '08:00:00')
) AS v(name, start_time, end_time)
WHERE NOT EXISTS (SELECT 1 FROM shifts s WHERE s.name = v.name);

-- 6. Insert Akun Master & Personil Lengkap (Dinamis lookup team_id, anti-FK error)
-- Termasuk Akun Master Resmi: satpolpp883@gmail.com
INSERT INTO users (team_id, nip, name, email, phone, role, position_title, invite_status, is_active) VALUES
-- Akun Master Admin Utama (Google SSO)
(NULL, '198503152009021001', 'Administrator Satpol PP Indramayu', 'satpolpp883@gmail.com', '081122334455', 'admin', 'Super Admin Command Center', 'active', true),
-- Pimpinan & Komandan Mako
(NULL, '198001012005011001', 'Komandan Mako Indramayu', 'komandan.mako@indramayukab.go.id', '081122334456', 'admin', 'Komandan Mako Indramayu', 'active', true),
(NULL, '197505052000031002', 'Drs. H. Kasatpol PP, M.Si', 'kasatpolpp@indramayukab.go.id', '081122334457', 'pimpinan', 'Kepala Satuan Polisi Pamong Praja', 'active', true),
-- Regu 1
((SELECT id FROM teams WHERE name = 'Regu 1' LIMIT 1), '199001012015011001', 'Bripka Hendra Gunawan', 'hendra.gunawan@indramayukab.go.id', '081234567801', 'anggota', 'Komandan Regu (Danru) Patroli', 'active', true),
((SELECT id FROM teams WHERE name = 'Regu 1' LIMIT 1), '199202022016021002', 'Briptu Agus Santoso, S.AP', 'agus.santoso@indramayukab.go.id', '081234567802', 'anggota', 'Anggota Patroli Reaksi Cepat', 'active', true),
((SELECT id FROM teams WHERE name = 'Regu 1' LIMIT 1), '199303032017031003', 'Bripka Dedi Supriyadi', 'dedi.supriyadi@indramayukab.go.id', '081234567803', 'anggota', 'Anggota Siaga Posko Pendopo', 'active', true),
((SELECT id FROM teams WHERE name = 'Regu 1' LIMIT 1), '199404042018041004', 'Bripda Dani Ramdani', 'dani.ramdani@indramayukab.go.id', '081234567804', 'anggota', 'Anggota Patroli Reaksi Cepat', 'active', true),
-- Regu 2
((SELECT id FROM teams WHERE name = 'Regu 2' LIMIT 1), '199105052015021005', 'Bripka Dedi Kurniawan', 'dedi.kurniawan@indramayukab.go.id', '081234567805', 'anggota', 'Komandan Regu (Danru) Patroli', 'active', true),
((SELECT id FROM teams WHERE name = 'Regu 2' LIMIT 1), '199306062016031006', 'Briptu Iwan Setiawan', 'iwan.setiawan@indramayukab.go.id', '081234567806', 'anggota', 'Anggota Patroli Reaksi Cepat', 'active', true),
-- Regu 3
((SELECT id FROM teams WHERE name = 'Regu 3' LIMIT 1), '199207072017041007', 'Bripka Fajar Siddiq', 'fajar.siddiq@indramayukab.go.id', '081234567807', 'anggota', 'Komandan Regu (Danru) Patroli', 'active', true),
-- Regu 4
((SELECT id FROM teams WHERE name = 'Regu 4' LIMIT 1), '199308082018051008', 'Bripka Gunawan', 'gunawan@indramayukab.go.id', '081234567808', 'anggota', 'Komandan Regu (Danru) Patroli', 'active', true),
-- Regu 5
((SELECT id FROM teams WHERE name = 'Regu 5' LIMIT 1), '199409092019061009', 'Bripka Hari Prasetyo', 'hari.prasetyo@indramayukab.go.id', '081234567809', 'anggota', 'Komandan Regu (Danru) Patroli', 'active', true),
-- Regu 6
((SELECT id FROM teams WHERE name = 'Regu 6' LIMIT 1), '199510102020071010', 'Bripka Indra Wijaya', 'indra.wijaya@indramayukab.go.id', '081234567810', 'anggota', 'Komandan Regu (Danru) Patroli', 'active', true),
-- Regu 7
((SELECT id FROM teams WHERE name = 'Regu 7' LIMIT 1), '199611112021081011', 'Bripka Joko Susilo', 'joko.susilo@indramayukab.go.id', '081234567811', 'anggota', 'Komandan Regu (Danru) Patroli', 'active', true),
-- Regu 8
((SELECT id FROM teams WHERE name = 'Regu 8' LIMIT 1), '199712122022091012', 'Bripka Krisna Bayu', 'krisna.bayu@indramayukab.go.id', '081234567812', 'anggota', 'Komandan Regu (Danru) Patroli', 'active', true)
ON CONFLICT (nip) DO UPDATE SET 
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  position_title = EXCLUDED.position_title,
  is_active = EXCLUDED.is_active;

-- 7. Insert Roster Jadwal Contoh Hari Ini & Esok (Dinamis lookup ID, anti-FK error)
INSERT INTO schedules (schedule_date, team_id, shift_id, post_location_id, notes)
SELECT
  v.sched_date,
  t.id,
  s.id,
  p.id,
  v.notes
FROM (VALUES
  (CURRENT_DATE, 'Regu 1', 'Shift Pagi', 'Piket Pagi Pos Pendopo Indramayu - Patroli Wilayah Kota'),
  (CURRENT_DATE, 'Regu 2', 'Shift Malam', 'Piket Malam Pos Pendopo Indramayu - Patroli Trantibum & Miras'),
  (CURRENT_DATE + 1, 'Regu 3', 'Shift Pagi', 'Piket Pagi Pos Pendopo Indramayu'),
  (CURRENT_DATE + 1, 'Regu 4', 'Shift Malam', 'Piket Malam Pos Pendopo Indramayu')
) AS v(sched_date, team_name, shift_name, notes)
JOIN teams t ON t.name = v.team_name
JOIN shifts s ON s.name = v.shift_name
JOIN post_locations p ON p.name = 'Pos Pendopo Indramayu'
ON CONFLICT (schedule_date, team_id, shift_id) DO NOTHING;

-- 8. Insert Presensi Contoh untuk Regu 1 (Sedang Aktif Hari Ini)
INSERT INTO attendances (user_id, schedule_id, check_in_time, check_in_lat, check_in_lng, status)
SELECT 
  u.id, 
  s.id, 
  NOW() - INTERVAL '2 hours', 
  -6.32620000, 
  108.32350000, 
  'active'
FROM users u
JOIN schedules s ON s.team_id = u.team_id AND s.schedule_date = CURRENT_DATE
WHERE u.nip = '199001012015011001'
LIMIT 1
ON CONFLICT DO NOTHING;

-- 9. Insert Log Lokasi Tracking Realtime Contoh (Sekitar Rute Patroli Indramayu)
INSERT INTO location_logs (attendance_id, latitude, longitude, speed, accuracy, battery_level, recorded_at)
SELECT 
  a.id, 
  -6.32750000, 
  108.32300000, 
  18.5, 
  4.2, 
  88, 
  NOW() - INTERVAL '10 minutes'
FROM attendances a 
ORDER BY a.id DESC LIMIT 1;

-- 10. Insert Laporan Kegiatan Contoh Berkoordinat Indramayu
INSERT INTO activity_reports (attendance_id, category, location_name, reported_person, reported_person_contact, description, action_taken, latitude, longitude, photo_path, status, admin_notes)
SELECT 
  a.id,
  'penertiban_pkl',
  'Jl. Ahmad Yani (Depan Pasar Mambo)',
  'Bpk. Slamet (PKL Buah)',
  '085211223344',
  'Penertiban 3 lapak gerobak buah yang memakai trotoar dan bahu jalan raya, mengganggu pejalan kaki.',
  'Diberikan teguran lisan pertama (SP1 Humanis), dibantu relokasi barang dagangan ke dalam area Pasar Mambo.',
  -6.32980000,
  108.32420000,
  'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80',
  'verified',
  'Tindakan persuasif disetujui. Telah sesuai SOP Perda Trantibum No. 07/2020.'
FROM attendances a 
ORDER BY a.id DESC LIMIT 1;
