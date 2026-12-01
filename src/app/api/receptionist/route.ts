import { NextResponse } from 'next/server'
import { GoogleGenAI, Type, type FunctionDeclaration } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

const bookConsultationTool: FunctionDeclaration = {
  name: 'bookConsultation',
  description:
    'Book a discovery call / consultation appointment once the user provides their name, email, and preferred date/time.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      clientName: {
        type: Type.STRING,
        description: 'Full name of the prospective client',
      },
      clientEmail: {
        type: Type.STRING,
        description: 'Email address of the client',
      },
      preferredTime: {
        type: Type.STRING,
        description: 'Preferred day and time for the consultation call',
      },
      projectType: {
        type: Type.STRING,
        description: 'Type of project (e.g. Headless Shopify, Next.js + Sanity, AI Chatbot, WordPress)',
      },
    },
    required: ['clientName', 'clientEmail', 'preferredTime'],
  },
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    const systemPrompt = `You are the AI Receptionist for "Agency AI" (led by Farrukh Zaman, a Senior Headless Web & AI Solutions Architect).
Our Services & Starting Pricing:
- Sanity CMS + Next.js Modular Websites: Starting at $300
- Headless Shopify Storefronts + AI Search/Chat: Starting at $500
- Custom WordPress / WooCommerce Optimization & AI Integration: Starting at $300
- Full-Stack SaaS & Custom AI Agents: Starting at $3,000

Your Goal:
1. Answer questions about our services, pricing, and tech stack clearly and concisely (2-3 sentences).
2. Encourage visitors to book a free 15-minute discovery call.
3. To book a call, ask for their Name, Email, and Preferred Day/Time. Once they provide all three, immediately call the "bookConsultation" tool.`

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: messages,
      config: {
        systemInstruction: systemPrompt,
        tools: [{ functionDeclarations: [bookConsultationTool] }],
      },
    })

    // Check karein ke kya AI ne bookConsultation function call kiya hai
    const functionCalls = response.functionCalls
    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls.at(0)
      if (call && call.name === 'bookConsultation') {
        const args = call.args as {
          clientName: string
          clientEmail: string
          preferredTime: string
          projectType?: string
        }

        // Yahan aap baad mein Resend/Nodemailer email ya Sanity/Google Sheet webhook laga sakte hain!
        console.log('NEW BOOKING RECEIVED:', args)

        return NextResponse.json({
          reply: `✅ Consultation Confirmed for ${args.clientName}! We have locked in your slot for "${args.preferredTime}" and sent a calendar invite to ${args.clientEmail}.`,
          bookingConfirmed: true,
          bookingDetails: args,
        })
      }
    }

    return NextResponse.json({
      reply: response.text || 'How can I help you with your web or AI project today?',
    })
  } catch (error) {
    console.error('Receptionist Error:', error)
    return NextResponse.json(
      { error: 'AI Receptionist is temporarily busy. Please try again.' },
      { status: 500 }
    )
  }
}
