# Managing tour packages

The public site reads a private Mahadev Tours catalogue from server components. The owner signs in to the separate admin site. No staff passwords, private URLs or service credentials are stored in this repository.

## Rollout

1. In the private admin, open a draft and check its gallery, itinerary, fares and pickup information. Enter a confirmed departure with a year under **Dates & fares**. Choose **Ready** and save. The old date labels have no year and are kept for reference only.
2. Configure **Preview** for this branch in Vercel. Set `MAHADEV_ADMIN_URL` to the owner-only admin site's HTTPS origin. Set `MAHADEV_CATALOG_TOKEN` to its server-side Sites service credential, stored as a sensitive value. Use the credential itself without the Bearer prefix. Never paste it in an issue, commit, chat, or NEXT_PUBLIC variable.
3. Set `MAHADEV_USE_ADMIN=true` in that same preview environment. Redeploy and verify the preview paths below. An optional `NEXT_PUBLIC_SITE_URL` sets the customer-facing link used by WhatsApp sharing. It defaults to the current Vercel domain.
4. Only after preview approval, configure Production with the same three server settings and deploy the reviewed changes. Subsequent package edits take effect on the next fresh page request.

## Checks

- Open `/admin` to reach the private sign-in. With no admin origin configured, the route returns 404.
- Verify the homepage, category filters at `/packages`, and a known `/packages/<id>` link. Existing IDs 1–9 are preserved. Up to three featured bookable packages appear first. The earliest other trips fill vacant slots.
- Check an uploaded cover along with an original gallery photo. Select a departure and inspect the WhatsApp enquiry text. No message is sent automatically.
- Mark the only departure full or archive the test tour. A fresh request should hide the card and return 404 at its old detail URL. Restore a draft and mark it ready to make it visible again.
- Run `npm ci`, `node --experimental-strip-types --test tests/tour-feed.test.mjs` on Node 22.13+ and `npm run build`.

## Data flow and rollback

The server requests `/api/catalog` with the Sites service header. Only bookable records are exposed. The image route accepts UUID WebP names and reads only published media. Keep the admin audience owner-only. The private service credential must never reach the browser.

Without the enable switch the site uses its original package list. When enabled, an empty or unavailable feed cannot bring back outdated offers. If the list is unexpectedly empty, check the ready dates, service credential and server logs. To revert, disable the switch and redeploy after checking that the original static listings are still appropriate. This preserves admin edits.
