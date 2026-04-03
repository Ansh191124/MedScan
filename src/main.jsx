import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'
import './i18n/config.js'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      gutter={8}
      toastOptions={{
        duration: 4000,
        style: {
          background: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid rgba(45, 212, 191, 0.2)',
          color: '#e2e8f0',
          fontFamily: '"DM Sans", sans-serif',
          fontSize: '14px',
          borderRadius: '12px',
          backdropFilter: 'blur(16px)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        },
        success: {
          iconTheme: { primary: '#2dd4bf', secondary: '#0a0f1e' },
        },
        error: {
          iconTheme: { primary: '#f87171', secondary: '#0a0f1e' },
        },
      }}
    />
  </React.StrictMode>,
)
