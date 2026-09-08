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
  if (!module_id) return res.status(400).json({ error: 'module_id is required.' })

  const userId = req.user.id

  // Check if row exists
  const { data: existing } = await supabase
    .from('progress')
    .select('id, quiz_passed')
    .eq('user_id', userId)
    .eq('module_id', module_id)
    .maybeSingle()

  let result, error
  if (existing) {
    ;({ data: result, error } = await supabase
      .from('progress')
      .update({
        module_read:  true,
        badge_earned: existing.quiz_passed === true,
      })
      .eq('id', existing.id)
      .select()
      .single())
  } else {
    ;({ data: result, error } = await supabase
      .from('progress')
      .insert({
        user_id:     userId,
        module_id:   parseInt(module_id),
        module_read: true,
      })
      .select()
      .single())
  }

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
