# NetWise PNG — Prototype Summary

Purpose
--------
NetWise PNG is a prototype learning platform delivering free cybersecurity education to Papua New Guineans. This document summarizes the current prototype scope, implemented features, known limitations, and recommended next steps for a Friday progress report.

Implemented features (working)
-------------------------------
- Email/password registration and login with reset password flow.
- Google sign-in via Supabase OAuth (configured in Supabase and Google Cloud).
- Session persistence and automatic redirect to the dashboard when authenticated.
- Basic user profiles (auto-created by DB trigger) and role-aware access control.
- Learning modules, module reader, quizzes, progress tracking, and badges.
- Admin interfaces for managing modules, quizzes, and users (prototype).

Quick usage notes
------------------
- Local environment variables live in `frontend/.env.local` (use the provided `.env.local.example`).
- Supabase handles authentication and auto-creates rows in `public.profiles` via the trigger in `supabase/schema.sql`.
- The frontend sends the Supabase session token to backend endpoints using `Authorization: Bearer <access_token>`.

Known limitations (prototype)
-----------------------------
- UI text and styling remain prototype-level and need polishing for production.
- Google OAuth consent verification may be required for wider distribution; currently usable for testing with listed test users.
- Additional testing needed for session expiry/refresh edge cases and multiple simultaneous Google accounts.
- Service-role key must be kept server-side; ensure the backend does not expose it.

Screenshots (for inclusion)
---------------------------
Include these images (in `screenshots/`) with the captions and alt text shown below.

1) `screenshots/login.png`
Caption: Login page — email/password form and Google sign-in button.
Alt: Login page with email input, password field, and a prominent “Continue with Google” button.

2) `screenshots/google-chooser.png`
Caption: Google account chooser during OAuth.
Alt: Google account picker dialog showing available accounts to sign in with.

3) `screenshots/oauth-redirect.png`
Caption: OAuth redirect confirmation — callback returned to app.
Alt: Browser URL after OAuth callback indicating the app received the auth response.

4) `screenshots/dashboard.png`
Caption: Dashboard (authenticated) — user progress and navigation.
Alt: Authenticated dashboard showing user name, progress widgets, and main navigation.

5) `screenshots/module-reader.png`
Caption: Module reader — lesson content view.
Alt: Module content page displaying lesson text, media, and navigation controls.

6) `screenshots/quiz.png`
Caption: Quiz interface — question and answer options.
Alt: Quiz page showing a question, multiple choice answers, and submit button.

7) `screenshots/profile.png`
Caption: Profile page — editable user details.
Alt: Profile page with avatar, full name, and edit controls.

8) `screenshots/admin.png` (optional)
Caption: Admin overview — modules and user management (if available).
Alt: Admin interface listing modules and user management actions.

9) `screenshots/error.png` (optional)
Caption: Example error state — documents a known issue.
Alt: Application error message illustrating a known limitation or misconfiguration.

Next steps / recommended priorities
----------------------------------
1. Finalize Google consent verification if you plan to open sign-in to the public.
2. Harden backend authorization checks and ensure the service-role key stays server-side.
3. Polish UI copy and mobile responsiveness for the module reader and quizzes.
4. Add automated tests covering auth flows and key API endpoints.
5. Prepare deployment notes including domain callback URLs and environment variable management.

Contact / run locally
----------------------
- From `frontend/`: install and run with `npm install` and `npm run dev`.
- Ensure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set in `.env.local`.

Status: prototype — not production-ready.  

