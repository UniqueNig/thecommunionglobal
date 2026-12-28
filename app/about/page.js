import Link from 'next/link';
import PhotoHero from '@/components/PhotoHero';
import Photo from '@/components/Photo';
import { church } from '@/content/church';
import { fill, has, PREVIEW, whatsappLink } from '@/lib/fill';

export const metadata = {
  title: 'About us',
  description: `The story, vision and beliefs of ${church.name}, and the leaders who serve with ${church.pastor.name}.`,
  alternates: { canonical: '/about/' },
};

export default function About() {
  const story = church.story.map((p, i) => fill(p, i === 0 ? 'HOW AND WHEN THE CHURCH STARTED' : 'WHERE THE CHURCH IS TODAY')).filter(Boolean);
  const bio = church.pastor.bio.map((p, i) => fill(p, i === 0 ? "PASTOR'S CALLING AND MINISTRY" : 'FAMILY, BOOKS OR OTHER WORK')).filter(Boolean);
  const beliefs = church.beliefs.filter((b) => has(b.text));
  const leaders = church.leaders.length ? church.leaders : PREVIEW ? [{}, {}, {}, {}] : [];
  const join = whatsappLink('Hello, I would like to join a department.');

  return (
    <main>
      <PhotoHero photo={church.photos.about} photoLabel="Church congregation photo" minHeight={480}>
        <div className="label">About us</div>
        <h1 className="display h1" style={{ marginTop: 12 }}>
          One family. One Word. <span className="grad-text">One Zion.</span>
        </h1>
      </PhotoHero>

      {story.length > 0 && (
        <section className="wrap section row" style={{ gap: 48 }}>
          <h2 className="display h2-xl" style={{ flex: '1 1 320px' }}>Our story</h2>
          <div className="soft" style={{ flex: '2 1 520px', fontSize: 19, lineHeight: 1.7 }}>
            {story.map((p, i) => <p key={i} style={{ margin: i ? '18px 0 0' : 0 }}>{p}</p>)}
          </div>
        </section>
      )}

      {has(church.vision) || has(church.mission) ? (
        <section className="band-grad">
          <div className="wrap row" style={{ padding: '72px var(--pad)', gap: '32px 64px' }}>
            {[['Our vision', church.vision, 'VISION STATEMENT'], ['Our mission', church.mission, 'MISSION STATEMENT']].map(([title, text, ph]) =>
              fill(text, ph) ? (
                <div key={title} style={{ flex: '1 1 420px' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase' }}>{title}</div>
                  <p className="display" style={{ margin: '12px 0 0', fontSize: 'clamp(26px, 3.2vw, 34px)', lineHeight: 1.1 }}>{fill(text, ph)}</p>
                </div>
              ) : null
            )}
          </div>
        </section>
      ) : null}

      {beliefs.length > 0 && (
        <section className="wrap section">
          <h2 className="display h2-xl" style={{ marginBottom: 32 }}>What we believe</h2>
          <div className="row" style={{ borderTop: '1px solid var(--line)' }}>
            {beliefs.map((b) => (
              <div key={b.title} style={{ flex: '1 1 260px', padding: '28px 28px 28px 0', borderBottom: '1px solid var(--line)' }}>
                <div className="display h3">{b.title}</div>
                <p className="muted" style={{ margin: '10px 0 0', lineHeight: 1.6 }}>{fill(b.text, `WHAT WE BELIEVE ABOUT ${b.title.toUpperCase()}`)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="surface">
        <div className="wrap section row" style={{ gap: 48, alignItems: 'center' }}>
          <Photo src={church.photos.pastor} alt={church.pastor.name} label={`${church.pastor.name} portrait`} style={{ flex: '1 1 400px', aspectRatio: '4 / 5' }} />
          <div style={{ flex: '1 1 400px' }}>
            <div className="label">{church.pastor.role}</div>
            <h2 className="display h2-xl" style={{ margin: '12px 0 20px' }}>{church.pastor.name}</h2>
            {bio.map((p, i) => <p key={i} className="lead soft" style={{ margin: '0 0 16px' }}>{p}</p>)}
            <Link href="/sermons/" className="btn btn-light" style={{ marginTop: 12 }}>Hear his messages</Link>
          </div>
        </div>
      </section>

      {leaders.length > 0 && (
        <section id="leaders" className="wrap section">
          <h2 className="display h2-xl" style={{ marginBottom: 32 }}>Our leaders</h2>
          <div className="row" style={{ gap: 24 }}>
            {leaders.map((l, i) => (
              <div key={i} style={{ flex: '1 1 230px' }}>
                <Photo src={l.photo} alt={l.name} label="Leader photo" style={{ width: '100%', aspectRatio: '1 / 1' }} />
                <div style={{ marginTop: 14, fontSize: 20, fontWeight: 700 }}>{fill(l.name, 'NAME')}</div>
                <div className="muted" style={{ marginTop: 4 }}>{fill(l.role, 'ROLE')}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="ministries" className="surface">
        <div className="wrap section">
          <h2 className="display h2-xl">A place for everyone</h2>
          <p className="muted" style={{ margin: '12px 0 32px', fontSize: 18 }}>Find your people. Every group meets regularly and welcomes new faces.</p>
          <div className="row" style={{ gap: 16 }}>
            {church.ministries.map((m) => (
              <div key={m.name} style={{ flex: '1 1 320px', padding: 28, background: 'var(--ground)', border: '1px solid var(--line)' }}>
                <div className="display h3">{m.name}</div>
                {fill(m.when, 'DAY · TIME') && <div className="muted" style={{ marginTop: 8 }}>{fill(m.when, 'DAY · TIME')}</div>}
              </div>
            ))}
            <a
              href={join || '/services/#visit'}
              target={join ? '_blank' : undefined}
              rel={join ? 'noopener' : undefined}
              className="band-grad"
              style={{ flex: '1 1 320px', padding: 28, textDecoration: 'none' }}
            >
              <div className="display h3">Join a department</div>
              <div style={{ marginTop: 8, fontWeight: 500 }}>{fill(church.departments, 'LIST OF DEPARTMENTS') || 'Tell us where you would like to serve'}</div>
            </a>
          </div>
        </div>
      </section>

      <section className="wrap section row" style={{ alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
        <h2 className="display" style={{ flex: '1 1 560px', fontSize: 'clamp(40px, 6vw, 58px)' }}>Come worship with us this Sunday.</h2>
        <Link href="/services/#visit" className="btn btn-grad" style={{ padding: '18px 28px' }}>Plan your visit</Link>
      </section>
    </main>
  );
}
