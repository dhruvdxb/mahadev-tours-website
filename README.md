# Mahadev Tour & Travels

[Website](https://www.mahadevtourandtravelssurat.in) · [Tour packages](https://www.mahadevtourandtravelssurat.in/packages) · [Our Gallery](https://www.mahadevtourandtravelssurat.in/gallery) · [Package publishing guide](ADMIN.md)

Mahadev Tour & Travels is a travel agency in Surat, Gujarat. Visitors can compare trips and departure dates, download a branded itinerary PDF, browse vehicles and completed trips, and enquire by form, phone or WhatsApp.

This repository contains the public website and its Next.js API routes. The admin dashboards, database and media storage run separately. Editors can publish content without rebuilding the website.

## Manage content

Sign in to the [client dashboard](https://mahadev-tours-client.floralimage128.chatgpt.site) with your assigned account. The website’s `/admin` route opens the separate owner sign-in when configured.

| Admin section | What to do | Where to check |
| --- | --- | --- |
| Packages and Departures | Check fares, pickup, itinerary and dates. Save the package as **Ready** with an available departure. | `/packages` and `/packages/<id>` |
| Vehicles | Update photos, capacity and features. Mark a vehicle as featured to include it on the homepage. | `/vehicles` |
| Reviews | Manage traveller feedback and choose featured reviews for the homepage. | `/reviews` |
| Gallery | Publish albums from completed trips. | `/gallery` and the homepage |
| Ads | Add an advertiser, HTTPS or WhatsApp link, banner, image description, placements and dates. Enable the campaign. | Check the selected pages. Check mobile spacing and desktop positions separately. |
| Enquiries | Read contact form submissions and mark follow-ups as contacted. | Private admin inbox |

### Sponsored placements

The client service publishes active campaigns and their WebP artwork through a read-only `/api/partners?v=2&sidebar=1` feed. Dates include the final day in India. The campaign name is internal. Visitors see the advertiser name and banner. No admin credentials or Google advertising account are required.

In **Ads → Placements**, choose one or more pages for each campaign. Available placements are Homepage, Tour packages, Package details, Blog, Reviews, Vehicles and Gallery. The homepage only shows campaigns assigned to Homepage.

In **Ads → Banner position**, choose **In page** (the default), **Left sidebar** or **Right sidebar**. At 1280 px wide and 680 px tall or larger, sidebar ads stay on their selected sides. On listing and detail pages, in-page campaigns alternate with the centre content. For example, with three in-page bookings, Tour packages shows **Package → Ad 1 → Package → Ad 2 → Package → Ad 3**. The remaining packages keep their normal grid. On narrower or shorter screens, sidebar campaigns join the in-page sequence in feed order.

On listing pages, each visible tour, vehicle, album or blog post gets at most one ad. Reviews alternate with ads as you swipe. Package details and blog articles show ads between complete sections. If there are fewer cards than ads, extra alternating ads stay hidden. Each booking appears at most once per page.

**Homepage** shows one campaign between complete sections on every screen size. For example, **Tours → Ad 1 → Reviews → Ad 2 → Vehicles → Ad 3 → Gallery**. Remaining campaigns can appear between the gallery, latest articles, services, statistics and contact sections. Empty sections are skipped. The homepage keeps results together when visitors filter or select **View all tours**. Sidebar campaigns join this sequence on smaller screens. Extra campaigns stay hidden once all gaps are filled.

Recommended artwork sizes (width × height) apply to all supported pages. Use **1600 × 900 px** for in-page desktop images and **320 × 960 px** for either desktop sidebar. Supply **1280 × 720 px** mobile artwork for each position, especially for sidebar bookings that move into the feed. The desktop image is the fallback if no mobile file is provided. These are design recommendations. The website scales the full image to fit the available space.

The website refreshes campaigns every minute while visible. Each campaign has its own card and link. Multiple ads booked on the same side stack vertically and scroll with the page. For example, to show five ads on Tour packages, select that page for all five campaigns and choose one left, one right and three in page. An empty or unavailable feed leaves no placeholder. The two sample ads are enabled only for Vercel previews of the `feat/sidebar-ads` branch.

### Publish a trip album

1. Open **Gallery → New album**. Enter the trip name and date. Add a destination and highlights if useful.
2. Select **Add photos & videos**. Each album accepts up to **20 files**, up to **20 MB each**. Use JPG, PNG or WebP photos and H.264 MP4 clips.
3. Choose **Set cover** or use the arrows to reorder the files. The first item is the cover.
4. Choose **Save draft** to keep the album private. When ready, confirm permission to share the media and select **Publish album**.
5. Open `/gallery` in a fresh tab. Check the cover, open the album and play any clips. The homepage shows up to three published albums, newest trip date first.

To hide a published album, choose **Edit album → Unpublish**. This returns it to drafts. Only drafts can be deleted. When no albums are published, the homepage omits the gallery section and the gallery page links to upcoming packages.

## Run locally

Use Node.js 22.13 or newer and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The public pages use the hosted feeds by default. You can browse them without admin credentials.

**Local and preview builds connect to live services.** Submitting the contact form can create a real enquiry in the client’s inbox. Use the automated tests for validation checks.

### Environment variables

Set local overrides in `.env.local` and deployment values in the Vercel project. Restart the development server after local changes. Redeploy after changing Vercel variables.

| Variable | Behaviour |
| --- | --- |
| `MAHADEV_USE_ADMIN` | Leave unset or set to `true` for the public tour catalogue. Only `false` selects the legacy package data. Check dates and fares before using it. This switch affects packages only. |
| `MAHADEV_ADMIN_URL` | Optional HTTPS origin of the owner dashboard on `*.chatgpt.site`. Use the origin alone. If unset, `/admin` returns 404. |
| `NEXT_PUBLIC_SITE_URL` | Optional local development override. Production and previews use `https://www.mahadevtourandtravelssurat.in` for canonical links, the sitemap, robots.txt and shared links. |
| `GOOGLE_SITE_VERIFICATION` | Optional Google Search Console HTML verification token. Use just the content value from the HTML tag for the www URL-prefix property. |

The public catalogue needs no token. The old `MAHADEV_CATALOG_TOKEN` is unused. Keep admin passwords and service keys out of this repository.

## How the website gets its data

The site uses Next.js 16 App Router, React 19, TypeScript and Tailwind CSS 4. Vercel hosts the website. The admin service stores album records in D1 and uploaded files in R2.

| Feature | Integration |
| --- | --- |
| Tours | [Public catalogue](lib/public-catalogue.ts) reads `/api/catalog`. [Tour mapping](lib/tour-feed.ts) converts published data and routes uploaded photos through `/api/tour-images/<key>`. |
| Vehicles and reviews | [Showcase](lib/showcase.ts) reads the published entries from `/api/showcase`. |
| Trip albums | [Gallery feed](lib/gallery.ts) reads `/api/trips` from the client service. The homepage requests `?latest=3`. [The viewer](components/TripGallery.tsx) displays full photos and video controls. |
| Enquiries | [POST /api/contact](app/api/contact/route.ts) validates the name, phone and message before forwarding those fields to the private inbox. |
| Itineraries | [Itinerary PDF](components/ItineraryPdf.tsx) calls the [PDF generator](lib/itinerary-pdf.ts), which uses `pdf-lib` in the browser. Visitors can download the file or share it on supported devices. |

For website edits, update [contact details](lib/contact.ts), [homepage banners](components/Hero.tsx) or [shared cancellation terms](lib/booking-terms.ts). The [terms page](app/terms-and-conditions/page.tsx) and the package FAQ use the same cancellation policy.

## Verify changes

```sh
node --experimental-strip-types --test tests/*.test.mjs
npm run lint
npm run build
```

On a preview, open a package, select a departure and download its itinerary. Check the dates, fares and WhatsApp destination. Open an album and use the arrow keys or viewer controls to browse it. Check the mobile menu and footer links.

If a tour is missing, check its **Ready** status and available departures in India time, then follow the [catalogue sync instructions](ADMIN.md). If the gallery reports a loading error, check the trips feed. That error is distinct from an empty gallery.
