# Finbar landing page

The site at [finbarapp.com](https://www.finbarapp.com): Astro on Cloudflare
Workers, with the `finbar-releases` R2 bucket bound as `RELEASES`.

- Every page is prerendered. The release notes and the hero's minimum macOS
  version are read from R2 at build time.
- The Worker only serves `/appcast.xml`, `/*.dmg`, `/*.delta` and `/download`,
  live from R2. These routes and the release data come from
  [`@roeybiran/sparkle-releases`](https://github.com/roeybiran/sparkle-releases).

## Develop

```sh
npm run dev       # dev server; reads the real bucket (needs `npx cf auth login`)
npm run preview   # build, then run it locally on workerd
npm run types     # regenerate .cloudflare/types after editing cloudflare.config.ts
```

## Deploy

Cloudflare Workers Builds deploys every push to `main`, and a preview for other branches. To deploy from this Mac:

```sh
npm run deploy
```

## Publish a release

After `Scripts/release.sh` in the Finbar repo has written the release to
`~/Developer/finbar-releases`:

```sh
npm run upload-release
npx sparkle-releases upload ~/Developer/finbar-releases --dry-run   # preview
```

It uploads the new DMG, deltas and release notes, then `release-notes.json` and
`appcast.xml`, then redeploys so the pages show the new release. Apps and
Homebrew see it as soon as the appcast is uploaded.
