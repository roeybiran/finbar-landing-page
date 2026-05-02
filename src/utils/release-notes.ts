import { marked } from "marked";
import { getAppcastItems } from "./s3";

export type ReleaseNoteSection = {
  date?: string;
  dateLabel?: string;
  downloadURL?: string;
  html: string;
  version: string;
};

const releaseNoteDateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
  year: "numeric",
});

const releaseNotesRenderer = new marked.Renderer();
const renderHeading = releaseNotesRenderer.heading.bind(releaseNotesRenderer);

releaseNotesRenderer.heading = function (token) {
  if (token.depth !== 3) {
    return renderHeading(token);
  }

  const labelClassByHeading: Record<string, string> = {
    added: "release-notes__label--new",
    changed: "release-notes__label--change",
    fixed: "release-notes__label--fix",
    new: "release-notes__label--new",
    notes: "release-notes__label--note",
    "known issues": "release-notes__label--issue",
  };
  const labelClassName =
    labelClassByHeading[token.text.trim().toLowerCase()] ??
    "release-notes__label--note";

  return `<h3 class="release-notes__label ${labelClassName}">${this.parser.parseInline(token.tokens)}</h3>`;
};

export async function getReleaseNotes(slug: string): Promise<ReleaseNoteSection[]> {
  const appcastItems = await getAppcastItems(slug);
  const releaseSections: ReleaseNoteSection[] = [];

  for (const section of appcastItems) {
    if (!section.description) {
      continue;
    }

    const bodyLines = section.description.trim().split("\n");
    const releaseHeading = new RegExp(
      `^##\\s+${section.version.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)}\\s*$`,
    );

    if (releaseHeading.test(bodyLines[0] ?? "")) {
      bodyLines.shift();
    }

    const dateLineIndex = bodyLines.findIndex((line) =>
      line.trim().toLowerCase().startsWith("date:"),
    );
    const dateText =
      dateLineIndex >= 0
        ? bodyLines[dateLineIndex]!.replace(/^date:\s*/i, "").trim()
        : section.date;
    const releaseDate = dateText
      ? new Date(
          /^\d{4}-\d{2}-\d{2}$/.test(dateText)
            ? `${dateText}T00:00:00Z`
            : dateText,
        )
      : undefined;
    const date =
      releaseDate && !Number.isNaN(releaseDate.valueOf())
        ? releaseDate.toISOString().slice(0, 10)
        : undefined;

    if (dateLineIndex >= 0) {
      bodyLines.splice(dateLineIndex, 1);
    }

    const markdown = bodyLines.join("\n").trim();

    releaseSections.push({
      ...(date && releaseDate
        ? { date, dateLabel: releaseNoteDateFormatter.format(releaseDate) }
        : {}),
      ...(section.link
        ? {
            downloadURL: `/download?version=${encodeURIComponent(section.version)}`,
          }
        : {}),
      html: String(marked.parse(markdown, { renderer: releaseNotesRenderer })),
      version: section.version,
    });
  }

  return releaseSections;
}
