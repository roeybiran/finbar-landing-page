# Finbar landing page

The site at [finbarapp.com](https://www.finbarapp.com): Astro on Cloudflare
Workers. Pages are prerendered; release data is read from the
`finbar-releases` R2 bucket (bound as `RELEASES`) on each request:

- `/appcast.xml`, `/*.dmg`, `/*.delta` and `/download` stream from R2
  (`src/pages`, `src/release/r2.ts`).
- The minimum macOS version in the hero and the release notes list are server
  islands (`MinimumSystemVersion.astro`, `ReleaseNotesList.astro`).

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
`appcast.xml`. The site picks them up immediately; no redeploy needed.
