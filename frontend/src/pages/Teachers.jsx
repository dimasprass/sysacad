import { useState, useEffect } from 'react'
import api from '../api/axios'
import { Layout } from '../components/Layout'
import './Crud.css'

export function Teachers() {
  const [list, setList] = useState({ data: [], current_page: 1, last_page: 1 })
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ nip: '', full_name: '', email: '', password: '', password_confirmation: '', phone: '', address: '' })
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const fetchList = (page = 1) => {
    setLoading(true)
    api.get('/teachers', { params: { page, search: search || undefined } })
      .then(({ data }) => setList(data))
      .catch(() => setMessage({ type: 'error', text: 'Failed to load teachers' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchList(list.current_page)
  }, [list.current_page, search])

  const openCreate = () => {
    setEditing('new')
    setForm({ nip: '', full_name: '', email: '', password: '', password_confirmation: '', phone: '', address: '' })
  }

  const openEdit = (row) => {
    setEditing(row.id)
    setForm({
      nip: row.nip,
      full_name: row.full_name,
      email: row.user?.email || '',
      password: '',
      password_confirmation: '',
      phone: row.phone || '',
      address: row.address || '',
    })
  }

  const closeForm = () => setEditing(null)

  const save = (e) => {
    e.preventDefault()
    if (editing === 'new') {
      if (!form.password || form.password !== form.password_confirmation) {
        setMessage({ type: 'error', text: 'Password and confirmation must match' })
        return
      }
      api.post('/teachers', form)
        .then(() => { setMessage({ type: 'success', text: 'Teacher added' }); closeForm(); fetchList() })
        .catch((r) => setMessage({ type: 'error', text: r.response?.data?.message || Object.values(r.response?.data?.errors || {}).flat().join(' ') || 'Failed' }))
    } else {
      const payload = { ...form }
      if (!payload.password) delete payload.password
      delete payload.password_confirmation
      api.put(`/teachers/${editing}`, payload)
        .then(() => { setMessage({ type: 'success', text: 'Teacher updated' }); closeForm(); fetchList() })
        .catch((r) => setMessage({ type: 'error', text: r.response?.data?.message || 'Failed' }))
    }
  }

  const remove = (id) => {
    if (!confirm('Delete this teacher?')) return
    api.delete(`/teachers/${id}`)
      .then(() => { setMessage({ type: 'success', text: 'Teacher deleted' }); fetchList() })
      .catch(() => setMessage({ type: 'error', text: 'Failed to delete' }))
  }

  return (
    <Layout>
      <div className="crud-page">
        <div className="crud-header">
          <h1>Teachers</h1>
          <button type="button" className="btn btn-primary" onClick={openCreate}>Add Teacher</button>
        </div>
        {message.text && <div className={message.type === 'error' ? 'error-msg' : 'success-msg'}>{message.text}</div>}
        <div className="card">
          <div className="crud-toolbar">
            <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
          </div>
          {loading ? <p>Loading...</p> : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>NIP</th><th>Name</th><th>Email</th><th>Phone</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {list.data?.map((row) => (
                    <tr key={row.id}>
                      <td>{row.nip}</td>
                      <td>{row.full_name}</td>
                      <td>{row.user?.email}</td>
                      <td>{row.phone || '-'}</td>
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
              <h2>{editing === 'new' ? 'Add Teacher' : 'Edit Teacher'}</h2>
              <form onSubmit={save}>
                <div className="form-group">
                  <label>NIP</label>
                  <input value={form.nip} onChange={(e) => setForm((f) => ({ ...f, nip: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Full name</label>
                  <input value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required disabled={editing !== 'new'} />
                </div>
                {editing === 'new' && (
                  <>
                    <div className="form-group">
                      <label>Password</label>
                      <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label>Confirm password</label>
                      <input type="password" value={form.password_confirmation} onChange={(e) => setForm((f) => ({ ...f, password_confirmation: e.target.value }))} required />
                    </div>
                  </>
                )}
                {editing !== 'new' && (
                  <>
                    <div className="form-group">
                      <label>New password (leave blank to keep)</label>
                      <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label>Confirm new password</label>
                      <input type="password" value={form.password_confirmation} onChange={(e) => setForm((f) => ({ ...f, password_confirmation: e.target.value }))} />
                    </div>
                  </>
                )}
                <div className="form-group">
                  <label>Phone</label>
                  <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} rows={2} />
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
