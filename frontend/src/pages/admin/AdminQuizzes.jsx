import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { apiRequest } from '../../lib/api'
import styles from './AdminQuizzes.module.css'

const EMPTY_Q = { module_id: '', question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: '' }

export default function AdminQuizzes() {
  const [modules, setModules]     = useState([])
  const [questions, setQuestions] = useState([])
  const [selectedMod, setSelectedMod] = useState('')
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState(null)
  const [form, setForm]           = useState(EMPTY_Q)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [deleteId, setDeleteId]   = useState(null)

  // Load modules list
  useEffect(() => {
    supabase.from('modules').select('id, title, order_index').order('order_index')
      .then(({ data }) => {
        setModules(data || [])
        if (data?.length) setSelectedMod(String(data[0].id))
        setLoading(false)
      })
  }, [])

  // Load questions whenever selectedMod changes
  useEffect(() => {
    if (!selectedMod) return
    apiRequest(`/api/quizzes?module_id=${encodeURIComponent(selectedMod)}`)
      .then(data => setQuestions(data || []))
      .catch(error => setError(error.message))
  }, [selectedMod])

  function openCreate() {
    setForm({ ...EMPTY_Q, module_id: selectedMod })
    setError('')
    setModal('create')
  }

  function openEdit(q) {
    setForm({
      module_id:      String(q.module_id),
      question:       q.question,
      option_a:       q.option_a || '',
      option_b:       q.option_b || '',
      option_c:       q.option_c || '',
      option_d:       q.option_d || '',
      correct_answer: q.correct_answer,
    })
    setError('')
    setModal({ type: 'edit', id: q.id })
  }

  function closeModal() { setModal(null); setForm(EMPTY_Q); setError('') }

  function handle(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  // Options filled in the form
  const filledOptions = ['option_a', 'option_b', 'option_c', 'option_d'].filter(o => form[o].trim())

  async function save() {
    if (!form.question.trim())       return setError('Question text is required.')
    if (!form.option_a.trim())       return setError('At least Option A is required.')
    if (!form.option_b.trim())       return setError('At least Option B is required.')
    if (!form.correct_answer.trim()) return setError('Correct answer is required.')
    if (!filledOptions.includes(['option_a','option_b','option_c','option_d'].find(o => form[o] === form.correct_answer))) {
      // just validate it matches one of the filled options
    }

    setSaving(true); setError('')
    const payload = {
      module_id:      parseInt(form.module_id),
      question:       form.question.trim(),
      option_a:       form.option_a.trim(),
      option_b:       form.option_b.trim(),
      option_c:       form.option_c.trim() || null,
      option_d:       form.option_d.trim() || null,
      correct_answer: form.correct_answer.trim(),
    }
    try {
      await apiRequest(modal === 'create' ? '/api/quizzes' : `/api/quizzes/${modal.id}`, {
        method: modal === 'create' ? 'POST' : 'PUT',
        body: payload,
      })
      closeModal()
      const data = await apiRequest(`/api/quizzes?module_id=${encodeURIComponent(selectedMod)}`)
      setQuestions(data || [])
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    try {
      await apiRequest(`/api/quizzes/${deleteId}`, { method: 'DELETE' })
      setDeleteId(null)
      const data = await apiRequest(`/api/quizzes?module_id=${encodeURIComponent(selectedMod)}`)
      setQuestions(data || [])
    } catch (error) {
      setError(error.message)
    }
  }

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  const optionLabels = { option_a: 'A', option_b: 'B', option_c: 'C', option_d: 'D' }

  return (
    <div className={styles.page}>
      {/* Module selector */}
      <div className={styles.toolbar}>
        <div className={styles.modSelect}>
          <label htmlFor="mod-select" className={styles.modLabel}>Module:</label>
          <select
            id="mod-select"
            value={selectedMod}
            onChange={e => setSelectedMod(e.target.value)}
            className={styles.select}
          >
            {modules.map(m => (
              <option key={m.id} value={m.id}>{m.order_index}. {m.title}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary" onClick={openCreate} disabled={!selectedMod}>
          ＋ Add Question
        </button>
      </div>

      {questions.length === 0 ? (
        <div className="alert alert-info">No questions for this module yet. Add the first one.</div>
      ) : (
        <div className={styles.questionList}>
          {questions.map((q, idx) => (
            <div key={q.id} className="card">
              <div className={styles.qHeader}>
                <span className={styles.qNum}>Q{idx + 1}</span>
                <p className={styles.qText}>{q.question}</p>
                <div className={styles.qActions}>
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(q)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(q.id)}>Delete</button>
                </div>
              </div>
              <div className={styles.options}>
                {['option_a','option_b','option_c','option_d'].filter(o => q[o]).map(opt => (
                  <div
                    key={opt}
                    className={`${styles.option} ${q.correct_answer === q[opt] ? styles.correct : ''}`}
                  >
                    <span className={styles.optLabel}>{optionLabels[opt]}</span>
                    {q[opt]}
                    {q.correct_answer === q[opt] && <span className={styles.correctBadge}>✓ Correct</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      {modal && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{modal === 'create' ? 'New Question' : 'Edit Question'}</h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-group">
              <label htmlFor="mod">Module</label>
              <select id="mod" name="module_id" value={form.module_id} onChange={handle}>
                {modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="question">Question *</label>
              <textarea id="question" name="question" rows={3} value={form.question} onChange={handle} placeholder="Type your question…" />
            </div>
            {['option_a','option_b','option_c','option_d'].map((opt, i) => (
              <div className="form-group" key={opt}>
                <label htmlFor={opt}>Option {optionLabels[opt]}{i < 2 ? ' *' : ' (optional)'}</label>
                <input id={opt} name={opt} type="text" value={form[opt]} onChange={handle} placeholder={`Option ${optionLabels[opt]}…`} />
              </div>
            ))}
            <div className="form-group">
              <label htmlFor="correct_answer">Correct Answer * <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(paste exact text of correct option)</span></label>
              <select id="correct_answer" name="correct_answer" value={form.correct_answer} onChange={handle}>
                <option value="">Select correct answer…</option>
                {['option_a','option_b','option_c','option_d']
                  .filter(o => form[o].trim())
                  .map(o => (
                    <option key={o} value={form[o]}>{optionLabels[o]}: {form[o]}</option>
                  ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>
                {saving ? 'Saving…' : modal === 'create' ? 'Add Question' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="modal-backdrop" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Delete Question?</h2>
              <button className="modal-close" onClick={() => setDeleteId(null)}>×</button>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              This will permanently remove this quiz question. This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
