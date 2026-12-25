import { getSponsors } from "@/lib/sponsor-feed";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getSponsors(), {
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
