import { useEffect, useState } from 'react'
import { getApiBaseUrl } from '../lib/apiBaseUrl'

function DashboardPage() {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const apiBaseUrl = getApiBaseUrl()

  useEffect(() => {
    const fetchTestMessage = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/test`)

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const data = await response.json()
        setMessage(data.message || 'API responded successfully')
      } catch (error) {
        setMessage(error.message || 'Unable to connect to API')
      } finally {
        setLoading(false)
      }
    }

    fetchTestMessage()
  }, [apiBaseUrl])

  return (
    <section>
      <h1>Dashboard</h1>
      {loading ? <p>Loading...</p> : <p>{message}</p>}
    </section>
  )
}

export default DashboardPage
