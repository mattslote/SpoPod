# Spokane Podcasts (SpoPod)

Astro static site served by a Cloudflare Worker (static assets + `/api/contact`). Same stack as 12acrefilms and 12acrelive. Live at https://spopod.com.

    npm install && npm run dev
    npm run deploy        # needs `npx wrangler login`

Inquiries from the form are emailed to matt@12acrefilms.com via the Worker's `send_email` binding (Email Routing must be enabled on the zone and the destination verified).

Domain: spopod.com is registered at Cloudflare. After the first deploy, add `spopod.com` and `www.spopod.com` as custom domains on the `spopod` Worker (Workers → spopod → Settings → Domains & Routes).
