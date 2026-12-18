export type TripAlbum = {
  id: string;
  title: string;
  location: string;
  date: string;
  description: string;
  media: string[];
};

const endpoint = "https://mahadev-tours-client.floralimage128.chatgpt.site/api/trips";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function readAlbum(row: TripAlbum): TripAlbum {
  const { id, title, location, date, description, media } = row;
  if ("published" in row || "status" in row || "revision" in row ||
      ![id, title, location, date, description].every(value => typeof value === "string") ||
      !uuid.test(id) || !title.trim() || !/^\d{4}-\d\d-\d\d$/.test(date) ||
      !Number.isFinite(Date.parse(date)) || !Array.isArray(media) || !media.length || media.length > 20) {
    throw new Error("Invalid public album");
  }
  return {
    id, title, location, date, description,
    media: media.map(key => {
      if (typeof key !== "string" || !uuid.test(key.split(".")[0]) ||
          !/^[a-f0-9-]{36}\.(mp4|webp)$/.test(key)) throw new Error("Invalid gallery file");
      return endpoint + "/" + key;
    }),
  };
}

export async function getGallery(home = false): Promise<{ albums: TripAlbum[]; unavailable?: boolean }> {
  try {
    const result = await fetch(endpoint + (home ? "?latest=3" : ""), {
      credentials: "omit", cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(5000),
    });
    if (!result.ok) throw new Error("Gallery unavailable");
    const { albums } = await result.json() as { albums: TripAlbum[] };
    return { albums: (home ? albums.slice(0, 3) : albums).map(readAlbum) };
  } catch {
    return { albums: [], unavailable: true };
  }
}
