import React, { createContext, useContext } from 'react'

// Cart context
const CartContext = createContext()


// Cart provider component - DISABLED
export const CartProvider = ({ children }) => {
  // Cart functionality is disabled
  const state = {
    items: [],
    loading: false,
    error: null
  }

  // Disabled functions
  const loadCartItems = () => {}
  const refreshCart = () => {}
  const checkAuthentication = () => false
  const addItemToCart = () => ({ success: false, message: 'Cart is disabled' })
  const addMultipleItemsToCart = () => ({ success: false, message: 'Cart is disabled' })
  const removeItemFromCart = () => ({ success: false, message: 'Cart is disabled' })
  const clearCartItems = () => ({ success: false, message: 'Cart is disabled' })
  const isInCart = () => false
  const areInCart = () => []
  const getAlreadyInCart = () => []
  const getNotInCart = () => []
  const getCartTotal = () => 0
  const getCartCount = () => 0


  const value = {
    ...state,
    loadCartItems,
    refreshCart,
    checkAuthentication,
    addItemToCart,
    addMultipleItemsToCart,
    removeItemFromCart,
    clearCartItems,
    isInCart,
    areInCart,
    getAlreadyInCart,
    getNotInCart,
    getCartTotal,
    getCartCount
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

// Custom hook to use cart context
// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}


export default CartContext
