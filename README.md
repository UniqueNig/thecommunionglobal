# The Communion City of Zion website

The church's website, for **thecommunionglobal.org**. The Daily Communion Devotional stays at devotional.thecommunionglobal.org, in its own project.

The pages are built with Next.js. A small Cloudflare Worker fills them in with what the church team saves in the admin.

## Pages

| Address | Page |
| --- | --- |
| `/` | Home |
| `/about/` | Story, vision, beliefs, Pastor Joe Abutu, leaders, ministries |
| `/services/` | Service times, first visit, Plan your visit, events |
| `/sermons/` | Latest message, series, all messages |
| `/give/` | Giving form (Paystack), bank transfer, partnership |
| `/admin/` | Where the church team logs in and updates everything |

## The admin

At `/admin/`, the team updates sermons, events, service times, contact details, About, leaders, giving, photos and the look of the site, without code. Changes show within a minute.

| Role | Can change |
| --- | --- |
| Owner | Everything, including people |
| Church admin | Everything except people |
| Media team | Sermons, events and photos |

- [content/church.js](content/church.js) holds only the **starting** details. Once something is saved in the admin, the saved one is used.
- Changing the bank account or Paystack key asks for the password again. Never use a Paystack secret key (`sk_...`): the admin refuses it.
- Every change is in "Latest changes" on the admin's Home page, with Undo.

How it is stored: details in MongoDB Atlas (its own database, `communion-website`), photos and sermon audio on Cloudinary.

## Working on it

```
npm install
npm run dev        # http://localhost:3002, the pages only, with the starting details
npm run build      # the pages, in out/
```

To try the admin on your own computer, with a separate test database:

1. Make a file called `.dev.vars` (it is never uploaded):
   ```
   AUTH_SECRET=any-long-random-text-of-32-letters-or-more
   SETUP_CODE=local-setup-code
   TURNSTILE_SITE_KEY=1x00000000000000000000AA
   TURNSTILE_SECRET=1x0000000000000000000000000000000AA
   CLOUDINARY_URL=cloudinary://key:secret@cloud-name
   MONGODB_URI=a-test-MongoDB, not the live one
   ```
2. Run:
   ```
   npm run build
   npx wrangler@4.175.0 dev
   ```
3. Open http://localhost:8787/admin/. After another `npm run build`, stop and start the last command again.

## Putting it live

Every push to `main` puts the site live (`.github/workflows/deploy.yml`), using the repo secret `CLOUDFLARE_API_TOKEN`.

Needed once on Cloudflare, before the first deploy with the admin:
1. A MongoDB Atlas cluster. Under Network Access it must allow `0.0.0.0/0`, because Cloudflare has no fixed address, so use a long random database password. The site makes its database, `communion-website`, by itself.
2. A Cloudinary account (free plan: 25 credits a month, photos up to 10 MB, audio up to 100 MB).
3. A Turnstile widget for thecommunionglobal.org, with its site key in `wrangler.jsonc`.
4. Five Worker secrets: `MONGODB_URI` (Atlas > Connect > Drivers), `AUTH_SECRET` (long and random; if it is ever changed, everyone needs a new password), `SETUP_CODE` (12 letters or more), `TURNSTILE_SECRET` and `CLOUDINARY_URL` (from Cloudinary, `cloudinary://key:secret@cloud-name`).
5. For emails on the free plan: each person confirms their address once under Email > Destination addresses. Without it, the owner sends links from the People page.

Then open `/admin/` and use the setup code to make the owner's login. It works only while nobody has a login.

## Look

Blue glass, in four looks: Royal blue (the default), Midnight glass, Morning sky and Deep ocean. The colours are in [app/themes.css](app/themes.css), and the admin's Look page switches between them. Headings are Bricolage Grotesque, text is Plus Jakarta Sans.

Designed and developed by tech_with_dami.
