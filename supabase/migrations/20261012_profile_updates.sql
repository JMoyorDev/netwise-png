ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

REVOKE UPDATE ON TABLE public.profiles FROM anon, authenticated;
REVOKE UPDATE (id, email, full_name, avatar_url, role, created_at)
  ON TABLE public.profiles FROM anon, authenticated;
GRANT UPDATE (full_name, avatar_url) ON TABLE public.profiles TO authenticated;