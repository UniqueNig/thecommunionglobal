// The home page, exactly as approved (design C, "Grace").
// Every section always shows. Where the church hasn't sent a detail yet,
// a short friendly line stands in for it (or a [PLACEHOLDER] while building).

import Link from 'next/link';
import PhotoHero from '@/components/PhotoHero';
import Photo from '@/components/Photo';
import { PlayIcon } from '@/components/Icons';
import { church } from '@/content/church';
import { PREVIEW, serviceWhen, whatsappLink } from '@/lib/fill';

/** The detail, or [LABEL] while building, or the friendly stand-in on the live site. */
const say = (value, label, standIn) => value ?? (PREVIEW ? `[${label}]` : standIn);

export default function Home() {
  const [sunday, midweek] = church.services;
  const latest = church.latestMessage;
  const watchUrl = church.liveUrl || church.social.youtube || '/sermons/';
  const out = (href) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {});

  const events = church.events.slice(0, 3);
  const pray = whatsappLink('Prayer request: ') || (church.email ? `mailto:${church.email}?subject=Prayer%20request` : '/services/#visit');
  const testify = whatsappLink('My testimony: ') || (church.email ? `mailto:${church.email}?subject=Testimony` : '/services/#visit');

  const steps = [
    { title: "I'm new", text: 'Plan your first Sunday with us', href: '/services/#visit' },
    { title: 'Pray with us', text: 'Send a prayer request', href: pray },
    { title: 'Serve', text: 'Join a department', href: '/about/#ministries' },
    { title: 'Testify', text: 'Share what God has done', href: testify },
  ];

  const midweekWhen = midweek.day || midweek.time ? serviceWhen(midweek) : say(null, 'DAY · TIME', 'Times coming soon');

  return (
    <main>
      <PhotoHero photo={church.photos.hero} photoLabel="Full-width worship photo" minHeight={760}>
        <h1 className="display h1" style={{ maxWidth: 1000 }}>
          Raised on <span className="grad-text">the Word.</span> Built for Zion.
        </h1>
        <div className="row" style={{ marginTop: 28, gap: 16, alignItems: 'center' }}>
          <a href={watchUrl} className="btn btn-grad" style={{ padding: '18px 28px' }} {...out(watchUrl)}>
            <PlayIcon /> Watch live
          </a>
          <Link href="/services/#visit" className="btn btn-line" style={{ padding: '16px 26px' }}>Plan your visit</Link>
        </div>
      </PhotoHero>

      <section id="visit" className="band-grad">
        <div className="wrap row" style={{ padding: '28px var(--pad)', gap: '24px 48px', alignItems: 'center' }}>
          <div style={{ flex: '1 1 200px' }}>
            <div className="band-label">Sundays</div>
            <div className="display" style={{ fontSize: 30, marginTop: 4 }}>{say(sunday.time, 'SUNDAY TIME', 'Join us this Sunday')}</div>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <div className="band-label">Midweek</div>
            <div className="display" style={{ fontSize: 30, marginTop: 4 }}>{midweekWhen}</div>
          </div>
          <div style={{ flex: '2 1 320px' }}>
            <div className="band-label">Location</div>
            <div style={{ fontSize: 18, fontWeight: 500, marginTop: 6 }}>{say(church.address, 'CHURCH ADDRESS', 'Address coming soon')}</div>
          </div>
          <a href={church.mapsUrl || '/services/#visit'} className="btn btn-dark" {...out(church.mapsUrl || '')}>Directions</a>
        </div>
      </section>

      <section id="sermons" className="wrap section">
        <div className="label">Latest message</div>
        <div className="row" style={{ marginTop: 16, gap: 32, alignItems: 'flex-end' }}>
          <Photo src={latest?.art} label="Message video" style={{ flex: '3 1 560px', aspectRatio: '16 / 9' }} />
          <div style={{ flex: '1 1 280px' }}>
            <h2 className="display h2">{say(latest?.title, 'MESSAGE TITLE', 'Sunday messages')}</h2>
            <div className="muted" style={{ marginTop: 12 }}>
              {church.pastor.name}
              {latest?.date ? ` · ${latest.date}` : PREVIEW ? ' · [DATE]' : ''}
            </div>
            {!latest && !PREVIEW && <p className="muted" style={{ margin: '8px 0 0' }}>New messages will appear here soon.</p>}
            <div className="row" style={{ marginTop: 22, gap: 10 }}>
              <a href={latest?.watchUrl || watchUrl} className="btn btn-light" {...out(latest?.watchUrl || watchUrl)}>Watch</a>
              <a href={latest?.listenUrl || '/sermons/'} className="btn btn-line" {...out(latest?.listenUrl || '')}>Listen</a>
            </div>
            <Link href="/sermons/" style={{ display: 'inline-block', marginTop: 18, fontWeight: 700 }}>All messages</Link>
          </div>
        </div>
      </section>

      <section style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div className="wrap row steps" style={{ padding: 0 }}>
          {steps.map((s) => (
            <a key={s.title} href={s.href} {...out(s.href)} style={{ flex: '1 1 260px', padding: '44px var(--pad)', color: '#fff', textDecoration: 'none' }}>
              <div className="display" style={{ fontSize: 34 }}>{s.title}</div>
              <div className="muted" style={{ marginTop: 8 }}>{s.text}</div>
            </a>
          ))}
        </div>
      </section>

      <section id="about" className="wrap section row" style={{ gap: 48, alignItems: 'center' }}>
        <Photo src={church.photos.pastor} alt={church.pastor.name} label={church.pastor.name} gray style={{ flex: '1 1 400px', aspectRatio: '1 / 1' }} />
        <div style={{ flex: '1 1 400px' }}>
          <div className="label">{church.pastor.role}</div>
          <h2 className="display h2-xl" style={{ margin: '12px 0 18px', fontSize: 'clamp(44px, 6.5vw, 67px)' }}>{church.pastor.name}</h2>
          <p className="lead soft" style={{ margin: '0 0 24px' }}>
            {say(church.pastor.bio[0], 'A FEW LINES ABOUT PASTOR JOE ABUTU AND THE VISION OF THE CHURCH', `${church.pastor.name} leads ${church.name}, a church family raised on the Word.`)}
          </p>
          <Link href="/about/" className="text-link">Our story and leaders</Link>
        </div>
      </section>

      <section id="events" style={{ background: 'linear-gradient(180deg, var(--surface) 0%, #2a0f19 100%)' }}>
        <div className="wrap section">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 28 }}>
            <h2 className="display h2-xl">What&apos;s on</h2>
            <Link href="/services/#events" style={{ fontWeight: 700 }}>All events</Link>
          </div>
          <div className="line-list">
            {events.length > 0 || PREVIEW ? (
              (events.length ? events : [{}, {}, {}]).map((e, i) => (
                <div key={i} className="row" style={{ alignItems: 'center', gap: '12px 32px', padding: '24px 0' }}>
                  <div className="display" style={{ flex: '0 0 160px', fontSize: 26, color: 'var(--label)' }}>{say(e.date, 'DATE', '')}</div>
                  <div style={{ flex: '1 1 320px', fontSize: 21, fontWeight: 700 }}>{say(e.name, 'EVENT NAME', '')}</div>
                  <div className="muted" style={{ flex: '0 1 220px' }}>{say(e.when, 'TIME · PLACE', '')}</div>
                  <a href={e.url || '/services/#events'} style={{ fontWeight: 700 }}>Details</a>
                </div>
              ))
            ) : (
              <div className="row" style={{ alignItems: 'center', gap: '12px 32px', padding: '24px 0' }}>
                <div className="display" style={{ flex: '0 0 160px', fontSize: 26, color: 'var(--label)' }}>Soon</div>
                <div style={{ flex: '1 1 320px', fontSize: 21, fontWeight: 700 }}>New programmes are on the way</div>
                <Link href="/services/" style={{ fontWeight: 700 }}>Service times</Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="give" className="wrap section row" style={{ gap: 24 }}>
        <div style={{ flex: '2 1 520px', padding: 44, background: '#fff', color: 'var(--ground)' }}>
          <h2 className="display h2-xl">Give online</h2>
          <p style={{ margin: '12px 0 24px', fontSize: 17, lineHeight: 1.6, maxWidth: 480, color: '#333' }}>
            Tithes, offerings and partnership by card, transfer or USSD, kept safe by Paystack.
          </p>
          <div className="row" style={{ gap: 10 }}>
            {['Tithe', 'Offering', 'Partnership'].map((t) => (
              <Link key={t} href={`/give/?for=${encodeURIComponent(t)}`} className="btn btn-dark">{t}</Link>
            ))}
          </div>
          <div style={{ marginTop: 26, fontSize: 15, color: '#333' }}>
            {church.giving.bank ? (
              <>Bank transfer: {church.giving.bank.bank} · {church.giving.bank.name} · <strong style={{ color: 'var(--ground)' }}>{church.giving.bank.number}</strong></>
            ) : PREVIEW ? (
              <>Bank transfer: [BANK NAME] · [ACCOUNT NAME] · <strong style={{ color: 'var(--ground)' }}>[ACCOUNT NUMBER]</strong></>
            ) : (
              <>Bank transfer details coming soon.</>
            )}
          </div>
        </div>
        <div className="band-grad" style={{ flex: '1 1 320px', padding: 40, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
          <div>
            <div className="band-label">Every morning</div>
            <h3 className="display" style={{ fontSize: 34, margin: '10px 0' }}>Daily Communion Devotional</h3>
            <p style={{ margin: 0, lineHeight: 1.55 }}>A word for today from {church.pastor.name}.</p>
          </div>
          <a href={church.devotionalUrl} className="btn btn-dark" style={{ alignSelf: 'flex-start' }}>Read today</a>
        </div>
      </section>
    </main>
  );
}
