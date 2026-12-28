'use client';

// The small pieces the admin screens are made of.

import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { upload } from './api';

export const Ctx = createContext(null);
export const useAdmin = () => useContext(Ctx);

export const PATHS = {
  home: 'M3 11l9-7 9 7v9h-6v-6H9v6H3z', sermons: 'M7 4l13 8-13 8z', events: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  contact: 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  about: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5a6 6 0 0 1 3.5 5.5',
  giving: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z', photos: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M15.5 9.5h.01',
  look: 'M12 3a9 9 0 1 0 0 18c2 0 1.5-2 1-3s.5-2 2-2h2a4 4 0 0 0 4-4c0-5-4-9-9-9zM7.5 11h.01M11 7.5h.01M15.5 8.5h.01',
  people: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', menu: 'M3 6h18M3 12h18M3 18h18', close: 'M5 5l14 14M19 5L5 19',
};
export const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}><path d={PATHS[name]} /></svg>
);
export const Logo = () => (
  <>
    <img className="adm-logo on-dark" src="/logo-white.png" alt="The Communion City of Zion" />
    <img className="adm-logo on-light" src="/logo-navy.png" alt="The Communion City of Zion" />
  </>
);

export function Card({ title, right, children, as: Tag = 'section', ...rest }) {
  return (
    <Tag className="glass adm-card" {...rest}>
      {title && <div className="adm-split"><h2>{title}</h2>{right}</div>}
      {children}
    </Tag>
  );
}

/** A button that shows it is working, and shows the error if it fails. */
export function Act({ run, children, main, busy = 'One moment…', ...rest }) {
  const { say } = useAdmin();
  const [on, setOn] = useState(false);
  async function go() {
    setOn(true);
    try { await run(); } catch (e) { if (e.message) say(e.message, true); } finally { setOn(false); }
  }
  return <button type="button" className={main ? 'b main' : 'b'} disabled={on} onClick={go} {...rest}>{on ? busy : children}</button>;
}

export function Field({ label, value, set, area, options, note, flex, type = 'text', ...rest }) {
  const id = useId();
  const p = { id, value: value ?? '', onChange: (e) => set(e.target.value), 'aria-describedby': note ? `${id}n` : undefined, ...rest };
  return (
    <div className="adm-f" style={flex ? { flex } : undefined}>
      <label htmlFor={id}>{label}</label>
      {area ? <textarea rows={area} {...p} /> : options ? (
        <select {...p}>{options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>))}</select>
      ) : <input type={type} {...p} />}
      {note && <small id={`${id}n`}>{note}</small>}
    </div>
  );
}

export const Line = ({ title, sub, children }) => (
  <div className="adm-line">
    <div className="adm-two"><b>{title}</b><span>{sub}</span></div>
    <div className="adm-btns">{children}</div>
  </div>
);
export const Tag = ({ on, children }) => <span className={on ? 'adm-tag on' : 'adm-tag'}>{children}</span>;

/** A window over the page. Escape and Close shut it. */
export function Dialog({ title, close, children }) {
  const ref = useRef(null), id = useId();
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); d.querySelector('input:not([type=file])')?.focus(); }, []);
  return (
    <dialog ref={ref} className="adm-dialog" aria-labelledby={id} onCancel={(e) => { e.preventDefault(); close(); }}>
      <div className="adm-split"><h2 id={id}>{title}</h2><button type="button" className="b" onClick={close}>Close</button></div>
      {children}
    </dialog>
  );
}

/** A dashed box to drop files on, or tap to choose. `done` gets the uploaded addresses. */
export function Drop({ kind = 'photo', many, children, done }) {
  const { say } = useAdmin();
  const input = useRef(null);
  const [busy, setBusy] = useState(''), [over, setOver] = useState(false);
  async function take(list) {
    const files = [...list].slice(0, many ? 40 : 1);
    if (!files.length || busy) return;
    const urls = [], failed = [];
    for (const [i, f] of files.entries()) {
      const n = files.length > 1 ? `${i + 1} of ${files.length}: ` : '';
      setBusy(`${n}getting ready…`);
      try { urls.push(await upload(kind, f, (p) => setBusy(`${n}uploading ${p}%`))); } catch (e) { failed.push(files.length > 1 ? `${f.name}: ${e.message}` : e.message); }
    }
    setBusy('');
    if (failed.length) say(failed[0], true);
    if (urls.length) try { await done(urls); } catch (e) { say(e.message, true); }
  }
  return (
    <>
      <button type="button" className={over ? 'adm-drop over' : 'adm-drop'} disabled={Boolean(busy)} onClick={() => input.current.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}>
        <span aria-live="polite">{busy || children}</span>
      </button>
      <input ref={input} type="file" hidden multiple={many} accept={kind === 'audio' ? '.mp3,audio/mpeg' : 'image/*'} onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
    </>
  );
}

const SITE_PHOTOS = ['hero', 'about', 'services', 'message'].map((n) => `/photos/${n}.webp`);
export const usePhotos = () => [...useAdmin().state.media.map((m) => ({ url: `/media/${m.id}`, name: m.name, id: m.id })), ...SITE_PHOTOS.map((url) => ({ url, name: url.split('/').pop() }))];

/** Choose a photo: a new one, or one already uploaded. */
export function PhotoPicker({ title, close, pick, canRemove }) {
  const { reload } = useAdmin(), photos = usePhotos();
  const choose = async (url) => { await pick(url); close(); };
  return (
    <Dialog title={title} close={close}>
      <p className="adm-note">Tap a photo to use it, or add a new one.</p>
      <div className="adm-lib">
        <Drop done={async ([url]) => { await reload(); await choose(url); }}>Drop a photo here, or tap to choose</Drop>
        {photos.map((p) => <PickPic key={p.url} photo={p} choose={choose} />)}
      </div>
      {canRemove && <div><Act run={() => choose('')}>Use no photo</Act></div>}
    </Dialog>
  );
}
function PickPic({ photo, choose }) {
  const { say } = useAdmin();
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" className="pick-pic" disabled={busy} aria-label={`Use ${photo.name}`} onClick={async () => { setBusy(true); try { await choose(photo.url); } catch (e) { say(e.message, true); setBusy(false); } }}>
      <img className="adm-pic" src={photo.url} alt="" loading="lazy" />
    </button>
  );
}

/** The photo with a Change button, or a box to add one. Used for sermons and leaders. */
export function PhotoBox({ value, set, empty, title }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {value ? <img className="adm-pic" src={value} alt="" /> : <button type="button" className="adm-drop" onClick={() => setOpen(true)}>{empty}</button>}
      {value && <div><button type="button" className="b" onClick={() => setOpen(true)}>Change picture</button></div>}
      {open && <PhotoPicker title={title} close={() => setOpen(false)} pick={set} canRemove={Boolean(value)} />}
    </>
  );
}
