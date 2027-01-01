import { useEffect, useState } from 'react'
import { api } from './api.js'
import { Shop, Login, Cart, Orders } from './pages.jsx'

export default function App() {
  const [page, setPage] = useState('shop')
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'))
  const [message, setMessage] = useState('')

  const go = (next) => { setMessage(''); setPage(next) }
  const fail = (e) => { setMessage(e.message); setLoggedIn(!!localStorage.getItem('token')) }

  const add = (product) => {
    if (!loggedIn) return go('login')
    api('/cart')
      .then((cart) => {
        const current = cart.items.find((i) => i.id === product.id)?.quantity ?? 0
        return api(`/cart/${product.id}`, 'PUT', { quantity: current + 1 })
      })
      .then(() => setMessage(`Added ${product.title}`))
      .catch(fail)
  }

  const logout = () => { localStorage.removeItem('token'); setLoggedIn(false); go('shop') }
  const login = (token) => { localStorage.setItem('token', token); setLoggedIn(true); go('shop') }

  return (
    <>
      <header>
        <strong>EasyShop</strong>
        <nav>
          <button onClick={() => go('shop')}>Shop</button>
          {loggedIn ? (
            <>
              <button onClick={() => go('cart')}>Cart</button>
              <button onClick={() => go('orders')}>Orders</button>
              <button onClick={logout}>Log out</button>
            </>
          ) : (
            <button onClick={() => go('login')}>Log in</button>
          )}
        </nav>
      </header>
      <main>
        {message && <p role="status">{message}</p>}
        {page === 'shop' && <Shop add={add} fail={fail} />}
        {page === 'login' && <Login done={login} fail={fail} />}
        {page === 'cart' && loggedIn && <Cart fail={fail} ordered={() => go('orders')} />}
        {page === 'orders' && loggedIn && <Orders fail={fail} />}
      </main>
    </>
  )
}
