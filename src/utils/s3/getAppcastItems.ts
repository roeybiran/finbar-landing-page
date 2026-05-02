import { XMLParser } from "fast-xml-parser";
import { getTextFile } from "./getTextFile";

export type AppcastItem = {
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
