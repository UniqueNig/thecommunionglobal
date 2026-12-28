'use client';

// All messages, with a search box and All / Video / Audio buttons.

import { useEffect, useState } from 'react';
import { PlayIcon } from './Icons';

const KINDS = ['All', 'Video', 'Audio'];

export default function SermonList({ messages, pastor }) {
  const [kind, setKind] = useState('All');
  const [q, setQ] = useState('');
  // Links like /sermons/?series=Faith#all show one series.
  useEffect(() => {
    const series = new URLSearchParams(window.location.search).get('series');
    if (series) setQ(series);
  }, []);

  const words = q.trim().toLowerCase();
  const shown = messages.filter(
    (m) => (kind === 'All' || m.kind === kind || (kind === 'Audio' && m.listenUrl)) && (!words || `${m.title} ${m.series || ''}`.toLowerCase().includes(words))
  );

  return (
    <>
      <div className="row" style={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, marginBottom: 28 }}>
        <h2 className="display h2-xl">All messages</h2>
        <div className="row" style={{ gap: 10, alignItems: 'center' }}>
          <label htmlFor="m-search" className="visually-hidden">Search messages</label>
          <input
            id="m-search"
            type="search"
            placeholder="Search by title or series"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ font: 'inherit', width: 260, maxWidth: '100%', minHeight: 46, padding: '12px 14px', background: 'var(--glass-strong)', border: '1px solid var(--edge)', borderRadius: 'var(--r-btn)', color: 'var(--ink)' }}
          />
          <div role="group" aria-label="Show" className="row" style={{ gap: 8 }}>
            {KINDS.map((k) => (
              <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>
            ))}
          </div>
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="muted" style={{ fontSize: 18 }}>No messages match that. Try another word.</p>
      ) : (
        <div className="row" style={{ gap: 24 }}>
          {shown.map((m, i) => {
            const url = (kind === 'Audio' && m.listenUrl) || m.url;
            return (
            <a key={i} href={url || '#'} target={url ? '_blank' : undefined} rel="noopener" style={{ flex: '1 1 320px', color: 'var(--ink)', textDecoration: 'none' }}>
              <div className="photo" style={{ width: '100%', aspectRatio: '16 / 9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {m.art && <img src={m.art} alt="" style={{ position: 'absolute', inset: 0 }} />}
                <span className="band-grad" style={{ position: 'relative', width: 56, height: 56, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <PlayIcon />
                </span>
                <span style={{ position: 'absolute', left: 12, bottom: 12, padding: '5px 9px', background: 'var(--ground)', borderRadius: 8, fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{kind === 'Audio' ? kind : m.kind}</span>
              </div>
              <div style={{ marginTop: 14, fontSize: 20, fontWeight: 700 }}>{m.title}</div>
              <div className="muted" style={{ marginTop: 4 }}>{m.preacher || pastor} · {m.date}</div>
            </a>
            );
          })}
        </div>
      )}
    </>
  );
}
