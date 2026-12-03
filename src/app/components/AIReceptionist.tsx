'use client'

import { useState } from 'react'
import { CLIENTS } from '@/lib/clients'

interface ChatMessage {
  role: 'user' | 'model'
  text: string
}

export default function AIReceptionist({ clientId = 'default' }: { clientId?: string }) {
  const config = CLIENTS[clientId] || CLIENTS.default

  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: config.welcomeMessage,
    },
  ])

  async function sendText(textToSend: string) {
    if (!textToSend.trim() || loading) return

    const updatedMessages: ChatMessage[] = [...messages, { role: 'user', text: textToSend }]
    setMessages(updatedMessages)
    setLoading(true)

    try {
      const geminiContents = updatedMessages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }))

      const res = await fetch('/api/receptionist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: geminiContents, clientId: config.id }),
      })

      const data = await res.json()
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: data.reply || data.error || 'Something went wrong.' },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'model', text: 'Network error. Please try again.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return
    const text = input.trim()
    setInput('')
    sendText(text)
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div className="mb-4 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
          <div
            style={{ backgroundColor: config.primaryColor }}
            className="p-4 text-white font-bold flex items-center justify-between"
          >
            <div>
              <p className="text-sm">🤖 {config.businessName} Assistant</p>
              <p className="text-[11px] text-white/80 font-normal">Instant Quote • Live Calendar Sync</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-white hover:opacity-75 font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="p-4 h-80 overflow-y-auto space-y-3 text-sm">
            {messages.map((msg, i) => (
              <div
                key={i}
                style={msg.role === 'user' ? { backgroundColor: config.primaryColor } : undefined}
                className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                  msg.role === 'user' ? 'text-white ml-auto' : 'bg-slate-800 text-slate-200'
                }`}
              >
                {msg.text}
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-2 pt-1">
                {config.quickButtons.map((btn) => (
                  <button
                    key={btn}
                    type="button"
                    onClick={() => sendText(`Tell me about ${btn}`)}
                    className="text-xs px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 hover:border-white transition cursor-pointer"
                  >
                    {btn}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="bg-slate-800 text-slate-400 p-3 rounded-xl w-fit text-xs animate-pulse">
                Checking availability...
              </div>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="p-3 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question or book a slot..."
              className="flex-grow px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: config.primaryColor }}
              className="px-4 py-2 text-white font-semibold rounded-lg text-sm cursor-pointer disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{ backgroundColor: config.primaryColor }}
        className="ml-auto flex items-center gap-2 px-5 py-3.5 rounded-full text-white font-semibold shadow-lg transition cursor-pointer hover:opacity-90"
      >
        <span>💬 Chat with {config.businessName}</span>
      </button>
    </div>
  )
}
