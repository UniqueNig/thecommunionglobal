// Turns what the admin saves into the `church` details the pages read, and back.

import { church as start } from '@/content/church';

const or = (v) => (v === '' || v === undefined ? null : v);

/** What each admin form starts with, before anyone has saved anything: content/church.js. */
export function startDocs() {
  const c = start, g = c.giving, s = c.social, v = c.firstVisit, e = (x) => x ?? '';
  return {
    contact: {
      services: c.services.map((x, i) => ({ id: `service-${i + 1}`, name: x.name, day: e(x.day), time: e(x.time) })),
      address: e(c.address), landmark: e(c.landmark), mapsUrl: e(c.mapsUrl), liveUrl: e(c.liveUrl), phone: e(c.phone), whatsapp: e(c.whatsapp), email: e(c.email),
      visitLength: e(v.length), visitDress: e(v.dress), visitChildren: e(v.children), visitParking: e(v.parking),
      youtube: e(s.youtube), instagram: e(s.instagram), facebook: e(s.facebook), tiktok: e(s.tiktok), x: e(s.x), telegram: e(s.telegram), whatsappChannel: e(s.whatsapp),
    },
    about: {
      story1: e(c.story[0]), story2: e(c.story[1]), vision: e(c.vision), mission: e(c.mission),
      belief1: e(c.beliefs[0]?.text), belief2: e(c.beliefs[1]?.text), belief3: e(c.beliefs[2]?.text), belief4: e(c.beliefs[3]?.text),
      pastorName: c.pastor.name, pastorRole: c.pastor.role, pastorBio: c.pastor.bio.filter(Boolean).join('\n\n'),
      leaders: c.leaders.map((l, i) => ({ id: `leader-${i + 1}`, name: e(l.name), role: e(l.role), photo: e(l.photo) })),
      ministries: c.ministries.map((m, i) => ({ id: `ministry-${i + 1}`, name: m.name, when: e(m.when) })),
      departments: e(c.departments),
    },
    giving: {
      bankName: e(g.bank?.bank), accountName: e(g.bank?.name), accountNumber: e(g.bank?.number), paystackKey: e(g.paystackKey),
      types: g.types, amounts: g.amounts, partnership: e(g.partnership), abroad: e(g.abroad),
    },
    photos: Object.fromEntries(Object.entries(c.photos).map(([k, p]) => [k, e(p)])),
    look: { theme: c.theme, showPlaceholders: c.showPlaceholders },
    youtube: { auto: false },
    sermons: {},
    events: {},
  };
}

/** The starting details with everything saved so far on top. */
export function withSaved(saved = {}) {
  const docs = startDocs();
  for (const k of Object.keys(docs)) docs[k] = { ...docs[k], ...saved[k] };
  return docs;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const parts = (d) => d.split('-').map(Number);

/** '09:00' to '9 am', '18:30' to '6:30 pm'. Anything typed by hand stays as it is. */
export function showTime(t) {
  const m = /^(\d\d):(\d\d)$/.exec(t || '');
  if (!m) return t || '';
  const h = Number(m[1]);
  return `${h % 12 || 12}${m[2] === '00' ? '' : `:${m[2]}`} ${h < 12 ? 'am' : 'pm'}`;
}
/** '2027-01-05' to '5 Jan 2027' */
export const showDate = (d) => { if (!d) return ''; const [y, m, day] = parts(d); return `${day} ${MONTHS[m - 1]} ${y}`; };
/** '10 Jan', '10–12 Jan' or '30 Jan – 2 Feb' */
export function showDays(from, to) {
  const [, m, d] = parts(from);
  if (!to || to <= from) return `${d} ${MONTHS[m - 1]}`;
  const [, m2, d2] = parts(to);
  return m === m2 ? `${d}–${d2} ${MONTHS[m - 1]}` : `${d} ${MONTHS[m - 1]} – ${d2} ${MONTHS[m2 - 1]}`;
}
/** Today in Nigeria (one hour ahead of UTC all year), as '2027-01-05'. */
export const today = (now = Date.now()) => new Date(now + 3600e3).toISOString().slice(0, 10);

export const sortedSermons = (sermons) => Object.entries(sermons).map(([id, s]) => ({ id, ...s })).sort((a, b) => b.date.localeCompare(a.date) || (b.added || 0) - (a.added || 0));
export const comingEvents = (events, day = today()) =>
  Object.entries(events).map(([id, e]) => ({ id, ...e })).filter((e) => (e.endDate > e.date ? e.endDate : e.date) >= day).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));

/** Everything the public pages need, from what the admin saved. Never put anything private in here: it is sent to every visitor. */
export function toChurch(docs, day = today()) {
  const { contact: c, about: a, giving: g, photos, look } = docs;
  const messages = sortedSermons(docs.sermons).filter((s) => s.status === 'shown').map((s) => {
    const watchUrl = s.youtubeId ? `https://www.youtube.com/watch?v=${s.youtubeId}` : null;
    return { title: s.title, date: showDate(s.date), preacher: or(s.preacher), series: or(s.series), art: or(s.art), kind: watchUrl ? 'Video' : 'Audio', url: watchUrl || or(s.audio), watchUrl, listenUrl: or(s.audio) };
  });
  const series = new Map();
  for (const m of messages) {
    if (!m.series) continue;
    const s = series.get(m.series) || { name: m.series, count: 0, art: null, url: `/sermons/?series=${encodeURIComponent(m.series)}#all` };
    s.count += 1;
    s.art ||= m.art;
    series.set(m.series, s);
  }
  const bio = (a.pastorBio || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const mainService = Math.max(0, c.services.findIndex((s) => /sunday/i.test(s.day)));
  return {
    ...start,
    showPlaceholders: look.showPlaceholders, theme: look.theme,
    address: or(c.address), landmark: or(c.landmark), mapsUrl: or(c.mapsUrl), liveUrl: or(c.liveUrl), phone: or(c.phone), whatsapp: whatsappDigits(c.whatsapp), email: or(c.email),
    services: c.services.map((s, i) => ({ name: s.name, day: or(s.day), time: or(showTime(s.time)), main: i === mainService })),
    firstVisit: { length: or(c.visitLength), dress: or(c.visitDress), children: or(c.visitChildren), parking: or(c.visitParking) },
    social: { whatsapp: or(c.whatsappChannel), youtube: or(c.youtube), instagram: or(c.instagram), facebook: or(c.facebook), tiktok: or(c.tiktok), x: or(c.x), telegram: or(c.telegram) },
    story: [or(a.story1), or(a.story2)], vision: or(a.vision), mission: or(a.mission),
    beliefs: start.beliefs.map((b, i) => ({ title: b.title, text: or(a[`belief${i + 1}`]) })),
    pastor: { name: a.pastorName, role: a.pastorRole, bio: bio.length ? bio : [null, null] },
    leaders: a.leaders.map((l) => ({ name: or(l.name), role: or(l.role), photo: or(l.photo) })),
    ministries: a.ministries.map((m) => ({ name: m.name, when: or(m.when) })),
    departments: or(a.departments),
    latestMessage: messages[0] || null, messages, series: [...series.values()],
    events: comingEvents(docs.events, day).map((e) => ({ date: showDays(e.date, e.endDate), name: e.name, when: or([showTime(e.time), e.place].filter(Boolean).join(' · ')), url: or(e.url), special: e.special })),
    giving: {
      types: g.types, amounts: g.amounts, paystackKey: or(g.paystackKey), partnership: or(g.partnership), abroad: or(g.abroad),
      bank: g.bankName && g.accountName && g.accountNumber ? { bank: g.bankName, name: g.accountName, number: g.accountNumber } : null,
    },
    photos: Object.fromEntries(Object.entries(photos).map(([k, p]) => [k, or(p)])),
  };
}

/** WhatsApp links need the country code: 0803... becomes 234803... */
export function whatsappDigits(n) {
  const d = String(n || '').replace(/\D/g, '');
  return d ? (d.startsWith('0') ? `234${d.slice(1)}` : d) : null;
}
