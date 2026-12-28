# The Communion City of Zion website

The church's website, for **thecommunionglobal.org**. The Daily Communion Devotional stays at devotional.thecommunionglobal.org, in its own project.

The website is plain files (Next.js static export), served free by Cloudflare.

## Pages

| Address | Page |
| --- | --- |
| `/` | Home |
| `/about/` | Story, vision, beliefs, Pastor Joe Abutu, leaders, ministries |
| `/services/` | Service times, first visit, Plan your visit, events |
| `/sermons/` | Latest message, series, all messages |
| `/give/` | Giving form (Paystack), bank transfer, partnership |

## Adding the church's details

Everything goes in one file: [content/church.js](content/church.js).

- `showPlaceholders: true`, the setting while we build, shows every section with `[BRACKETS]` where a detail is still missing, on the live site too. At launch, set it to `false`: then a detail left as `null` is hidden.
- Photos go in `public/photos/`. Then write the name in `photos`, for example `hero: '/photos/worship.jpg'`.
- `whatsapp` is the number with its country code and no `+`, for example `2348000000000`. Once it is set, these all start working:
  - the WhatsApp button in the corner
  - the Plan your visit form
  - Pray with us, Testify, Join a department and Partner with us
- `giving.paystackKey` is the church's Paystack **public** key (`pk_live_...`). Never put the secret key in this project. With the key set, the Give button opens Paystack.

The list of details to ask the church for is in the document "The Communion City of Zion website: details we need".

## Working on it

```
npm install
npm run dev        # http://localhost:3002, shows [PLACEHOLDERS] where details are missing
npm run preview    # a build that also shows the placeholders
npm run build      # the real site, in out/
```

## Putting it live

The site is published to Cloudflare with `wrangler.jsonc`, at thecommunionglobal.org and www.thecommunionglobal.org:

```
npm run build
npx wrangler deploy
```

Run this with Wrangler signed in to the Cloudflare account that owns the domain.

**Automatic updates from GitHub:** once this folder is a GitHub repo, `.github/workflows/deploy.yml` puts the site live after every push to `main`. It needs one secret in the repo, under Settings > Secrets and variables > Actions:
- Name: `CLOUDFLARE_API_TOKEN`
- Value: a Cloudflare API token made from the "Edit Cloudflare Workers" template.

## Look

The approved "Grace" look:
- Rose (#E2557A) into gold (#F5C46B), on wine-black (#10070B)
- Headings in Bricolage Grotesque, text in Plus Jakarta Sans
- Colours are set at the top of [app/globals.css](app/globals.css)

Designed and developed by tech_with_dami.
