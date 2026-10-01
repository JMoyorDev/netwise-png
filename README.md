# 🛡️ NetWise PNG
**A free cybersecurity educational awareness web application for Papua New Guinea.**

Built as a final-year project at Western Pacific University by John Moyor (Student ID: 00154).
Aligned with the PNG National Cyber Security Strategy 2024–2030.

---

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18 + Vite, CSS Modules        |
| Backend  | Node.js 18+ + Express 4             |
| Database | Supabase (PostgreSQL + Auth + RLS)  |
| Deploy   | Vercel (frontend) / any Node host   |

---

## Project Structure

```
netwise-png/
├── frontend/          # React/Vite SPA
│   └── src/
│       ├── context/   # AuthContext (Supabase auth)
│       ├── hooks/     # useProgress
│       ├── lib/       # supabaseClient.js
│       ├── components/layout/   # Sidebar, Topbar, AppLayout
│       └── pages/
│           ├── auth/            # Login, Register
│           ├── admin/           # AdminDashboard, Modules, Quizzes, Users
│           └── (user pages)     # Home, Dashboard, Modules, Quiz, Badges, Progress
├── backend/           # Node.js/Express REST API
│   └── src/
│       ├── lib/       # Supabase service-role client
│       ├── middleware/ # requireAuth, requireAdmin
│       └── routes/    # modules, quizzes, progress, users
└── supabase/
    └── schema.sql     # Full DDL + RLS policies + seed data
```

---

## Quick Start

### 1. Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, paste and run the entire contents of `supabase/schema.sql`.
   - This creates all tables, triggers, RLS policies, and seeds 3 modules + 15 quiz questions.
3. In **Authentication → Settings**, make sure **Email Auth** is enabled.
4. Note your project's:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public key** (for the frontend)
   - **service_role secret key** (for the backend — never expose publicly)

---

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=http://localhost:3001
```

Install and run:
```bash
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

---

### 3. Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PORT=3001
FRONTEND_URL=http://localhost:5173
```

Install and run:
```bash
npm install
npm run dev
```

API runs at **http://localhost:3001**

---

### 4. Running Both at Once

From the root `netwise-png/` folder:
```bash
npm run install:all   # installs deps for both frontend and backend

# Then in two separate terminals:
npm run frontend
npm run backend
```

---

## Creating Your Admin Account

1. Register a new account via the app (http://localhost:5173/register).
2. In the **Supabase dashboard → Table Editor → profiles**, find your row.
3. Change the `role` column from `user` to `admin`.
4. Sign out and sign back in — you will now see the Admin Panel in the sidebar.

---

## API Reference

All routes require `Authorization: Bearer <supabase_jwt>` header.
Admin routes additionally require `role = 'admin'` in the profiles table.

### Modules
| Method | Path               | Auth  | Description              |
|--------|--------------------|-------|--------------------------|
| GET    | /api/modules       | User  | List all modules         |
| GET    | /api/modules/:id   | User  | Get single module        |
| POST   | /api/modules       | Admin | Create module            |
| PUT    | /api/modules/:id   | Admin | Update module            |
| DELETE | /api/modules/:id   | Admin | Delete module (cascades) |

### Quizzes
| Method | Path                | Auth  | Description                        |
|--------|---------------------|-------|------------------------------------|
| GET    | /api/quizzes?module_id=X | User | Get questions (no correct answers) |
| POST   | /api/quizzes        | Admin | Add question                       |
| PUT    | /api/quizzes/:id    | Admin | Update question                    |
| DELETE | /api/quizzes/:id    | Admin | Delete question                    |
| POST   | /api/quizzes/submit | User  | Submit answers, get score          |

### Progress
| Method | Path                    | Auth  | Description                    |
|--------|-------------------------|-------|--------------------------------|
| GET    | /api/progress           | User  | Get own progress rows          |
| GET    | /api/progress/:module_id| User  | Get progress for one module    |
| POST   | /api/progress/mark-read | User  | Mark a module as read          |
| GET    | /api/progress/all       | Admin | All users' progress            |

### Users
| Method | Path                  | Auth  | Description            |
|--------|-----------------------|-------|------------------------|
| GET    | /api/users            | Admin | List all profiles      |
| GET    | /api/users/me         | User  | Own profile            |
| PUT    | /api/users/:id/role   | Admin | Change role            |
| DELETE | /api/users/:id        | Admin | Delete user + auth     |

---

## Key Features

- **Scam Alert Ticker** — scrolling live feed of PNG-specific scam alerts on the Home page
- **Structured Learning** — 3 modules (Phishing, Password Security, Social Engineering) with rich HTML content
- **Graded Quizzes** — full-screen immersive quiz experience; 80% pass threshold to earn a badge
- **Progress Tracking** — per-module read status, quiz scores, badges
- **Badge System** — 3 digital badges earned by reading module + passing quiz
- **Admin Dashboard** — full CRUD for modules (HTML editor with live preview), quizzes, and user management
- **RBAC** — Supabase JWT auth + role field; RLS policies enforce data isolation at the database level
- **Responsive** — works on mobile and desktop; optimised for low-bandwidth PNG connections
- **Dark Theme** — accessible dark UI with green accent palette

---

## Deployment

The repository includes a `render.yaml` Blueprint for a free Render deployment.
It creates one static frontend service and one Node.js API service from this repository.

1. Push the repository to GitHub.
2. In [Render](https://render.com), choose **New → Blueprint** and select the repository.
3. Enter the environment variables when Render prompts for them:
   - Frontend: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`, `VITE_APP_URL`
   - Backend: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FRONTEND_URL`
4. Deploy both services.
5. After the first deploy, set `VITE_API_URL` to the API service URL and `FRONTEND_URL` to the frontend service URL, then redeploy the frontend.
6. Set `VITE_APP_URL` to the exact deployed frontend origin, without a trailing slash.
7. In Supabase **Authentication → URL Configuration**:
   - Set **Site URL** to the deployed frontend origin.
   - Add the deployed frontend origin plus `/dashboard` and `/reset-password` to **Redirect URLs**.
   - Keep `http://localhost:5173/**` only for local development. Remove any incorrect `http://localhost:3000` production fallback.

Never commit `.env` files or expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend.

---

## Database Schema (Summary)

```
profiles   — id (UUID, FK auth.users), email, full_name, role
modules    — id (serial), title, category, order_index, content (HTML)
quizzes    — id (serial), module_id (FK), question, option_a–d, correct_answer
badges     — id (serial), name, description, icon_url
progress   — id (UUID), user_id (FK), module_id (FK), module_read, quiz_score,
             quiz_passed, badge_earned, badge_id, updated_at
             UNIQUE (user_id, module_id)
```

---

## References

- PNG National Cyber Security Strategy 2024–2030 — https://www.ict.gov.pg/strategies/
- RPNGC Cybercrime Awareness — https://rpngc.gov.pg/advice-services/cybercrime-awareness/
- BSP Security Alerts — https://www.bsp.com.pg/help/customer-notices/
- Internet Society PNG Report 2025 — https://pulse.internetsociety.org/en/reports/PG/

---

*NetWise PNG — Helping Papua New Guineans stay safe online. 🇵🇬*
