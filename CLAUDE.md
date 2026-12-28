# The Communion City of Zion website: notes for Claude

The church's main website, live at **https://thecommunionglobal.org** (and www). The church is The Communion City of Zion, led by Pastor Joe Abutu.

## Who you're working with

- The owner built this and the Daily Communion Devotional app. They are the developer, publicly known as **tech_with_dami** (https://emmanuelfaniyi.vercel.app).
- Explain things in plain, simple words, step by step. When they need to click something in Cloudflare, GitHub or elsewhere, say exactly where.
- **Never credit Claude in commits or pull requests.** No `Co-Authored-By: Claude`, no "Generated with Claude Code". The owner is the only author.
- Ask before anything outward-facing: pushing, deploying, or creating repos or services.
- Treat the owner's email and the church admin's details as private. Never put them in requests to outside services.

## Status (28 Dec 2026)

- The design is **approved** and the site is **live**. It is still in the building phase, waiting for the church admin's details.
- `showPlaceholders: true` in [content/church.js](content/church.js): every section shows, with `[BRACKETS]` where a detail is missing, on the live site too. The owner wants it this way until launch, so they can see what still needs filling in.
- The list of details asked from the church admin is in the doc "The Communion City of Zion website: details we need": https://claude.ai/artifact/7YRfYPAsn4ayLgrTv7bZfE
- The owner will create a new GitHub repo for this folder and push it. `.github/workflows/deploy.yml` then deploys on every push to main, once the repo has a `CLOUDFLARE_API_TOKEN` secret.
- **New look: blue glass, four looks (owner's decision, 28 Dec 2026).** Royal blue with soft gold is the default. All four looks stay: `royal`, `midnight`, `sky`, `ocean`. The owner will switch between them from the admin, so **everything built from now on, the admin included, must work in all four**.
  - Design: https://claude.ai/artifact/DLjM5kZxbCeaoTCr8dUHcq
  - Colours: [app/themes.css](app/themes.css). List: [lib/themes.js](lib/themes.js). In use: `church.theme`.
  - **Live since 28 Dec 2026** (main at `fd2dd9c`), checked in all four looks at 1280 and 390 px. The branch `blue-glass` is ahead of main: it also has the admin.
  - The Grace notes below describe the old look.
- **Photos** are from the last conference (four shared Drive folders, 508 photos). The owner wants **large congregation pictures first**. Conference logos at the bottom are cropped off. Still needed: which photo is Pastor Joe Abutu (ask, don't guess), and the church building.
- **Every photo on the site must be changeable from the admin.**
- Logins for the admin: the owner, the church admin and the media team.
- **Admin: design approved and built** (28 Dec 2026), on the branch `blue-glass`, not live yet. Design: https://claude.ai/artifact/JyVHgtER78UjRgnGkSW3G4
  - **Photos and audio are on Cloudinary, not R2** (owner's choice, 28 Dec 2026: R2 wants a bank card). The database is **MongoDB Atlas** (owner's choice, 28 Dec 2026), the owner's own account, in its own database `communion-website`. Never touch the Devotional's data.
  - Still to do, each with the owner's OK: make the human check on Cloudflare and set the secrets (the owner types them in `.env`, which git ignores: never print its values; list in README, "Putting it live"), then merge to main. Merging before that makes the deploy fail.
## The approved design (keep to it)

- Approved pages: Home, About, Services and events, Sermons, Give.
  - Design canvas: https://claude.ai/artifact/8o2zujdqyZB3U6fyn5NwZS (its "Designs" page, the style C row; "Colour options" holds the colour choices).
  - The approved source files are copied into [design/approved/](design/approved/).
- The live pages must match those designs **section for section**. Don't drop or reorder sections. The owner noticed when the homepage didn't match.
- Look: the old one was "Grace" (replaced by blue glass: see Status).
  - Rose `#E2557A` into gold `#F5C46B` (120deg gradient), on wine-black `#10070B`.
  - Surfaces `#1C0F15` / `#26141C`, lines `#33202A` / `#44303A`.
  - Labels and links `#F29A86`, muted text `#CDB8BF`.
  - Gradient text `#EC6A8C` to `#F7CF80`, on a few words of each headline.
- Fonts: **Bricolage Grotesque 800** for headings (sentence case, tight letter-spacing), **Plus Jakarta Sans** for text.
  - Buttons and menu labels are small uppercase with letter-spacing.
  - Square buttons; gradient buttons have dark text.
- Things the owner turned down, so don't bring them back:
  - Orange
  - The Devotional's lime green and violet ("this is different, it's for the church")
  - Anton condensed headings
- The owner likes modern design with gradients. When they can't picture a colour or style, show 2 to 4 options side by side and let them pick.
- Mockups come first: new pages or big visual changes get a design for approval before code.
- The footer on every page always has all three:
  - `© year The Communion City of Zion`
  - The social media **icons**
  - "Designed and developed by tech_with_dami", linking to https://emmanuelfaniyi.vercel.app
- Never show plain error or crash pages: keep [app/error.js](app/error.js) and [app/not-found.js](app/not-found.js) on-brand.
- Text contrast is at least 4.5:1, buttons are at least 44 px tall, and every page must work at phone width (check at 390 px).

## How it's built

- **The admin and saved details**
  - `worker/` is the Cloudflare Worker: `index.js` (routes), `render.js` (draws the pages with saved details), `api.js` (the admin's requests), `auth.js`, `store.js`, `db.js` (MongoDB, held by a Durable Object that keeps a copy for visitors), `cloudinary.js`, `youtube.js`.
  - Pages live in `components/views/` and read `church` from [lib/church.js](lib/church.js), never straight from `content/church.js`. They must be client components, or the browser puts the old details back.
  - A new field goes in [lib/schema.js](lib/schema.js) (rules), [lib/content.js](lib/content.js) (start value, and `toChurch` for the pages) and its screen in `components/admin/`.
  - `toChurch` is sent to every visitor: nothing private in it.

- Next.js 16.5 with a static export (`output: 'export'`, files go to `out/`), served by the Cloudflare Worker `communion-global` ([wrangler.jsonc](wrangler.jsonc)).
  - The Cloudflare account is `f7993fa968d7f0c060cec841dc232283`, which owns thecommunionglobal.org.
  - This Next.js version may differ from what you know: check `node_modules/next/dist/docs/` before using a new API.
- **[content/church.js](content/church.js) holds the starting details.** What is saved in the admin wins. A `null` value is a detail not sent yet.
  - [lib/fill.js](lib/fill.js): `fill(value, 'LABEL')` gives the value, or `[LABEL]` while `PREVIEW`, or `null` after launch.
  - `has()` tells whether a section should show.
  - `PREVIEW` is true while the Placeholders switch on the admin's Look page is on.
- Photos go in `public/photos/` and are listed in `church.photos`. [components/Photo.js](components/Photo.js) shows a gradient tile until a photo exists. Compress large photos before adding them.
- Logo: `public/logo-white.png` is a white version, 452×286, that reads "The Communion Centre · the place of birthing destiny".
  - The owner was asked whether this is the current logo.
  - The originals (colour, dark, symbol only) were requested from the admin.
- Forms need no server. They open WhatsApp to `church.whatsapp` with the message already typed. This covers Plan a visit, Pray with us, Testify, Join a department, Partner with us, and the corner WhatsApp button.
- Giving: [components/GiveForm.js](components/GiveForm.js) uses Paystack Inline (v2) with the church's **public** key, `giving.paystackKey`.
  - Never put a Paystack secret key in this project.
  - Whether to use the Devotional's Paystack account or a separate one is a question for the admin.

## Commands

```
npm install
npm run dev        # http://localhost:3002
npm run build      # the site, in out/
```

Deploy by hand:

```
npm run build
CLOUDFLARE_ACCOUNT_ID=f7993fa968d7f0c060cec841dc232283 npx -y wrangler@4.175.0 deploy
```

This needs Wrangler signed in to that account. After deploying, check that every page returns 200: `/`, `/about/`, `/services/`, `/sermons/`, `/give/`.

## When the admin's details arrive

1. Put each answer into `content/church.js`, and the photos into `public/photos/`.
2. Check the pages in `npm run dev`, desktop and phone width.
3. At launch, when the owner says so, set `showPlaceholders: false`. Then check that no `[` placeholder is left in `out/*.html`.

## Next steps the owner may ask for

- A prayer and testimony form that goes to a dashboard, instead of WhatsApp.
- A photo gallery.
- A live stream page.
- Sermons pulled automatically from YouTube.

## Related project (don't change it from here unless asked)

The Daily Communion Devotional lives in `Desktop\Daily CommunionDevotional`. It is an Express API on Render, plus Next.js app and website on Cloudflare.
- Website: devotional.thecommunionglobal.org
- iPhone app: app.thecommunionglobal.org
- Server relay: connect.thecommunionglobal.org

This site only links to the Devotional, at `church.devotionalUrl`.
