import { readEnquiry } from "../../../lib/contact-enquiry";

export const dynamic = "force-dynamic";
const receiver = "https://mahadev-tours-client.floralimage128.chatgpt.site/api/contact";
const headers = { "Cache-Control": "no-store" };
const error = (error: string, status: number) => Response.json({ error }, { status, headers });

export async function POST(request: Request) {
  const enquiry = await readEnquiry(request);
  if ("error" in enquiry) return error(enquiry.error, 400);

  // Only forward validated fields. Never forward the visitor’s cookies, auth or headers.
  try {
    const result = await fetch(receiver, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (result.status === 429) return error("Too many enquiries. Please try again later or call us.", 429);
    if (result.status === 201 && (await result.json() as { ok?: boolean }).ok === true) {
      return Response.json({ ok: true }, { status: 201, headers });
    }
  } catch {
    // A timeout is ambiguous. Retrying the same enquiry is safe.
  }
  return error("We couldn’t confirm delivery. Please try again or contact us on WhatsApp.", 503);
}
