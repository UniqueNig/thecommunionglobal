'use client';

// The giving form. With the church's Paystack public key set (content/church.js),
// "Give" opens Paystack's secure payment window: card, transfer or USSD.
// Without it, the button says online giving opens soon.

import { useEffect, useState } from 'react';
import { LockIcon } from './Icons';

const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');

function loadPaystack() {
  if (window.PaystackPop) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://js.paystack.co/v2/inline.js';
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

export default function GiveForm({ types, amounts, paystackKey }) {
  const [type, setType] = useState(types[0]);
  const [amount, setAmount] = useState(amounts[1] ?? amounts[0]);
  const [other, setOther] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);

  // Links like /give/?for=Tithe pick the giving type.
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get('for');
    if (want && types.includes(want)) setType(want);
  }, [types]);

  const value = other ? Number(other) : amount;

  async function give() {
    if (!paystackKey) {
      setStatus({ kind: 'info', text: "Online giving isn't switched on yet. Please use the bank transfer details for now." });
      return;
    }
    if (!value || value < 100) return setStatus({ kind: 'error', text: 'Please choose an amount of at least ₦100.' });
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setStatus({ kind: 'error', text: 'Please type your email, so we can send your receipt.' });
    setStatus({ kind: '', text: '' });
    setBusy(true);
    try {
      await loadPaystack();
      const popup = new window.PaystackPop();
      popup.newTransaction({
        key: paystackKey,
        email: email.trim(),
        amount: Math.round(value * 100),
        currency: 'NGN',
        metadata: {
          custom_fields: [
            { display_name: 'Giving for', variable_name: 'giving_for', value: type },
            { display_name: 'Name', variable_name: 'giver_name', value: name.trim() || 'Not given' },
          ],
        },
        onSuccess: () => {
          setBusy(false);
          setStatus({ kind: 'ok', text: `Thank you! Your ${type.toLowerCase()} of ${naira(value)} was received. A receipt is on its way to your email.` });
        },
        onCancel: () => setBusy(false),
      });
    } catch {
      setBusy(false);
      setStatus({ kind: 'error', text: "We couldn't open the payment window. Check your connection and try again." });
    }
  }

  const colour = { error: 'var(--error)', ok: 'var(--ok)', info: 'var(--soft)' }[status.kind];

  return (
    <form className="form-card glass glass-strong" style={{ flex: '3 1 560px', alignSelf: 'flex-start', gap: 26, padding: 40 }} onSubmit={(e) => { e.preventDefault(); give(); }}>
      <div>
        <div className="field-name" style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>What are you giving?</div>
        <div role="group" aria-label="What are you giving" className="row" style={{ gap: 8 }}>
          {types.map((t) => (
            <button key={t} type="button" className="pick" aria-pressed={t === type} onClick={() => setType(t)}>{t}</button>
          ))}
        </div>
      </div>
      <div>
        <div className="field-name" style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Amount</div>
        <div role="group" aria-label="Amount" className="row" style={{ gap: 8 }}>
          {amounts.map((n) => (
            <button key={n} type="button" className="pick" aria-pressed={!other && n === amount} onClick={() => { setAmount(n); setOther(''); }}>{naira(n)}</button>
          ))}
        </div>
        <div className="field" style={{ marginTop: 12, maxWidth: 280 }}>
          <label htmlFor="g-other" style={{ fontWeight: 500, color: 'var(--soft)' }}>Or type another amount (₦)</label>
          <input id="g-other" type="number" min="100" inputMode="numeric" placeholder="e.g. 15000" value={other} onChange={(e) => setOther(e.target.value)} />
        </div>
      </div>
      <div className="row" style={{ gap: 16 }}>
        <div className="field" style={{ flex: '1 1 220px' }}>
          <label htmlFor="g-name">Your name</label>
          <input id="g-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field" style={{ flex: '1 1 220px' }}>
          <label htmlFor="g-email">Email, for your receipt</label>
          <input id="g-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </div>
      {status.text && <p role={status.kind === 'error' ? 'alert' : 'status'} style={{ margin: 0, color: colour, fontWeight: 700 }}>{status.text}</p>}
      <button type="submit" className="btn btn-grad" style={{ padding: 19, fontSize: 16 }} disabled={busy}>
        {busy ? 'Opening Paystack…' : paystackKey ? `Give ${value ? naira(value) : ''} · ${type}` : 'Online giving opens soon'}
      </button>
      <div className="note" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <LockIcon /> Card, bank transfer or USSD, kept safe by Paystack. Your card details never reach us.
      </div>
    </form>
  );
}
