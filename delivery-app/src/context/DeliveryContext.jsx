import { createContext, useContext, useEffect, useState } from 'react'

const DeliveryContext = createContext(null)

const clientLocation = { lat: 40.4169, lng: -3.7032 }
const startLocation = { lat: 40.4128, lng: -3.7126 }

function nextPoint(current, target) {
  return {
    lat: current.lat + (target.lat - current.lat) * 0.22,
    lng: current.lng + (target.lng - current.lng) * 0.22,
  }
}

export function DeliveryProvider({ children }) {
  const [driverLocation, setDriverLocation] = useState(startLocation)

  useEffect(() => {
    const intervalId = setInterval(() => {
      setDriverLocation((current) => nextPoint(current, clientLocation))
    }, 5000)

    return () => clearInterval(intervalId)
  }, [])

  const routePath = [driverLocation, clientLocation]

  const value = { driverLocation, clientLocation, routePath }

  return <DeliveryContext.Provider value={value}>{children}</DeliveryContext.Provider>
}

export function useDelivery() {
  const context = useContext(DeliveryContext)
  if (!context) {
    throw new Error('useDelivery debe usarse dentro de DeliveryProvider.')
  }
  return context
}
