// Shown for any address on the website that doesn't exist (exported as 404.html).

import Link from 'next/link';
import { GlowHero } from '@/components/PhotoHero';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <main>
      <GlowHero>
        <p className="display" aria-hidden="true" style={{ fontSize: 'clamp(96px, 16vw, 180px)' }}>
          <span className="grad-text">404</span>
        </p>
        <h1 className="display h2-xl" style={{ marginTop: 12 }}>This page wandered off.</h1>
        <p className="lead muted" style={{ margin: '16px 0 0', maxWidth: 560 }}>
          The link may be old, or a letter got mistyped. &ldquo;Seek, and ye shall find&rdquo;, just not this page.
        </p>
        <div className="row" style={{ gap: 12, marginTop: 32 }}>
          <Link href="/" className="btn btn-grad">Go to the home page</Link>
          <Link href="/services/" className="btn btn-line">Service times</Link>
        </div>
      </GlowHero>
    </main>
  );
}
