import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const seedUsers = [
  {
    id: 1,
    name: 'Ana Torres',
    email: 'ana@demo.com',
    password: 'ClaveDemo123',
  },
]

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(seedUsers)
  const [loggedUser, setLoggedUser] = useState(null)
  const [loading, setLoading] = useState(false)

  const register = ({ name, email, password }) => {
    const alreadyExists = users.some((user) => user.email.toLowerCase() === email.toLowerCase())
    if (alreadyExists) {
      return {
        ok: false,
        message: 'Este email ya esta registrado.',
      }
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
    }

    setUsers((prev) => [...prev, newUser])

    return {
      ok: true,
      message: 'Registro completado correctamente.',
    }
  }

  const login = async ({ email, password }) => {
    setLoading(true)

    try {
      await wait(900)
      const response = await fetch(`https://jsonplaceholder.typicode.com/users?email=${encodeURIComponent(email)}`)
      if (!response.ok) {
        throw new Error('No se pudo contactar el servicio REST.')
      }

      const localUser = users.find(
        (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password,
      )

      if (!localUser) {
        return {
          ok: false,
          message: 'Credenciales invalidas.',
        }
      }

      setLoggedUser(localUser)
      return {
        ok: true,
        message: 'Sesion iniciada.',
      }
    } catch {
      return {
        ok: false,
        message: 'Error de red. Intenta nuevamente.',
      }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setLoggedUser(null)
  }

  const value = { users, loggedUser, loading, register, login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider.')
  }
  return context
}
