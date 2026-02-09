import { useState, useEffect } from 'react'
import api from '../api/axios'
import { Layout } from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import './Crud.css'
import './Assignments.css'

export function Assignments() {
  const { user } = useAuth()
  const [list, setList] = useState({ data: [], current_page: 1, last_page: 1 })
  const [lessons, setLessons] = useState([])
  const [search, setSearch] = useState('')
  const [lessonFilter, setLessonFilter] = useState('')
  const [form, setForm] = useState({ lesson_id: '', title: '', description: '', instructions: '', due_at: '', max_score: 100 })
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)
  const [submitForm, setSubmitForm] = useState({ content: '' })
  const [submitting, setSubmitting] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const fetchList = (page = 1) => {
    setLoading(true)
    const params = { page, search: search || undefined }
    if (lessonFilter) params.lesson_id = lessonFilter
    api.get('/assignments', { params })
      .then(({ data }) => setList(data))
      .catch(() => setMessage({ type: 'error', text: 'Failed to load assignments' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchList(list.current_page)
  }, [list.current_page, search, lessonFilter])

  useEffect(() => {
    api.get('/lessons', { params: { per_page: 200 } }).then(({ data }) => setLessons(data.data || []))
  }, [])

  const openCreate = () => {
    setEditing('new')
    setForm({ lesson_id: lessons[0]?.id || '', title: '', description: '', instructions: '', due_at: '', max_score: 100 })
  }

  const openEdit = (row) => {
    setEditing(row.id)
    setForm({
      lesson_id: row.lesson_id,
      title: row.title,
      description: row.description || '',
      instructions: row.instructions || '',
      due_at: row.due_at ? row.due_at.slice(0, 16) : '',
      max_score: row.max_score || 100,
    })
  }

  const openDetail = (id) => {
    api.get(`/assignments/${id}`).then(({ data }) => setDetail(data))
  }

  const closeForm = () => setEditing(null)
  const closeDetail = () => setDetail(null)

  const save = (e) => {
    e.preventDefault()
    const payload = { ...form, due_at: form.due_at || null, max_score: form.max_score || 100 }
    if (editing === 'new') {
      api.post('/assignments', payload)
        .then(() => { setMessage({ type: 'success', text: 'Assignment added' }); closeForm(); fetchList() })
        .catch((r) => setMessage({ type: 'error', text: r.response?.data?.message || 'Failed' }))
    } else {
      api.put(`/assignments/${editing}`, payload)
        .then(() => { setMessage({ type: 'success', text: 'Assignment updated' }); closeForm(); fetchList() })
        .catch((r) => setMessage({ type: 'error', text: r.response?.data?.message || 'Failed' }))
    }
  }

  const remove = (id) => {
    if (!confirm('Delete this assignment?')) return
    api.delete(`/assignments/${id}`)
      .then(() => { setMessage({ type: 'success', text: 'Assignment deleted' }); closeForm(); setDetail(null); fetchList() })
      .catch(() => setMessage({ type: 'error', text: 'Failed to delete' }))
  }

  const handleSubmitAssignment = (assignmentId) => {
    if (!submitForm.content.trim()) {
      setMessage({ type: 'error', text: 'Please enter your submission content' })
      return
    }
    setSubmitting(assignmentId)
    api.post(`/assignments/${assignmentId}/submit`, { content: submitForm.content })
      .then(() => {
        setMessage({ type: 'success', text: 'Submitted successfully' })
        setSubmitForm({ content: '' })
        if (detail?.id === assignmentId) openDetail(assignmentId)
        fetchList()
      })
      .catch((r) => setMessage({ type: 'error', text: r.response?.data?.message || 'Failed to submit' }))
      .finally(() => setSubmitting(null))
  }

  const lessonName = (id) => lessons.find((l) => l.id === id)?.name || '-'
  const mySubmission = (assignment) => {
    if (!user?.student) return null
    return detail?.submissions?.find((s) => s.student_id === user.student.id)
  }

  return (
    <Layout>
      <div className="crud-page">
        <div className="crud-header">
          <h1>Online Assignments</h1>
          {(user?.role === 'admin' || user?.role === 'teacher') && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>Add Assignment</button>
          )}
        </div>
        {message.text && <div className={message.type === 'error' ? 'error-msg' : 'success-msg'}>{message.text}</div>}
        <div className="card">
          <div className="crud-toolbar">
            <input type="text" placeholder="Search by title..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
            <select value={lessonFilter} onChange={(e) => setLessonFilter(e.target.value)} className="search-input" style={{ marginLeft: '0.5rem' }}>
              <option value="">All lessons</option>
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
          {loading ? <p>Loading...</p> : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Lesson</th>
                    <th>Due</th>
                    <th>Max score</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {list.data?.map((row) => (
                    <tr key={row.id}>
                      <td>{row.title}</td>
                      <td>{lessonName(row.lesson_id)}</td>
                      <td>{row.due_at ? new Date(row.due_at).toLocaleString() : '-'}</td>
                      <td>{row.max_score}</td>
                      <td className="actions-cell">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openDetail(row.id)}>View</button>
                        {(user?.role === 'admin' || user?.role === 'teacher') && (
                          <>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => openEdit(row)}>Edit</button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(row.id)}>Delete</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {list.last_page > 1 && (
            <div className="pagination">
              <button type="button" disabled={list.current_page <= 1} onClick={() => fetchList(list.current_page - 1)}>Previous</button>
              <span>Page {list.current_page} of {list.last_page}</span>
              <button type="button" disabled={list.current_page >= list.last_page} onClick={() => fetchList(list.current_page + 1)}>Next</button>
            </div>
          )}
        </div>

        {editing && (
          <div className="modal-overlay" onClick={closeForm}>
            <div className="modal card" onClick={(e) => e.stopPropagation()}>
              <h2>{editing === 'new' ? 'Add Assignment' : 'Edit Assignment'}</h2>
              <form onSubmit={save}>
                <div className="form-group">
                  <label>Lesson</label>
                  <select value={form.lesson_id} onChange={(e) => setForm((f) => ({ ...f, lesson_id: e.target.value }))} required>
                    {lessons.map((l) => (
                      <option key={l.id} value={l.id}>{l.name} ({l.code})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Title</label>
                  <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} />
                </div>
                <div className="form-group">
                  <label>Instructions</label>
                  <textarea value={form.instructions} onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))} rows={3} />
                </div>
                <div className="form-group">
                  <label>Due date & time</label>
                  <input type="datetime-local" value={form.due_at} onChange={(e) => setForm((f) => ({ ...f, due_at: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Max score</label>
                  <input type="number" min={0} max={1000} value={form.max_score} onChange={(e) => setForm((f) => ({ ...f, max_score: e.target.value || 100 }))} />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">Save</button>
                  <button type="button" className="btn btn-ghost" onClick={closeForm}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {detail && (
          <div className="modal-overlay" onClick={closeDetail}>
            <div className="modal card assignment-detail" onClick={(e) => e.stopPropagation()}>
              <h2>{detail.title}</h2>
              <p><strong>Lesson:</strong> {lessonName(detail.lesson_id)}</p>
              {detail.due_at && <p><strong>Due:</strong> {new Date(detail.due_at).toLocaleString()}</p>}
              {detail.description && <p>{detail.description}</p>}
              {detail.instructions && <div className="instructions"><strong>Instructions:</strong><pre>{detail.instructions}</pre></div>}
              <p><strong>Max score:</strong> {detail.max_score}</p>

              {user?.student && (
                <div className="submit-section">
                  <h3>Submit your work</h3>
                  {mySubmission(detail) ? (
                    <p className="success-msg">You already submitted. Score: {mySubmission(detail).score ?? '-'}</p>
                  ) : (
                    <>
                      <div className="form-group">
                        <label>Your answer / content</label>
                        <textarea value={submitForm.content} onChange={(e) => setSubmitForm((f) => ({ ...f, content: e.target.value }))} rows={5} placeholder="Write your submission here..." />
                      </div>
                      <button type="button" className="btn btn-primary" onClick={() => handleSubmitAssignment(detail.id)} disabled={submitting === detail.id}>
                        {submitting === detail.id ? 'Submitting...' : 'Submit'}
                      </button>
                    </>
                  )}
                </div>
              )}

              {(user?.role === 'admin' || user?.role === 'teacher') && detail.submissions?.length > 0 && (
                <div className="submissions-list">
                  <h3>Submissions</h3>
                  <table>
                    <thead>
                      <tr><th>Student</th><th>Submitted at</th><th>Score</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {detail.submissions.map((s) => (
                        <tr key={s.id}>
                          <td>{s.student?.full_name} ({s.student?.nis})</td>
                          <td>{s.submitted_at ? new Date(s.submitted_at).toLocaleString() : '-'}</td>
                          <td>{s.score ?? '-'}</td>
                          <td>
                            <GradeButton assignment={detail} submission={s} onGraded={() => openDetail(detail.id)} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="form-actions" style={{ marginTop: '1rem' }}>
                <button type="button" className="btn btn-ghost" onClick={closeDetail}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

function GradeButton({ assignment, submission, onGraded }) {
  const [score, setScore] = useState(submission.score ?? '')
  const [loading, setLoading] = useState(false)
  const handleGrade = () => {
    const num = parseInt(score, 10)
    if (isNaN(num) || num < 0 || num > assignment.max_score) return
    setLoading(true)
    api.post(`/assignments/${assignment.id}/submissions/${submission.id}/grade`, { score: num })
      .then(onGraded)
      .finally(() => setLoading(false))
  }
  return (
    <div className="grade-inline">
      <input type="number" min={0} max={assignment.max_score} value={score} onChange={(e) => setScore(e.target.value)} style={{ width: '60px', padding: '0.25rem' }} />
      <button type="button" className="btn btn-primary btn-sm" onClick={handleGrade} disabled={loading}>{loading ? '...' : 'Grade'}</button>
    </div>
  )
}
