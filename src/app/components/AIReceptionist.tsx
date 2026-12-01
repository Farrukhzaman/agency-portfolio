'use client'

import { useState } from 'react'

interface ChatMessage {
  role: 'user' | 'model'
  text: string
}

export default function AIReceptionist() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Hi! 👋 I am Agency AI’s Receptionist. Ask me about our services/pricing, or book a free 15-min consultation call right here!',
    },
  ])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userText = input.trim()
    setInput('')
    const updatedMessages: ChatMessage[] = [...messages, { role: 'user', text: userText }]
    setMessages(updatedMessages)
    setLoading(true)

    try {
      // Gemini format mein conversation history bhejein
      const geminiContents = updatedMessages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }))

      const res = await fetch('/api/receptionist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: geminiContents }),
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

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div className="mb-4 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
          <div className="p-4 bg-indigo-600 text-white font-bold flex items-center justify-between">
            <div>
              <p className="text-sm">🤖 AI Receptionist & Booking</p>
              <p className="text-[11px] text-indigo-200 font-normal">Online • Instant Call Scheduling</p>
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
                className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white ml-auto'
                    : 'bg-slate-800 text-slate-200'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="bg-slate-800 text-slate-400 p-3 rounded-xl w-fit text-xs animate-pulse">
                Typing...
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask pricing or 'Book a call'..."
              className="flex-grow px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-sm cursor-pointer disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="ml-auto flex items-center gap-2 px-5 py-3.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 transition cursor-pointer"
      >
        <span>📅 Book via AI Receptionist</span>
      </button>
    </div>
  )
}
