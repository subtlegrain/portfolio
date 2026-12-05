/** Content for the business pages: /hotels, /cafes and /treks. */

export type IndustryKey = 'hotels' | 'cafes' | 'treks'
export type DemoId = 'cafe' | 'hotel' | 'bakery' | 'treks'

export type Industry = {
  key: IndustryKey
  path: string
  navLabel: string
  enquiryType: string
  noun: string
  plural: string
  tone: string
  kicker: string
  title: string
  sub: string
  metaTitle: string
  metaDescription: string
  wins: { big: string; text: string }[]
  problems: { pain: string; fix: string }[]
  demos: DemoId[]
  demoNote: string
  included: string[]
  plan: { name: string; price: string; text: string; time: string }
  faqs: [string, string][]
}

export const industries: Record<IndustryKey, Industry> = {
  hotels: {
    key: 'hotels',
    path: '/hotels',
    navLabel: 'Hotels',
    enquiryType: 'Hotel or guesthouse',
    noun: 'hotel',
    plural: 'hotel owners',
    tone: '#e4dcf7',
    kicker: 'For hotels and guesthouses',
    title: 'More rooms booked direct, less paid in commission',
    sub: 'A website that turns lookers into booking requests on your WhatsApp, with the dates and guests already filled in.',
    metaTitle: 'Hotel and guesthouse websites in Pokhara',
    metaDescription: 'Websites for Pokhara hotels and guesthouses: room pages, book-direct perks and booking requests on WhatsApp. Free demo before you pay.',
    wins: [
      { big: '0%', text: 'commission on bookings that come through your own site' },
      { big: '1 message', text: 'each request arrives on WhatsApp with dates and guests' },
      { big: '中 한', text: 'pages in the languages your guests read' },
    ],
    problems: [
      { pain: 'Booking.com takes a cut of every room.', fix: 'Book-direct perks like free pickup or breakfast bring repeat and walk-in guests to your own site.' },
      { pain: 'Guests ask the same questions every day.', fix: 'Rooms, rates, photos, check-in times and directions are all on one page.' },
      { pain: 'We once double-booked a room.', fix: 'The site sends requests, not instant bookings. You confirm each one, so nothing clashes with Booking.com.' },
    ],
    demos: ['hotel'],
    demoNote: 'Pick a room and change the nights to see the total update.',
    included: ['Room pages with photos', 'Book-direct perks', 'Booking requests on WhatsApp', 'Google Maps profile', 'English plus one language', 'Rates you edit in Google Sheets'],
    plan: { name: 'Business', price: 'Rs 25,000', text: 'Up to 6 pages, booking request forms, rates in Google Sheets and two languages.', time: 'about 10 days' },
    faqs: [
      ['Will this cause problems with my Booking.com listing?', 'No. Many contracts don’t allow a lower price elsewhere, so we reward direct guests with perks like pickup or breakfast instead of a cheaper rate.'],
      ['Can guests pay online?', 'Only if you want them to. Most guesthouses take a request on WhatsApp and payment at check-in. A Khalti, eSewa or Fonepay QR can be added for deposits.'],
      ['I don’t have good photos of my rooms.', 'For the demo I use photos from your Google Maps listing. Before launch we can take new ones on a phone in daylight, which is usually enough.'],
      ['Who owns the website?', 'You do. The domain, the site and the content are in your name. If you stop the care plan, everything stays yours.'],
    ],
  },
  cafes: {
    key: 'cafes',
    path: '/cafes',
    navLabel: 'Cafés and bakeries',
    enquiryType: 'Café or restaurant',
    noun: 'café',
    plural: 'café and bakery owners',
    tone: '#ffd6ec',
    kicker: 'For cafés, restaurants and bakeries',
    title: 'A menu tourists can find, and cake orders in one message',
    sub: 'Your menu, hours and location where people search, plus a simple way to reserve a table or order a cake on WhatsApp.',
    metaTitle: 'Café, restaurant and bakery websites in Pokhara',
    metaDescription: 'Websites for Pokhara cafés and bakeries: a menu and table QR you edit yourself, cake orders on WhatsApp, and Google Maps setup. Free demo before you pay.',
    wins: [
      { big: 'QR', text: 'table menu you update yourself in Google Sheets' },
      { big: '1 message', text: 'cake orders arrive with flavour, size and pickup time' },
      { big: 'Maps', text: 'hours, menu and photos right on Google Maps' },
    ],
    problems: [
      { pain: 'Guests keep asking for our menu on Messenger.', fix: 'A menu page and table QR code with prices you change yourself, in minutes.' },
      { pain: 'Cake orders get lost in long chats.', fix: 'A cake builder for flavour, size, message and pickup time that sends one clear order.' },
      { pain: 'Tourists walk past because they can’t see our prices.', fix: 'Your menu, photos and hours on Google Maps and your site, in English and other languages.' },
    ],
    demos: ['cafe', 'bakery'],
    demoNote: 'Switch between the café menu and the cake builder.',
    included: ['Menu with prices', 'Table QR code', 'Cake order builder', 'Google Maps profile', 'Events and specials', 'Khalti or eSewa QR'],
    plan: { name: 'Starter, or Business for cake orders', price: 'Rs 12,000', text: 'Starter covers a menu page, map and table QR. Cake ordering comes with Business, from Rs 25,000.', time: '5 to 10 days' },
    faqs: [
      ['Can I change prices myself?', 'Yes. The menu lives in a Google Sheet. Change a price there and the site updates within minutes.'],
      ['I already have Instagram. Why a website?', 'Keep it. Instagram brings people in; the site is where they see the menu, prices and hours without messaging you, and it shows up on Google.'],
      ['Can customers pay an advance for cakes?', 'Yes. Your Khalti, eSewa or Fonepay QR appears after the order, so the advance is paid before you bake.'],
      ['Who owns the website?', 'You do. The domain, the site and the content are in your name. If you stop the care plan, everything stays yours.'],
    ],
  },
  treks: {
    key: 'treks',
    path: '/treks',
    navLabel: 'Trek agencies',
    enquiryType: 'Travel or trek agency',
    noun: 'agency',
    plural: 'agency owners',
    tone: '#ffe7c7',
    kicker: 'For trek, tour and travel agencies',
    title: 'Itineraries and trust that win the booking',
    sub: 'Foreign travellers compare several agencies before they message one. Look like the safe choice, and get enquiries that already have the dates.',
    metaTitle: 'Trek, tour and travel agency websites in Pokhara',
    metaDescription: 'Websites for Pokhara trek and travel agencies: day-by-day itineraries, your licence up front, and trip enquiries on WhatsApp. Free demo before you pay.',
    wins: [
      { big: 'Day 1–5', text: 'clear itineraries with altitude, stays and what’s included' },
      { big: 'NTB', text: 'your licence, registration and team shown up front' },
      { big: '24/7', text: 'enquiries on WhatsApp, even while you sleep' },
    ],
    problems: [
      { pain: 'Travellers ask if we are a real agency.', fix: 'Your licence number, office address, team photos and reviews on every page.' },
      { pain: 'We answer the same itinerary questions all day.', fix: 'Day-by-day pages with altitude, stays, and what is and isn’t included.' },
      { pain: 'Enquiries come in without dates or group size.', fix: 'The enquiry asks for dates, number of people and the trip before it reaches you.' },
    ],
    demos: ['treks'],
    demoNote: 'Open each day of the itinerary, the way a traveller would.',
    included: ['Day-by-day itineraries', 'Licence and team page', 'Trip enquiry form', 'Google Maps profile', 'Up to 4 languages', 'Seasonal trip pages'],
    plan: { name: 'Business, or Signature for many trips', price: 'Rs 25,000', text: 'Business covers up to 6 pages with itineraries and an enquiry form. Signature, from Rs 45,000, adds 4 languages and many trip pages.', time: '10 days to 3 weeks' },
    faqs: [
      ['Can you show our licence and registration?', 'Yes. Your Department of Tourism and NTB registration, licence number and office address go at the top, so travellers see them first.'],
      ['Can we add new trips ourselves?', 'Trip prices and dates can live in a Google Sheet you edit. New trip pages are part of the care plan, or quoted one by one.'],
      ['Can guests pay a deposit online?', 'Most agencies confirm on WhatsApp first. A payment link or QR can be added later if you want deposits online.'],
      ['Have you built for a travel agency before?', 'Yes. See the Mount Sky Travel and Adventure case study on the Work page.'],
    ],
  },
}

export const industryList = [industries.hotels, industries.cafes, industries.treks]
