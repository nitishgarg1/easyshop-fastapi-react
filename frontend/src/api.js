export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token')
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401) localStorage.removeItem('token')
    throw new Error(typeof data?.detail === 'string' ? data.detail : 'Check your details and try again')
  }
  return data
}
