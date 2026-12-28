'use client';

// The menu at the top of every page. On phones it folds into a menu button.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { MenuIcon } from './Icons';

const LINKS = [
  ['About', '/about/'],
  ['Services', '/services/'],
  ['Sermons', '/sermons/'],
  ['Events', '/services/#events'],
  ['Give', '/give/'],
];

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);

  return (
    <header className="site-header">
      <div className="wrap">
      <div className="bar glass">
        <Link href="/" className="logo" aria-label="The Communion City of Zion, home">
          <img className="on-dark" src="/logo-white.png" alt="" width="452" height="286" />
          <img className="on-light" src="/logo-navy.png" alt="" width="452" height="286" loading="lazy" />
        </Link>
        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <MenuIcon open={open} />
        </button>
        <nav id="main-nav" aria-label="Main" className={`nav${open ? ' open' : ''}`}>
          {LINKS.map(([label, href]) => {
            const here = !href.includes('#') && path === href;
            return (
              <Link key={label} href={href} aria-current={here ? 'page' : undefined} onClick={() => setOpen(false)}>
                {label}
              </Link>
            );
          })}
          <Link href="/services/#visit" className="btn btn-grad" onClick={() => setOpen(false)}>
            Plan a visit
          </Link>
        </nav>
      </div>
      </div>
    </header>
  );
}
