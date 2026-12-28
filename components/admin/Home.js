'use client';

import { useState } from 'react';
import { can } from '@/lib/schema';
import { comingEvents, toChurch, withSaved } from '@/lib/content';
import { themeFor } from '@/lib/themes';
import { Head } from './Admin';
import { Act, Card, Icon, Line, useAdmin } from './ui';

const QUICK = [['Add a sermon', 'sermons'], ['Add an event', 'events'], ['Change a photo', 'photos'], ['Change the look', 'look']];

/** What the website still waits for: [title, where it shows, the page to fill it in]. */
function missing(docs) {
  const { contact: c, about: a, giving: g, photos: p } = docs;
  const none = (...v) => v.some((x) => !x);
  return [
    c && (!c.services.length || c.services.some((s) => none(s.day, s.time))) && ['Service times', c.services.filter((s) => none(s.day, s.time)).map((s) => s.name).join(', ') || 'No services yet', 'contact'],
    c && none(c.address, c.phone, c.whatsapp, c.email, c.mapsUrl) && ['Church address and phone', 'Also WhatsApp, email and the map link', 'contact'],
    c && none(c.liveUrl) && ['Live service link', 'The Watch live buttons', 'contact'],
    c && none(c.visitLength, c.visitDress, c.visitChildren, c.visitParking) && ['First visit', 'Services page', 'contact'],
    c && !['youtube', 'instagram', 'facebook', 'tiktok', 'x', 'telegram'].some((k) => c[k]) && ['Social media links', 'The footer on every page', 'contact'],
    a && none(a.story1, a.story2, a.vision, a.mission) && ['Our story, vision and mission', 'About page', 'about'],
    a && none(a.belief1, a.belief2, a.belief3, a.belief4) && ['What we believe', 'About page', 'about'],
    a && none(a.pastorBio) && [`About ${a.pastorName}`, 'Home and About pages', 'about'],
    a && !a.leaders.length && ['Leaders', 'About page', 'about'],
    a && (none(a.departments) || a.ministries.some((m) => !m.when)) && ['Ministry times and departments', 'About page', 'about'],
    g && none(g.bankName, g.accountName, g.accountNumber) && ['Bank account for giving', 'Home and Give pages', 'giving'],
    g && none(g.paystackKey) && ['Paystack public key', 'Turns on online giving', 'giving'],
    p && !p.pastor && ['Photo of the pastor', 'Home and About pages', 'photos'],
    p && !p.building && ['Photo of the church building', 'Services page', 'photos'],
    !Object.values(docs.sermons).some((s) => s.status === 'shown') && ['First sermon', 'Home and Sermons pages', 'sermons'],
    !comingEvents(docs.events).length && ['Coming events', 'Home and Services pages', 'events'],
  ].filter(Boolean);
}

export const when = (at) => new Date(at).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export default function Home({ heading }) {
  const { state, user, change, say } = useAdmin();
  const [shown, setShown] = useState(5);
  const list = missing(state.docs), hour = new Date().getHours();
  const hero = state.docs.photos.hero || toChurch(withSaved(state.docs)).photos.hero;
  return (
    <>
      <Head heading={heading} title={hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}>What would you like to update today?</Head>
      <div className="adm-quick">
        {QUICK.filter(([, id]) => can(user.role, id)).map(([name, id]) => <a key={id} className="glass glass-strong" href={`#${id}`}><Icon name={id} size={26} />{name}</a>)}
      </div>
      <div className="adm-cols">
        <div style={{ flex: '3 1 400px' }}>
          <Card title="Still missing on the website">
            {list.length > 0 ? (
              <>
                <p className="adm-note">{state.look.showPlaceholders ? 'These show as [BRACKETS] on the site until you fill them in.' : 'These are left out of the site until you fill them in.'}</p>
                <div>{list.map(([t, s, id]) => <Line key={t} title={t} sub={s}><a className="b" href={`#${id}`} aria-label={`Fill in: ${t}`}>Fill in</a></Line>)}</div>
              </>
            ) : <p className="adm-note">Nothing. Everything is filled in.</p>}
          </Card>
        </div>
        <div style={{ flex: '2 1 270px' }}>
          <Card title="On the site now">
            {hero && <img className="adm-pic" src={hero} alt="The photo at the top of the home page" />}
            <div className="adm-split">
              <div className="adm-two" style={{ flex: '1 1 120px' }}><b>Look: {themeFor(state.look.theme).name}</b><span>Placeholders are {state.look.showPlaceholders ? 'showing' : 'off'}</span></div>
              <a className="b" href="/" target="_blank" rel="noopener">View site</a>
            </div>
          </Card>
          <Card title="Latest changes">
            <p className="adm-note">Every change is listed here with the name of who made it, and you can undo it.</p>
            <div>
              {state.changes.length === 0 && <p className="adm-note">No changes yet.</p>}
              {state.changes.slice(0, shown).map((c) => (
                <Line key={c.id} title={c.label} sub={`${c.by_name} · ${when(c.at)}`}>
                  {c.undone ? <span className="adm-note">Undone</span> : <Act aria-label={`Undo: ${c.label}`} run={async () => { await change('POST', `undo/${c.id}`); say('Undone.'); }}>Undo</Act>}
                </Line>
              ))}
            </div>
            {state.changes.length > shown && <div><button type="button" className="b" onClick={() => setShown(shown + 15)}>Show older changes</button></div>}
          </Card>
        </div>
      </div>
    </>
  );
}
