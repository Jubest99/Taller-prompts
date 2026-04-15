import { createContext, useContext, useState } from 'react'

const ChatContext = createContext(null)

const greeting = {
  id: 1,
  author: 'bot',
  text: 'Hola, soy tu asistente. Describe tu problema y te ayudo.',
}

export function ChatProvider({ children }) {
  const [messages, setMessages] = useState([greeting])

  const sendMessage = (text) => {
    const clientMessage = {
      id: Date.now(),
      author: 'user',
      text,
    }

    setMessages((prev) => [...prev, clientMessage])

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          author: 'bot',
          text: 'Recibido. Un agente revisara tu solicitud en breve.',
        },
      ])
    }, 1200)
  }

  const value = { messages, sendMessage }

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat() {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat debe usarse dentro de ChatProvider.')
  }
  return context
}
