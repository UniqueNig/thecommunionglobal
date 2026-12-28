import PhotoHero from '@/components/PhotoHero';
import Photo from '@/components/Photo';
import PlanVisit from '@/components/PlanVisit';
import EventsList from '@/components/EventsList';
import { church } from '@/content/church';
import { fill, has, PREVIEW } from '@/lib/fill';

export const metadata = {
  title: 'Services and events',
  description: `Service times, what to expect on your first visit, and upcoming events at ${church.name}.`,
  alternates: { canonical: '/services/' },
};

const FIRST_VISIT = [
  ['How long is it?', 'length', 'SERVICE LENGTH', (v) => `${v}, with praise, prayer and the Word.`],
  ['What should I wear?', 'dress', 'DRESS NOTE', (v) => v],
  ['My children?', 'children', "CHILDREN'S CHURCH DETAILS", (v) => v],
  ['Where do I park?', 'parking', 'PARKING NOTE', (v) => `${v} Our ushers will meet you at the gate.`],
];

export default function Services() {
  const services = church.services.filter((s) => has(s.time));
  const visit = FIRST_VISIT.filter(([, key]) => has(church.firstVisit[key]));
  const events = church.events.length
    ? church.events
    : PREVIEW
      ? [
          { date: '[DATE]', name: '[EVENT NAME]', when: '[TIME · PLACE]', special: true },
          { date: '[DATE]', name: '[EVENT NAME]', when: '[TIME · PLACE]' },
          { date: '[DATE]', name: '[EVENT NAME]', when: '[TIME · PLACE]', special: true },
        ]
      : [];

  return (
    <main>
      <PhotoHero photo={church.photos.services} photoLabel="Worship service photo" minHeight={460}>
        <div className="label">Services and events</div>
        <h1 className="display h1" style={{ marginTop: 12 }}>
          There&apos;s a seat <span className="grad-text">for you.</span>
        </h1>
      </PhotoHero>

      {services.length > 0 && (
        <section id="times" className="wrap section" style={{ paddingBottom: 64 }}>
          <h2 className="display h2-xl" style={{ marginBottom: 32 }}>Every week</h2>
          <div className="row" style={{ gap: 16 }}>
            {services.map((s) => (
              <div key={s.name} className={s.main ? 'band-grad' : ''} style={{ flex: '1 1 320px', padding: 32, ...(s.main ? {} : { background: 'var(--surface)', border: '1px solid var(--line)' }) }}>
                <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: s.main ? undefined : 'var(--label)' }}>{fill(s.day, 'DAY')}</div>
                <div className="display h3" style={{ marginTop: 8, fontSize: 32 }}>{s.name}</div>
                <div style={{ marginTop: 8, fontSize: 18, fontWeight: 500 }} className={s.main ? '' : 'muted'}>{fill(s.time, 'TIME')}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {has(church.liveUrl) && (
        <section id="live" className="wrap" style={{ paddingBottom: 88, paddingTop: services.length ? 0 : 88 }}>
          <div className="row" style={{ alignItems: 'center', gap: '24px 40px', padding: 36, border: '1px solid var(--line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '1 1 420px' }}>
              <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff4d6d', flex: '0 0 auto' }} />
              <div>
                <div className="display h3">Can&apos;t make it in person?</div>
                <div className="muted" style={{ marginTop: 6 }}>Every Sunday service streams live online.</div>
              </div>
            </div>
            <a href={church.liveUrl || '#'} target="_blank" rel="noopener" className="btn btn-light">Watch live</a>
          </div>
        </section>
      )}

      {visit.length > 0 && (
        <section className="surface">
          <div className="wrap section">
            <h2 className="display h2-xl" style={{ marginBottom: 32 }}>Your first visit</h2>
            <div className="row" style={{ gap: 32 }}>
              {visit.map(([q, key, ph, say], i) => {
                const v = church.firstVisit[key];
                return (
                  <div key={key} style={{ flex: '1 1 240px' }}>
                    <div className="display" style={{ fontSize: 44 }}><span className="grad-text">0{i + 1}</span></div>
                    <div style={{ marginTop: 6, fontSize: 20, fontWeight: 700 }}>{q}</div>
                    <p className="muted" style={{ margin: '8px 0 0', lineHeight: 1.6 }}>{v ? say(v) : `[${ph}]`}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section id="visit" className="wrap section row" style={{ gap: 48 }}>
        <div style={{ flex: '1 1 420px' }}>
          <h2 className="display h2-xl">Plan your visit</h2>
          <p className="lead muted" style={{ margin: '16px 0 28px' }}>Tell us you&apos;re coming and someone will welcome you at the door and save you a seat.</p>
          <Photo src={church.photos.building} alt="The church building" label="Photo of the church building" style={{ width: '100%', aspectRatio: '4 / 3' }} />
          {fill(church.address, 'CHURCH ADDRESS') && (
            <div style={{ marginTop: 16, fontSize: 17 }}>
              {fill(church.address, 'CHURCH ADDRESS')}
              {church.landmark && <div className="muted">{church.landmark}</div>}
            </div>
          )}
          {has(church.mapsUrl) && (
            <a href={church.mapsUrl || '#'} target="_blank" rel="noopener" style={{ display: 'inline-block', marginTop: 8, fontWeight: 700 }}>Open in Google Maps</a>
          )}
        </div>
        <PlanVisit whatsapp={church.whatsapp} />
      </section>

      {events.length > 0 && (
        <section id="events" style={{ background: 'linear-gradient(180deg, var(--surface) 0%, #2a0f19 100%)' }}>
          <div className="wrap section">
            <EventsList events={events} />
          </div>
        </section>
      )}
    </main>
  );
}
