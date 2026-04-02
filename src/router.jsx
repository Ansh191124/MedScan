import { createBrowserRouter } from 'react-router-dom'
import RootLayout from './components/RootLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import ScanPage from './pages/ScanPage.jsx'
import ResultPage from './pages/ResultPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

/**
 * Application router
 * / → Home
 * /scan → Camera / drag-drop
 * /result → Medicine result display
 */
const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true,      element: <HomePage />   },
      { path: 'scan',     element: <ScanPage />   },
      { path: 'result',   element: <ResultPage /> },
      { path: '*',        element: <NotFoundPage /> },
    ],
  },
])

export default router
