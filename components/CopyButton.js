'use client';

// Copies the account number, then says so for two seconds.

import { useState } from 'react';

export default function CopyButton({ text }) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(String(text));
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      setDone(false);
    }
  }

  return (
    <button type="button" className="btn btn-line" style={{ marginTop: 16 }} onClick={copy} aria-live="polite">
      {done ? 'Copied' : 'Copy account number'}
    </button>
  );
}
