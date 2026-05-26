import React from 'react'
import ReactDOM from 'react-dom/client'

// Polyfill global for sockjs-client
if (typeof global === 'undefined') {
  window.global = window;
}

import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster 
        position="top-right"
        toastOptions={{
          className: 'glass-card text-white border-white/10',
          style: {
            background: 'rgba(17, 24, 39, 0.8)',
            backdropFilter: 'blur(12px)',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
)
