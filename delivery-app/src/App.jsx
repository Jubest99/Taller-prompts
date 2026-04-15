import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { GoogleMap, Marker, Polyline, useJsApiLoader } from '@react-google-maps/api'
import { AuthProvider, useAuth } from './context/AuthContext'
import { MenuProvider, useMenu } from './context/MenuContext'
import { CartProvider, useCart } from './context/CartContext'
import { DeliveryProvider, useDelivery } from './context/DeliveryContext'
import { PaymentProvider, usePayment } from './context/PaymentContext'
import { ChatProvider, useChat } from './context/ChatContext'
import './App.css'

const sections = [
  { id: 'usuarios', label: 'Usuarios' },
  { id: 'restaurantes', label: 'Restaurantes' },
  { id: 'pedidos', label: 'Pedidos' },
  { id: 'repartidores', label: 'Repartidores' },
  { id: 'pagos', label: 'Pagos' },
  { id: 'soporte', label: 'Soporte' },
]

function validateCardWithLuhn(value) {
  const digits = value.replace(/\s+/g, '')
  if (!/^\d{13,19}$/.test(digits)) {
    return false
  }

  let sum = 0
  let shouldDouble = false

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i])
    if (shouldDouble) {
      digit *= 2
      if (digit > 9) {
        digit -= 9
      }
    }
    sum += digit
    shouldDouble = !shouldDouble
  }

  return sum % 10 === 0
}

function validateExpiry(value) {
  if (!/^(0[1-9]|1[0-2])\/(\d{2})$/.test(value)) {
    return false
  }

  const [monthText, yearText] = value.split('/')
  const month = Number(monthText)
  const year = Number(`20${yearText}`)

  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()

  if (year < currentYear) {
    return false
  }
  if (year === currentYear && month < currentMonth) {
    return false
  }

  return true
}

function SectionCard({ title, subtitle, children }) {
  return (
    <section className="section-card">
      <header>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </header>
      {children}
    </section>
  )
}

function RegistrationForm() {
  const { register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState('')

  const onChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))

    setErrors((prev) => {
      const next = { ...prev }
      if (name === 'email') {
        if (!value) {
          next.email = 'El email es obligatorio.'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          next.email = 'Formato de email invalido.'
        } else {
          delete next.email
        }
      }

      if (name === 'password') {
        if (!value) {
          next.password = 'La contrasena es obligatoria.'
        } else if (value.length < 8) {
          next.password = 'Minimo 8 caracteres.'
        } else {
          delete next.password
        }
      }

      if (name === 'name') {
        if (!value.trim()) {
          next.name = 'El nombre es obligatorio.'
        } else {
          delete next.name
        }
      }

      return next
    })
  }

  const onSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}

    if (!form.name.trim()) {
      nextErrors.name = 'El nombre es obligatorio.'
    }
    if (!form.email) {
      nextErrors.email = 'El email es obligatorio.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Formato de email invalido.'
    }
    if (!form.password) {
      nextErrors.password = 'La contrasena es obligatoria.'
    } else if (form.password.length < 8) {
      nextErrors.password = 'Minimo 8 caracteres.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setFeedback('')
      return
    }

    const result = register(form)
    setFeedback(result.message)
    if (result.ok) {
      setForm({ name: '', email: '', password: '' })
      setErrors({})
    }
  }

  return (
    <div className="panel">
      <h3>Registro (useState + useContext)</h3>
      <form onSubmit={onSubmit} className="grid-form">
        <label>
          Nombre
          <input name="name" value={form.name} onChange={onChange} placeholder="Tu nombre" />
          {errors.name ? <small className="error">{errors.name}</small> : null}
        </label>

        <label>
          Email
          <input name="email" value={form.email} onChange={onChange} placeholder="correo@demo.com" />
          {errors.email ? <small className="error">{errors.email}</small> : null}
        </label>

        <label>
          Contrasena
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            placeholder="Minimo 8 caracteres"
          />
          {errors.password ? <small className="error">{errors.password}</small> : null}
        </label>

        <button type="submit">Crear cuenta</button>
      </form>
      {feedback ? <p className="feedback">{feedback}</p> : null}
    </div>
  )
}

function LoginForm() {
  const { login, loading, loggedUser, logout } = useAuth()
  const [status, setStatus] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: '', password: '' } })

  const submit = async (data) => {
    const result = await login(data)
    setStatus(result.message)
  }

  return (
    <div className="panel">
      <h3>Login (React Hook Form + Context API)</h3>
      <form onSubmit={handleSubmit(submit)} className="grid-form">
        <label>
          Email
          <input
            placeholder="ana@demo.com"
            {...register('email', {
              required: 'El email es obligatorio.',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Formato de email invalido.',
              },
            })}
          />
          {errors.email ? <small className="error">{errors.email.message}</small> : null}
        </label>

        <label>
          Contrasena
          <input
            type="password"
            placeholder="ClaveDemo123"
            {...register('password', {
              required: 'La contrasena es obligatoria.',
              minLength: {
                value: 8,
                message: 'Minimo 8 caracteres.',
              },
            })}
          />
          {errors.password ? <small className="error">{errors.password.message}</small> : null}
        </label>

        <button type="submit" disabled={loading}>
          {loading ? <span className="spinner" aria-label="cargando" /> : 'Iniciar sesion'}
        </button>
      </form>

      {status ? <p className="feedback">{status}</p> : null}

      {loggedUser ? (
        <div className="logged-state">
          <p>Sesion activa: {loggedUser.name}</p>
          <button type="button" onClick={logout}>
            Cerrar sesion
          </button>
        </div>
      ) : null}
    </div>
  )
}

function UsersSection() {
  return (
    <SectionCard
      title="1) Usuarios"
      subtitle="Registro con validacion dinamica y login con React Hook Form + fetch simulado."
    >
      <div className="two-columns">
        <RegistrationForm />
        <LoginForm />
      </div>
    </SectionCard>
  )
}

function RestaurantSection() {
  const { products, toggleAvailability } = useMenu()
  const { addItem } = useCart()

  return (
    <SectionCard
      title="2) Restaurantes"
      subtitle="Listado dinamico con map y Context API, con disponibilidad en tiempo real."
    >
      <p className="hint">El sistema cambia disponibilidad automaticamente cada 7 segundos.</p>
      <ul className="product-list">
        {products.map((product) => (
          <li key={product.id}>
            <div>
              <strong>{product.name}</strong>
              <span>${product.price.toFixed(2)}</span>
            </div>

            <div className="row-actions">
              <span className={product.available ? 'badge ok' : 'badge off'}>
                {product.available ? 'Disponible' : 'No disponible'}
              </span>
              <button type="button" onClick={() => toggleAvailability(product.id)}>
                Cambiar estado
              </button>
              <button
                type="button"
                disabled={!product.available}
                onClick={() => addItem(product)}
              >
                Agregar al carrito
              </button>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}

function CartTotal() {
  const { total } = useCart()
  return <p className="total">Total dinamico: ${total.toFixed(2)}</p>
}

function OrdersSection() {
  const { items, removeItem, updateQuantity } = useCart()

  return (
    <SectionCard
      title="3) Pedidos"
      subtitle="Carrito con useReducer: agregar, eliminar y actualizar cantidades."
    >
      {items.length === 0 ? (
        <p className="hint">Aun no hay productos en el carrito. Agrega desde Restaurantes.</p>
      ) : (
        <ul className="cart-list">
          {items.map((item) => (
            <li key={item.id}>
              <strong>{item.name}</strong>
              <span>${item.price.toFixed(2)}</span>
              <input
                type="number"
                min="0"
                value={item.quantity}
                onChange={(event) => updateQuantity(item.id, Number(event.target.value))}
              />
              <button type="button" onClick={() => removeItem(item.id)}>
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}

      <CartTotal />
    </SectionCard>
  )
}

function DeliverySection() {
  const { driverLocation, clientLocation, routePath } = useDelivery()
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  const { isLoaded } = useJsApiLoader({
    id: 'delivery-map-script',
    googleMapsApiKey: mapsApiKey,
  })

  const center = useMemo(
    () => ({
      lat: (driverLocation.lat + clientLocation.lat) / 2,
      lng: (driverLocation.lng + clientLocation.lng) / 2,
    }),
    [driverLocation, clientLocation],
  )

  return (
    <SectionCard
      title="4) Repartidores"
      subtitle="Provider con ubicacion en tiempo real (cada 5 segundos) y ruta con Polyline."
    >
      {!mapsApiKey ? (
        <div className="map-fallback">
          <p>
            Falta la variable VITE_GOOGLE_MAPS_API_KEY para mostrar Google Maps. La ubicacion
            sigue actualizandose en vivo.
          </p>
          <p>
            Repartidor: {driverLocation.lat.toFixed(5)}, {driverLocation.lng.toFixed(5)}
          </p>
          <p>
            Cliente: {clientLocation.lat.toFixed(5)}, {clientLocation.lng.toFixed(5)}
          </p>
        </div>
      ) : null}

      {mapsApiKey && isLoaded ? (
        <GoogleMap mapContainerClassName="map" center={center} zoom={14}>
          <Marker position={driverLocation} label="R" />
          <Marker position={clientLocation} label="C" />
          <Polyline
            path={routePath}
            options={{ strokeColor: '#0f766e', strokeOpacity: 0.9, strokeWeight: 5 }}
          />
        </GoogleMap>
      ) : null}
    </SectionCard>
  )
}

function PaymentSection() {
  const { savePayment, paymentData } = usePayment()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      cardNumber: '',
      expiry: '',
      cvv: '',
      cardholder: '',
    },
  })

  const submit = (data) => {
    savePayment(data)
    reset()
  }

  return (
    <SectionCard
      title="5) Pagos"
      subtitle="Formulario de tarjeta con React Hook Form, Luhn, expiracion y CVV."
    >
      <form className="grid-form" onSubmit={handleSubmit(submit)}>
        <label>
          Titular
          <input
            placeholder="Nombre del titular"
            {...register('cardholder', { required: 'El titular es obligatorio.' })}
          />
          {errors.cardholder ? <small className="error">{errors.cardholder.message}</small> : null}
        </label>

        <label>
          Numero de tarjeta
          <input
            placeholder="4111111111111111"
            {...register('cardNumber', {
              required: 'El numero de tarjeta es obligatorio.',
              validate: (value) =>
                validateCardWithLuhn(value) || 'Numero de tarjeta invalido (Luhn).',
            })}
          />
          {errors.cardNumber ? <small className="error">{errors.cardNumber.message}</small> : null}
        </label>

        <label>
          Fecha de expiracion (MM/YY)
          <input
            placeholder="12/29"
            {...register('expiry', {
              required: 'La fecha de expiracion es obligatoria.',
              validate: (value) => validateExpiry(value) || 'Fecha de expiracion invalida.',
            })}
          />
          {errors.expiry ? <small className="error">{errors.expiry.message}</small> : null}
        </label>

        <label>
          CVV
          <input
            placeholder="123"
            {...register('cvv', {
              required: 'El CVV es obligatorio.',
              pattern: {
                value: /^\d{3,4}$/,
                message: 'El CVV debe tener 3 o 4 digitos.',
              },
            })}
          />
          {errors.cvv ? <small className="error">{errors.cvv.message}</small> : null}
        </label>

        <button type="submit">Procesar pago</button>
      </form>

      {paymentData ? (
        <p className="feedback">
          Pago validado para {paymentData.cardholder}. Tarjeta terminada en{' '}
          {paymentData.cardNumber.slice(-4)}.
        </p>
      ) : null}
    </SectionCard>
  )
}

function SupportSection() {
  const { messages, sendMessage } = useChat()
  const [text, setText] = useState('')
  const boxRef = useRef(null)

  useEffect(() => {
    if (boxRef.current) {
      boxRef.current.scrollTop = boxRef.current.scrollHeight
    }
  }, [messages])

  const submit = (event) => {
    event.preventDefault()
    const clean = text.trim()
    if (!clean) {
      return
    }
    sendMessage(clean)
    setText('')
  }

  return (
    <SectionCard
      title="6) Soporte"
      subtitle="Chat con useState + useEffect, mensajes por Context y respuesta automatica con setTimeout."
    >
      <div className="chat-box" ref={boxRef}>
        {messages.map((message) => (
          <article key={message.id} className={`bubble ${message.author}`}>
            <span>{message.author === 'user' ? 'Tu' : 'Bot'}</span>
            <p>{message.text}</p>
          </article>
        ))}
      </div>

      <form onSubmit={submit} className="chat-form">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Escribe tu consulta..."
        />
        <button type="submit">Enviar</button>
      </form>
    </SectionCard>
  )
}

function Shell() {
  const [active, setActive] = useState('usuarios')

  return (
    <div className="layout">
      <header className="hero">
        <h1>Food Delivery Control Center</h1>
        <p>
          Implementacion completa de prompts en React: Auth, Menu, Carrito, Reparto,
          Pagos y Soporte.
        </p>
      </header>

      <nav className="tabs">
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            className={active === section.id ? 'active' : ''}
            onClick={() => {
              setActive(section.id)
              document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            {section.label}
          </button>
        ))}
      </nav>

      <main>
        <div id="usuarios">
          <UsersSection />
        </div>
        <div id="restaurantes">
          <RestaurantSection />
        </div>
        <div id="pedidos">
          <OrdersSection />
        </div>
        <div id="repartidores">
          <DeliverySection />
        </div>
        <div id="pagos">
          <PaymentSection />
        </div>
        <div id="soporte">
          <SupportSection />
        </div>
      </main>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <MenuProvider>
        <CartProvider>
          <DeliveryProvider>
            <PaymentProvider>
              <ChatProvider>
                <Shell />
              </ChatProvider>
            </PaymentProvider>
          </DeliveryProvider>
        </CartProvider>
      </MenuProvider>
    </AuthProvider>
  )
}

export default App
