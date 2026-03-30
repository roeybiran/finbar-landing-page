import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import path from "node:path";
import { toAppSlug } from "../index";

type AppDownload = {
  filename: string;
  minimumSystemVersion?: string;
  version: string;
};

let s3Client: S3Client | undefined;
let bucketName: string | undefined;

async function getFile(slug: string, filename: string) {
  const appSlug = toAppSlug(slug);
  const S3_BUCKET_NAME = import.meta.env.S3_BUCKET_NAME;
  const S3_ACCESS_KEY_ID = import.meta.env.S3_ACCESS_KEY_ID;
  const S3_SECRET_ACCESS_KEY = import.meta.env.S3_SECRET_ACCESS_KEY;
  const S3_ENDPOINT = import.meta.env.S3_ENDPOINT;
  const S3_REGION = import.meta.env.S3_REGION;

  if (
    !S3_BUCKET_NAME ||
    !S3_ACCESS_KEY_ID ||
    !S3_SECRET_ACCESS_KEY ||
    !S3_ENDPOINT ||
    !S3_REGION
  ) {
    throw new Error("Missing S3 environment variables");
  }

  if (!s3Client || bucketName !== S3_BUCKET_NAME) {
    s3Client = new S3Client({
      endpoint: S3_ENDPOINT,
      region: S3_REGION,
      credentials: {
        accessKeyId: S3_ACCESS_KEY_ID,
        secretAccessKey: S3_SECRET_ACCESS_KEY,
      },
    });
    bucketName = S3_BUCKET_NAME;
  }

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: path.join("apps", appSlug, filename),
  });

  const response = await s3Client.send(command);

  if (!response.Body) {
    throw new Error(`File not found: ${filename}`);
  }

  return {
    body: response.Body,
    size: response.ContentLength || 0,
  };
}

export async function getBinaryFile(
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

export async function getTextFile(slug: string, filename: string) {
  try {
    const { body } = await getFile(slug, filename);

    return await body.transformToString();
  } catch {
    return undefined;
  }
}

export async function getAppDownloads(slug: string) {
  const xmlContent = await getTextFile(slug, "appcast.xml");

  if (!xmlContent) {
    throw new Error(`No appcast.xml found for ${slug}`);
  }

  const downloads = [...xmlContent.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(
    ([, item = ""]) => {
      const versionMatch = item.match(
        /<sparkle:shortVersionString>([^<]+)<\/sparkle:shortVersionString>/
      );
      const minimumSystemVersionMatch = item.match(
        /<sparkle:minimumSystemVersion>([^<]+)<\/sparkle:minimumSystemVersion>/
      );
      const enclosureMatch = item.match(/<enclosure url="([^"]+\.dmg)"/i);

      if (!versionMatch?.[1] || !enclosureMatch?.[1]) {
        return [];
      }

      const filename = decodeURIComponent(enclosureMatch[1]).split("/").pop();

      return filename
        ? [{
            filename,
            minimumSystemVersion: minimumSystemVersionMatch?.[1]?.trim(),
            version: versionMatch[1].trim() satisfies AppDownload["version"],
          }]
        : [];
    }
  );

  if (!downloads.length) {
    throw new Error(`No DMG downloads found in appcast for ${slug}`);
  }

  return downloads;
}

export async function getLatestAppDownload(slug: string) {
  const [latestDownload] = await getAppDownloads(slug);

  if (!latestDownload) {
    throw new Error(`No latest DMG found for ${slug}`);
  }

  return latestDownload;
}

export async function getLatestDMG(slug: string, downloadName: string) {
  const latestDownload = await getLatestAppDownload(slug);

  return await getBinaryFile(slug, latestDownload.filename, `${downloadName}.dmg`);
}

export async function getDMGForVersion(
  slug: string,
  downloadName: string,
  version: string
) {
  const downloads = await getAppDownloads(slug);
  const download = downloads.find((entry) => entry.version === version);

  if (!download) {
    throw new Error(`No DMG found for version ${version}`);
  }

  return await getBinaryFile(slug, download.filename, `${downloadName} ${version}.dmg`);
}
