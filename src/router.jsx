import { Suspense, lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import RootLayout from './components/RootLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import Loader from './components/Loader.jsx'

// Lazy load heavy pages for code splitting
const ScanPage = lazy(() => import('./pages/ScanPage.jsx'))
const ResultPage = lazy(() => import('./pages/ResultPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))

// Loading fallback component
const PageLoader = () => <Loader />

/**
 * Application router
 * / → Home
 * /scan → Camera / drag-drop (lazy loaded)
 * /result → Medicine result display (lazy loaded)
 */
const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true,      element: <HomePage />   },
      { 
        path: 'scan',     
        element: (
          <Suspense fallback={<PageLoader />}>
            <ScanPage />
          </Suspense>
        )
      },
      { 
        path: 'result',   
        element: (
          <Suspense fallback={<PageLoader />}>
            <ResultPage />
          </Suspense>
        )
      },
      { 
        path: '*',        
        element: (
          <Suspense fallback={<PageLoader />}>
            <NotFoundPage />
          </Suspense>
        )
      },
    ],
  },
])

export default router
