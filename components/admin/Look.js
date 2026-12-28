'use client';

import { THEMES } from '@/lib/themes';
import { Head } from './Admin';
import { preview } from './Forms';
import { Act, Card, Line, Tag, useAdmin } from './ui';

export default function Look({ heading }) {
  const { state, change, say } = useAdmin();
  const { theme, showPlaceholders } = state.look, hero = state.docs.photos.hero;
  const save = (fields, text) => async () => { await change('PATCH', 'section/look', { fields }); say(text); };
  return (
    <>
      <Head heading={heading} title="Look">Change the colours of the whole website, and this admin, with one tap.</Head>
      <div className="adm-looks">
        {THEMES.map((t) => {
          const on = t.id === theme;
          return (
            <section key={t.id} className={on ? 'glass glass-strong adm-look on' : 'glass adm-look'} aria-label={t.name}>
              <div className="adm-mini" data-theme={t.id} aria-hidden="true">
                <div className="hero top">{hero && <img src={hero} alt="" />}<i /><b>Raised on the Word.</b></div>
                <div className="low"><span>Watch live</span><span>Plan a visit</span></div>
              </div>
              <div className="adm-split">
                <strong style={{ fontSize: 17 }}>{t.name}</strong>
                {on ? <Tag on>In use</Tag> : (
                  <div className="adm-btns">
                    <Act aria-label={`Preview ${t.name}`} run={() => preview('look', { theme: t.id }, '/')}>Preview</Act>
                    <Act main aria-label={`Use ${t.name}`} run={save({ theme: t.id }, `${t.name} is on. The website changes within a minute.`)}>Use this</Act>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
      <Card title="Placeholders">
        <Line title={showPlaceholders ? '[BRACKETS] are showing' : '[BRACKETS] are off'} sub="On while you are building. Turn this off at launch, and anything still missing is hidden.">
          <Act run={save({ showPlaceholders: !showPlaceholders }, showPlaceholders ? 'Turned off. Missing details are now hidden.' : 'Turned on.')}>{showPlaceholders ? 'Turn off' : 'Turn on'}</Act>
        </Line>
      </Card>
    </>
  );
}
