/**
 * Maker / creator credit configuration.
 * Intentionally separated from src/data/invitation.ts (client data).
 * Components MUST NOT hardcode maker copy or URLs.
 */

export type MakerIconId = 'teh-dev' | 'portfolio' | 'instagram' | 'whatsapp'

export interface MakerLink {
  id: MakerIconId
  label: string
  url: string
  ariaLabel: string
  icon: MakerIconId
}

export interface MakerConfig {
  enabled: boolean
  name: string
  prefixText: string
  tagline: string
  links: MakerLink[]
}

const WHATSAPP_NUMBER = '6281324090457'
const WHATSAPP_MESSAGE =
  'Halo, saya lihat undangan digital Anda dan tertarik memesan yang serupa.'

function buildWhatsAppUrl(phoneDigits: string, text: string): string {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`
}

export const maker: MakerConfig = {
  enabled: true,
  name: 'Ibnu Alif Muhadzdzib',
  prefixText: 'Dibuat oleh',
  tagline: 'Mau undangan digital seperti ini? Kunjungi Teh Dev atau hubungi langsung.',
  links: [
    {
      id: 'teh-dev',
      label: 'Teh Dev',
      url: 'https://teh-dev.vercel.app/?utm_source=undangan&utm_medium=footer',
      ariaLabel: 'Kunjungi Teh Dev',
      icon: 'teh-dev',
    },
    {
      id: 'portfolio',
      label: 'Portofolio',
      url: 'https://portfolio-2026-one-eta.vercel.app/?utm_source=undangan&utm_medium=footer',
      ariaLabel: 'Lihat Portofolio Ibnu Alif Muhadzdzib',
      icon: 'portfolio',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/consomeatsky/',
      ariaLabel: 'Buka Instagram @consomeatsky',
      icon: 'instagram',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      url: buildWhatsAppUrl(WHATSAPP_NUMBER, WHATSAPP_MESSAGE),
      ariaLabel: 'Hubungi via WhatsApp',
      icon: 'whatsapp',
    },
  ],
}
