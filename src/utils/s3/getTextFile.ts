import { getFile } from "./getFile";

export async function getTextFile(slug: string, filename: string) {
  try {
    const { body } = await getFile(slug, filename);

    return await body.transformToString();
  } catch {
    return undefined;
  }
}
