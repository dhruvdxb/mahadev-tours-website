# Built-in visitor reports

The website and the admin service are separate deployments. Stage the admin receiver first. The public website must never serve the report endpoint.

## Admin service

Keep the existing admin login and GA4 reports. Apply `schema.sql` as a new additive migration in the admin database. The three new tables have no foreign keys to tours, enquiries, or accounts. Use the existing D1 binding. Copy the following files into the admin project with their relative paths preserved.

- `lib/visit-data.mjs`, `lib/visit-report.mjs`, `lib/visit-tracker.mjs`, `lib/visit-examples.mjs`
- `components/VisitorPanel.tsx` and `components/VisitorPanel.module.css`
- `integrations/visitors/handlers.mjs` and `integrations/visitors/store.mjs`

Mount the handlers on the separate admin host under `/api/visits`. Supply that host's existing server-side session check and D1 database. A minimal route using application-provided bindings follows.

```ts
import { privateReport, writeVisit } from "../../../integrations/visitors/handlers.mjs";
// Import db and signedIn from the admin service's server-only bindings.
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  return privateReport(request, db, signedIn);
}
export async function POST(request: Request) {
  return writeVisit(request, db);
}
```

The session callback receives the request headers and must verify an unexpired admin session. GET returns only aggregated data and uses private, no-store responses. POST does not accept cookies or browser origins and returns an empty response. The public relay marker is a form guard. It is not a secret. Enforce platform rate limits for unusually high traffic before opening the receiver to public writes.

Render `<VisitorPanel tours={tours} />` as the default view inside the authenticated Analytics tab. Supply a stable list of numeric tour IDs and titles. Retain the original Google report as a separate view. Never set the preview prop on the admin host.

Verify a signed-out GET returns 401, a signed-in GET displays an empty report before the first visit, and a test view appears in a separate staging database. Do not use customer traffic or change a campaign to test analytics. Roll back by disabling the website tracker first. Leave the existing tables untouched.

## Website and preview

Open `/visitor-preview` on a Vercel preview or local development build. Use **Test my visits** for a clean report. Add two package views. Expect one browser, one session and two package views. Navigate to packages in the same tab and return. Reset test clears this tab's test events. The example report uses generated data only. Test controls do not send enquiries. The public contact form is separate and still sends genuine submissions.

Production restricts collection to the two official HTTPS hosts. The site relay rejects non-production traffic and accepts a small allowlisted payload. The preview page returns 404 on production. The tracker handles initial renders, client route changes and back/forward cache restores. It sends no visitor contact fields, full referrers or query strings to the admin service. The web hosts still process HTTP requests as usual.

Counts estimate browsers, not people. Storage denial, bots, blocking and multiple devices affect totals. Browser identifiers rotate after 90 days. Sessions restart after 30 minutes of inactivity. Only clients with usable browser storage are counted. The built-in tracker skips DNT/GPC signals. It does not alter existing GA4 or Vercel analytics. Apply the site's applicable consent preferences before activation.

Reports use India time and cover up to 90 days including today. Data outside that period is pruned on the next accepted traffic. Random browser and session IDs are hashed in the attendance table. Page and action counters have no visitor IDs. Each browser can submit up to 60 events a minute. Numbers are directional and unsuitable as definitive billing or sales records. No GA4 history is imported.

Run `npm run test:visitors` with Node 22.13+ or 24. The tests exercise the actual SQL against temporary SQLite, simulate the D1 batch API and use mock requests. No live database is used.
