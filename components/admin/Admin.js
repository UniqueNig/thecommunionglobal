'use client';

// The admin: works out who is here, shows the login or the screens, and keeps
// everything the screens share. Screens are addresses like /admin/#sermons.

import { useCallback, useEffect, useRef, useState } from 'react';
import { can, ROLES } from '@/lib/schema';
import { themeFor } from '@/lib/themes';
import { call, makeProof } from './api';
import Door from './Door';
import { Act, Ctx, Dialog, Field, Icon, Logo } from './ui';
import Home from './Home';
import Sermons from './Sermons';
import Events from './Events';
import { About, Contact, Giving } from './Forms';
import Photos from './Photos';
import Look from './Look';
import People from './People';

const NAV = [['home', 'Home', Home], ['sermons', 'Sermons', Sermons], ['events', 'Events', Events], ['contact', 'Times and contact', Contact], ['about', 'About and leaders', About], ['giving', 'Giving', Giving], ['photos', 'Photos', Photos], ['look', 'Look', Look], ['people', 'People', People]];
const LEAVE = 'You have changes that are not saved. Leave without saving?';

export default function Admin() {
  const [me, setMe] = useState(null), [state, setState] = useState(null), [failed, setFailed] = useState('');
  const [page, setPage] = useState('home'), [token, setToken] = useState('');
  const [toast, setToast] = useState(null), [ask, setAsk] = useState(null), [menu, setMenu] = useState(false);
  const dirty = useRef(false), shown = useRef('home'), heading = useRef(null);

  const say = useCallback((text, bad = false) => setToast({ text, bad, at: Date.now() }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), toast.bad ? 9000 : 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const reload = useCallback(async () => {
    try { setState(await call('GET', 'state')); } catch (e) {
      if (e.loggedOut) { setState(null); setMe((m) => ({ ...m, user: null })); }
      throw e;
    }
  }, []);
  const start = useCallback(async () => {
    setFailed('');
    try {
      const m = await call('GET', 'me');
      if (m.user) await reload();
      setMe(m);
    } catch (e) { setFailed(e.message); }
  }, [reload]);
  useEffect(() => { start(); }, [start]);

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      if (h.startsWith('password=')) {
        setToken(h.slice(9));
        window.history.replaceState(null, '', '/admin/'); // keep the one-time link out of the history
        return;
      }
      const next = NAV.some(([id]) => id === h) ? h : 'home';
      if (next === shown.current) return;
      if (dirty.current && !window.confirm(LEAVE)) { window.history.replaceState(null, '', `#${shown.current}`); return; }
      dirty.current = false;
      shown.current = next;
      setPage(next);
      setMenu(false);
      window.scrollTo(0, 0);
      requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    };
    const stay = (e) => { if (dirty.current) e.preventDefault(); };
    read();
    window.addEventListener('hashchange', read);
    window.addEventListener('beforeunload', stay);
    return () => { window.removeEventListener('hashchange', read); window.removeEventListener('beforeunload', stay); };
  }, []);

  const theme = state?.look.theme;
  useEffect(() => { if (theme) document.documentElement.dataset.theme = themeFor(theme).id; }, [theme]);

  /** Sends a change. If the server wants the password first (money), asks and sends again. */
  const change = useCallback(async (method, path, data = {}) => {
    const send = async (proof) => {
      let r;
      try { r = await call(method, path, proof ? { ...data, proof } : data); } catch (e) {
        if (e.loggedOut) { setState(null); setMe((m) => ({ ...m, user: null })); }
        throw e;
      }
      await reload();
      return r;
    };
    try { return await send(); } catch (e) {
      if (!e.needPassword) throw e;
      return new Promise((ok, no) => setAsk({ send, ok, no }));
    }
  }, [reload]);

  let inside;
  const user = state?.user;
  if (failed) inside = <div className="adm-door"><div className="glass glass-strong"><Logo /><h1>We couldn&apos;t open the admin</h1><p className="soft">{failed}</p><button type="button" className="b main" onClick={start}>Try again</button></div></div>;
  else if (!me) inside = <div className="adm-door"><p role="status" style={{ textAlign: 'center' }}>Opening the admin…</p></div>;
  else if (token || !user) inside = <Door me={me} token={token} dropToken={() => setToken('')} done={() => { setToken(''); return start(); }} />;
  else {
    const nav = NAV.filter(([id]) => id === 'home' || can(user.role, id));
    const [here, , Page] = nav.find(([id]) => id === page) || nav[0];
    inside = (
      <div className="adm-in">
        <aside className="glass adm-side">
          <div className="adm-top">
            <Logo />
            <button type="button" className="adm-menu" aria-expanded={menu} aria-controls="adm-nav" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'} size={22} /></button>
          </div>
          <nav id="adm-nav" className={menu ? 'adm-nav open' : 'adm-nav'} aria-label="Admin">
            {nav.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={id === here ? 'page' : undefined} onClick={() => setMenu(false)}><Icon name={id} />{name}</a>)}
            <div className="adm-who">Signed in as<br /><strong>{user.name}</strong> · {ROLES[user.role]}</div>
            <button type="button" className="adm-link" onClick={async () => {
              if (dirty.current && !window.confirm(LEAVE)) return;
              dirty.current = false;
              try { await call('POST', 'logout'); setState(null); setMe({ ...me, user: null }); } catch (e) { say(e.message, true); }
            }}>Log out</button>
          </nav>
        </aside>
        <main className="adm-main"><Page key={here} heading={heading} /></main>
      </div>
    );
  }
  return (
    <Ctx.Provider value={{ state, user, say, reload, change, dirty }}>
      <div className="adm">{inside}</div>
      {ask && <AskPassword email={user?.email} ask={ask} close={() => setAsk(null)} />}
      {toast && <Toast key={toast.at} {...toast} />}
    </Ctx.Provider>
  );
}

/** A short message at the bottom. A popover, so it shows above an open window too. */
function Toast({ text, bad }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showPopover?.(); }, []);
  return <div ref={ref} popover="manual" role={bad ? 'alert' : 'status'} className={bad ? 'adm-toast bad' : 'adm-toast'}>{text}</div>;
}

function AskPassword({ email, ask, close }) {
  const [pass, setPass] = useState(''), [error, setError] = useState('');
  const stop = () => { close(); ask.no(new Error('')); };
  const go = async () => {
    setError('');
    try { const r = await ask.send(await makeProof(email, pass)); close(); ask.ok(r); } catch (e) { setError(e.message); }
  };
  return (
    <Dialog title="Your password, please" close={stop}>
      <p className="adm-note">This changes where the church&apos;s money goes, so we check it&apos;s really you.</p>
      <Field label="Password" type="password" autoComplete="current-password" value={pass} set={setPass} flex="none" />
      {error && <p role="alert" className="adm-error">{error}</p>}
      <div className="adm-btns"><Act main run={go}>Confirm the change</Act><button type="button" className="b" onClick={stop}>Cancel</button></div>
    </Dialog>
  );
}

export function Head({ heading, title, children }) {
  return <header className="adm-head"><h1 ref={heading} tabIndex={-1}>{title}</h1><p>{children}</p></header>;
}
