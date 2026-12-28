// Line icons, drawn in the text colour.

const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export function WhatsAppIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.3z" />
      <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a4 4 0 0 1-2.3-2.3l.8-1-1-2z" />
    </svg>
  );
}
export function YouTubeIcon(props) {
  return (
    <svg {...base} {...props}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10 9.5v5l4.5-2.5z" />
    </svg>
  );
}
export function InstagramIcon(props) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17 7h.01" />
    </svg>
  );
}
export function FacebookIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M15.5 3.5h-2.5a4 4 0 0 0-4 4v3H6.5v3.5H9v6.5h3.5v-6.5H15l.5-3.5h-3V8a1 1 0 0 1 1-1h2z" />
    </svg>
  );
}
export function TikTokIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M14 3.5v11a3.5 3.5 0 1 1-3.5-3.5" />
      <path d="M14 3.5c.6 2.6 2.4 4.4 5 5" />
    </svg>
  );
}
export function XIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M4 4l16 16M20 4L4 20" />
    </svg>
  );
}
export function TelegramIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M21 4L3 11l6 2 2 6 3-4 4 3z" />
      <path d="M9 13l12-9" />
    </svg>
  );
}
export function PlayIcon(props) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7 4l13 8-13 8z" />
    </svg>
  );
}
export function MenuIcon({ open, ...props }) {
  return (
    <svg {...base} width="22" height="22" {...props}>
      {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
    </svg>
  );
}
export function LockIcon(props) {
  return (
    <svg {...base} width="16" height="16" strokeWidth="2" {...props}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
