export interface ClientConfig {
  id: string
  businessName: string
  primaryColor: string
  calEventTypeId: number // Har client ke Cal.com Event Type ka ID
  timeZone: string // e.g. 'Europe/London', 'America/New_York', 'Asia/Karachi'
  welcomeMessage: string
  quickButtons: string[]
  knowledgeBase: string
}

export const CLIENTS: Record<string, ClientConfig> = {
  default: {
    id: 'default',
    businessName: 'Agency AI',
    primaryColor: '#4f46e5',
    calEventTypeId: 8158780, // <-- APNA CAL.COM EVENT TYPE ID YAHAN LIKHEIN
    timeZone: 'Europe/London',
    welcomeMessage:
      'Hi! 👋 Pick a service below to get an instant project estimate and book a discovery call:',
    quickButtons: ['🌐 Web Design & Dev', '🛒 Shopify / E-Commerce', '🤖 Custom AI Agent'],
    knowledgeBase: `SERVICES & PRICING:
- Website Development: Starting at $2,000
- Website Design: Starting at $2,500
- Full Stack Development: Starting at $3,000`,
  },

  brandtailor: {
    id: 'brandtailor',
    businessName: 'The Brand Tailor',
    primaryColor: '#111827',
    calEventTypeId: 123456, // <-- CLIENT KA EVENT TYPE ID YAHAN LIKHEIN
    timeZone: 'Europe/London',
    welcomeMessage:
      'Hello! 👋 Welcome to The Brand Tailor. Ask about our Branding & Web packages or get an instant estimate:',
    quickButtons: [
      '🎨 Branding Package (£1,450+)',
      '💻 Branding + Web (£5,800+)',
      '🚀 SME Rebrand (£15k+)',
    ],
    knowledgeBase: `ABOUT THE BRAND TAILOR:
- Boutique Branding & Web Design Agency in Southampton, UK (15+ years experience, 70+ five-star reviews).
- Direct collaboration with a senior Creative Director.

PACKAGES & PRICING:
1. Branding Packages: From £1,450 + VAT (Timeframe: From 10 Days). Logo, visual identity, and brand guidelines.
2. Branding + Web Design Packages: From £5,800 + VAT (Timeframe: From 4 Weeks). Strategy, UX/UI, and SEO website.
3. SME Rebrand & SEO Website: £15,000 to £30,000+.`,
  },
}
