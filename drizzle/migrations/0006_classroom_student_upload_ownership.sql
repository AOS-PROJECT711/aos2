ALTER TABLE public.classroom_files
ADD COLUMN uploaded_by_hash text;

COMMENT ON COLUMN public.classroom_files.uploaded_by_hash IS 'NULL for admin-uploaded files; SHA-256 hash of the student upload capability for student-owned classroom files.';