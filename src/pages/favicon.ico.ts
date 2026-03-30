import { getCurrentAppEntry } from "../utils/app";

export async function GET({ request }: { request: Request }) {
  const appEntry = await getCurrentAppEntry();
  return Response.redirect(new URL(`/${appEntry.id}/favicon.ico`, request.url), 302);
}
