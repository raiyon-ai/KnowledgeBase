/** Base URL for API calls. In dev, empty string uses Vite proxy (see vite.config.js). */
export function getApiBaseUrl() {
  const fromEnv = import.meta.env.VITE_API_URL
  if (fromEnv) return String(fromEnv).replace(/\/$/, '')
  if (import.meta.env.DEV) return ''
  return ''
}
