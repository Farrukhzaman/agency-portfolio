export interface SiteConfig {
  // Calendar Settings
  eventTypeId: number
  timeZone: string
  calApiKeyEnv?: string

  // UI Branding & Custom Text Settings
  primaryColor: string
  headerTitle: string
  headerSubtitle: string
  buttonText: string
  welcomeMessage: string
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  eventTypeId: 8158780,
  timeZone: 'Asia/Karachi',
  primaryColor: '#4f46e5', // Indigo
  headerTitle: '🤖 AI Advisor & Booking',
  headerSubtitle: 'Instant Quote • Live Calendar Sync',
  buttonText: '💬 Get Instant Quote & Book Call',
  welcomeMessage:
    'Hi! 👋 Pick a service below or ask any question to get an instant estimate and book a call:',
}

export const SITE_CONFIGS: Record<string, SiteConfig> = {
  'https://theadsols.com': {
    eventTypeId: 8158780,
    timeZone: 'Asia/Karachi',
    primaryColor: '#00796b', // ADSOLS Dark Slate Theme
    headerTitle: '✨ ADSOLS Digital Assistant',
    headerSubtitle: '24/7 Project Scoping & Consultation Booking',
    buttonText: '💬 Chat with ADSOLS AI',
    welcomeMessage:
      'Welcome to ADSOLS! 👋 Select a service below or ask us anything to get a project estimate or schedule a meeting:',
  },
  // Jab naya client aaye (maslan 'https://client2.com'), bas neeche ek block add kar dein:
  // 'https://client2.com': {
  //   eventTypeId: 9876543,
  //   timeZone: 'Europe/London',
  //   calApiKeyEnv: 'CAL_API_KEY_CLIENT2',
  //   primaryColor: '#059669',
  //   headerTitle: '🦷 Smile Clinic AI Receptionist',
  //   headerSubtitle: 'Instant Answers & Appointment Booking',
  //   buttonText: '📅 Book Appointment',
  //   welcomeMessage: 'Hi! How can we help with your dental visit today?',
  // },
}
