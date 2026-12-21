type Entry = { id: number; name: string; image: string; featured: boolean };
export type Vehicle = Entry & {
  capacity: string; description: string; features: string[]; badge: string; recommended: string;
};
export type Review = Entry & { avatar?: string; reviewDate?: string; tripName: string; rating: number; text: string };
type Showcase = { vehicles: Vehicle[]; reviews: Review[]; unavailable?: boolean };
const origin = "https://mahadev-tours-client.floralimage128.chatgpt.site";

function withPhoto<T extends Entry>(row: T): T {
  if (!Number.isSafeInteger(row.id) || !row.name || typeof row.name !== "string" ||
      typeof row.featured !== "boolean" || typeof row.image !== "string" || "status" in row) {
    throw new Error("Invalid public listing");
  }
  if (/^\/api\/showcase\/[a-f0-9-]{36}\.webp$/.test(row.image)) {
    return { ...row, image: origin + row.image };
  }
  if (row.image && !/^\/(Images|vehicles)\/[a-zA-Z0-9 ,&-]+\.(png|jpg)$/.test(row.image)) {
    throw new Error("Unexpected image path");
  }
  return row;
}

export async function getShowcase(): Promise<Showcase> {
  try {
    const response = await fetch(origin + "/api/showcase", {
      cache: "no-store", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const { vehicles, reviews } = await response.json() as Showcase;
    return {
      vehicles: vehicles.map(v => {
        if (!v.image || ![v.badge,v.capacity,v.recommended,v.description].every(s=>typeof s==="string") ||
            !Array.isArray(v.features) || v.features.some(f=>typeof f!=="string")) throw new Error("Invalid vehicle");
        return withPhoto(v);
      }),
      reviews: reviews.map(r => {
        if (!Number.isInteger(r.rating) || r.rating < 1 || r.rating > 5 ||
            typeof r.text !== "string" || typeof r.tripName !== "string") throw new Error("Invalid review");
        const review = withPhoto(r);
        if (review.avatar) {
          if (/^\/api\/showcase\/[a-f0-9-]{36}\.webp$/.test(review.avatar)) review.avatar = origin + review.avatar;
          else delete review.avatar;
        }
        if (review.reviewDate && !/^\d{4}-\d{2}-\d{2}$/.test(review.reviewDate)) delete review.reviewDate;
        return review;
      }),
    };
  } catch (e) {
    console.error("Vehicle and review feed unavailable", e instanceof Error ? e.message : "request failed");
    return { vehicles: [], reviews: [], unavailable: true };
  }
}
