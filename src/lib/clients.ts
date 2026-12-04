export interface SiteCalendarConfig {
  eventTypeId: number
  timeZone: string
  calApiKeyEnv?: string // Optional: Agar kisi client ka apna Cal.com account ho toh Vercel mein us ki Env Key ka naam
}

export const SITE_CALENDARS: Record<string, SiteCalendarConfig> = {
  'https://theadsols.com': {
    eventTypeId: 8158780,
    timeZone: 'Asia/Karachi',
  },
  // Jab koi naya client aaye, bas neeche ek block add kar dein:
  // 'https://new-client-site.com': {
  //   eventTypeId: 9876543,
  //   timeZone: 'Europe/London',
  //   calApiKeyEnv: 'CAL_API_KEY_CLIENT2',
  // },
}

export const DEFAULT_CALENDAR: SiteCalendarConfig = {
  eventTypeId: 8158780,
  timeZone: 'Asia/Karachi',
}
