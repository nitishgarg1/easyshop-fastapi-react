import { useEffect, useState } from 'react'
import { api } from './api.js'

export function Shop({ add, fail }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  useEffect(() => { api('/categories').then(setCategories).catch(fail) }, [])
  useEffect(() => {
    api(`/products?${new URLSearchParams({ search, category })}`).then(setProducts).catch(fail)
  }, [search, category])

  return (
    <>
      <div className="row">
        <input placeholder="Search products" aria-label="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="grid">
        {products.map((p) => (
          <article key={p.id}>
            <h3>{p.title}</h3>
            <p>₹{p.price}</p>
            <button onClick={() => add(p)}>Add to cart</button>
          </article>
        ))}
      </div>
    </>
  )
}

export function Login({ done, fail }) {
  const [isNew, setIsNew] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.target))
    api(`/auth/${isNew ? 'register' : 'login'}`, 'POST', body).then((r) => done(r.token)).catch(fail)
  }
  return (
    <form onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Log in'}</h2>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password (8+ characters)" minLength={8} required />
      <button>{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'I already have an account' : 'I need an account'}
      </button>
    </form>
  )
}

export function Cart({ fail, ordered }) {
  const [cart, setCart] = useState(null)
  useEffect(() => { api('/cart').then(setCart).catch(fail) }, [])
  if (!cart) return <p>Loading cart…</p>
  if (!cart.items.length) return <p>Your cart is empty. Add something from the shop.</p>

  const change = (id, quantity) => api(`/cart/${id}`, 'PUT', { quantity }).then(setCart).catch(fail)
  const checkout = (e) => {
    e.preventDefault()
    api('/orders', 'POST', Object.fromEntries(new FormData(e.target))).then(ordered).catch(fail)
  }

  return (
    <>
      {cart.items.map((i) => (
        <div className="row" key={i.id}>
          <span>{i.title} × {i.quantity}</span>
          <button onClick={() => change(i.id, i.quantity - 1)} aria-label={`Remove one ${i.title}`}>−</button>
          <button disabled={i.quantity >= 20} onClick={() => change(i.id, i.quantity + 1)} aria-label={`Add one ${i.title}`}>+</button>
        </div>
      ))}
      <h3>Total: ₹{cart.total}</h3>
      <form onSubmit={checkout}>
        <input name="name" placeholder="Full name" required />
        <input name="address" placeholder="Delivery address" minLength={5} required />
        <button>Place order (cash on delivery)</button>
      </form>
    </>
  )
}

export function Orders({ fail }) {
  const [orders, setOrders] = useState([])
  useEffect(() => { api('/orders').then(setOrders).catch(fail) }, [])
  if (!orders.length) return <p>No orders yet.</p>
  return orders.map((o) => (
    <article key={o.id}>
      <h3>₹{o.total}, {o.status}</h3>
      <p>{o.items.map((i) => `${i.title} × ${i.quantity}`).join(', ')}</p>
    </article>
  ))
}
