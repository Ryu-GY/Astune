import { shareCardFromCode } from "@/lib/share/share-card";
import { renderPortraitCard } from "@/lib/share/card-image";

/** Portrait (1080x1350) card image for saving and posting to Instagram. */
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const card = shareCardFromCode((await params).code);
  if (!card) return new Response("Not found", { status: 404 });
  const image = await renderPortraitCard(card);
  image.headers.set("Cache-Control", "public, max-age=86400, immutable");
  return image;
}
