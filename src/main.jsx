import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { connectQueryClient, queryClient } from './lib/queryClient'
import { AuthProvider } from './context/AuthContext'
import { ScrollProvider } from './context/ScrollContext'
import { CartProvider } from './context/CartContext'
import AppRoutes from './App'
import './index.css'
import { startAuthRefreshScheduler } from './utils/api/config/tokenRefresh'

// Perbarui access token JWT otomatis sebelum kedaluwarsa
startAuthRefreshScheduler()
// Segarkan query setiap ada perubahan data, bersihkan cache saat sesi berakhir
connectQueryClient()
const container = document.getElementById('root')
const root = createRoot(container)
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ScrollProvider>
            <CartProvider>
              <AppRoutes />
            </CartProvider>
          </ScrollProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
)
