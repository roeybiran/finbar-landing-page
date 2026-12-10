import { bindings, defineConfig, triggers } from "cf/config";

// Rebuilds the site when a release reaches the finbar-releases bucket. The bucket sends a message to
// the finbar-releases-changed queue whenever appcast.xml is written (Finbar's release script writes
// it last), and this Worker starts a Workers Build of finbar-landing-page through its deploy hook.
export default defineConfig({
	accountId: "6fc42b450e6d95bc9d460a60ef81556a",
	worker: {
		name: "finbar-release-rebuild",
		compatibilityDate: "2026-12-01",
		entrypoint: "src/index.ts",
		workersDev: false,
		triggers: [
			triggers.queue({
				name: "finbar-releases-changed",
				// One release is one message, but batch any that arrive together into one rebuild.
				maxBatchTimeout: 30,
				maxRetries: 5,
				retryDelay: 60,
			}),
		],
		observability: {
			enabled: true,
		},
		env: {
			// finbar-landing-page's Workers Builds deploy hook URL. Anyone with it can start builds, so it's
			// a secret, set in the dashboard (Workers & Pages → finbar-release-rebuild → Settings).
			DEPLOY_HOOK_URL: bindings.secret(),
		},
	},
});
