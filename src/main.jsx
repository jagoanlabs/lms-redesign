import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ScrollProvider } from './context/ScrollContext'
import { CartProvider } from './context/CartContext'
import AppRoutes from './App'
import './index.css'
import { startAuthRefreshScheduler } from './utils/api/config/tokenRefresh'

// Perbarui access token JWT otomatis sebelum kedaluwarsa
startAuthRefreshScheduler()
const container = document.getElementById('root')
const root = createRoot(container)
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ScrollProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </ScrollProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
