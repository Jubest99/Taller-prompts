import { createContext, useContext, useState } from 'react'

const PaymentContext = createContext(null)

export function PaymentProvider({ children }) {
  const [paymentData, setPaymentData] = useState(null)

  const savePayment = (data) => {
    setPaymentData(data)
  }

  const value = { paymentData, savePayment }

  return <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
}

export function usePayment() {
  const context = useContext(PaymentContext)
  if (!context) {
    throw new Error('usePayment debe usarse dentro de PaymentProvider.')
  }
  return context
}
