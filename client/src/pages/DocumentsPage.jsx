import { useEffect, useState } from 'react'
import { getApiBaseUrl } from '../lib/apiBaseUrl'

function DocumentsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const apiBaseUrl = getApiBaseUrl()

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/documents`)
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

    load()
  }, [apiBaseUrl])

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
            <li key={row.id ?? JSON.stringify(row)}>
              <strong>{row.title ?? '(no title)'}</strong>
              {row.created_at && (
                <span className="documents-meta"> · {row.created_at}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default DocumentsPage
