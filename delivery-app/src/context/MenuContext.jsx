import { createContext, useContext, useEffect, useState } from 'react'

const MenuContext = createContext(null)

const baseProducts = [
  { id: 1, name: 'Hamburguesa doble', price: 11.9, available: true },
  { id: 2, name: 'Pizza margarita', price: 13.5, available: true },
  { id: 3, name: 'Tacos al pastor', price: 9.3, available: false },
  { id: 4, name: 'Ensalada tropical', price: 7.8, available: true },
]

export function MenuProvider({ children }) {
  const [products, setProducts] = useState(baseProducts)

  useEffect(() => {
    const intervalId = setInterval(() => {
      setProducts((prevProducts) => {
        const index = Math.floor(Math.random() * prevProducts.length)
        return prevProducts.map((product, currentIndex) => {
          if (currentIndex === index) {
            return {
              ...product,
              available: !product.available,
            }
          }
          return product
        })
      })
    }, 7000)

    return () => clearInterval(intervalId)
  }, [])

  const toggleAvailability = (id) => {
    setProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === id
          ? {
              ...product,
              available: !product.available,
            }
          : product,
      ),
    )
  }

  const value = { products, toggleAvailability }

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>
}

export function useMenu() {
  const context = useContext(MenuContext)
  if (!context) {
    throw new Error('useMenu debe usarse dentro de MenuProvider.')
  }
  return context
}
