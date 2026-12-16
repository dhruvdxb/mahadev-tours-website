import { readAdmin } from "@/lib/get-tours";
import { photoId } from "@/lib/tour-feed";

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (process.env.MAHADEV_USE_ADMIN !== "true" || !photoId.test(key)) {
    return new Response(null, { status: 404 });
  }
  try {
    const image = await readAdmin(`/api/media/${key}`);
    if (!image.ok || image.headers.get("content-type") !== "image/webp") {
      return new Response(null, { status: 404 });
    }
    return new Response(image.body, {
      headers: {
        "Content-Type": "image/webp",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
