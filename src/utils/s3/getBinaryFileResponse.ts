import { getFile } from "./getFile";

export async function getBinaryFileResponse(
  slug: string,
  filename: string,
  downloadFilename = filename
) {
  const { body, size } = await getFile(slug, filename);
  const file = Uint8Array.from(await body.transformToByteArray());

  return new Response(file, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${downloadFilename}"`,
      "Content-Length": `${size}`,
    },
  });
}
