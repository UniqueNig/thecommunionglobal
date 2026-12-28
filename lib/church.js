// The church's details as the pages see them.
//
// The admin's saved details arrive as window.__CHURCH__ (put in the page by worker/index.js).
// If they don't, the starting details in content/church.js are used.
// `church` and `PREVIEW` are live: the Worker calls setChurch() just before it draws a page.

import { church as start } from '@/content/church';

const sent = typeof window !== 'undefined' ? window.__CHURCH__ : null;

export let church = sent || start;
/** True while [BRACKETS] should show for details that are still missing. */
export let PREVIEW = church.showPlaceholders === true;

export function setChurch(next) {
  church = next;
  PREVIEW = next.showPlaceholders === true;
}
