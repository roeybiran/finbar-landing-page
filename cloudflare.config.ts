import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "finbar-landing-page",
		compatibilityDate: "2026-12-01",
		entrypoint: "@astrojs/cloudflare/entrypoints/server",
		observability: {
			enabled: true,
		},
		domains: [
			"www.finbarapp.com",
		],
		env: {
			RELEASES: bindings.r2({
				name: "finbar-releases",
				dev: {
					remote: true,
				},
			}),
		},
	},
});
