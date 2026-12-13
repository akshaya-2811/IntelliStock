const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'
async function request(path, options={}) {
  const response = await fetch(`${BASE}${path}`, {
    headers: {'Content-Type':'application/json', ...(options.headers||{})},
    ...options
  })
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try { const body = await response.json(); message = body.error || message } catch {}
    throw new Error(message)
  }
  if (response.status === 204) return null
  return response.json()
}
export const api = {
  dashboard: () => request('/dashboard'),
  products: (q='') => request(`/products${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  createProduct: data => request('/products',{method:'POST',body:JSON.stringify(data)}),
  updateProduct: (id,data) => request(`/products/${id}`,{method:'PUT',body:JSON.stringify(data)}),
  deleteProduct: id => request(`/products/${id}`,{method:'DELETE'}),
  adjustStock: (id,quantity,type) => request(`/products/${id}/stock`,{method:'POST',body:JSON.stringify({quantity,type})}),
  sales: () => request('/sales'),
  createSale: data => request('/sales',{method:'POST',body:JSON.stringify(data)}),
  forecast: (id,days) => request(`/forecast/${id}?days=${days}`)
}
