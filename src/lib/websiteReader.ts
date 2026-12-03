import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

export async function getUniversalSiteData(websiteUrl: string) {
  try {
    const res = await fetch(websiteUrl, { next: { revalidate: 3600 } }) // 1 hour cache
    const html = await res.text()

    // HTML scripts, styles aur tags hata kar clean text nikalein
    const cleanText = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 12000)

    // Gemini se top 3-4 services ke short button labels nikalein
    const btnRes = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Extract the top 3 or 4 core services from this website text as short clickable button labels (2 to 4 words each). Return ONLY a valid JSON array of strings, e.g. ["Web Design", "SEO Optimization", "Brand Strategy"]. No markdown.\n\nWebsite Content:\n${cleanText.slice(0, 4500)}`,
    })

    const rawJson = (btnRes.text || '[]').replace(/```json|```/g, '').trim()
    const parsedButtons: string[] = JSON.parse(rawJson)

    return {
      knowledgeText: cleanText,
      quickButtons: Array.isArray(parsedButtons) ? parsedButtons.slice(0, 4) : [],
    }
  } catch (error) {
    console.error('Universal Site Reader Error:', error)
    return { knowledgeText: '', quickButtons: [] }
  }
}
