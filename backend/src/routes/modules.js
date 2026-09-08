import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'

const router = Router()

// ── GET /api/modules ──────────────────────────────────────────────────────────
// Public-ish: requires auth, returns all modules ordered by order_index.
router.get('/', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('modules')
    .select('id, title, category, order_index, content')
    .order('order_index')

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// ── GET /api/modules/:id ──────────────────────────────────────────────────────
router.get('/:id', requireAuth, async (req, res) => {
  const { data, error } = await supabase
    .from('modules')
    .select('*')
    .eq('id', req.params.id)
    .single()

  if (error) return res.status(404).json({ error: 'Module not found.' })
  res.json(data)
})

// ── POST /api/modules ─────────────────────────────────────────────────────────
// Admin only
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { title, category, order_index, content } = req.body

  if (!title?.trim())   return res.status(400).json({ error: 'title is required.' })
  if (!content?.trim()) return res.status(400).json({ error: 'content is required.' })

  const { data, error } = await supabase
    .from('modules')
    .insert({ title: title.trim(), category, order_index: order_index ?? 0, content: content.trim() })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

// ── PUT /api/modules/:id ──────────────────────────────────────────────────────
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { title, category, order_index, content } = req.body
  const updates = {}

  if (title   !== undefined) updates.title       = title.trim()
  if (category !== undefined) updates.category   = category
  if (order_index !== undefined) updates.order_index = order_index
  if (content !== undefined) updates.content     = content.trim()

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No fields to update.' })
  }

  const { data, error } = await supabase
    .from('modules')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// ── DELETE /api/modules/:id ───────────────────────────────────────────────────
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { error } = await supabase
    .from('modules')
    .delete()
    .eq('id', req.params.id)

  if (error) return res.status(500).json({ error: error.message })
  res.status(204).send()
})

export default router
