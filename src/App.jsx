import { RouterProvider } from 'react-router-dom'
import { ScanProvider } from './context/ScanContext.jsx'
import router from './router.jsx'

/**
 * App — root component.
 * Wraps the entire app in ScanProvider (global state)
 * and RouterProvider (navigation).
 */
export default function App() {
  return (
    <ScanProvider>
      <RouterProvider router={router} />
    </ScanProvider>
  )
}
