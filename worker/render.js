// Draws a public page with the details saved in the admin.
//
// Next.js has already made the page as a file (out/). This swaps in the same React page,
// drawn again with today's details, and hands those details to the browser so React
// carries on from exactly the same content. If anything here fails, worker/index.js
// serves the plain file instead.

import { renderToString } from 'react-dom/server';
import { setChurch } from '@/lib/church';
import { themeFor } from '@/lib/themes';
import SiteEnd from '@/components/Footer';
import Home from '@/components/views/Home';
import About from '@/components/views/About';
import Services from '@/components/views/Services';
import Sermons from '@/components/views/Sermons';
import Give from '@/components/views/Give';
import NotFound from '@/components/views/NotFound';
import { setPath } from './stubs/navigation';

export const PAGES = { '/': Home, '/about/': About, '/services/': Services, '/sermons/': Sermons, '/give/': Give };

/** JSON that is safe inside a <script>. */
const inScript = (v) => JSON.stringify(v).replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

/** Puts the look on <html>, for the admin and the public pages. */
export function withLook(shell, themeId) {
  const theme = themeFor(themeId);
  return shell
    .replace(/(<html[^>]*data-theme=")\w+(")/, `$1${theme.id}$2`)
    .replace(/(<meta name="theme-color" content=")[^"]*(")/, `$1${theme.ground}$2`);
}

export function drawPage(shell, path, church, preview = false) {
  const Page = PAGES[path] || NotFound;
  // Nothing below waits for anything, so two visitors' pages can't mix.
  setChurch(church);
  setPath(path);
  const main = renderToString(<Page />);
  const end = renderToString(<SiteEnd />);
  const mainAt = main.indexOf('<main'), endAt = end.indexOf('<footer');
  if (mainAt < 0 || endAt < 0) throw new Error('page did not draw');
  const banner = preview ? '<div role="status" style="position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:50;padding:12px 20px;border-radius:14px;background:#0B2348;color:#fff;font:700 15px sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4)">Preview: visitors can&#39;t see this yet</div>' : '';

  let html = withLook(shell, church.theme).replace(/<link rel="preload" as="image"[^>]*>/g, '');
  const swap = (find, put) => {
    if (!find.test(html)) throw new Error('page file changed shape');
    html = html.replace(find, () => put);
  };
  swap(/<head>/, `<head><script>window.__CHURCH__=${inScript(church)}</script>${main.slice(0, mainAt)}`);
  swap(/<main[\s\S]*<\/main>/, main.slice(mainAt));
  swap(/<footer class="site-footer"[\s\S]*?<\/footer>(<a class="wa-float"[\s\S]*?<\/a>)?/, end.slice(endAt));
  if (banner) swap(/<\/body>/, `${banner}</body>`);
  return html;
}
