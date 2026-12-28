'use client';

import { useState } from 'react';
import { can } from '@/lib/schema';
import { Head } from './Admin';
import { call } from './api';
import { Act, Card, Drop, PhotoPicker, useAdmin, usePhotos } from './ui';

export default function Photos({ heading }) {
  const { state, user, change, say, reload } = useAdmin();
  const [open, setOpen] = useState(null), library = usePhotos(), p = state.docs.photos;
  const places = [['hero', 'Home, top'], ['about', 'About, top'], ['services', 'Services, top'], ['message', 'Latest message'], ['pastor', state.pastor], ['building', 'Church building']];
  return (
    <>
      <Head heading={heading} title="Photos">Every photo on the website. Tap Change to swap any of them.</Head>
      <Card title="Where each photo shows">
        <div className="adm-photos">
          {places.map(([k, name]) => (
            <div key={k}>
              {p[k] ? <img className="adm-pic" src={p[k]} alt={`Now showing: ${name}`} /> : <button type="button" className="adm-drop" onClick={() => setOpen([k, name])}>No photo yet</button>}
              <div className="adm-split"><strong>{name}</strong><button type="button" className={p[k] ? 'b' : 'b main'} aria-label={`${p[k] ? 'Change' : 'Add'} photo: ${name}`} onClick={() => setOpen([k, name])}>{p[k] ? 'Change' : 'Add'}</button></div>
            </div>
          ))}
        </div>
        <p className="adm-note">&quot;Latest message&quot; shows only when the newest sermon has no picture of its own.</p>
      </Card>
      <Card title="Photo library">
        <p className="adm-note">Upload many at once. Big photos are made smaller by themselves, so the website stays fast.</p>
        <div className="adm-lib">
          <Drop many done={async (urls) => { await reload(); say(urls.length === 1 ? 'Photo uploaded.' : `${urls.length} photos uploaded.`); }}>Drop photos here, or tap to choose</Drop>
          {library.map((x) => (
            <div key={x.url} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <img className="adm-pic" src={x.url} alt={x.name} loading="lazy" />
              {x.id && <Act aria-label={`Delete ${x.name}`} run={async () => { if (window.confirm('Delete this photo from the library? This can’t be undone.')) { await call('DELETE', `media/${x.id}`); await reload(); say('Photo deleted.'); } }}>Delete</Act>}
            </div>
          ))}
        </div>
      </Card>
      <Card title="Leaders and sermon pictures">
        <p className="adm-note">These are changed beside the leader or sermon they belong to.</p>
        <div className="adm-btns">{can(user.role, 'about') && <a className="b" href="#about">Go to leaders</a>}<a className="b" href="#sermons">Go to sermons</a></div>
      </Card>
      {open && <PhotoPicker title={open[1]} close={() => setOpen(null)} canRemove={Boolean(p[open[0]])} pick={async (url) => { await change('PATCH', 'section/photos', { fields: { [open[0]]: url } }); say('Saved. It shows on the website within a minute.'); }} />}
    </>
  );
}
