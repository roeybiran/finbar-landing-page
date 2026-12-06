# Finbar landing page

The site at [finbarapp.com](https://www.finbarapp.com): static Astro pages plus a
small Worker (`worker/index.ts`) on Cloudflare. The Worker serves the release
files (`appcast.xml`, DMGs, deltas, `/download`) from the `finbar-releases` R2
bucket; everything else is a static page.

## Develop

```sh
npm run dev       # Astro dev server (pages only)
npm run preview   # build, then run the Worker locally
```

Building copies `appcast.xml` and `release-notes.json` from R2 into
`.release-data/` (needs `wrangler login`); the home page and release notes are
generated from them.

## Deploy

```sh
npm run deploy
```

## Publish a release

After `Scripts/release.sh` in the Finbar repo has written the release to
`~/Developer/finbar-releases`:

```sh
npm run upload-release            # add -- --dry-run to preview
```

It uploads the new DMG, deltas and release notes, then `release-notes.json` and
`appcast.xml`, then redeploys the site.
