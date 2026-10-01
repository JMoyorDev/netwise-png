import { Router } from 'express'
import { supabase } from '../lib/supabase.js'
import { requireAuth, requireAdmin } from '../middleware/auth.js'

const router = Router()

// ── GET /api/quizzes?module_id=X ──────────────────────────────────────────────
// Returns questions for a module. Correct answer is OMITTED for regular users.
router.get('/', requireAuth, async (req, res) => {
  const { module_id } = req.query
  if (!module_id) return res.status(400).json({ error: 'module_id query param is required.' })

  const select = req.profile.role === 'admin'
    ? '*'
    : 'id, module_id, question, option_a, option_b, option_c, option_d'
  const { data, error } = await supabase
    .from('quizzes')
    .select(select)
    .eq('module_id', module_id)
    .order('id')

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

router.get('/count', requireAuth, requireAdmin, async (_req, res) => {
  const { count, error } = await supabase
    .from('quizzes')
    .select('id', { count: 'exact', head: true })

  if (error) return res.status(500).json({ error: error.message })
  res.json({ count: count || 0 })
})

// ── GET /api/quizzes/:id ──────────────────────────────────────────────────────
router.get('/:id', requireAuth, async (req, res) => {
  const select = req.profile?.role === 'admin'
    ? '*'
    : 'id, module_id, question, option_a, option_b, option_c, option_d'

  const { data, error } = await supabase
    .from('quizzes')
    .select(select)
    .eq('id', req.params.id)
    .single()

  if (error) return res.status(404).json({ error: 'Question not found.' })
  res.json(data)
})

// ── POST /api/quizzes ─────────────────────────────────────────────────────────
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { module_id, question, option_a, option_b, option_c, option_d, correct_answer } = req.body

  if (!module_id)       return res.status(400).json({ error: 'module_id is required.' })
  if (!question?.trim()) return res.status(400).json({ error: 'question is required.' })
  if (!option_a?.trim()) return res.status(400).json({ error: 'option_a is required.' })
  if (!option_b?.trim()) return res.status(400).json({ error: 'option_b is required.' })
  if (!correct_answer?.trim()) return res.status(400).json({ error: 'correct_answer is required.' })

  const { data, error } = await supabase
    .from('quizzes')
    .insert({
      module_id:      parseInt(module_id),
      question:       question.trim(),
      option_a:       option_a.trim(),
      option_b:       option_b.trim(),
      option_c:       option_c?.trim() || null,
      option_d:       option_d?.trim() || null,
      correct_answer: correct_answer.trim(),
    })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

// ── POST /api/quizzes/submit ──────────────────────────────────────────────────
// Accepts answers, computes score, upserts progress row, returns score.
router.post('/submit', requireAuth, async (req, res) => {
  const { module_id, answers } = req.body
  const parsedModuleId = Number(module_id)

  if (!Number.isInteger(parsedModuleId) || parsedModuleId < 1) {
    return res.status(400).json({ error: 'A valid module_id is required.' })
  }
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return res.status(400).json({ error: 'answers object is required.' })
  }

  // Fetch all questions with correct answers (service-role bypasses RLS)
  const { data: questions, error: qErr } = await supabase
    .from('quizzes')
    .select('id, correct_answer')
    .eq('module_id', parsedModuleId)

  if (qErr) return res.status(500).json({ error: qErr.message })
  if (!questions.length) return res.status(404).json({ error: 'No questions for this module.' })

  let correct = 0
  questions.forEach(q => {
    if (answers[q.id] === q.correct_answer) correct++
  })

  const score  = Math.round((correct / questions.length) * 100)
  const passed = score >= 80

  // Fetch existing progress to check module_read
  const { data: existing, error: progressReadError } = await supabase
    .from('progress')
    .select('id, module_read')
    .eq('user_id', req.user.id)
    .eq('module_id', parsedModuleId)
    .maybeSingle()

  if (progressReadError) return res.status(500).json({ error: progressReadError.message })

  const moduleRead = existing?.module_read ?? false
  const correctQuestionIds = questions
    .filter(question => answers[question.id] === question.correct_answer)
    .map(question => question.id)
  const correctSet = new Set(correctQuestionIds)
  const badgeEarned = moduleRead && (passed || existing?.badge_earned === true)
  const progressPayload = {
    user_id:      req.user.id,
    module_id:    parsedModuleId,
    quiz_score:   score,
    quiz_passed:  passed,
    badge_earned: badgeEarned,
    module_read:  moduleRead,
  }

  const { error: progressError } = await supabase
    .from('progress')
    .upsert(progressPayload, { onConflict: 'user_id,module_id' })

  if (progressError) return res.status(500).json({ error: progressError.message })

  res.json({
    score,
    passed,
    correct,
    total: questions.length,
    badge_earned: badgeEarned,
    correct_question_ids: [...correctSet],
  })
})

// ── PUT /api/quizzes/:id ──────────────────────────────────────────────────────
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { question, option_a, option_b, option_c, option_d, correct_answer, module_id } = req.body
  const updates = {}

  if (module_id      !== undefined) updates.module_id      = parseInt(module_id)
  if (question       !== undefined) updates.question       = question.trim()
  if (option_a       !== undefined) updates.option_a       = option_a.trim()
  if (option_b       !== undefined) updates.option_b       = option_b.trim()
  if (option_c       !== undefined) updates.option_c       = option_c?.trim() || null
  if (option_d       !== undefined) updates.option_d       = option_d?.trim() || null
  if (correct_answer !== undefined) updates.correct_answer = correct_answer.trim()

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No fields to update.' })
  }

  const { data, error } = await supabase
    .from('quizzes')
    .update(updates)
    .eq('id', req.params.id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

// ── DELETE /api/quizzes/:id ───────────────────────────────────────────────────
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { error } = await supabase.from('quizzes').delete().eq('id', req.params.id)
  if (error) return res.status(500).json({ error: error.message })
  res.status(204).send()
})

export default router
