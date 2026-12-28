'use client';

import { useRef, useState } from 'react';
import { showDate, sortedSermons } from '@/lib/content';
import { youtubeId } from '@/lib/schema';
import { Head } from './Admin';
import { call } from './api';
import { Act, Card, Drop, Field, Line, PhotoBox, Tag, useAdmin } from './ui';

const NEW = '+ new';

export default function Sermons({ heading }) {
  const { state, change, say, dirty } = useAdmin();
  const blank = { id: '', link: '', title: '', date: '', preacher: state.pastor, series: '', art: '', audio: '' };
  const [f, setF] = useState(blank), [newSeries, setNewSeries] = useState(false), [shown, setShown] = useState(20);
  const top = useRef(null);
  const set = (k) => (v) => { dirty.current = true; setF((o) => ({ ...o, [k]: v })); };
  const all = sortedSermons(state.docs.sermons), latest = all.find((s) => s.status === 'shown');
  const names = [...new Set([...all.map((s) => s.series), f.series].filter(Boolean))].sort();
  const clear = () => { setF(blank); setNewSeries(false); dirty.current = false; };

  async function details() {
    const d = await call('POST', 'youtube/video', { link: f.link });
    dirty.current = true;
    setF((o) => ({ ...o, title: d.title, date: d.date || o.date, art: d.art }));
    say(d.date ? 'Got it. Check the details, then add it.' : 'Got the title and picture. Please choose the date.');
  }
  async function save(status) {
    if (f.link && !youtubeId(f.link)) throw new Error('That does not look like a YouTube video link.');
    const { id, link, ...item } = f;
    await change('PUT', `items/sermons/${id || crypto.randomUUID()}`, { item: { ...item, youtubeId: youtubeId(link), status } });
    clear();
    say(status === 'draft' ? 'Saved as a draft.' : 'Saved. It shows on the website within a minute.');
  }
  const put = (s, status) => async () => { const { id, ...item } = s; await change('PUT', `items/sermons/${id}`, { item: { ...item, status } }); say(status === 'shown' ? 'It shows on the website within a minute.' : 'Hidden from the website.'); };
  const auto = state.docs.youtube.auto;
  const editing = f.id && state.docs.sermons[f.id];

  return (
    <>
      <Head heading={heading} title="Sermons">The newest one is the &quot;Latest message&quot; on the Home and Sermons pages.</Head>
      <div ref={top} style={{ scrollMarginTop: 12 }}>
        <Card title={editing ? 'Edit sermon' : 'Add a sermon'} right={editing && <button type="button" className="b" onClick={clear}>Stop editing</button>}>
          <div className="adm-row" style={{ alignItems: 'center' }}>
            <Field label="YouTube link" value={f.link} set={set('link')} placeholder="Paste the link here" flex="3 1 300px" note="The title, date and picture fill in by themselves." inputMode="url" />
            <Act run={details} busy="Asking YouTube…">Get details</Act>
          </div>
          <div className="adm-row">
            <Field label="Title" value={f.title} set={set('title')} placeholder="Message title" flex="2 1 280px" />
            <Field label="Date" type="date" value={f.date} set={set('date')} flex="1 1 160px" />
          </div>
          <div className="adm-row">
            <Field label="Preacher" value={f.preacher} set={set('preacher')} />
            {newSeries ? <Field label="Name of the new series" autoFocus value={f.series} set={set('series')} />
              : <Field label="Series" value={f.series} set={(v) => { if (v === NEW) { setNewSeries(true); set('series')(''); } else set('series')(v); }} options={[['', 'No series'], ...names.map((n) => [n, n]), [NEW, 'Add a new series']]} />}
          </div>
          <div className="adm-row">
            <div className="adm-f"><PhotoBox value={f.art} set={set('art')} empty="Picture: tap to add one" title="Sermon picture" /></div>
            <div className="adm-f">
              {f.audio ? (
                <div className="adm-drop" style={{ cursor: 'default' }}>
                  <audio controls preload="none" src={f.audio} style={{ width: '100%' }} />
                  <button type="button" className="b" onClick={() => set('audio')('')}>Take the audio off</button>
                </div>
              ) : <Drop kind="audio" done={([url]) => set('audio')(url)}>Audio: drop an MP3 here, or tap to choose</Drop>}
            </div>
          </div>
          <div className="adm-btns" style={{ justifyContent: 'flex-end' }}>
            <Act run={() => save('draft')}>Save as draft</Act>
            <Act main run={() => save('shown')}>{editing?.status === 'shown' ? 'Save changes' : 'Add to website'}</Act>
          </div>
        </Card>
      </div>
      <Card title="Pick up new sermons from YouTube">
        <Line title={auto ? 'On' : 'Off'} sub="When on, each new video on the church channel is added by itself. You can still edit or hide it.">
          <Act run={async () => { await change('POST', 'youtube/auto', { on: !auto }); say(auto ? 'Turned off.' : 'Turned on. New videos are added within half an hour.'); }}>{auto ? 'Turn off' : 'Turn on'}</Act>
        </Line>
      </Card>
      <Card title="All sermons">
        {all.length === 0 && <p className="adm-note">No sermons yet. Add the first one above.</p>}
        <div>
          {all.slice(0, shown).map((s) => (
            <Line key={s.id} title={s.title} sub={[s.preacher, showDate(s.date), s.series].filter(Boolean).join(' · ')}>
              <Tag on={s === latest}>{s === latest ? 'Latest' : { shown: 'Shown', hidden: 'Hidden', draft: 'Draft' }[s.status]}</Tag>
              <button type="button" className="b" aria-label={`Edit ${s.title}`} onClick={() => {
                if (dirty.current && !window.confirm('The form above has changes that are not saved. Lose them?')) return;
                dirty.current = false;
                setNewSeries(false);
                setF({ ...blank, ...s, link: s.youtubeId ? `https://youtu.be/${s.youtubeId}` : '' });
                top.current.scrollIntoView();
              }}>Edit</button>
              {s.status === 'shown' ? <Act run={put(s, 'hidden')} aria-label={`Hide ${s.title}`}>Hide</Act> : <Act run={put(s, 'shown')} aria-label={`Show ${s.title}`}>Show</Act>}
              {s.status !== 'shown' && <Act aria-label={`Delete ${s.title}`} run={async () => { if (window.confirm(`Delete "${s.title}"?`)) { await change('DELETE', `items/sermons/${s.id}`); if (f.id === s.id) clear(); say('Deleted. You can undo it on the Home page.'); } }}>Delete</Act>}
            </Line>
          ))}
        </div>
        {all.length > shown && <div><button type="button" className="b" onClick={() => setShown(shown + 40)}>Show more</button></div>}
      </Card>
    </>
  );
}
