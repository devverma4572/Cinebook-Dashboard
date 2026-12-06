
import React from 'react'
import ReactDOM from 'react-dom/client'

import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import { TheatreProvider } from  './contexts/TheatreContext'

import './index.css'

ReactDOM.createRoot(
  document.getElementById('root')!
).render(
  <React.StrictMode>
    <AuthProvider>
      <TheatreProvider>
        <App />
      </TheatreProvider>
    </AuthProvider>
  </React.StrictMode>
)
