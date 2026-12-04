'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { SITE_CONFIGS, DEFAULT_SITE_CONFIG } from '@/lib/clients'

interface ChatMessage {
  role: 'user' | 'model'
  text: string
}

export default function AIReceptionist({ siteUrl }: { siteUrl?: string }) {
  const pathname = usePathname()
  const isEmbed = pathname?.startsWith('/embed')

  const activeSiteUrl =
    siteUrl || (typeof window !== 'undefined' ? window.location.origin : '')
  const normalizedUrl = activeSiteUrl.replace(/\/$/, '')
  const uiConfig = SITE_CONFIGS[normalizedUrl] || DEFAULT_SITE_CONFIG

  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [buttons, setButtons] = useState<string[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: uiConfig.welcomeMessage,
    },
  ])

  // Parent window (widget.js) ko resize signal bhejein
  useEffect(() => {
    if (typeof window !== 'undefined' && window.parent !== window) {
      window.parent.postMessage({ type: 'AGENCY_AI_RESIZE', isOpen }, '*')
    }
  }, [isOpen])

  // Bahar website par click hone par chatbox close karein
  useEffect(() => {
    function handleParentMessage(event: MessageEvent) {
      if (event.data && event.data.type === 'AGENCY_AI_CLOSE') {
        setIsOpen(false)
      }
    }
    window.addEventListener('message', handleParentMessage)
    return () => window.removeEventListener('message', handleParentMessage)
  }, [])

  // Website ke live quick buttons fetch karein
  useEffect(() => {
    if (!normalizedUrl || normalizedUrl.includes('localhost')) return

    let ignore = false
    fetch(`/api/widget-data?siteUrl=${encodeURIComponent(normalizedUrl)}`)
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
  }, [normalizedUrl])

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
        body: JSON.stringify({ messages: geminiContents, siteUrl: normalizedUrl }),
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
    <div
      className={
        isEmbed
          ? 'fixed bottom-0 right-0 z-50 w-full flex flex-col items-end'
          : 'fixed bottom-6 right-6 z-50 flex flex-col items-end'
      }
    >
      {isOpen && (
        <div
          className={
            isEmbed
              ? 'w-full h-[520px] rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col'
              : 'mb-4 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col'
          }
        >
          <div
            style={{ backgroundColor: uiConfig.primaryColor }}
            className="p-4 text-white font-bold flex items-center justify-between"
          >
            <div>
              <p className="text-sm">{uiConfig.headerTitle}</p>
              <p className="text-[11px] text-white/80 font-normal">{uiConfig.headerSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-white hover:opacity-75 font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="p-4 flex-grow h-80 overflow-y-auto space-y-3 text-sm">
            {messages.map((msg, i) => (
              <div
                key={i}
                style={msg.role === 'user' ? { backgroundColor: uiConfig.primaryColor } : undefined}
                className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                  msg.role === 'user' ? 'text-white ml-auto' : 'bg-slate-800 text-slate-200'
                }`}
              >
                {msg.text}
              </div>
            ))}

            {messages.length === 1 && !loading && buttons.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {buttons.map((btn) => (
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
              className="flex-grow px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: uiConfig.primaryColor }}
              className="px-4 py-2 text-white font-semibold rounded-lg text-sm cursor-pointer disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {(!isEmbed || !isOpen) && (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          style={{ backgroundColor: uiConfig.primaryColor }}
          className="ml-auto flex items-center gap-2 px-5 py-3.5 rounded-full text-white font-semibold shadow-lg transition cursor-pointer hover:opacity-90"
        >
          <span>{uiConfig.buttonText}</span>
        </button>
      )}
    </div>
  )
}
