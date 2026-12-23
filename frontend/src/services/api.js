const API_BASE = (
  import.meta.env.VITE_API_BASE_URL
).replace(/\/$/, '')

async function fetchData(endpoint) {
  const response = await fetch(`${API_BASE}${endpoint}`)

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  return response.json()
}

export function getAnalytics() {
  return fetchData('/api/analytics')
}

export function getModelPerformance() {
  return fetchData('/api/model-performance')
}