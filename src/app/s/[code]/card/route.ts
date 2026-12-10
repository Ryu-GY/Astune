import { shareCardFromCode } from "@/lib/share/share-card";
import { renderTallCard } from "@/lib/share/card-image";

/** Instagram card image: 4:5 feed post by default, 9:16 story with ?format=story. */
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const card = shareCardFromCode((await params).code);
  if (!card) return new Response("Not found", { status: 404 });
  const format = new URL(request.url).searchParams.get("format") === "story" ? "story" : "feed";
  const image = await renderTallCard(card, format);
  image.headers.set("Cache-Control", "public, max-age=86400, immutable");
  return image;
}
