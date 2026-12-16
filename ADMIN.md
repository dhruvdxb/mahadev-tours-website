# Managing tour packages

## Publishing a tour

1. Open `/admin` on the production website and sign in with the owner account.
2. Confirm the gallery, itinerary, prices, pickup details and a departure date including its year.
3. Set the package to **Ready** and save. The admin sends only bookable packages and their referenced images to the separate catalogue. Drafts, archived trips, sold-out dates and expired dates are excluded.
4. Open `/packages` and the package detail page in a fresh tab. Check the cover and WhatsApp enquiry text. A successful save updates the feed without a Vercel redeploy.

If publication fails, the admin keeps the edit and displays a warning. Click **Retry sync**, or open the account menu and select **Sync catalogue**. Until the next successful sync the previous catalogue can remain visible. The feed rechecks expiry in India time.

## Vercel configuration

- Keep `MAHADEV_ADMIN_URL` set to the private admin HTTPS origin for the owner sign-in redirect. Keep the admin access restricted to its owner.
- Keep `MAHADEV_USE_ADMIN=true` in production. Previews and new environments also default to the public catalogue.
- After the new deployment is verified, remove the obsolete `MAHADEV_CATALOG_TOKEN` from Vercel. No service credentials or signing secrets belong in this project.

The public feed origin is fixed in `lib/public-catalogue.ts`. The server sends no credentials to the feed. The admin signs snapshot and WebP uploads outside the website. Public images can only be fetched when listed on an available tour.

## Tests and rollback

Use Node 22.13 or newer. Run `npm ci`, `node --experimental-strip-types --test tests/*.test.mjs` and `npm run build`.

Check the homepage, list, filters, gallery and `/packages/<id>`. Archiving removes a package from the list and a missing ID returns 404. A feed outage shows a retry message. No stale offers reappear automatically. Setting `MAHADEV_USE_ADMIN=false` explicitly selects the legacy list after redeployment. Check the legacy dates and fares before considering this option.
