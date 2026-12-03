'use client'

import { useState, useEffect } from 'react'

interface ChatMessage {
  role: 'user' | 'model'
  text: string
}

export default function AIReceptionist({ siteUrl }: { siteUrl?: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [buttons, setButtons] = useState<string[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Hi! 👋 Pick a service below or ask any question to get an instant estimate and book a call:',
    },
  ])

  const activeSiteUrl =
    siteUrl || (typeof window !== 'undefined' ? window.location.origin : '')

  // Website ke live quick buttons fetch karein
  useEffect(() => {
    if (!activeSiteUrl || activeSiteUrl.includes('localhost')) return

    let ignore = false
    fetch(`/api/widget-data?siteUrl=${encodeURIComponent(activeSiteUrl)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!ignore && Array.isArray(data.quickButtons) && data.quickButtons.length > 0) {
          setButtons(data.quickButtons)
        }
      })
      .catch(() => {})

    return () => {
      ignore = true
    }
  }, [activeSiteUrl])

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
        body: JSON.stringify({ messages: geminiContents, siteUrl: activeSiteUrl }),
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
          <div className="p-4 bg-indigo-600 text-white font-bold flex items-center justify-between">
            <div>
              <p className="text-sm">🤖 AI Advisor & Booking</p>
              <p className="text-[11px] text-indigo-200 font-normal">Instant Quote • Live Calendar Sync</p>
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

            {/* Dynamic Live Buttons (Sirf tab dikhenge jab live site se services extract hongi) */}
            {messages.length === 1 && !loading && buttons.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {buttons.map((btn) => (
                  <button
                    key={btn}
                    type="button"
                    onClick={() => sendText(`Tell me about ${btn}`)}
                    className="text-xs px-3 py-2 rounded-xl bg-slate-950 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-600 hover:text-white transition cursor-pointer"
                  >
                    {btn}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="bg-slate-800 text-slate-400 p-3 rounded-xl w-fit text-xs animate-pulse">
                Checking...
              </div>
            )}
          </div>

          <form onSubmit={handleFormSubmit} className="p-3 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question or book a call..."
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
        <span>💬 Get Instant Quote & Book Call</span>
      </button>
    </div>
  )
}
