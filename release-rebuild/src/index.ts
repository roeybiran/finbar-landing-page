interface Env {
	DEPLOY_HOOK_URL: string;
}

export default {
	// Each message is an R2 event notification for appcast.xml. Whatever the batch holds, one build
	// picks up the bucket's current state, so the hook is called once.
	async queue(batch: MessageBatch, env: Env): Promise<void> {
		const response = await fetch(env.DEPLOY_HOOK_URL, { method: "POST" });
		if (!response.ok) {
			// Leaves the messages unacknowledged, so the queue retries them.
			throw new Error(`Deploy hook returned ${response.status}: ${await response.text()}`);
		}
		console.log(`Started a finbar-landing-page build for ${batch.messages.length} bucket change(s).`);
	},
} satisfies ExportedHandler<Env>;
