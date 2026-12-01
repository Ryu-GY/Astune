import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getSessionFromHeaders, type RequestSession } from "./session";

/**
 * Admin pages are rendered only for admins. Guests are sent to login; signed-in non-admins get a
 * plain 404 so the admin UI and its existence are not exposed. API routes still check on their own.
 */
export async function requireAdminPage(path: string): Promise<RequestSession> {
  const session = await getSessionFromHeaders(await headers());
  if (!session) redirect(`/login?next=${encodeURIComponent(path)}`);
  if (session.role !== "ADMIN") notFound();
  return session;
}
