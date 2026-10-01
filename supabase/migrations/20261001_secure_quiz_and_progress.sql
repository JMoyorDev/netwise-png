-- Apply this migration to existing Supabase projects.
DROP POLICY IF EXISTS "Authenticated: read quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Users: insert own progress" ON public.progress;
DROP POLICY IF EXISTS "Users: update own progress" ON public.progress;

REVOKE SELECT, INSERT, UPDATE, DELETE ON public.quizzes FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quizzes TO service_role;