// The site's Worker: Astro serves every request, and the queue handler rebuilds the site when a
// release is published. The releases bucket sends a message to this Worker's queue whenever
// appcast.xml is written (the app's release.sh writes it last), and the handler starts a Workers
// Build through the site's deploy hook, so the prerendered pages pick up the new release.
import { handle } from "@astrojs/cloudflare/handler";

export default {
	fetch: handle,

	// One build reads the bucket's current state, so a batch of any size needs one call.
	async queue(batch, env) {
		// Previews have no queue or secret (see cloudflare.config.ts), so this only runs on the live site.
		if (!env.DEPLOY_HOOK_URL) throw new Error("DEPLOY_HOOK_URL is not set");
		const response = await fetch(env.DEPLOY_HOOK_URL, { method: "POST" });
		if (!response.ok) {
			// Throwing leaves the messages unacknowledged, so the queue retries them.
			throw new Error(`Deploy hook returned ${response.status}: ${await response.text()}`);
		}
		console.log(`Started a site build for ${batch.messages.length} release change(s).`);
	},
} satisfies ExportedHandler<Env>;
