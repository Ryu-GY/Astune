import { NextRequest } from "next/server";
import { readJsonBody } from "@/lib/utils/request-body";
import { compareCompatibility } from "@/server/services/compatibility-service";
import { handleApiRequest, ok } from "@/lib/utils/http";

export async function POST(request: NextRequest) {
  return handleApiRequest(request, async () => ok(await compareCompatibility(await readJsonBody(request))));
}
