import express from 'express'
import cors from 'cors'
import supabase from './supabaseClient.js'

const app = express()
const PORT = process.env.PORT || 5001

app.use(cors())
app.use(express.json())

function getBearerToken(req) {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) return null
  return authHeader.slice(7).trim()
}

async function requireAuth(req, res, next) {
  const token = getBearerToken(req)
  if (!token) {
    return res.status(401).json({ error: 'Missing bearer token' })
  }

  try {
    const { data, error } = await supabase.auth.getUser(token)
    if (error || !data?.user) {
      return res.status(401).json({ error: 'Invalid or expired token' })
    }

    req.user = data.user
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Failed to validate token' })
  }
}

// Root (Render / browsers open this URL first — API has no HTML app here)
app.get('/', (req, res) => {
  res.json({
    ok: true,
    name: 'Segwitz KB API',
    docs: 'Use /api/test, /api/me, /api/my-documents, or /api/supabase-test',
  })
})

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'API Working' })
})

// Auth readiness check (send Authorization: Bearer <access_token>)
app.get('/api/me', requireAuth, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
    },
  })
})

// Supabase test route (optional health check against DB)
app.get('/api/supabase-test', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')

    if (error) {
      console.log(error)
      return res.json({ error: error.message })
    }

    res.json({ data })
  } catch (err) {
    console.log(err)
    res.json({ error: err.message })
  }
})

// Documents list for UI
app.get('/api/documents', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ data })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Auth-protected list: only current user's documents
app.get('/api/my-documents', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ data })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Create document from Upload page
app.post('/api/documents', requireAuth, async (req, res) => {
  try {
    const title = String(req.body?.title || '').trim()
    const content = String(req.body?.content || '').trim()

    if (!title) {
      return res.status(400).json({ error: 'Title is required' })
    }

    const { data, error } = await supabase
      .from('documents')
      .insert([{ title, content, user_id: req.user.id }])
      .select('*')
      .single()

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.status(201).json({ data })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Update a document by id
app.patch('/api/documents/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id)
    const title = String(req.body?.title || '').trim()
    const content = String(req.body?.content || '').trim()

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid document id' })
    }
    if (!title) {
      return res.status(400).json({ error: 'Title is required' })
    }

    const { data, error } = await supabase
      .from('documents')
      .update({ title, content })
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select('*')
      .single()

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ data })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Delete a document by id
app.delete('/api/documents/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid document id' })
    }

    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id)

    if (error) {
      return res.status(400).json({ error: error.message })
    }

    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log('API routes:')
  console.log(`  GET http://localhost:${PORT}/`)
  console.log(`  GET http://localhost:${PORT}/api/test`)
  console.log(`  GET http://localhost:${PORT}/api/me`)
  console.log(`  GET http://localhost:${PORT}/api/documents`)
  console.log(`  GET http://localhost:${PORT}/api/my-documents`)
  console.log(`  GET http://localhost:${PORT}/api/supabase-test`)
})