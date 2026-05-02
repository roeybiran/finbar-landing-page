import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { XMLParser } from "fast-xml-parser";
import path from "node:path";
import { toAppSlug } from "../index";

type AppDownload = {
  filename: string;
  minimumSystemVersion?: string;
  version: string;
};

type AppcastItem = {
  date?: string;
  description?: string;
  link?: string;
  minimumSystemVersion?: string;
  version: string;
};

type ParsedAppcastItem = {
  description?: { __cdata?: string };
  enclosure?: { url?: string };
  pubDate?: string;
  "sparkle:minimumSystemVersion"?: string;
  "sparkle:shortVersionString"?: string;
};

type ParsedAppcast = {
  rss: {
    channel: {
      item: ParsedAppcastItem[];
    };
  };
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

export async function getAppcastItems(slug: string): Promise<AppcastItem[]> {
  const xmlContent = await getTextFile(slug, "appcast.xml");

  if (!xmlContent) {
    throw new Error(`No appcast.xml found for ${slug}`);
  }

  const appcast = new XMLParser({
    attributeNamePrefix: "",
    isArray: (_name, jpath) => jpath === "rss.channel.item",
    cdataPropName: "__cdata",
    ignoreAttributes: false,
    parseAttributeValue: false,
    parseTagValue: false,
    trimValues: true,
  }).parse(xmlContent) as ParsedAppcast;

  const appcastItems: AppcastItem[] = [];

  for (const item of appcast.rss.channel.item) {
    const version = item["sparkle:shortVersionString"]?.trim();

    if (!version) {
      continue;
    }

    const description = item.description?.__cdata?.trim();

    appcastItems.push({
      ...(item.pubDate ? { date: item.pubDate.trim() } : {}),
      ...(description ? { description } : {}),
      ...(item.enclosure?.url ? { link: item.enclosure.url } : {}),
      ...(item["sparkle:minimumSystemVersion"]
        ? { minimumSystemVersion: item["sparkle:minimumSystemVersion"].trim() }
        : {}),
      version,
    });
  }

  return appcastItems;
}

export async function getAppDownloads(slug: string) {
  const downloads: AppDownload[] = (await getAppcastItems(slug)).flatMap((item) => {
    if (!item.link) {
      return [];
    }

    const filename = decodeURIComponent(new URL(item.link).pathname)
      .split("/")
      .pop();

    return filename
      ? [{
          filename,
          ...(item.minimumSystemVersion
            ? { minimumSystemVersion: item.minimumSystemVersion }
            : {}),
          version: item.version,
        }]
      : [];
  });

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
