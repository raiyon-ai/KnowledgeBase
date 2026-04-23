import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getApiBaseUrl } from '../lib/apiBaseUrl'
import { useAuth } from '../context/AuthContext'

function UploadPage() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()
  const apiBaseUrl = getApiBaseUrl()
  const { accessToken } = useAuth()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!title.trim()) {
      setError('Title is required')
      return
    }
    if (!accessToken) {
      setError('You must be signed in to upload documents')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${apiBaseUrl}/api/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
        }),
      })
      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || `Request failed (${response.status})`)
      }

      setTitle('')
      setContent('')
      setSuccess('Document uploaded successfully. Redirecting...')
      setTimeout(() => {
        navigate('/documents')
      }, 700)
    } catch (e) {
      setError(e.message || 'Failed to upload document')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h1>Upload</h1>
      <p>Add a new document to your knowledge base.</p>

      <form className="upload-form" onSubmit={handleSubmit}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Enter document title"
          disabled={loading}
          required
        />

        <label htmlFor="content">Content (optional)</label>
        <textarea
          id="content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Enter document content"
          rows={4}
          disabled={loading}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Uploading...' : 'Upload Document'}
        </button>
      </form>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {success && <p className="form-success">{success}</p>}
    </section>
  )
}

export default UploadPage
