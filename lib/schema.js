// What the admin can change: every field, what it accepts, and who may change it.
// Used by the admin screens and, with the same rules, by the Worker when it saves.

import { THEMES } from './themes';

export const ROLES = { owner: 'Owner', admin: 'Church admin', media: 'Media team' };
export const ROLE_NOTES = {
  owner: 'Everything, including people',
  admin: 'Everything except people',
  media: 'Sermons, events and photos',
};
const MEDIA_CAN = ['sermons', 'events', 'photos', 'youtube'];

export function can(role, section) {
  if (role === 'owner') return true;
  if (role === 'admin') return section !== 'people';
  return role === 'media' && MEDIA_CAN.includes(section);
}

const f = (type, label, max) => ({ type, label, max });
const text = (label, max = 200) => f('text', label, max);
const long = (label) => f('text', label, 4000);
const url = (label) => f('url', label, 600);
const photo = (label) => f('photo', label, 300);
const list = (label, of, max = 40) => ({ type: 'list', label, of, max });

// Pages that are one form
export const SECTIONS = {
  contact: {
    services: list('Service times', { id: text('Id', 60), name: text('Service name'), day: text('Day', 40), time: f('time', 'Time') }, 20),
    address: text('Church address', 300), landmark: text('Landmark', 300), mapsUrl: url('Google Maps link'), liveUrl: url('Live service link'),
    phone: f('phone', 'Phone', 40), whatsapp: f('phone', 'WhatsApp number', 40), email: f('email', 'Church email', 200),
    visitLength: text('How long the service is', 300), visitDress: text('What to wear', 300), visitChildren: text('Children on a first visit', 300), visitParking: text('Parking', 300),
    youtube: url('YouTube link'), instagram: url('Instagram link'), facebook: url('Facebook link'), tiktok: url('TikTok link'), x: url('X link'), telegram: url('Telegram link'), whatsappChannel: url('WhatsApp channel link'),
  },
  about: {
    story1: long('How the church started'), story2: long('The church today'), vision: long('Vision'), mission: long('Mission'),
    belief1: long('What we believe: the Bible'), belief2: long('What we believe: Jesus Christ'), belief3: long('What we believe: the Holy Spirit'), belief4: long('What we believe: Communion'),
    pastorName: { ...text('Pastor name'), required: true }, pastorRole: text('Pastor role'), pastorBio: long('About the pastor'),
    leaders: list('Leaders', { id: text('Id', 60), name: text('Name'), role: text('Role'), photo: photo('Photo') }),
    ministries: list('Ministries', { id: text('Id', 60), name: text('Name'), when: text('Day and time') }),
    departments: text('Departments', 600),
  },
  giving: {
    bankName: text('Bank name'), accountName: text('Account name'), accountNumber: f('account', 'Account number', 20),
    paystackKey: f('paystack', 'Paystack public key', 120),
    types: { type: 'strings', label: 'Giving choices', max: 12 }, amounts: { type: 'numbers', label: 'Quick amounts', max: 10 },
    partnership: long('What partners support or receive'), abroad: long('How people abroad can give'),
  },
  photos: {
    hero: photo('Home photo'), about: photo('About photo'), services: photo('Services photo'), message: photo('Latest message photo'),
    pastor: photo('Pastor photo'), building: photo('Church building photo'),
  },
  look: {
    theme: { type: 'enum', label: 'Look', options: THEMES.map((t) => t.id) },
    showPlaceholders: { type: 'bool', label: 'Placeholders' },
  },
};

// Lists where each entry is saved by itself
export const ITEMS = {
  sermons: {
    title: { ...text('Title', 300), required: true }, date: { ...f('date', 'Date'), required: true }, preacher: text('Preacher'), series: text('Series'),
    youtubeId: f('youtube', 'YouTube link', 20), audio: f('audio', 'Audio', 300), art: photo('Picture'),
    status: { type: 'enum', label: 'Status', options: ['shown', 'hidden', 'draft'] },
  },
  events: {
    name: { ...text('Event name', 300), required: true }, place: text('Place'), date: { ...f('date', 'Date'), required: true }, endDate: f('date', 'Last day'),
    time: f('time', 'Time'), url: url('Link for details'), special: { type: 'bool', label: 'Special programme' },
  },
};

/** Changing any of these moves the church's money, so the password is asked for again. */
export const MONEY_FIELDS = ['bankName', 'accountName', 'accountNumber', 'paystackKey'];

const real = (d) => /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const PATTERNS = {
  email: [/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/, 'should look like name@example.com'],
  phone: [/^\+?[\d\s()-]{7,}$/, 'should be a phone number'],
  time: [/^([01]\d|2[0-3]):[0-5]\d$/, 'should be a time'],
  account: [/^\d{6,20}$/, 'should be numbers only'],
  paystack: [/^pk_(live|test)_[A-Za-z0-9]+$/, 'should start with pk_live_. Never put a key that starts with sk_ here'],
  youtube: [/^[\w-]{11}$/, 'is not a YouTube video'],
  audio: [/^\/media\/[a-z0-9-]+\.mp3$/, 'should be uploaded here'],
  photo: [/^(\/media\/[a-z0-9-]+\.(webp|jpg|png)|\/photos\/[\w-]+\.(webp|jpg|png)|https:\/\/i\.ytimg\.com\/vi\/[\w-]{11}\/[a-z]+\.jpg)$/, 'should be uploaded here'],
};

/** The value, tidied, if it fits the field. Throws a plain-words Error if it doesn't. */
export function clean(field, value) {
  const bad = (why) => { throw new Error(`${field.label} ${why}.`); };
  switch (field.type) {
    case 'bool': return value === true;
    case 'enum': return field.options.includes(value) ? value : bad('is not one of the choices');
    case 'strings': {
      const v = [...new Set((Array.isArray(value) ? value : []).map((s) => String(s).trim()).filter(Boolean))];
      if (!v.length || v.length > field.max || v.some((s) => s.length > 60)) bad(`needs 1 to ${field.max} short names`);
      return v;
    }
    case 'numbers': {
      const v = [...new Set((Array.isArray(value) ? value : []).map(Number))];
      if (!v.length || v.length > field.max || v.some((n) => !Number.isInteger(n) || n < 100 || n > 1e8)) bad(`needs 1 to ${field.max} whole amounts of at least 100`);
      return v;
    }
    case 'list': {
      if (!Array.isArray(value) || value.length > field.max) bad(`can have up to ${field.max}`);
      return value.map((row) => Object.fromEntries(Object.entries(field.of).map(([k, sub]) => [k, clean(sub, row?.[k] ?? '')])));
    }
    default: {
      const v = String(value ?? '').trim();
      if (!v) return field.required ? bad('is needed') : '';
      if (v.length > (field.max || 40)) bad(`is too long (up to ${field.max || 40} letters)`);
      if (field.type === 'date' && !real(v)) bad('should be a date');
      if (field.type === 'url') {
        let u;
        try { u = new URL(/^[a-z][a-z\d+.-]*:/i.test(v) ? v : `https://${v}`); } catch { bad('should be a web link'); }
        if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) bad('should be a web link');
        return u.href;
      }
      if (PATTERNS[field.type] && !PATTERNS[field.type][0].test(v)) bad(PATTERNS[field.type][1]);
      return v;
    }
  }
}

/** The 11-letter id in any kind of YouTube link, or '' if it isn't one. */
export function youtubeId(link) {
  try {
    const u = new URL(/^https?:/i.test(link.trim()) ? link.trim() : `https://${link.trim()}`);
    const host = u.hostname.replace(/^(www|m|music)\./, '');
    const id = host === 'youtu.be' ? u.pathname.slice(1).split('/')[0]
      : host === 'youtube.com' ? u.searchParams.get('v') || u.pathname.match(/^\/(?:live|shorts|embed)\/([\w-]{11})/)?.[1] : '';
    return /^[\w-]{11}$/.test(id || '') ? id : '';
  } catch { return ''; }
}
