// Only public listings and their current photos. The admin URL is used solely for /admin.
const origin = "https://mahadev-tours-catalogue.floralimage128.chatgpt.site";

export function readPublished(path: "/api/catalog" | `/api/media/${string}`) {
  return fetch(origin + path, {
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
}
