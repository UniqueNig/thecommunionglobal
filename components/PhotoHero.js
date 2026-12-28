// The top of a page: a full-width photo with the look's own light over it, the menu,
// and the page's headline at the bottom.

import Header from './Header';
import Photo from './Photo';

export default function PhotoHero({ photo, photoLabel, minHeight = 520, children }) {
  return (
    <section className="hero" style={{ minHeight }}>
      <Photo src={photo} label={photoLabel} className="hero-media" />
      <div className="hero-scrim" aria-hidden="true" />
      <Header />
      <div className="wrap hero-body">{children}</div>
    </section>
  );
}

/** The top of a page with no photo: a soft glow instead. */
export function GlowHero({ children }) {
  return (
    <section className="glow-top">
      <Header />
      <div className="wrap" style={{ paddingTop: 40, paddingBottom: 64 }}>{children}</div>
    </section>
  );
}
