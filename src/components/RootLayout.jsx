import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './Navbar.jsx'

/**
 * RootLayout — wraps all pages with Navbar + background.
 * Also scrolls to top on route change.
 */
export default function RootLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className="min-h-dvh bg-white scan-grid noise relative">
      {/* Ambient orbs */}
      <div
        aria-hidden="true"
        className="fixed top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full
                   bg-teal-900/20 blur-[120px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full
                   bg-teal-800/10 blur-[100px] pointer-events-none"
      />

      <Navbar />

      {/* Page content */}
      <main className="relative z-10 pt-16">
        <div className="page-enter" key={pathname}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
