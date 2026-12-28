'use client';

import { useRef, useState } from 'react';
import { comingEvents, showDays, showTime } from '@/lib/content';
import { Head } from './Admin';
import { Act, Card, Field, Line, Tag, useAdmin } from './ui';

const blank = { id: '', name: '', place: '', date: '', endDate: '', time: '', url: '', special: false };

export default function Events({ heading }) {
  const { state, change, say, dirty } = useAdmin();
  const [f, setF] = useState(blank), top = useRef(null);
  const set = (k) => (v) => { dirty.current = true; setF((o) => ({ ...o, [k]: v })); };
  const clear = () => { setF(blank); dirty.current = false; };
  const coming = comingEvents(state.docs.events);

  async function save() {
    const { id, ...item } = f;
    await change('PUT', `items/events/${id || crypto.randomUUID()}`, { item });
    clear();
    say('Saved. It shows on the website within a minute.');
  }
  return (
    <>
      <Head heading={heading} title="Events">Past events leave the website by themselves the day after.</Head>
      <div ref={top} style={{ scrollMarginTop: 12 }}>
        <Card title={f.id ? 'Edit event' : 'Add an event'} right={f.id && <button type="button" className="b" onClick={clear}>Stop editing</button>}>
          <div className="adm-row"><Field label="Event name" value={f.name} set={set('name')} flex="2 1 280px" /><Field label="Place" value={f.place} set={set('place')} placeholder="Main auditorium" /></div>
          <div className="adm-row">
            <Field label="Date" type="date" value={f.date} set={set('date')} flex="1 1 150px" />
            <Field label="Last day, if more than one" type="date" value={f.endDate} set={set('endDate')} flex="1 1 190px" />
            <Field label="Time" type="time" value={f.time} set={set('time')} flex="1 1 130px" />
          </div>
          <div className="adm-row">
            <Field label="Link for details" value={f.url} set={set('url')} placeholder="Leave empty if there is none" inputMode="url" />
            <Field label="Kind of event" value={f.special ? 'Special programme' : 'Normal event'} set={(v) => set('special')(v === 'Special programme')} options={['Normal event', 'Special programme']} />
          </div>
          <div className="adm-btns" style={{ justifyContent: 'flex-end' }}><Act main run={save}>{f.id ? 'Save changes' : 'Add to website'}</Act></div>
        </Card>
      </div>
      <Card title="Coming up">
        {coming.length === 0 && <p className="adm-note">No coming events yet. Add one above.</p>}
        <div>
          {coming.map((e) => (
            <Line key={e.id} title={e.name} sub={[showDays(e.date, e.endDate), showTime(e.time), e.place].filter(Boolean).join(' · ')}>
              <Tag on={e.special}>{e.special ? 'Special programme' : 'Event'}</Tag>
              <button type="button" className="b" aria-label={`Edit ${e.name}`} onClick={() => {
                if (dirty.current && !window.confirm('The form above has changes that are not saved. Lose them?')) return;
                dirty.current = false;
                setF({ ...blank, ...e });
                top.current.scrollIntoView();
              }}>Edit</button>
              <Act aria-label={`Remove ${e.name}`} run={async () => { if (window.confirm(`Remove "${e.name}"?`)) { await change('DELETE', `items/events/${e.id}`); if (f.id === e.id) clear(); say('Removed. You can undo it on the Home page.'); } }}>Remove</Act>
            </Line>
          ))}
        </div>
      </Card>
    </>
  );
}
