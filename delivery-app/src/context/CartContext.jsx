import { createContext, useContext, useReducer } from 'react'

const CartContext = createContext(null)

const initialState = {
  items: [],
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const item = action.payload
      const existing = state.items.find((cartItem) => cartItem.id === item.id)
      if (existing) {
        return {
          ...state,
          items: state.items.map((cartItem) =>
            cartItem.id === item.id
              ? {
                  ...cartItem,
                  quantity: cartItem.quantity + 1,
                }
              : cartItem,
          ),
        }
      }

      return {
        ...state,
        items: [...state.items, { ...item, quantity: 1 }],
      }
    }

    case 'REMOVE_ITEM': {
      const id = action.payload
      return {
        ...state,
        items: state.items.filter((item) => item.id !== id),
      }
    }

    case 'UPDATE_QUANTITY': {
      const { id, quantity } = action.payload
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.id !== id),
        }
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.id === id
            ? {
                ...item,
                quantity,
              }
            : item,
        ),
      }
    }

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  const addItem = (item) => dispatch({ type: 'ADD_ITEM', payload: item })
  const removeItem = (id) => dispatch({ type: 'REMOVE_ITEM', payload: id })
  const updateQuantity = (id, quantity) =>
    dispatch({
      type: 'UPDATE_QUANTITY',
      payload: { id, quantity },
    })

  const total = state.items.reduce((acc, item) => acc + item.price * item.quantity, 0)

  const value = { items: state.items, addItem, removeItem, updateQuantity, total }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart debe usarse dentro de CartProvider.')
  }
  return context
}
