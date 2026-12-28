// Looks up sermons on YouTube: one video from its link, or the newest on the church's channel.

import { today } from '@/lib/content';
import { save, Refused } from './store';

const get = (url) => fetch(url, { headers: { 'accept-language': 'en', 'user-agent': 'Mozilla/5.0 (compatible; church website)' }, signal: AbortSignal.timeout(8000) });

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };
const plain = (s) => s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, e) => ENTITIES[e]);

/** Title, date and picture of one video. The date is '' when YouTube doesn't say. */
export async function videoDetails(id) {
  const [about, page] = await Promise.all([
    get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`).catch(() => null),
    get(`https://www.youtube.com/watch?v=${id}`).then((r) => r.text()).catch(() => ''),
  ]);
  if (!about?.ok) throw new Refused(404, "YouTube didn't give the details. Check the link, or that the video is public, or type them in yourself.");
  const { title } = await about.json();
  const when = page.match(/"(?:startTimestamp|publishDate|uploadDate)":"([^"]+)"/)?.[1];
  const time = when ? Date.parse(when) : NaN;
  return { youtubeId: id, title, date: Number.isNaN(time) ? '' : today(time), art: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
}

/** The channel's own id (UC...) from any link to it. */
export async function channelId(link) {
  let u;
  try { u = new URL(link); } catch { u = null; }
  if (!u || !/^(www\.|m\.)?youtube\.com$/.test(u.hostname)) throw new Refused(400, 'First add the church YouTube link on the Times and contact page.');
  const direct = u.pathname.match(/^\/channel\/(UC[\w-]{22})/)?.[1];
  if (direct) return direct;
  const page = await get(`https://www.youtube.com${u.pathname}`).then((r) => (r.ok ? r.text() : '')).catch(() => '');
  const id = page.match(/youtube\.com\/channel\/(UC[\w-]{22})/)?.[1] || page.match(/"externalId":"(UC[\w-]{22})"/)?.[1];
  if (!id) throw new Refused(502, "We couldn't find that channel on YouTube. Check the YouTube link on the Times and contact page.");
  return id;
}

export function readFeed(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: e.match(/<yt:videoId>([\w-]{11})</)?.[1],
    title: plain(e.match(/<title>([^<]*)</)?.[1] || ''),
    at: Date.parse(e.match(/<published>([^<]+)</)?.[1] || ''),
    short: /href="[^"]*\/shorts\//.test(e),
  })).filter((v) => v.id && v.title && !Number.isNaN(v.at));
}

/** Adds videos put on the channel since the switch was turned on. Runs by itself every 30 minutes. */
export async function pickUp(env, docs) {
  const y = docs.youtube;
  if (!y.auto || !y.channel) return 0;
  const r = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${y.channel}`);
  if (!r.ok) throw new Error(`YouTube feed answered ${r.status}`);
  const have = new Set(Object.values(docs.sermons).map((s) => s.youtubeId));
  // A picked-up sermon keeps its own id, so one that was deleted is remembered and not added again.
  const seen = new Set(y.seen || []);
  const fresh = readFeed(await r.text()).filter((v) => !v.short && v.at > y.since && !have.has(v.id) && !seen.has(v.id));
  if (!fresh.length) return 0;
  const by = { id: null, name: 'YouTube pick-up' };
  for (const v of fresh) {
    await save(env, 'sermons', { [`yt-${v.id}`]: { title: v.title.slice(0, 300), date: today(v.at), preacher: docs.about.pastorName, series: '', youtubeId: v.id, audio: '', art: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, status: 'shown', added: Date.now() } }, { label: `Sermon added: ${v.title.slice(0, 80)}`, by });
  }
  await env.DB.prepare("UPDATE sections SET json = json_set(json, '$.seen', json(?)) WHERE key = 'youtube'").bind(JSON.stringify([...seen, ...fresh.map((v) => v.id)].slice(-60))).run();
  return fresh.length;
}
