import { getCurrentAppEntry } from "../utils/getCurrentAppEntry";

export async function GET({ request }: { request: Request }) {
  const appEntry = await getCurrentAppEntry();
  return Response.redirect(new URL(appEntry.data.appIcon.src, request.url), 302);
}
