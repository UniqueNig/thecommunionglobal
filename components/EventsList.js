'use client';

// Upcoming events, with All / Special programmes buttons.

import { useState } from 'react';

export default function EventsList({ events }) {
  const [special, setSpecial] = useState(false);
  const shown = special ? events.filter((e) => e.special) : events;

  return (
    <>
      <div className="row" style={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, marginBottom: 28 }}>
        <h2 className="display h2-xl">What&apos;s on</h2>
        <div role="group" aria-label="Show events" className="row" style={{ gap: 8 }}>
          <button type="button" className="chip" aria-pressed={!special} onClick={() => setSpecial(false)}>All</button>
          <button type="button" className="chip" aria-pressed={special} onClick={() => setSpecial(true)}>Special programmes</button>
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="muted" style={{ fontSize: 18 }}>No special programmes coming up yet. Check back soon.</p>
      ) : (
        <div className="glass line-list" style={{ padding: '8px clamp(22px, 2.8vw, 36px)' }}>
          {shown.map((e, i) => (
            <div key={i} className="row" style={{ alignItems: 'center', gap: '12px 32px', padding: '26px 0' }}>
              <div className="display" style={{ flex: '0 0 160px', fontSize: 26, color: 'var(--label)' }}>{e.date}</div>
              <div style={{ flex: '1 1 320px' }}>
                <div style={{ fontSize: 21, fontWeight: 700 }}>{e.name}</div>
                {e.special && <div className="muted" style={{ marginTop: 4, fontSize: 13, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Special programme</div>}
              </div>
              <div className="muted" style={{ flex: '0 1 240px' }}>{e.when}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
