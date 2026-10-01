import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'

const router = Router()

// ── GET /api/progress ─────────────────────────────────────────────────────────
// Returns the authenticated user's own progress rows.
router.get('/', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('progress')
    .select('*')
    .eq('user_id', req.user.id)

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// ── GET /api/progress/all ─────────────────────────────────────────────────────
// Admin: returns all users' progress (for analytics).
router.get('/all', requireAuth, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('progress')
    .select('*, profiles(full_name, email), modules(title)')

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// ── POST /api/progress/mark-read ──────────────────────────────────────────────
// Marks a module as read for the authenticated user.
router.post('/mark-read', requireAuth, async (req, res) => {
  const { module_id } = req.body
  const parsedModuleId = Number(module_id)
  if (!Number.isInteger(parsedModuleId) || parsedModuleId < 1) {
    return res.status(400).json({ error: 'A valid module_id is required.' })
  }

  const userId = req.user.id

  const { data: existing, error: readError } = await supabase
    .from('progress')
    .select('quiz_passed, badge_earned, quiz_score')
    .eq('user_id', userId)
    .eq('module_id', parsedModuleId)
    .maybeSingle()

  if (readError) return res.status(500).json({ error: readError.message })

  const { data: result, error } = await supabase
    .from('progress')
    .upsert({
      user_id: userId,
      module_id: parsedModuleId,
      module_read: true,
      quiz_score: existing?.quiz_score ?? null,
      quiz_passed: existing?.quiz_passed ?? false,
      badge_earned: existing?.badge_earned === true || existing?.quiz_passed === true,
    }, { onConflict: 'user_id,module_id' })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(result)
})

// ── GET /api/progress/:module_id ──────────────────────────────────────────────
// Returns the authenticated user's progress for a specific module.
router.get('/:module_id', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('progress')
    .select('*')
    .eq('user_id', req.user.id)
    .eq('module_id', req.params.module_id)
    .maybeSingle()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data || null)
})

export default router
