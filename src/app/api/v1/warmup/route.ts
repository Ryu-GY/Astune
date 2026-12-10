import { after } from "next/server";
import { getAstronomyConfig } from "@/lib/config/env";
import { handleApiRequest, ok } from "@/lib/utils/http";

/**
 * The calculation server sleeps when idle and needs ~30–60s to start.
 * Pages call this as soon as the form opens so the server is awake by the time the user submits.
 */
export async function POST(request: Request) {
  return handleApiRequest(request, async () => {
    const { origin } = getAstronomyConfig(90_000);
    after(() => fetch(`${origin}/ready`, { signal: AbortSignal.timeout(90_000), cache: "no-store" }).then(() => undefined, () => undefined));
    return ok({ status: "warming" }, 202);
  });
}
