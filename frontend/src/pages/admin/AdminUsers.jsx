import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { apiRequest } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import styles from './AdminUsers.module.css'

export default function AdminUsers() {
  const { user: currentUser } = useAuth()
  const [users, setUsers]     = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)

  async function fetchUsers() {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, created_at')
      .order('created_at', { ascending: false })
    setUsers(data || [])
    setFiltered(data || [])
    setLoading(false)
  }
  useEffect(() => { fetchUsers() }, [])

  // Filter by search
  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(
      users.filter(u =>
        u.email?.toLowerCase().includes(q) ||
        u.full_name?.toLowerCase().includes(q)
      )
    )
  }, [search, users])

  async function toggleRole(u) {
    const newRole = u.role === 'admin' ? 'user' : 'admin'
    setActionLoading(u.id)
    try {
      await apiRequest(`/api/users/${u.id}/role`, {
        method: 'PUT',
        body: { role: newRole },
      })
      await fetchUsers()
    } catch (error) {
      window.alert(error.message || 'Could not update this user role.')
    } finally {
      setActionLoading(null)
    }
  }

  async function confirmDelete() {
    setActionLoading(deleteId)
    // Delete the profile (cascade will clean progress). Auth user deletion
    // requires the service-role key so we just remove the profile row here.
    await supabase.from('profiles').delete().eq('id', deleteId)
    setDeleteId(null)
    setActionLoading(null)
    fetchUsers()
  }

  if (loading) return <div className="page-loading"><div className="spinner" /></div>

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <input
          className={styles.search}
          type="search"
          placeholder="Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          aria-label="Search users"
        />
        <span className={styles.count}>{filtered.length} user{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No users found.
                  </td>
                </tr>
              )}
              {filtered.map(u => {
                const isSelf    = u.id === currentUser?.id
                const isAdmin   = u.role === 'admin'
                const busy      = actionLoading === u.id

                return (
                  <tr key={u.id}>
                    <td>
                      <div className={styles.nameCell}>
                        <div className={styles.avatar}>{u.full_name?.[0]?.toUpperCase() || '?'}</div>
                        <span style={{ fontWeight: 600 }}>{u.full_name || '(no name)'}</span>
                        {isSelf && <span className="chip chip-green" style={{ fontSize: '0.65rem' }}>You</span>}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{u.email}</td>
                    <td>
                      <span className={isAdmin ? 'chip chip-yellow' : 'chip chip-gray'}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => toggleRole(u)}
                          disabled={busy || isSelf}
                          title={isSelf ? 'Cannot change your own role' : `Make ${isAdmin ? 'regular user' : 'admin'}`}
                        >
                          {busy ? '…' : isAdmin ? 'Revoke Admin' : 'Make Admin'}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteId(u.id)}
                          disabled={busy || isSelf}
                          title={isSelf ? 'Cannot delete your own account' : 'Delete user'}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirmation */}
      {deleteId && (
        <div className="modal-backdrop" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Delete User?</h2>
              <button className="modal-close" onClick={() => setDeleteId(null)}>×</button>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              This removes the user's profile and all their progress data. The Supabase Auth record must be deleted separately via the Supabase dashboard if needed.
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
