/**
 * Everything you may want to change lives here: contact details, prices and packages.
 * Edit this file and redeploy. No other file needs touching.
 */

/** WhatsApp number in international format, digits only, e.g. '9779812345678'.
 *  While it is empty, every WhatsApp button falls back to email. */
export const WHATSAPP_NUMBER: string = '9779840362177'

/** Phone number to show and call, e.g. '+977 981-2345678'. Leave empty to hide it. */
export const PHONE: string = '+977 984-0362177'

export const EMAIL = 'sudip33khatri@gmail.com'
export const LINKEDIN = 'https://linkedin.com/in/sudip-khatri-993b40240'
export const GITHUB = 'https://github.com/subtlegrain'
export const CV_URL = '/sudip-khatri-cv.pdf'
export const PHOTO = '/sudip-khatri.png'

/** How many founding-client spots are still open. Set to 0 to hide the offer. */
export const FOUNDING_SPOTS: number = 3

export function whatsappLink(message: string): string {
  if (WHATSAPP_NUMBER) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
  }
  return `mailto:${EMAIL}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(message)}`
}

export const contactLabel = WHATSAPP_NUMBER ? 'WhatsApp me' : 'Email me'

export type Package = {
  name: string
  price: string
  forWho: string
  items: string[]
  time: string
  featured?: boolean
}

export const packages: Package[] = [
  {
    name: 'Starter',
    price: 'Rs 12,000',
    forWho: 'A one-page site for a café, bakery or small guesthouse.',
    items: ['Your menu, rooms or products', 'WhatsApp, call and Google Maps buttons', 'Google Business Profile set up', 'Table QR code for your menu'],
    time: 'Live in about 5 days',
  },
  {
    name: 'Business',
    price: 'Rs 25,000',
    forWho: 'For hotels, busy cafés and agencies that take enquiries every day.',
    items: ['Up to 6 pages', 'Change prices yourself in Google Sheets', 'Booking, order and trip forms that arrive on WhatsApp', 'English plus one more language', 'Basic Google search setup'],
    time: 'Live in about 10 days',
    featured: true,
  },
  {
    name: 'Signature',
    price: 'Rs 45,000',
    forWho: 'A fully custom look for places that sell on atmosphere.',
    items: ['Custom design and animation', 'Up to 4 languages', 'Galleries, seasonal menus or trek itineraries', 'News page that helps you show up on Google', 'Everything in Business'],
    time: 'Live in about 3 weeks',
  },
]

export const carePlan = {
  price: 'Rs 1,500 a month',
  items: ['Menu, price and photo updates when you send them', 'A monthly Google profile post and review check', 'Hosting kept running, domain renewal handled'],
}

/** The comparison table on /pricing, also used by the Ask box. true = included, false = not. */
export type CompareCell = string | boolean
export const packageCompare: [string, CompareCell, CompareCell, CompareCell][] = [
  ['Pages', '1', 'Up to 6', 'As many as you need'],
  ['WhatsApp, call and map buttons', true, true, true],
  ['Google Business Profile set up', true, true, true],
  ['Table QR code', true, true, true],
  ['Prices you edit in Google Sheets', false, true, true],
  ['Booking, cake order or trip enquiry forms', false, true, true],
  ['Languages', 'English', 'English plus 1', 'Up to 4'],
  ['Galleries, seasonal menus or itineraries', false, false, true],
  ['Custom design and animation', false, false, true],
  ['News page for Google search', false, false, true],
  ['Live in', 'About 5 days', 'About 10 days', 'About 3 weeks'],
]
