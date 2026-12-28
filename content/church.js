// Everything the church sends for the website goes in this one file.
//
// Leave a value as null until the church sends it. The live website hides
// anything that is null. While building (npm run dev, or npm run preview) it shows
// a [PLACEHOLDER] instead, so you can see where each detail will go.
//
// Photos: put the file in public/photos/ and write its name here, for example
// hero: '/photos/worship.jpg'.

export const church = {
  // Still being built: every section shows, with [BRACKETS] where a detail is
  // still missing, on the live site too. At launch, set this to false: then
  // anything still missing is hidden or replaced by a short "coming soon" line.
  showPlaceholders: true,

  // The look of the whole site: 'royal', 'midnight', 'sky' or 'ocean' (lib/themes.js).
  theme: 'royal',

  name: 'The Communion City of Zion',
  shortName: 'Communion City of Zion',
  siteUrl: 'https://thecommunionglobal.org',
  devotionalUrl: 'https://devotional.thecommunionglobal.org',

  // Church details (section 2 of the details document)
  address: null, // 'No. 1 Example Street, Lagos'
  landmark: null, // 'Opposite ...'
  mapsUrl: null, // Google Maps share link
  phone: null, // '0800 000 0000'
  whatsapp: null, // digits with country code, no +, for example '2348000000000'
  email: null,
  officeHours: null,

  // Services (section 3)
  services: [
    { name: 'Sunday service', day: 'Sunday', time: null, main: true },
    { name: 'Midweek service', day: null, time: null },
    { name: 'Prayer meeting', day: null, time: null },
  ],
  firstVisit: {
    length: null, // 'About 2 hours'
    dress: null,
    children: null,
    parking: null,
  },
  liveUrl: null, // where the live service is watched

  // About (section 4)
  story: [null, null], // one string per paragraph
  vision: null,
  mission: null,
  beliefs: [
    { title: 'The Bible', text: null },
    { title: 'Jesus Christ', text: null },
    { title: 'The Holy Spirit', text: null },
    { title: 'Communion', text: null },
  ],

  // Pastor and leaders (section 5)
  pastor: {
    name: 'Pastor Joe Abutu',
    role: 'Senior pastor',
    bio: [null, null],
  },
  leaders: [
    // { name: 'Full name', role: 'Role', photo: '/photos/leader-1.jpg' },
  ],

  // Ministries (section 6)
  ministries: [
    { name: 'Children', when: null },
    { name: 'Teens and youth', when: null },
    { name: 'Men', when: null },
    { name: 'Women', when: null },
    { name: 'Choir and music', when: null },
  ],
  departments: null, // 'Ushering, media, protocol and more'

  // Sermons (section 7)
  latestMessage: null, // { title, date, series, watchUrl, listenUrl }
  series: [
    // { name: 'Series name', count: 4, url: '...', art: '/photos/series-1.jpg' },
  ],
  messages: [
    // { title: 'Message title', date: '5 Jan 2027', kind: 'Video', url: '...' },
  ],

  // Events (section 8)
  events: [
    // { date: '10 Jan', name: 'Event name', when: '9 am · Main auditorium', special: true },
  ],

  // Giving (section 9)
  giving: {
    types: ['Tithe', 'Offering', 'Partnership', 'Thanksgiving', 'Building project'],
    amounts: [1000, 5000, 10000, 20000, 50000],
    bank: null, // { bank: 'Bank name', name: 'Account name', number: '0123456789' }
    paystackKey: null, // the church's Paystack PUBLIC key (pk_live_...), never the secret key
    partnership: null,
    abroad: null,
  },

  // Social media (section 10): only the ones filled in show in the footer
  social: {
    whatsapp: null,
    youtube: null,
    instagram: null,
    facebook: null,
    tiktok: null,
    x: null,
    telegram: null,
  },

  // Photos (section 11)
  photos: {
    hero: '/photos/hero.webp', // top of the home page
    about: '/photos/about.webp', // top of About us
    services: '/photos/services.webp', // top of Services and events
    message: '/photos/message.webp', // stands in until the latest message has its own picture
    pastor: null,
    building: null,
  },

  developer: { name: 'tech_with_dami', url: 'https://emmanuelfaniyi.vercel.app' },
};
