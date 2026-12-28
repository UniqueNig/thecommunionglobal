'use client';

// The footer on every page: church details, social icons, links,
// the copyright and the developer's credit.

import Link from 'next/link';
import { church } from '@/lib/church';
import { fill, PREVIEW, whatsappLink } from '@/lib/fill';
import { FacebookIcon, InstagramIcon, TelegramIcon, TikTokIcon, WhatsAppIcon, XIcon, YouTubeIcon } from './Icons';

const SOCIAL = [
  ['whatsapp', 'WhatsApp', WhatsAppIcon],
  ['youtube', 'YouTube', YouTubeIcon],
  ['instagram', 'Instagram', InstagramIcon],
  ['facebook', 'Facebook', FacebookIcon],
  ['tiktok', 'TikTok', TikTokIcon],
  ['x', 'X', XIcon],
  ['telegram', 'Telegram', TelegramIcon],
];

/** The footer and the WhatsApp button that stays in the corner. */
export default function SiteEnd() {
  const wa = whatsappLink('Hello, I found you on the church website.');
  return (
    <>
      <Footer />
      {wa && (
        <a className="wa-float" href={wa} target="_blank" rel="noopener" aria-label="Chat with the church on WhatsApp">
          <WhatsAppIcon width={26} height={26} strokeWidth={2} />
        </a>
      )}
    </>
  );
}

function Footer() {
  const social = SOCIAL.map(([key, label, Icon]) => {
    const href = church.social[key] || (key === 'whatsapp' ? whatsappLink() : null);
    return { key, label, Icon, href: href || (PREVIEW ? '#' : null) };
  }).filter((s) => s.href);

  const address = fill(church.address, 'CHURCH ADDRESS');
  const phone = fill(church.phone, 'PHONE');

  return (
    <footer className="site-footer">
      <div className="wrap row" style={{ justifyContent: 'space-between', gap: 40, paddingTop: 56, paddingBottom: 32, fontSize: 15 }}>
        <div style={{ flex: '2 1 320px' }}>
          <div className="display" style={{ fontSize: 24, letterSpacing: '-0.015em' }}>{church.name}</div>
          <div className="muted" style={{ marginTop: 10, lineHeight: 1.7 }}>
            Led by {church.pastor.name}
            {address && <><br />{address}</>}
            {phone && <><br />{phone}</>}
          </div>
          {social.length > 0 && (
            <div className="social" style={{ marginTop: 22 }}>
              {social.map(({ key, label, Icon, href }) => (
                <a key={key} href={href} aria-label={label} target={href === '#' ? undefined : '_blank'} rel="noopener">
                  <Icon />
                </a>
              ))}
            </div>
          )}
        </div>
        <div style={{ flex: '1 1 160px' }}>
          <div className="label">Explore</div>
          <div className="foot-links">
            <Link href="/about/">About us</Link>
            <Link href="/services/">Services</Link>
            <Link href="/sermons/">Sermons</Link>
            <Link href="/services/#events">Events</Link>
          </div>
        </div>
        <div style={{ flex: '1 1 160px' }}>
          <div className="label">Get involved</div>
          <div className="foot-links">
            <Link href="/give/">Give</Link>
            <a href={whatsappLink('Prayer request: ') || '/services/#visit'}>Prayer request</a>
            <Link href="/about/#ministries">Join a department</Link>
            <a href={church.devotionalUrl}>Daily Communion Devotional</a>
          </div>
        </div>
      </div>
      <div className="wrap">
        <div className="row muted" style={{ borderTop: '1px solid var(--line)', padding: '22px 0 32px', justifyContent: 'space-between', gap: '12px 24px', fontSize: 14 }}>
          <span>© {new Date().getFullYear()} {church.name}. All rights reserved.</span>
          <span>
            Designed and developed by{' '}
            <a href={church.developer.url} target="_blank" rel="noopener" style={{ fontWeight: 700 }}>
              {church.developer.name}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
