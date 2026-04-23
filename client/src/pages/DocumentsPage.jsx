import { useEffect, useState } from 'react'
import { getApiBaseUrl } from '../lib/apiBaseUrl'
import { useAuth } from '../context/AuthContext'

function DocumentsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const apiBaseUrl = getApiBaseUrl()
  const { accessToken } = useAuth()

  const loadDocuments = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/api/my-documents`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || `Request failed (${response.status})`)
      }

      setRows(Array.isArray(payload.data) ? payload.data : [])
    } catch (e) {
      setError(e.message || 'Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!accessToken) return
    loadDocuments()
  }, [apiBaseUrl, accessToken])

  const startEdit = (row) => {
    setEditingId(row.id)
    setEditTitle(row.title || '')
    setEditContent(row.content || '')
    setError('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
    setEditContent('')
  }

  const handleUpdate = async (id) => {
    setError('')
    if (!editTitle.trim()) {
      setError('Title is required')
      return
    }
    setActionLoading(true)
    try {
      const response = await fetch(`${apiBaseUrl}/api/documents/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          content: editContent.trim(),
        }),
      })
      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || `Update failed (${response.status})`)
      }

      setRows((prev) => prev.map((row) => (row.id === id ? payload.data : row)))
      cancelEdit()
    } catch (e) {
      setError(e.message || 'Failed to update document')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this document?')
    if (!confirmed) return

    setError('')
    setActionLoading(true)
    try {
      const response = await fetch(`${apiBaseUrl}/api/documents/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || `Delete failed (${response.status})`)
      }

      setRows((prev) => prev.filter((row) => row.id !== id))
    } catch (e) {
      setError(e.message || 'Failed to delete document')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <section>
      <h1>Documents</h1>
      {loading && <p>Loading...</p>}
      {!loading && error && <p role="alert">{error}</p>}
      {!loading && !error && rows.length === 0 && (
        <p>No documents yet. Add rows in Supabase or use the Upload page later.</p>
      )}
      {!loading && !error && rows.length > 0 && (
        <ul className="documents-list">
          {rows.map((row) => (
            <li key={row.id ?? JSON.stringify(row)} className="document-item">
              {editingId === row.id ? (
                <div className="document-edit-form">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(event) => setEditTitle(event.target.value)}
                    disabled={actionLoading}
                  />
                  <textarea
                    rows={3}
                    value={editContent}
                    onChange={(event) => setEditContent(event.target.value)}
                    disabled={actionLoading}
                  />
                  <div className="document-actions">
                    <button
                      type="button"
                      onClick={() => handleUpdate(row.id)}
                      disabled={actionLoading}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="button-muted"
                      onClick={cancelEdit}
                      disabled={actionLoading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <strong>{row.title ?? '(no title)'}</strong>
                    {row.created_at && (
                      <span className="documents-meta"> · {row.created_at}</span>
                    )}
                  </div>
                  {row.content && <p className="documents-content">{row.content}</p>}
                  <div className="document-actions">
                    <button type="button" onClick={() => startEdit(row)} disabled={actionLoading}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="button-danger"
                      onClick={() => handleDelete(row.id)}
                      disabled={actionLoading}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default DocumentsPage
