import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'

const router = Router()

// ── GET /api/users ────────────────────────────────────────────────────────────
// Admin: list all profiles
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, created_at')
    .order('created_at', { ascending: false })

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// ── GET /api/users/me ─────────────────────────────────────────────────────────
// Returns current user's own profile
router.get('/me', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, created_at')
    .eq('id', req.user.id)
    .single()

  if (error) return res.status(404).json({ error: 'Profile not found.' })
  res.json(data)
})

// ── PATCH /api/users/me ───────────────────────────────────────────────────────
// User: update own display name and/or avatar_url
router.patch('/me', requireAuth, async (req, res) => {
  const allowed = ['full_name', 'avatar_url']
  const updates = {}
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key]
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No valid fields provided.' })
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', req.user.id)
    .select('id, full_name, email, role, avatar_url, created_at')
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// ── PUT /api/users/:id/role ───────────────────────────────────────────────────
// Admin: promote or demote a user
router.put('/:id/role', requireAuth, requireAdmin, async (req, res) => {
  const { role } = req.body
  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({ error: "role must be 'admin' or 'user'." })
  }

  // Prevent self-demotion
  if (req.params.id === req.user.id && role !== 'admin') {
    return res.status(400).json({ error: 'You cannot remove your own admin role.' })
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', req.params.id)
    .select('id, full_name, email, role')
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// ── DELETE /api/users/:id ─────────────────────────────────────────────────────
// Admin: delete a user profile (and cascade progress).
// Note: deleting the Supabase Auth record requires the service-role
// admin.deleteUser() call — included here.
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own account.' })
  }

  // Delete profile row (cascades to progress)
  const { error: profileErr } = await supabase
    .from('profiles')
    .delete()
    .eq('id', req.params.id)

  if (profileErr) return res.status(500).json({ error: profileErr.message })

  // Also delete the Supabase Auth user
  const { error: authErr } = await supabase.auth.admin.deleteUser(req.params.id)
  if (authErr) {
    // Non-fatal: profile is already gone
    console.warn('Could not delete auth user:', authErr.message)
  }

  res.status(204).send()
})

export default router
