import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { Award, ClipboardList } from 'lucide-react'
import styles from './QuizPage.module.css'

const PASS_THRESHOLD = 80
const DRAFT_KEY = 'quiz_answers_draft'

function saveDraft(moduleId, answers) {
  try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ moduleId, answers })) } catch { /* ignore */ }
}

function loadAndClearDraft(moduleId) {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const draft = JSON.parse(raw)
    if (draft.moduleId === moduleId) { sessionStorage.removeItem(DRAFT_KEY); return draft.answers }
  } catch { /* ignore */ }
  return null
}

export default function QuizPage() {
  const { moduleId } = useParams()
  const { user }     = useAuth()
  const navigate     = useNavigate()

  const [questions, setQuestions] = useState([])
  const [module, setModule]       = useState(null)
  const [loading, setLoading]     = useState(true)
  const [current, setCurrent]     = useState(0)
  const [answers, setAnswers]     = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult]       = useState(null)
  const [saving, setSaving]       = useState(false)

  useEffect(() => {
    async function load() {
      const [{ data: mod }, { data: qs }] = await Promise.all([
        supabase.from('modules').select('id, title').eq('id', moduleId).single(),
        supabase.from('quizzes').select('*').eq('module_id', moduleId).order('id'),
      ])
      setModule(mod)
      setQuestions(qs || [])
      const draft = loadAndClearDraft(moduleId)
      if (draft) setAnswers(draft)
      setLoading(false)
    }
    load()
  }, [moduleId])

  useEffect(() => {
    if (!submitted && Object.keys(answers).length > 0) saveDraft(moduleId, answers)
  }, [answers, moduleId, submitted])

  function selectAnswer(questionId, option) {
    if (submitted) return
    setAnswers(a => ({ ...a, [questionId]: option }))
  }

  async function handleSubmit() {
    let correct = 0
    questions.forEach(q => { if (answers[q.id] === q.correct_answer) correct++ })
    const score  = Math.round((correct / questions.length) * 100)
    const passed = score >= PASS_THRESHOLD

    setResult({ score, passed, correctCount: correct, total: questions.length })
    setSubmitted(true)
    setSaving(true)
    sessionStorage.removeItem(DRAFT_KEY)

    const { data: existing } = await supabase
      .from('progress').select('id, module_read')
      .eq('user_id', user.id).eq('module_id', moduleId).maybeSingle()

    const progressData = {
      user_id: user.id, module_id: parseInt(moduleId),
      quiz_score: score, quiz_passed: passed,
      badge_earned: passed && (existing?.module_read ?? false),
      module_read:  existing?.module_read ?? false,
    }
    if (existing) { await supabase.from('progress').update(progressData).eq('id', existing.id) }
    else          { await supabase.from('progress').insert(progressData) }
    setSaving(false)
  }

  if (loading) return <div className={styles.fullscreen}><div className="spinner" /></div>

  if (!questions.length) {
    return (
      <div className={styles.fullscreen}>
        <div className={styles.noQuiz}>
          <p>No quiz questions found for this module.</p>
          <button className="btn btn-ghost" onClick={() => navigate(`/modules/${moduleId}`)}>← Back to Module</button>
        </div>
      </div>
    )
  }

  // Results screen
  if (submitted && result) {
    return (
      <div className={styles.fullscreen}>
        <div className={styles.resultCard}>
          <div className={styles.resultIcon}>
            {result.passed
              ? <Award size={52} strokeWidth={1.5} color="var(--blue-600)" />
              : <ClipboardList size={52} strokeWidth={1.5} color="var(--navy-500)" />}
          </div>
          <h2 className={styles.resultTitle}>
            {result.passed ? 'Congratulations!' : 'Keep Practising!'}
          </h2>
          <div className={styles.scoreCircle} style={{
            borderColor: result.passed ? 'var(--blue-500)' : 'var(--amber-500)',
            color:       result.passed ? 'var(--blue-600)' : 'var(--amber-600)',
          }}>
            <span className={styles.scoreNum}>{result.score}%</span>
            <span className={styles.scoreLabel}>Score</span>
          </div>
          <p className={styles.resultDetail}>
            {result.correctCount} of {result.total} questions correct
          </p>
          {result.passed ? (
            <div className="alert alert-success" style={{ textAlign: 'center' }}>
              You passed! Your badge has been awarded.
            </div>
          ) : (
            <div className="alert alert-info" style={{ textAlign: 'center' }}>
              You need {PASS_THRESHOLD}% to earn the badge. Review the module and try again.
            </div>
          )}

          <div className={styles.reviewList}>
            {questions.map((q, i) => {
              const chosen  = answers[q.id]
              const correct = q.correct_answer
              const isRight = chosen === correct
              return (
                <div key={q.id} className={`${styles.reviewItem} ${isRight ? styles.reviewRight : styles.reviewWrong}`}>
                  <div className={styles.reviewQ}>{i + 1}. {q.question}</div>
                  <div className={styles.reviewA}>
                    Your answer: <strong>{chosen || '(none)'}</strong>
                    {!isRight && <> — Correct: <strong>{correct}</strong></>}
                  </div>
                </div>
              )
            })}
          </div>

          <div className={styles.resultActions}>
            {!result.passed && (
              <button className="btn btn-primary" onClick={() => {
                setSubmitted(false); setAnswers({}); setCurrent(0); setResult(null)
                sessionStorage.removeItem(DRAFT_KEY)
              }}>Try Again</button>
            )}
            <button className="btn btn-ghost" onClick={() => navigate('/modules')}>Back to Modules</button>
            {result.passed && (
              <button className="btn btn-primary" onClick={() => navigate('/badges')}>View My Badges</button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const q           = questions[current]
  const options     = ['option_a', 'option_b', 'option_c', 'option_d']
  const answered    = answers[q.id]
  const isLast      = current === questions.length - 1
  const allAnswered = questions.every(qu => answers[qu.id])

  return (
    <div className={styles.fullscreen}>
      <div className={styles.quizCard}>
        <div className={styles.quizHeader}>
          <div>
            <div className={styles.moduleLabel}>{module?.title}</div>
            <div className={styles.questionCounter}>Question {current + 1} of {questions.length}</div>
          </div>
          <div className="progress-bar-track" style={{ width: 160 }}>
            <div className="progress-bar-fill" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
          </div>
        </div>

        <div className={styles.lessonIntro}>
          Complete the assessment below to confirm your understanding of this lesson. A score of 80% or higher will earn your badge.
        </div>

        <div className={styles.questionText}>{q.question}</div>

        <div className={styles.options}>
          {options.map(opt => {
            const val      = q[opt]
            if (!val) return null
            const selected = answered === val
            return (
              <button key={opt}
                className={`${styles.option} ${selected ? styles.selected : ''}`}
                onClick={() => selectAnswer(q.id, val)}>
                <span className={styles.optionBullet}>{opt.replace('option_', '').toUpperCase()}</span>
                {val}
              </button>
            )
          })}
        </div>

        <div className={styles.nav}>
          <button className="btn btn-ghost" disabled={current === 0} onClick={() => setCurrent(c => c - 1)}>
            ← Previous
          </button>
          <div className={styles.dots}>
            {questions.map((_, i) => (
              <button key={i}
                className={`${styles.dot} ${i === current ? styles.dotActive : ''} ${answers[questions[i].id] ? styles.dotAnswered : ''}`}
                onClick={() => setCurrent(i)} aria-label={`Go to question ${i + 1}`} />
            ))}
          </div>
          {isLast ? (
            <button className="btn btn-primary" disabled={!allAnswered || saving} onClick={handleSubmit}
              title={!allAnswered ? 'Answer all questions before submitting' : ''}>
              {saving ? 'Saving…' : 'Submit Quiz'}
            </button>
          ) : (
            <button className="btn btn-primary" disabled={!answered} onClick={() => setCurrent(c => c + 1)}>
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
