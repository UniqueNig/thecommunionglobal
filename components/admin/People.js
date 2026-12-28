'use client';

import { useState } from 'react';
import { ROLE_NOTES, ROLES } from '@/lib/schema';
import { Head } from './Admin';
import { Act, Card, Dialog, Field, Line, Tag, useAdmin } from './ui';

const ROLE_OPTIONS = ['media', 'admin', 'owner'].map((r) => [r, ROLES[r]]);

export default function People({ heading }) {
  const { state, user, change, say } = useAdmin();
  const blank = { name: '', email: '', role: 'media' };
  const [f, setF] = useState(blank), [invite, setInvite] = useState(null), [edit, setEdit] = useState(null);
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  return (
    <>
      <Head heading={heading} title="People">Who can log in, and what each person can change.</Head>
      <Card title="Add someone">
        <div className="adm-row"><Field label="Name" value={f.name} set={set('name')} autoComplete="off" /><Field label="Email" type="email" value={f.email} set={set('email')} autoComplete="off" /><Field label="Role" value={f.role} set={set('role')} options={ROLE_OPTIONS} note={ROLE_NOTES[f.role]} /></div>
        <div className="adm-split">
          <p className="adm-note" style={{ flex: '1 1 260px' }}>They get an email with a link to choose their own password. You can also copy the link and send it on WhatsApp.</p>
          <Act main run={async () => { const r = await change('POST', 'people', f); setInvite({ ...r, name: f.name }); setF(blank); }}>Send invite</Act>
        </div>
      </Card>
      <Card title="People who can log in">
        <div>
          {state.people.map((p) => (
            <Line key={p.id} title={p.name} sub={`${p.email} · ${p.active ? ROLE_NOTES[p.role] : 'Has not chosen a password yet'}`}>
              <Tag on={p.role === 'owner'}>{ROLES[p.role]}</Tag>
              {p.id !== user.id && (
                <>
                  <button type="button" className="b" aria-label={`Change role of ${p.name}`} onClick={() => setEdit({ ...p })}>Change role</button>
                  <Act aria-label={`New password link for ${p.name}`} run={async () => setInvite({ ...(await change('POST', `people/${p.id}/link`)), name: p.name })}>New link</Act>
                  <Act aria-label={`Remove ${p.name}`} run={async () => { if (window.confirm(`Remove ${p.name}? They are logged out at once.`)) { await change('DELETE', `people/${p.id}`); say(`${p.name} was removed.`); } }}>Remove</Act>
                </>
              )}
            </Line>
          ))}
        </div>
      </Card>
      <Card title="Good to know"><p className="adm-note">Each person has their own login, so never share one. When someone leaves the team, remove them here and they are logged out at once.</p></Card>
      {invite && (
        <Dialog title={`Link for ${invite.name}`} close={() => setInvite(null)}>
          <p>{invite.emailed ? 'We emailed this link. You can also send it yourself:' : 'The email could not be sent, so please send this link yourself, for example on WhatsApp:'}</p>
          <Field label="Their link" value={invite.link} set={() => {}} readOnly flex="none" onFocus={(e) => e.target.select()} note="It works once, for 3 days. Send it only to them." />
          <div><Act main run={async () => { try { await navigator.clipboard.writeText(invite.link); } catch { throw new Error('Press and hold the link to copy it.'); } say('Link copied.'); }}>Copy link</Act></div>
        </Dialog>
      )}
      {edit && (
        <Dialog title={`Role of ${edit.name}`} close={() => setEdit(null)}>
          <Field label="Role" value={edit.role} set={(role) => setEdit({ ...edit, role })} options={ROLE_OPTIONS} note={ROLE_NOTES[edit.role]} flex="none" />
          <div><Act main run={async () => { await change('PATCH', `people/${edit.id}`, { role: edit.role }); setEdit(null); say('Role changed.'); }}>Save</Act></div>
        </Dialog>
      )}
    </>
  );
}
