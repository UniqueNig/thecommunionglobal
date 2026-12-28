'use client';

// The three pages that are one long form with a Save button: Times and contact,
// About and leaders, Giving.

import { useState } from 'react';
import { Head } from './Admin';
import { call } from './api';
import { Act, Card, Field, PhotoBox, Tag, useAdmin } from './ui';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Holds what is typed. Only fields that were changed are sent, so nobody's work is overwritten. */
function useForm(section) {
  const { state, change, say, dirty } = useAdmin();
  const saved = state.docs[section];
  const [edits, setEdits] = useState({});
  const doc = { ...saved, ...edits };
  const set = (k) => (v) => { dirty.current = true; setEdits((e) => ({ ...e, [k]: v })); };
  const changed = () => Object.fromEntries(Object.entries(edits).filter(([k, v]) => !same(v, saved[k])));
  const setRow = (k, id, part) => set(k)(doc[k].map((r) => (r.id === id ? { ...r, ...part } : r)));
  const drop = (k, id) => set(k)(doc[k].filter((r) => r.id !== id));
  const add = (k, row) => { const id = crypto.randomUUID(); set(k)([...doc[k], { id, ...row }]); return id; };
  const field = (k, label, rest) => <Field label={label} value={doc[k]} set={set(k)} {...rest} />;
  async function save(ready = (x) => x) {
    const fields = ready(changed());
    if (!Object.keys(fields).length) { setEdits({}); dirty.current = false; return say('Nothing to save: no changes yet.'); }
    const r = await change('PATCH', `section/${section}`, { fields });
    setEdits({});
    dirty.current = false;
    return say(r.alerted === false ? 'Saved. The alert email could not reach everyone, so please tell the others yourself.' : 'Saved. It shows on the website within a minute.');
  }
  return { doc, set, setRow, drop, add, field, save, changed };
}

/** Opens the website with the unsaved changes, for you only. */
export async function preview(section, fields, path) {
  const w = window.open('', '_blank'); // opened first, or the browser blocks it
  try {
    const { id } = await call('POST', 'preview', { section, fields });
    if (w) { w.opener = null; w.location = `${path}?preview=${id}`; } else window.location = `${path}?preview=${id}`;
  } catch (e) { w?.close(); throw e; }
}

const SaveBar = ({ section, path, form, ready = (x) => x }) => (
  <div className="glass adm-save">
    <span>Shows on the website about a minute after you save.</span>
    <div className="adm-btns"><Act run={() => preview(section, ready(form.changed()), path)}>Preview</Act><Act main run={() => form.save(ready)}>Save changes</Act></div>
  </div>
);

export function Contact({ heading }) {
  const f = useForm('contact');
  return (
    <>
      <Head heading={heading} title="Times and contact">Used on every page, in the footer and by the WhatsApp buttons.</Head>
      <Card title="Service times" right={<button type="button" className="b" onClick={() => f.add('services', { name: '', day: '', time: '' })}>Add a service</button>}>
        {f.doc.services.map((s) => (
          <div key={s.id} className="adm-row" style={{ alignItems: 'flex-end' }}>
            <Field label="Service name" value={s.name} set={(name) => f.setRow('services', s.id, { name })} flex="2 1 200px" />
            <Field label="Day" value={s.day} set={(day) => f.setRow('services', s.id, { day })} flex="1 1 130px" />
            <Field label="Time" type="time" value={s.time} set={(time) => f.setRow('services', s.id, { time })} flex="1 1 130px" />
            <button type="button" className="b" aria-label={`Remove ${s.name || 'this service'}`} onClick={() => f.drop('services', s.id)}>Remove</button>
          </div>
        ))}
      </Card>
      <Card title="Contact">
        <div className="adm-row">{f.field('address', 'Church address', { flex: '2 1 300px' })}{f.field('landmark', 'Landmark', { placeholder: 'Opposite…' })}</div>
        <div className="adm-row">{f.field('phone', 'Phone', { type: 'tel' })}{f.field('whatsapp', 'WhatsApp number', { type: 'tel', note: 'Visit, prayer and testimony messages come here.' })}{f.field('email', 'Email', { type: 'email' })}</div>
        <div className="adm-row">{f.field('mapsUrl', 'Google Maps link', { inputMode: 'url' })}{f.field('liveUrl', 'Live service link', { placeholder: 'YouTube or Facebook', inputMode: 'url' })}</div>
      </Card>
      <Card title="First visit">
        <div className="adm-row">{f.field('visitLength', 'How long is the service?', { placeholder: 'About 2 hours' })}{f.field('visitDress', 'What should people wear?')}</div>
        <div className="adm-row">{f.field('visitChildren', 'What about children?')}{f.field('visitParking', 'Where do they park?')}</div>
      </Card>
      <Card title="Social media">
        <p className="adm-note">Paste the link to each page. Only the ones you fill in show in the footer.</p>
        <div className="adm-row">{f.field('youtube', 'YouTube')}{f.field('instagram', 'Instagram')}{f.field('facebook', 'Facebook')}</div>
        <div className="adm-row">{f.field('tiktok', 'TikTok')}{f.field('x', 'X')}{f.field('telegram', 'Telegram')}</div>
        {f.field('whatsappChannel', 'WhatsApp channel', { flex: 'none' })}
      </Card>
      <SaveBar section="contact" path="/services/" form={f} />
    </>
  );
}

export function About({ heading }) {
  const f = useForm('about'), wide = { flex: '1 1 280px' };
  const [open, setOpen] = useState('');
  return (
    <>
      <Head heading={heading} title="About and leaders">Everything on the About page.</Head>
      <Card title="Our story">
        <div className="adm-row">{f.field('story1', 'How and when the church started', { area: 3, ...wide })}{f.field('story2', 'Where the church is today', { area: 3, ...wide })}</div>
        <div className="adm-row">{f.field('vision', 'Vision', { area: 2, ...wide })}{f.field('mission', 'Mission', { area: 2, ...wide })}</div>
      </Card>
      <Card title="What we believe">
        <div className="adm-row">{f.field('belief1', 'The Bible', { area: 2, ...wide })}{f.field('belief2', 'Jesus Christ', { area: 2, ...wide })}</div>
        <div className="adm-row">{f.field('belief3', 'The Holy Spirit', { area: 2, ...wide })}{f.field('belief4', 'Communion', { area: 2, ...wide })}</div>
      </Card>
      <Card title="Pastor">
        <div className="adm-row">{f.field('pastorName', 'Name')}{f.field('pastorRole', 'Role')}</div>
        {f.field('pastorBio', 'About the pastor', { area: 4, flex: 'none', note: 'The first paragraph also shows on the home page. Leave an empty line between paragraphs.' })}
      </Card>
      <Card title="Leaders" right={<button type="button" className="b" onClick={() => setOpen(f.add('leaders', { name: '', role: '', photo: '' }))}>Add a leader</button>}>
        {f.doc.leaders.length === 0 && <p className="adm-note">No leaders yet.</p>}
        <div className="adm-lead">
          {f.doc.leaders.map((l) => (
            <div key={l.id}>
              <PhotoBox value={l.photo} set={(photo) => f.setRow('leaders', l.id, { photo })} empty="Add photo" title="Leader photo" />
              {open === l.id ? (
                <>
                  <Field label="Name" value={l.name} set={(name) => f.setRow('leaders', l.id, { name })} flex="none" />
                  <Field label="Role" value={l.role} set={(role) => f.setRow('leaders', l.id, { role })} flex="none" />
                  <div className="adm-btns"><button type="button" className="b" onClick={() => setOpen('')}>Done</button><button type="button" className="b" onClick={() => f.drop('leaders', l.id)}>Remove</button></div>
                </>
              ) : (
                <div className="adm-split"><div className="adm-two" style={{ flex: '1 1 70px' }}><b>{l.name || '[NAME]'}</b><span>{l.role || '[ROLE]'}</span></div><button type="button" className="b" aria-label={`Edit ${l.name || 'this leader'}`} onClick={() => setOpen(l.id)}>Edit</button></div>
              )}
            </div>
          ))}
        </div>
      </Card>
      <Card title="Ministries and departments" right={<button type="button" className="b" onClick={() => setOpen(f.add('ministries', { name: '', when: '' }))}>Add a ministry</button>}>
        <div>
          {f.doc.ministries.map((m) => (open === m.id ? (
            <div key={m.id} className="adm-line" style={{ alignItems: 'flex-end' }}>
              <Field label="Ministry" value={m.name} set={(name) => f.setRow('ministries', m.id, { name })} />
              <Field label="Day and time" value={m.when} set={(x) => f.setRow('ministries', m.id, { when: x })} placeholder="Saturdays · 4 pm" />
              <div className="adm-btns"><button type="button" className="b" onClick={() => setOpen('')}>Done</button><button type="button" className="b" onClick={() => f.drop('ministries', m.id)}>Remove</button></div>
            </div>
          ) : (
            <div key={m.id} className="adm-line"><div className="adm-two"><b>{m.name || '[NAME]'}</b><span>{m.when || '[DAY · TIME]'}</span></div><button type="button" className="b" aria-label={`Edit ${m.name || 'this ministry'}`} onClick={() => setOpen(m.id)}>Edit</button></div>
          )))}
        </div>
        {f.field('departments', 'Departments people can join', { flex: 'none', placeholder: 'Ushering, media, protocol and more' })}
      </Card>
      <SaveBar section="about" path="/about/" form={f} />
    </>
  );
}

export function Giving({ heading }) {
  const f = useForm('giving'), [edit, setEdit] = useState(false);
  // Shown as plain text boxes, saved as lists
  const [types, setTypes] = useState(null), [amounts, setAmounts] = useState(null);
  const split = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
  const type = (k, setter, conv) => (v) => { setter(v); f.set(k)(split(v).map(conv)); };
  return (
    <>
      <Head heading={heading} title="Giving">Only the owner and the church admin can open this page.</Head>
      <Card title="Bank account">
        <div className="adm-row">{f.field('bankName', 'Bank name')}{f.field('accountName', 'Account name')}{f.field('accountNumber', 'Account number', { inputMode: 'numeric' })}</div>
        <div className="adm-box"><strong>Extra safety.</strong> Changing the account asks for your password again, and the owner and church admin both get an email about it.</div>
      </Card>
      <Card title="Online giving with Paystack">
        {f.field('paystackKey', 'Paystack public key', { placeholder: 'pk_live_…', flex: 'none', autoComplete: 'off', spellCheck: false, note: 'Only the public key. Keys that start with sk_ are secret, and this box will refuse them.' })}
      </Card>
      <Card title="Giving choices" right={<button type="button" className="b" onClick={() => setEdit(!edit)}>{edit ? 'Done' : 'Edit choices'}</button>}>
        {edit ? <Field label="Choices, with commas between them" value={types ?? f.doc.types.join(', ')} set={type('types', setTypes, String)} flex="none" /> : <div className="adm-btns">{f.doc.types.map((t) => <Tag key={t}>{t}</Tag>)}</div>}
        <Field label="Quick amounts, in naira" value={amounts ?? f.doc.amounts.join(', ')} set={type('amounts', setAmounts, Number)} flex="none" note="Commas between them, and none inside a number: 1000, 5000" />
      </Card>
      <Card title="More details">
        <div className="adm-row">{f.field('partnership', 'What partners support or receive', { area: 2, flex: '1 1 280px' })}{f.field('abroad', 'How people abroad can give', { area: 2, flex: '1 1 280px' })}</div>
      </Card>
      <SaveBar section="giving" path="/give/" form={f} />
    </>
  );
}
