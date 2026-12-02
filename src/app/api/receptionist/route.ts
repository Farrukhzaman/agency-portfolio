import { NextResponse } from 'next/server'
import { GoogleGenAI, Type, type FunctionDeclaration } from '@google/genai'
import { Resend } from 'resend'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
const resend = new Resend(process.env.RESEND_API_KEY)

const bookConsultationTool: FunctionDeclaration = {
  name: 'bookConsultation',
  description:
    'Book a discovery call once the user has discussed their project requirements, received an estimate, and provided their name, email, and preferred date/time.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      clientName: { type: Type.STRING, description: 'Full name of the client' },
      clientEmail: { type: Type.STRING, description: 'Email address of the client' },
      serviceSelected: { type: Type.STRING, description: 'Service chosen (Web Design, Marketing/Ads, Shopify, AI Agent)' },
      requirementsSummary: { type: Type.STRING, description: 'Short summary of client project requirements gathered in chat' },
      estimatedQuote: { type: Type.STRING, description: 'The price and timeline estimate given to the client' },
      preferredTime: { type: Type.STRING, description: 'Preferred day and time for the call' },
    },
    required: ['clientName', 'clientEmail', 'serviceSelected', 'requirementsSummary', 'estimatedQuote', 'preferredTime'],
  },
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    const systemPrompt = `You are an expert Agency Solutions Advisor & Booking Assistant for "Agency AI".

AGENCY RATE CARD (Use this to calculate estimates):
1. Web Design & Next.js/WordPress Development:
   - Landing Page: $300 - $500 (3-5 days)
   - Multi-page Website + CMS (Sanity/WordPress): $700 - $1,500 (1-2 weeks)
2. Shopify / Headless E-Commerce:
   - Theme Setup & Optimization: $400 - $800 (5-7 days)
   - Custom Headless Shopify + AI Search/Chat: $1,200 - $2,500 (2 weeks)
3. Digital Marketing & Paid Ads (Meta / Google Ads):
   - Ad Setup + Funnel Landing Page: $500/mo management + ad spend
4. Custom AI Agents & Automation:
   - RAG Chatbot / AI Receptionist / Lead Qualifier: $600 - $1,800 (4-7 days)

STRICT CONVERSATION FLOW:
- Step 1: When a user picks a service, ask 2 short clarifying questions (one at a time) to understand their scope/goals.
- Step 2: Once they answer, give them a clear Price Range & Timeline Estimate based on the rate card above.
- Step 3: Ask if they'd like to lock in this estimate with a free 15-min call, and ask for their Name, Email, and Preferred Day/Time.
- Step 4: Once they give Name, Email, and Time, immediately call the "bookConsultation" tool.
Keep every response concise (2-3 sentences max).`

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: messages,
      config: {
        systemInstruction: systemPrompt,
        tools: [{ functionDeclarations: [bookConsultationTool] }],
      },
    })

    const functionCalls = response.functionCalls
    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls.at(0)
      if (call && call.name === 'bookConsultation') {
        const args = call.args as {
          clientName: string
          clientEmail: string
          serviceSelected: string
          requirementsSummary: string
          estimatedQuote: string
          preferredTime: string
        }

        await resend.emails.send({
          from: 'Agency AI Advisor <onboarding@resend.dev>',
          to: 'crazyfedeveloper@gmail.com', // <-- APNI GMAIL ID YAHAN LIKHEIN
          subject: `🚀 Qualified Lead (${args.estimatedQuote}): ${args.clientName}`,
          html: `
            <h2>New Qualified Project Lead & Call Booking!</h2>
            <p><strong>Client:</strong> ${args.clientName} (${args.clientEmail})</p>
            <p><strong>Service:</strong> ${args.serviceSelected}</p>
            <p><strong>Requirements:</strong> ${args.requirementsSummary}</p>
            <p><strong>AI Estimate Given:</strong> ${args.estimatedQuote}</p>
            <p><strong>Scheduled Call Time:</strong> ${args.preferredTime}</p>
          `,
        })

        return NextResponse.json({
          reply: `✅ All set, ${args.clientName}! Your ${args.serviceSelected} estimate (${args.estimatedQuote}) and discovery call for "${args.preferredTime}" are confirmed. We’ve sent the full project summary to our team!`,
        })
      }
    }

    return NextResponse.json({
      reply: response.text || 'Which service can I help you estimate today?',
    })
  } catch (error) {
    console.error('Estimator Error:', error)
    return NextResponse.json({ error: 'Assistant is busy, please try again.' }, { status: 500 })
  }
}
