'use client';

// Everything before the admin opens: log in, forgot password, choose a password from
// a link, and making the owner's account the very first time.

import { useEffect, useRef, useState } from 'react';
import { call, makeProof } from './api';
import { Field, Logo } from './ui';

/** Cloudflare's "You're human" check. */
function Human({ siteKey, set, round }) {
  const box = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!siteKey) return undefined;
    let id, off = false;
    const draw = () => {
      if (off || !window.turnstile) return;
      id = window.turnstile.render(box.current, { sitekey: siteKey, size: 'flexible', theme: document.documentElement.dataset.theme === 'sky' ? 'light' : 'dark', callback: set, 'expired-callback': () => set(''), 'error-callback': () => { set(''); setFailed(true); } });
    };
    if (window.turnstile) draw();
    else {
      let s = document.getElementById('turnstile');
      if (!s) { s = Object.assign(document.createElement('script'), { id: 'turnstile', src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', async: true }); document.head.append(s); }
      s.addEventListener('load', draw);
      s.addEventListener('error', () => { s.remove(); setFailed(true); });
    }
    return () => { off = true; if (id) window.turnstile?.remove(id); };
  }, [siteKey, set, round]);
  if (!siteKey) return <p role="alert" className="adm-error">The human check isn&apos;t set up on Cloudflare yet.</p>;
  return <div><div ref={box} style={{ minHeight: 65 }} />{failed && <p role="alert" className="adm-error">The human check couldn&apos;t load. Check your connection and reload this page.</p>}</div>;
}

export default function Door({ me, token, dropToken, done }) {
  const [mode, setMode] = useState(token ? 'link' : me.setup ? 'setup' : 'login');
  const [email, setEmail] = useState(''), [name, setName] = useState(''), [code, setCode] = useState('');
  const [pass, setPass] = useState(''), [again, setAgain] = useState(''), [human, setHuman] = useState('');
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [round, setRound] = useState(0), [person, setPerson] = useState(null);

  useEffect(() => {
    if (mode !== 'link') return;
    call('POST', 'link', { token }).then((p) => { setPerson(p); setEmail(p.email); }, (e) => setError(e.message));
  }, [mode, token]);

  const choosing = mode === 'link' || mode === 'setup';
  async function send(e) {
    e.preventDefault();
    setError('');
    if (choosing && pass.length < 10) return setError('Please use at least 10 letters or numbers. Three or four words together work well.');
    if (choosing && pass !== again) return setError('The two passwords are not the same.');
    if (mode !== 'link' && !human) return setError('Please wait for the human check, then try again.');
    setBusy(true);
    try {
      if (mode === 'forgot') { await call('POST', 'forgot', { email, human }); setMode('sent'); return; }
      const proof = await makeProof(email, pass);
      await call('POST', mode, { email, name, code, human, proof, token });
      await done();
    } catch (x) {
      setError(x.message);
      setHuman('');
      setRound((r) => r + 1); // each human check works once
    } finally { setBusy(false); }
  }
  const go = (m) => { setMode(m); setError(''); setHuman(''); setPass(''); setAgain(''); };

  const TEXT = {
    login: ['Welcome back', 'Log in to update the church website.', 'Log in'],
    forgot: ['Forgot your password?', "Type your email and we'll send you a link to choose a new one.", 'Send the link'],
    sent: ['Check your email', "If that email has a login, a link is on its way. If nothing comes, ask the owner: they can make you a new link on the People page."],
    link: [person ? `Welcome, ${person.name}` : 'Choose your password', 'Choose a password. Only you should know it.', 'Save and log in'],
    setup: ['Set up the admin', "This makes the owner's login. It's only needed once.", 'Make my login'],
  };
  const [title, sub, button] = TEXT[mode];
  const dead = mode === 'link' && !person;
  return (
    <div className="adm-door">
      <form className="glass glass-strong" onSubmit={send}>
        <Logo />
        <div><h1>{title}</h1><p className="soft" style={{ marginTop: 8 }}>{sub}</p></div>
        {mode === 'setup' && <Field label="Setup code" value={code} set={setCode} autoComplete="off" required note="The code you saved on Cloudflare." />}
        {mode === 'setup' && <Field label="Your name" value={name} set={setName} autoComplete="name" required />}
        {mode !== 'sent' && !dead && <Field label="Email" type="email" value={email} set={setEmail} autoComplete="username" required readOnly={mode === 'link'} />}
        {(mode === 'login' || choosing) && !dead && <Field label="Password" type="password" value={pass} set={setPass} autoComplete={choosing ? 'new-password' : 'current-password'} required />}
        {choosing && !dead && <Field label="Password again" type="password" value={again} set={setAgain} autoComplete="new-password" required />}
        {['login', 'forgot', 'setup'].includes(mode) && <Human siteKey={me.turnstileKey} set={setHuman} round={round} />}
        {error && <p role="alert" className="adm-error">{error}</p>}
        {button && !dead && <button type="submit" className="b main" disabled={busy}>{busy ? 'One moment…' : button}</button>}
        {mode === 'login' && <button type="button" className="adm-link" style={{ alignSelf: 'center' }} onClick={() => go('forgot')}>Forgot your password?</button>}
        {(mode === 'forgot' || mode === 'sent' || mode === 'link') && <button type="button" className="adm-link" style={{ alignSelf: 'center' }} onClick={() => { dropToken(); go('login'); }}>Back to log in</button>}
      </form>
    </div>
  );
}
