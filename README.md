# Finbar landing page

The site at [finbarapp.com](https://www.finbarapp.com): Astro on Cloudflare
Workers, with the `finbar-releases` R2 bucket bound as `RELEASES`
(`src/release/r2.ts`).

- Every page is prerendered. The release notes and the hero's minimum macOS
  version are read from R2 at build time.
- The Worker only serves `/appcast.xml`, `/*.dmg`, `/*.delta` and `/download`,
  live from R2 (the routes with `prerender = false` in `src/pages`).

## Develop

```sh
npm run dev       # dev server; reads the real bucket (needs `wrangler login`)
npm run preview   # build, then run it locally on workerd
npm run types     # regenerate worker-configuration.d.ts after editing wrangler.jsonc
```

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
`appcast.xml`, then redeploys so the pages show the new release. Apps and
Homebrew see it as soon as the appcast is uploaded.
