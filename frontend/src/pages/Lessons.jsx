import { useState, useEffect } from 'react'
import api from '../api/axios'
import { Layout } from '../components/Layout'
import './Crud.css'

export function Lessons() {
  const [list, setList] = useState({ data: [], current_page: 1, last_page: 1 })
  const [teachers, setTeachers] = useState([])
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ code: '', name: '', description: '', teacher_id: '' })
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const fetchList = (page = 1) => {
    setLoading(true)
    api.get('/lessons', { params: { page, search: search || undefined } })
      .then(({ data }) => setList(data))
      .catch(() => setMessage({ type: 'error', text: 'Failed to load lessons' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchList(list.current_page)
  }, [list.current_page, search])

  useEffect(() => {
    api.get('/teachers', { params: { per_page: 200 } }).then(({ data }) => setTeachers(data.data || []))
  }, [])

  const openCreate = () => {
    setEditing('new')
    setForm({ code: '', name: '', description: '', teacher_id: '' })
  }

  const openEdit = (row) => {
    setEditing(row.id)
    setForm({
      code: row.code,
      name: row.name,
      description: row.description || '',
      teacher_id: row.teacher_id || '',
    })
  }

  const closeForm = () => setEditing(null)

  const save = (e) => {
    e.preventDefault()
    const payload = { ...form, teacher_id: form.teacher_id || null }
    if (editing === 'new') {
      api.post('/lessons', payload)
        .then(() => { setMessage({ type: 'success', text: 'Lesson added' }); closeForm(); fetchList() })
        .catch((r) => setMessage({ type: 'error', text: r.response?.data?.message || 'Failed to add' }))
    } else {
      api.put(`/lessons/${editing}`, payload)
        .then(() => { setMessage({ type: 'success', text: 'Lesson updated' }); closeForm(); fetchList() })
        .catch((r) => setMessage({ type: 'error', text: r.response?.data?.message || 'Failed to update' }))
    }
  }

  const remove = (id) => {
    if (!confirm('Delete this lesson?')) return
    api.delete(`/lessons/${id}`)
      .then(() => { setMessage({ type: 'success', text: 'Lesson deleted' }); fetchList() })
      .catch(() => setMessage({ type: 'error', text: 'Failed to delete' }))
  }

  const teacherName = (id) => teachers.find((t) => t.id === id)?.full_name || '-'

  return (
    <Layout>
      <div className="crud-page">
        <div className="crud-header">
          <h1>Lessons</h1>
          <button type="button" className="btn btn-primary" onClick={openCreate}>Add Lesson</button>
        </div>
        {message.text && <div className={message.type === 'error' ? 'error-msg' : 'success-msg'}>{message.text}</div>}
        <div className="card">
          <div className="crud-toolbar">
            <input
              type="text"
              placeholder="Search by code or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Name</th>
                    <th>Teacher</th>
                    <th>Description</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {list.data?.map((row) => (
                    <tr key={row.id}>
                      <td>{row.code}</td>
                      <td>{row.name}</td>
                      <td>{teacherName(row.teacher_id)}</td>
                      <td>{(row.description || '').slice(0, 50)}{row.description?.length > 50 ? '…' : ''}</td>
                      <td className="actions-cell">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => openEdit(row)}>Edit</button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(row.id)}>Delete</button>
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
              <h2>{editing === 'new' ? 'Add Lesson' : 'Edit Lesson'}</h2>
              <form onSubmit={save}>
                <div className="form-group">
                  <label>Code</label>
                  <input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Name</label>
                  <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Teacher</label>
                  <select value={form.teacher_id} onChange={(e) => setForm((f) => ({ ...f, teacher_id: e.target.value }))}>
                    <option value="">-- Select --</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>{t.full_name} ({t.nip})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">Save</button>
                  <button type="button" className="btn btn-ghost" onClick={closeForm}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
