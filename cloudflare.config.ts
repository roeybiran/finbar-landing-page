import { bindings, defineConfig, triggers } from "cf/config";

// Previews can't have triggers, and don't need to rebuild the site, so they leave out the queue
// consumer and its deploy hook secret.
export default defineConfig(({ isPreview }) => ({
	worker: {
		name: "finbar-landing-page",
		// Give every branch preview its own workers.dev URL.
		previewUrls: true,
		compatibilityDate: "2026-12-01",
		// Astro's handler plus the queue handler that rebuilds the site; see src/worker.ts.
		entrypoint: "src/worker.ts",
		observability: {
			enabled: true,
		},
		domains: [
			"www.finbarapp.com",
		],
		triggers: isPreview ? [] : [
			// The finbar-releases bucket sends a message here whenever appcast.xml is written.
			triggers.queue({
				name: "finbar-releases-changed",
				maxBatchTimeout: 30,
				maxRetries: 5,
				retryDelay: 60,
			}),
		],
		env: {
			// This site's Workers Builds deploy hook URL. Anyone with it can start builds, so it's a
			// secret, set in the dashboard (Workers & Pages → finbar-landing-page → Settings).
			DEPLOY_HOOK_URL: isPreview ? undefined : bindings.secret(),
			RELEASES: bindings.r2({
				name: "finbar-releases",
				dev: {
					remote: true,
				},
			}),
		},
	},
}));
