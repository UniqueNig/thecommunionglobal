// The four looks the site can wear. Their colours are in app/themes.css.
// church.theme picks the one in use; the admin will offer this same list.

export const THEMES = [
  { id: 'royal', name: 'Royal blue, soft gold light', ground: '#112D74' },
  { id: 'midnight', name: 'Midnight glass', ground: '#081630' },
  { id: 'sky', name: 'Morning sky', ground: '#DDEBFB' },
  { id: 'ocean', name: 'Deep ocean', ground: '#062A3C' },
];

export const DEFAULT_THEME = 'royal';

/** The look with this id, or the default if the id isn't one of the four. */
export const themeFor = (id) => THEMES.find((t) => t.id === id) || THEMES.find((t) => t.id === DEFAULT_THEME);
