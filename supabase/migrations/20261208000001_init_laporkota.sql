-- LaporKota Initial Schema, RLS Policies, Transactional Functions, and Private Storage Bucket

-- 1. Enums
CREATE TYPE public.report_category AS ENUM (
  'JALAN_TROTOAR',
  'LAMPU_JALAN',
  'DRAINASE',
  'FASILITAS_UMUM'
);

CREATE TYPE public.report_status AS ENUM (
  'MENUNGGU',
  'DITINJAU',
  'DIPROSES',
  'SELESAI',
  'DITOLAK'
);

-- 2. Tables
CREATE TABLE public.admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_code_hash text NOT NULL UNIQUE,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 5 AND 120),
  category public.report_category NOT NULL,
  description text NOT NULL CHECK (char_length(trim(description)) BETWEEN 20 AND 1000),
  kecamatan text NOT NULL CHECK (char_length(trim(kecamatan)) > 0),
  kelurahan text,
  address_detail text NOT NULL CHECK (char_length(trim(address_detail)) BETWEEN 5 AND 300),
  incident_date date,
  photo_path text,
  status public.report_status NOT NULL DEFAULT 'MENUNGGU',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id uuid NOT NULL REFERENCES public.reports (id) ON DELETE CASCADE,
  from_status public.report_status,
  to_status public.report_status NOT NULL,
  note text NOT NULL DEFAULT '',
  changed_by uuid REFERENCES public.admins (user_id) ON DELETE SET NULL,
  changed_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Indexes
CREATE INDEX idx_reports_status_category_created
  ON public.reports (status, category, created_at DESC);

CREATE INDEX idx_reports_created_at
  ON public.reports (created_at DESC);

CREATE INDEX idx_status_history_report_changed
  ON public.status_history (report_id, changed_at DESC);

-- 4. Helper for RLS admin check
CREATE OR REPLACE FUNCTION public.is_admin(check_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admins a
    WHERE a.user_id = check_user_id
      AND a.role = 'admin'
  );
$$;

-- 5. Atomic report creation function (server / service_role only)
CREATE OR REPLACE FUNCTION public.create_report_with_history(
  p_tracking_code_hash text,
  p_title text,
  p_category public.report_category,
  p_description text,
  p_kecamatan text,
  p_kelurahan text,
  p_address_detail text,
  p_incident_date date,
  p_photo_path text
)
RETURNS public.reports
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_report public.reports;
BEGIN
  IF p_incident_date IS NOT NULL AND p_incident_date > current_date THEN
    RAISE EXCEPTION 'Tanggal kejadian tidak boleh di masa depan';
  END IF;

  INSERT INTO public.reports (
    tracking_code_hash,
    title,
    category,
    description,
    kecamatan,
    kelurahan,
    address_detail,
    incident_date,
    photo_path,
    status
  )
  VALUES (
    p_tracking_code_hash,
    trim(p_title),
    p_category,
    trim(p_description),
    trim(p_kecamatan),
    NULLIF(trim(coalesce(p_kelurahan, '')), ''),
    trim(p_address_detail),
    p_incident_date,
    NULLIF(trim(coalesce(p_photo_path, '')), ''),
    'MENUNGGU'
  )
  RETURNING * INTO v_report;

  INSERT INTO public.status_history (
    report_id,
    from_status,
    to_status,
    note,
    changed_by,
    changed_at
  )
  VALUES (
    v_report.id,
    NULL,
    'MENUNGGU',
    'Laporan diterima oleh sistem dan menunggu peninjauan admin.',
    NULL,
    v_report.created_at
  );

  RETURN v_report;
END;
$$;

-- 6. Transactional status transition function
CREATE OR REPLACE FUNCTION public.change_report_status(
  report_id uuid,
  new_status public.report_status,
  note text,
  admin_id uuid
)
RETURNS public.reports
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_report public.reports;
  v_old_status public.report_status;
  v_clean_note text;
  v_allowed boolean := false;
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() <> admin_id THEN
    RAISE EXCEPTION 'Akses ditolak: identitas admin tidak cocok';
  END IF;

  IF admin_id IS NULL OR NOT public.is_admin(admin_id) THEN
    RAISE EXCEPTION 'Akses ditolak: pengguna bukan admin terdaftar';
  END IF;

  -- Lock target report row for atomic transition check
  SELECT *
  INTO v_report
  FROM public.reports r
  WHERE r.id = report_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Laporan tidak ditemukan';
  END IF;

  v_old_status := v_report.status;

  IF v_old_status IN ('SELESAI', 'DITOLAK') THEN
    RAISE EXCEPTION 'Status terminal (%) tidak dapat diubah kembali', v_old_status;
  END IF;

  v_allowed := CASE
    WHEN v_old_status = 'MENUNGGU' AND new_status IN ('DITINJAU', 'DITOLAK') THEN true
    WHEN v_old_status = 'DITINJAU' AND new_status IN ('DIPROSES', 'DITOLAK') THEN true
    WHEN v_old_status = 'DIPROSES' AND new_status IN ('SELESAI', 'DITINJAU') THEN true
    ELSE false
  END;

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'Transisi status tidak valid dari % ke %', v_old_status, new_status;
  END IF;

  v_clean_note := trim(coalesce(note, ''));

  IF new_status = 'DITOLAK' AND char_length(v_clean_note) < 5 THEN
    RAISE EXCEPTION 'Alasan wajib diisi (minimal 5 karakter) untuk status Tidak dapat ditindaklanjuti';
  END IF;

  IF new_status = 'SELESAI' AND char_length(v_clean_note) < 10 THEN
    RAISE EXCEPTION 'Catatan hasil wajib diisi (minimal 10 karakter) untuk status Selesai';
  END IF;

  UPDATE public.reports r
  SET
    status = new_status,
    updated_at = now()
  WHERE r.id = report_id
  RETURNING * INTO v_report;

  INSERT INTO public.status_history (
    report_id,
    from_status,
    to_status,
    note,
    changed_by,
    changed_at
  )
  VALUES (
    report_id,
    v_old_status,
    new_status,
    v_clean_note,
    admin_id,
    v_report.updated_at
  );

  RETURN v_report;
END;
$$;

-- 7. Row Level Security
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_history ENABLE ROW LEVEL SECURITY;

-- Explicitly revoke direct access from anon role
REVOKE ALL ON public.admins FROM anon;
REVOKE ALL ON public.reports FROM anon;
REVOKE ALL ON public.status_history FROM anon;
REVOKE EXECUTE ON FUNCTION public.create_report_with_history(text, text, public.report_category, text, text, text, text, date, text) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.change_report_status(uuid, public.report_status, text, uuid) FROM anon;

-- Authenticated admin policies
CREATE POLICY "Admin dapat membaca data dirinya"
  ON public.admins
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admin dapat membaca seluruh laporan"
  ON public.reports
  FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Admin dapat membaca riwayat status"
  ON public.status_history
  FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- 8. Private Storage Bucket for report photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'report-photos',
  'report-photos',
  false,
  2097152,
  ARRAY['image/webp', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE
SET
  public = false,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/webp', 'image/jpeg', 'image/png'];

-- Only authenticated admins can read objects via signed URL/policy if needed; warga read via server service_role signed URL
CREATE POLICY "Admin dapat mengakses foto laporan"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'report-photos'
    AND public.is_admin(auth.uid())
  );
