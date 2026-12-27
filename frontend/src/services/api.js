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

export async function predictTraffic(features) {
  const response = await fetch(`${API_BASE}/api/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ features }),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const detail = data?.detail
    const message = typeof detail === 'string' ? detail : detail?.message
    throw new Error(message || `Prediction request failed: ${response.status}`)
  }

  return data.result
}

export async function checkApi() {
  const response = await fetch(`${API_BASE}/`, { signal: AbortSignal.timeout(4000) })
  return response.ok
}