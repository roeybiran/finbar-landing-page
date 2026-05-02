import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import path from "node:path";
import { toAppSlug } from "../../index";

let s3Client: S3Client | undefined;
let bucketName: string | undefined;

export async function getFile(slug: string, filename: string) {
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
