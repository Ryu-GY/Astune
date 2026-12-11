import { NextRequest } from "next/server";
import { readJsonBody } from "@/lib/utils/request-body";
import { handleApiRequest, ok } from "@/lib/utils/http";
import { requestStarNight } from "@/lib/astronomy/night-client";

export async function POST(request: NextRequest) {
  return handleApiRequest(request, async () => ok({ night: await requestStarNight(await readJsonBody(request)) }));
}
