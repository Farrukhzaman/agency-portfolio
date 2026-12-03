import { NextResponse } from 'next/server'
import { GoogleGenAI, Type, type FunctionDeclaration } from '@google/genai'
import { CLIENTS } from '@/lib/clients'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
const CAL_API_KEY = process.env.CAL_API_KEY!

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

export async function POST(req: Request) {
  try {
    const { messages, clientId = 'default' } = await req.json()
    const activeClient = CLIENTS[clientId] || CLIENTS.default
    const todayDate = new Date().toISOString().split('T')[0]

    const systemPrompt = `You are the AI Advisor & Scheduling Receptionist for "${activeClient.businessName}".
Today's Date: ${todayDate} | Timezone: ${activeClient.timeZone}

BUSINESS KNOWLEDGE BASE & PRICING:
${activeClient.knowledgeBase}

STRICT RULES:
1. DIRECT PRICE QUESTIONS: State the exact starting price from the knowledge base in your very first sentence, then ask 1 short scoping question.
2. ACCURATE ESTIMATES: Never invent random prices; always anchor quotes to the pricing above.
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

      // 1. Check Available Slots (Respects Working Hours, Off-Days & Conflicts)
      if (call && call.name === 'getAvailableSlots') {
        const { date } = call.args as { date: string }
        const startTime = `${date}T00:00:00.000Z`
        const endTime = `${date}T23:59:59.000Z`

        const calRes = await fetch(
          `https://cal.com{CAL_API_KEY}&eventTypeId=${activeClient.calEventTypeId}&startTime=${startTime}&endTime=${endTime}&timeZone=${encodeURIComponent(activeClient.timeZone)}`
        )
        const calData = await calRes.json()
        const slots: { time: string }[] = calData.slots?.[date] || []

        if (slots.length === 0) {
          return NextResponse.json({
            reply: `We don't have any open slots on ${date} (it may be an off-day or fully booked). Would you like me to check the next available working day?`,
          })
        }

        const readableTimes = slots
          .slice(0, 5)
          .map((s) =>
            new Date(s.time).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              timeZone: activeClient.timeZone,
            })
          )
          .join(', ')

        return NextResponse.json({
          reply: `Available times on ${date} (${activeClient.timeZone}): ${readableTimes}. Which slot works for you, and what is your Name & Email?`,
        })
      }

      // 2. Book Real Appointment (Sends Calendar Invite to Both Owner & Visitor)
      if (call && call.name === 'bookCalAppointment') {
        const args = call.args as {
          startTimeISO: string
          clientName: string
          clientEmail: string
          notes: string
        }

        const bookingRes = await fetch(`https://cal.com{CAL_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventTypeId: activeClient.calEventTypeId,
            start: args.startTimeISO,
            responses: {
              name: args.clientName,
              email: args.clientEmail,
              notes: args.notes,
            },
            timeZone: activeClient.timeZone,
            language: 'en',
            metadata: { source: `${activeClient.businessName} AI Widget` },
          }),
        })

        const bookingData = await bookingRes.json()

        if (!bookingRes.ok) {
          return NextResponse.json({
            reply: `That slot was just booked by someone else! Please pick another available time so I can lock it in for you.`,
          })
        }

        const formattedConfirmedTime = new Date(
          bookingData.startTime || args.startTimeISO
        ).toLocaleString('en-US', {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: activeClient.timeZone,
        })

        return NextResponse.json({
          reply: `✅ Confirmed, ${args.clientName}! Your meeting with ${activeClient.businessName} is scheduled for ${formattedConfirmedTime} (${activeClient.timeZone}). A calendar invite has been emailed to ${args.clientEmail}!`,
        })
      }
    }

    return NextResponse.json({
      reply: response.text || `How can ${activeClient.businessName} help you today?`,
    })
  } catch (error) {
    console.error('Receptionist Error:', error)
    return NextResponse.json({ error: 'Scheduling assistant is busy, please try again.' }, { status: 500 })
  }
}
