import { useEffect } from 'react'
import { Routes, Route, useLocation, Link } from 'react-router-dom'
import { AppProvider } from './context'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { WalletModal, CheckoutModal } from './components/Modals'
import Toasts from './components/Toasts'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Item from './pages/Item'
import Collection from './pages/Collection'
import Mint from './pages/Mint'
import Rankings from './pages/Rankings'
import Profile from './pages/Profile'
import Create from './pages/Create'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function NotFound() {
  return (
    <section className="container notfound">
      <span className="eyebrow">404</span>
      <h1 className="display">This piece got burned.</h1>
      <p className="muted">The page you’re looking for doesn’t exist — or was never minted.</p>
      <Link to="/" className="btn btn-primary">Back home</Link>
    </section>
  )
}

export default function App() {
  const { pathname } = useLocation()
  return (
    <AppProvider>
      <ScrollTop />
      <Navbar />
      <main key={pathname} className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/item/:id" element={<Item />} />
          <Route path="/collection/:id" element={<Collection />} />
          <Route path="/mint" element={<Mint />} />
          <Route path="/rankings" element={<Rankings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/creator/:id" element={<Profile />} />
          <Route path="/create" element={<Create />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <WalletModal />
      <CheckoutModal />
      <Toasts />
    </AppProvider>
  )
}
