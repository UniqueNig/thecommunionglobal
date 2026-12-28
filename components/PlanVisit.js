'use client';

// "Plan your visit": the visitor fills this in and it opens WhatsApp to the
// church with the message ready to send. No account or server is needed.

import { useState } from 'react';

export default function PlanVisit({ whatsapp }) {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [count, setCount] = useState('1');
  const [kids, setKids] = useState(false);
  const [error, setError] = useState('');

  function send() {
    if (!name.trim()) {
      setError('Please type your name.');
      return;
    }
    setError('');
    const when = date ? new Date(`${date}T12:00:00`).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' }) : 'this Sunday';
    const lines = [
      'Hello! I would like to visit the church.',
      `Name: ${name.trim()}`,
      `Coming: ${when}`,
      `Number of people: ${count || 1}`,
      kids ? 'I am bringing children.' : null,
    ].filter(Boolean);
    const digits = String(whatsapp).replace(/\D/g, '');
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  }

  return (
    <form className="form-card glass glass-strong" style={{ flex: '1 1 420px', alignSelf: 'flex-start' }} onSubmit={(e) => { e.preventDefault(); send(); }}>
      <div className="field">
        <label htmlFor="v-name">Your name</label>
        <input id="v-name" type="text" autoComplete="name" placeholder="First and last name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="row" style={{ gap: 16 }}>
        <div className="field" style={{ flex: '1 1 160px' }}>
          <label htmlFor="v-date">Which Sunday?</label>
          <input id="v-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field" style={{ flex: '1 1 120px' }}>
          <label htmlFor="v-count">How many of you?</label>
          <input id="v-count" type="number" min="1" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} />
        </div>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15 }}>
        <input type="checkbox" checked={kids} onChange={(e) => setKids(e.target.checked)} style={{ width: 20, height: 20, accentColor: 'var(--label)' }} />
        I&apos;m bringing children
      </label>
      {error && <p role="alert" style={{ margin: 0, color: 'var(--error)', fontWeight: 700 }}>{error}</p>}
      <button type="submit" className="btn btn-grad" style={{ marginTop: 6, padding: 17 }} disabled={!whatsapp}>
        {whatsapp ? "Let us know you're coming" : 'Booking opens soon'}
      </button>
      <p className="note" style={{ margin: 0 }}>
        {whatsapp ? 'This opens WhatsApp with your message ready. Just tap send.' : "You don't need to book. Just come, you're welcome."}
      </p>
    </form>
  );
}
