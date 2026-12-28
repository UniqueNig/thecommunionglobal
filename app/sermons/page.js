import { GlowHero } from '@/components/PhotoHero';
import Photo from '@/components/Photo';
import SermonList from '@/components/SermonList';
import { church } from '@/content/church';
import { fill, has, PREVIEW } from '@/lib/fill';

export const metadata = {
  title: 'Sermons',
  description: `Watch and listen to messages from ${church.pastor.name} and ${church.name}.`,
  alternates: { canonical: '/sermons/' },
};

export default function Sermons() {
  const latest = church.latestMessage;
  const series = church.series.length ? church.series : PREVIEW ? [{}, {}, {}] : [];
  const messages = church.messages.length
    ? church.messages
    : PREVIEW
      ? ['Video', 'Audio', 'Video', 'Video', 'Audio', 'Video'].map((kind) => ({ kind, title: '[MESSAGE TITLE]', date: '[DATE]' }))
      : [];
  const youtube = church.social.youtube;
  const channel = church.social.whatsapp;

  return (
    <main>
      <GlowHero>
        <div className="label">Sermons and media</div>
        <h1 className="display h1" style={{ marginTop: 12 }}>
          Hear <span className="grad-text">the Word</span> again.
        </h1>
      </GlowHero>

      {!latest && messages.length === 0 && (
        <section className="wrap" style={{ paddingBottom: 88 }}>
          <p className="lead muted" style={{ margin: 0, maxWidth: 620 }}>
            Messages are on their way to this page. Until then, join us live on Sunday.
          </p>
        </section>
      )}

      {(latest || PREVIEW) && (
        <section className="wrap" style={{ paddingBottom: 80 }}>
          <div className="row" style={{ gap: 32, alignItems: 'stretch' }}>
            <Photo src={latest?.art || church.photos.message} label="Latest message video" style={{ flex: '3 1 560px', aspectRatio: '16 / 9' }} />
            <div className="glass card" style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 24 }}>
              <div>
                <div className="label">Latest message</div>
                <h2 className="display" style={{ margin: '12px 0 10px', fontSize: 36 }}>{fill(latest?.title, 'MESSAGE TITLE')}</h2>
                <div className="muted">{church.pastor.name} · {fill(latest?.date, 'DATE')}</div>
                {fill(latest?.series, 'SERIES NAME') && <div className="muted" style={{ marginTop: 6 }}>Series: {fill(latest?.series, 'SERIES NAME')}</div>}
              </div>
              <div className="row" style={{ gap: 10 }}>
                <a href={latest?.watchUrl || '#'} target="_blank" rel="noopener" className="btn btn-grad">Watch</a>
                {(latest?.listenUrl || PREVIEW) && <a href={latest?.listenUrl || '#'} target="_blank" rel="noopener" className="btn btn-line">Listen</a>}
              </div>
            </div>
          </div>
        </section>
      )}

      {series.length > 0 && (
        <section className="surface">
          <div className="wrap section">
            <h2 className="display h2-xl" style={{ marginBottom: 28 }}>Series</h2>
            <div className="row" style={{ gap: 20 }}>
              {series.map((s, i) => (
                <a key={i} href={s.url || '#'} style={{ flex: '1 1 320px', color: 'var(--ink)', textDecoration: 'none' }}>
                  <Photo src={s.art} label="Series artwork" style={{ width: '100%', aspectRatio: '16 / 10' }} />
                  <div className="display h3" style={{ marginTop: 14 }}>{fill(s.name, 'SERIES NAME')}</div>
                  <div className="muted" style={{ marginTop: 4 }}>{s.count ? `${s.count} messages` : '[NUMBER] messages'}</div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {messages.length > 0 && (
        <section id="all" className="wrap section">
          <SermonList messages={messages} pastor={church.pastor.name} />
        </section>
      )}

      {has(youtube) || has(channel) ? (
        <section className="wrap" style={{ paddingBottom: 88 }}>
          <div className="glass glass-strong card row" style={{ alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
            <div style={{ flex: '1 1 520px' }}>
              <h2 className="display" style={{ fontSize: 'clamp(34px, 4.5vw, 42px)' }}>Never miss a message</h2>
              <p style={{ margin: '8px 0 0', fontSize: 18 }}>Subscribe on YouTube or follow the church on WhatsApp to get each Sunday message.</p>
            </div>
            <div className="row" style={{ gap: 10 }}>
              {has(youtube) && <a href={youtube || '#'} target="_blank" rel="noopener" className="btn btn-grad">YouTube</a>}
              {has(channel) && <a href={channel || '#'} target="_blank" rel="noopener" className="btn btn-grad">WhatsApp</a>}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
