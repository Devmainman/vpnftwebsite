import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './shared/auth'
import { ToastProvider } from './shared/toast'
import { Spinner } from './shared/ui'

// Public landing page
import Landing from './landing/Landing'
// Login / sign-up
import Login from './auth/Login'
import Signup from './auth/Signup'
// Signed-in dashboard
import DashboardLayout from './dashboard/DashboardLayout'
import Overview from './dashboard/pages/Overview'
import Explore from './dashboard/pages/Explore'
import Item from './dashboard/pages/Item'
import CollectionPage from './dashboard/pages/CollectionPage'
import CreatorPage from './dashboard/pages/CreatorPage'
import Rankings from './dashboard/pages/Rankings'
import Drops from './dashboard/pages/Drops'
import MyCollection from './dashboard/pages/MyCollection'
import Create from './dashboard/pages/Create'
import Activity from './dashboard/pages/Activity'
import Watchlist from './dashboard/pages/Watchlist'
import Settings from './dashboard/pages/Settings'
import Wallet from './dashboard/pages/Wallet'
import Deposit from './dashboard/pages/Deposit'
import Withdraw from './dashboard/pages/Withdraw'
import Admin from './dashboard/pages/Admin'

/** Dashboard routes need a logged-in user; otherwise go to /auth and come back afterwards. */
function RequireAuth({ children }) {
  const { user, ready } = useAuth()
  const { pathname, search } = useLocation()
  if (!ready) return <Spinner label="Checking your session" />
  if (!user) return <Navigate to={`/auth?next=${encodeURIComponent(pathname + search)}`} replace />
  return children
}

/** Admin pages: non-admins are sent back to the dashboard (the API enforces this too). */
function RequireAdmin({ children }) {
  const { user } = useAuth()
  return user?.role === 'admin' ? children : <Navigate to="/dashboard" replace />
}

function NotFound() {
  return (
    <section className="container notfound">
      <span className="eyebrow">404</span>
      <h1 className="display">This page got burned.</h1>
      <p className="muted">The page you’re looking for doesn’t exist.</p>
      <Link to="/" className="btn btn-primary">Back home</Link>
    </section>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/dashboard" element={<RequireAuth><DashboardLayout /></RequireAuth>}>
            <Route index element={<Overview />} />
            <Route path="explore" element={<Explore />} />
            <Route path="rankings" element={<Rankings />} />
            <Route path="drops" element={<Drops />} />
            <Route path="item/:id" element={<Item />} />
            <Route path="collections/:slug" element={<CollectionPage />} />
            <Route path="creators/:id" element={<CreatorPage />} />
            <Route path="collection" element={<MyCollection />} />
            <Route path="create" element={<Create />} />
            <Route path="activity" element={<Activity />} />
            <Route path="watchlist" element={<Watchlist />} />
            <Route path="settings" element={<Settings />} />
            <Route path="wallet" element={<Wallet />} />
            <Route path="deposit" element={<Deposit />} />
            <Route path="withdraw" element={<Withdraw />} />
            <Route path="admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>

          {/* Old public marketplace addresses now live inside the dashboard */}
          <Route path="/login" element={<Navigate to="/auth" replace />} />
          <Route path="/explore" element={<Navigate to="/dashboard/explore" replace />} />
          <Route path="/rankings" element={<Navigate to="/dashboard/rankings" replace />} />
          <Route path="/mint" element={<Navigate to="/dashboard/drops" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  )
}
