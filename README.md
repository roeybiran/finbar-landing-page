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

Run `Scripts/release.sh` in the Finbar repo. It uploads the release to the
`finbar-releases` bucket, with `appcast.xml` last. Apps and Homebrew see the
release as soon as the appcast is uploaded.

Writing `appcast.xml` to the bucket also rebuilds this site, so the home page
and the release notes show the new version a few minutes later. The bucket
sends a message to the `finbar-releases-changed` queue, and the
`finbar-release-rebuild` Worker in [`release-rebuild/`](release-rebuild/) starts a
Workers Build through this site's deploy hook. Workers Builds deploys that
Worker from this repo too, on pushes that change `release-rebuild/`.
