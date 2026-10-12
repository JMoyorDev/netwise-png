import 'dotenv/config'
import express from 'express'
import cors from 'cors'

import modulesRouter  from './routes/modules.js'
import quizzesRouter  from './routes/quizzes.js'
import progressRouter from './routes/progress.js'
import usersRouter    from './routes/users.js'

const app  = express()
const PORT = process.env.PORT || 3001

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin:      process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())

// Request logger (dev)
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`)
  next()
})

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({
  status: 'ok',
  service: 'NetWise PNG API',
  revision: process.env.RENDER_GIT_COMMIT || null,
  supabaseProject: new URL(process.env.SUPABASE_URL).host,
}))

app.use('/api/modules',  modulesRouter)
app.use('/api/quizzes',  quizzesRouter)
app.use('/api/progress', progressRouter)
app.use('/api/users',    usersRouter)

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' })
})

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Error]', err)
  res.status(500).json({ error: 'Internal server error.' })
})

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ NetWise PNG API running on http://localhost:${PORT}`)
})
