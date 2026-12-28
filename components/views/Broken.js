'use client';

// If something on a page breaks, people see this calm, on-brand screen with a
// way to try again, never a plain crash page.

import Link from 'next/link';

export default function Broken() {
  return (
    <main className="glow-top" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center' }}>
      <div className="wrap" style={{ paddingTop: 80, paddingBottom: 80 }}>
        <div className="label">Something went wrong</div>
        <h1 className="display h2-xl" style={{ marginTop: 12 }}>
          This page didn&apos;t load <span className="grad-text">properly.</span>
        </h1>
        <p className="lead muted" style={{ margin: '16px 0 0', maxWidth: 560 }}>
          It&apos;s usually a weak connection. Give it another try.
        </p>
        <div className="row" style={{ gap: 12, marginTop: 32 }}>
          <button type="button" className="btn btn-grad" onClick={() => window.location.reload()}>Try again</button>
          <Link href="/" className="btn btn-line">Home page</Link>
        </div>
      </div>
    </main>
  );
}
