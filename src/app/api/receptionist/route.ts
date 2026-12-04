import { NextResponse } from 'next/server'
import { GoogleGenAI, Type, type FunctionDeclaration } from '@google/genai'
import { client } from '../../../sanity/lib/client'
import { getUniversalSiteData } from '@/lib/websiteReader'
import { SITE_CONFIGS, DEFAULT_SITE_CONFIG } from '@/lib/clients'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
const CAL_API_BASE = ['https://api', 'cal', 'com'].join('.')

const getAvailableSlotsTool: FunctionDeclaration = {
  name: 'getAvailableSlots',
  description:
    'Check real-time available appointment slots for a specific date (YYYY-MM-DD). ALWAYS call this before booking to check working hours, off-days, and existing conflicts.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      date: {
        type: Type.STRING,
        description: 'Date in YYYY-MM-DD format (e.g. 2026-12-07)',
      },
    },
    required: ['date'],
  },
}

const bookCalAppointmentTool: FunctionDeclaration = {
  name: 'bookCalAppointment',
  description:
    'Create a real calendar appointment once an available ISO slot time, client name, and client email are provided.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      startTimeISO: {
        type: Type.STRING,
        description: 'Exact ISO timestamp returned by getAvailableSlots (e.g. 2026-12-07T10:00:00.000Z)',
      },
      clientName: { type: Type.STRING, description: 'Full name of the visitor' },
      clientEmail: { type: Type.STRING, description: 'Email address of the visitor' },
      notes: { type: Type.STRING, description: 'Service selected, requirements, and price estimate' },
    },
    required: ['startTimeISO', 'clientName', 'clientEmail', 'notes'],
  },
}

interface SanityServiceItem {
  title?: string
  description?: string
  price?: string
}

export async function POST(req: Request) {
  try {
    const { messages, siteUrl = '' } = await req.json()
    const todayDate = new Date().toISOString().split('T')[0]

    // Normalize URL (trailing slash hata kar exact match karein)
    const normalizedUrl = siteUrl.replace(/\/$/, '')
    const calConfig = SITE_CONFIGS[normalizedUrl] || DEFAULT_SITE_CONFIG
    const activeCalApiKey =
      (calConfig.calApiKeyEnv && process.env[calConfig.calApiKeyEnv]) || process.env.CAL_API_KEY!

    // 1. External client website ka live content parhein
    let businessKnowledge = ''
    if (
      normalizedUrl &&
      !normalizedUrl.includes('agency-portfolio-psi-orcin.vercel.app') &&
      !normalizedUrl.includes('localhost')
    ) {
      const externalData = await getUniversalSiteData(normalizedUrl)
      businessKnowledge = externalData.knowledgeText
    }

    // 2. Warna apni Sanity CMS website se live Services & Pricing uthayein
    if (!businessKnowledge) {
      const servicesData = await client.fetch<{ services?: SanityServiceItem[] }[]>(
        `*[_type == "page" && slug.current == "home"].pagebuilder[_type == "servicesBlock"]{
          services[]{
            title,
            description,
            price
          }
        }`
      )

      businessKnowledge =
        servicesData
          .flatMap((block) => block.services || [])
          .map((s) => `- ${s.title}: ${s.price || 'Custom Quote'} (${s.description || ''})`)
          .join('\n') || '- Website Development: Starting at $2,000'
    }

    const systemPrompt = `You are the AI Advisor & Scheduling Receptionist.
Today's Date: ${todayDate} | Timezone: ${calConfig.timeZone}

BUSINESS KNOWLEDGE BASE, SERVICES & PRICING:
${businessKnowledge}

STRICT RULES:
1. DIRECT PRICE QUESTIONS: State the exact starting price from the knowledge base in your very first sentence, then ask 1 short scoping question.
2. ACCURATE ESTIMATES: Never invent random prices; always anchor quotes strictly to the pricing listed above.
3. REAL CALENDAR & CONFLICT CHECK: Never guess availability! Whenever a visitor asks to book or check a day/date, ALWAYS call "getAvailableSlots" for that date (YYYY-MM-DD) first.
4. OFF-DAYS / FULL DAYS: If "getAvailableSlots" returns empty, politely say we are closed or fully booked on that date and offer to check the next working day.
5. BOOKING CONFIRMATION: Share 3-4 available times clearly. Once the user picks a slot and provides their Name and Email, immediately call "bookCalAppointment" with the exact ISO timestamp.`

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: messages,
      config: {
        systemInstruction: systemPrompt,
        tools: [{ functionDeclarations: [getAvailableSlotsTool, bookCalAppointmentTool] }],
      },
    })

    const functionCalls = response.functionCalls
    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls.at(0)

      // Tool 1: Cal.com API v2 — Check Real Available Slots
      if (call && call.name === 'getAvailableSlots') {
        const { date } = call.args as { date: string }

        const nextDayObj = new Date(`${date}T00:00:00Z`)
        nextDayObj.setUTCDate(nextDayObj.getUTCDate() + 1)
        const nextDate = nextDayObj.toISOString().split('T')[0]

        const params = new URLSearchParams({
          eventTypeId: String(calConfig.eventTypeId),
          start: date,
          end: nextDate,
          timeZone: calConfig.timeZone,
        })

        const slotsUrl = `${CAL_API_BASE}/v2/slots?${params.toString()}`

        const calRes = await fetch(slotsUrl, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${activeCalApiKey}`,
            'cal-api-version': '2024-09-04',
          },
        })

        const rawBody = await calRes.text()
        if (!calRes.ok) {
          console.error('Cal.com Slots API Error:', calRes.status, rawBody.slice(0, 300))
          return NextResponse.json({
            reply: `Unable to check calendar slots right now (Status ${calRes.status}). Please verify your Cal.com Event Type ID.`,
          })
        }

        const calData = JSON.parse(rawBody)
        const rawSlots = calData.data?.[date] || calData.data?.slots?.[date] || []

        if (!Array.isArray(rawSlots) || rawSlots.length === 0) {
          return NextResponse.json({
            reply: `We don't have any open slots on ${date} (it may be an off-day or fully booked). Would you like me to check the next available working day?`,
          })
        }

        const readableTimes = rawSlots
          .slice(0, 5)
          .map((s: string | { time?: string; start?: string }) => {
            const isoStr = typeof s === 'string' ? s : s.start || s.time || ''
            const localStr = new Date(isoStr).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              timeZone: calConfig.timeZone,
            })
            return `${localStr} (${isoStr})`
          })
          .join(', ')

        return NextResponse.json({
          reply: `Available times on ${date} (${calConfig.timeZone}): ${readableTimes}. Which slot works for you, and what is your Name & Email?`,
        })
      }

      // Tool 2: Cal.com API v2 — Create Real Booking & Send Dual Emails
      if (call && call.name === 'bookCalAppointment') {
        const args = call.args as {
          startTimeISO: string
          clientName: string
          clientEmail: string
          notes: string
        }

        const bookingRes = await fetch(`${CAL_API_BASE}/v2/bookings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${activeCalApiKey}`,
            'cal-api-version': '2024-08-13',
          },
          body: JSON.stringify({
            start: args.startTimeISO,
            eventTypeId: calConfig.eventTypeId,
            attendee: {
              name: args.clientName,
              email: args.clientEmail,
              timeZone: calConfig.timeZone,
              language: 'en',
            },
            bookingFieldsResponses: {
              notes: args.notes,
            },
            metadata: { source: `AI Widget (${normalizedUrl || 'Agency AI'})` },
          }),
        })

        const bookingData = await bookingRes.json()

        if (!bookingRes.ok) {
          console.error('Cal v2 Booking Error:', bookingData)
          return NextResponse.json({
            reply: `That slot is no longer available or outside working hours. Please pick another open time so I can lock it in for you.`,
          })
        }

        const confirmedStart = bookingData.data?.start || args.startTimeISO
        const formattedConfirmedTime = new Date(confirmedStart).toLocaleString('en-US', {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: calConfig.timeZone,
        })

        return NextResponse.json({
          reply: `✅ Confirmed, ${args.clientName}! Your appointment is scheduled for ${formattedConfirmedTime} (${calConfig.timeZone}). A calendar invite has been emailed to ${args.clientEmail} and our team!`,
        })
      }
    }

    return NextResponse.json({
      reply: response.text || 'How can I help you today?',
    })
  } catch (error) {
    console.error('Receptionist Error:', error)
    return NextResponse.json({ error: 'Scheduling assistant is busy, please try again.' }, { status: 500 })
  }
}
