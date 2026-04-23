import express from 'express'
import cors from 'cors'
import supabase from './supabaseClient.js'

const app = express()
const PORT = process.env.PORT || 5001

app.use(cors())
app.use(express.json())

// Root (Render / browsers open this URL first — API has no HTML app here)
app.get('/', (req, res) => {
  res.json({
    ok: true,
    name: 'Segwitz KB API',
    docs: 'Use /api/test, /api/documents, or /api/supabase-test',
  })
})

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'API Working' })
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

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log('API routes:')
  console.log(`  GET http://localhost:${PORT}/`)
  console.log(`  GET http://localhost:${PORT}/api/test`)
  console.log(`  GET http://localhost:${PORT}/api/documents`)
  console.log(`  GET http://localhost:${PORT}/api/supabase-test`)
})