// Vercel serverless function entry point
import "dotenv/config";
import { initInfisical } from "../server/src/external/infisical/initInfisical.js";
import { init } from "../server/src/init.js";

// Load Infisical secrets
await initInfisical();

// Initialize the Express app
const app = await init();

// Export Vercel-compatible fetch handler
export default {
	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url);
		const body = request.body ? await request.json().catch(() => ({})) : {};

		return new Promise<Response>((resolve) => {
			// Convert Web Request to Node request
			const req = {
				method: request.method,
				url: url.pathname + url.search,
				path: url.pathname,
				headers: Object.fromEntries(request.headers.entries()),
				originalUrl: url.pathname + url.search,
				body,
			};

			// Collect response
			const statusCode = 200;
			const headers = new Headers();
			const chunks: Uint8Array[] = [];

			const res = {
				statusCode,
				setHeader: (key: string, value: string) => headers.set(key, value),
				getHeader: (key: string) => headers.get(key),
				removeHeader: (key: string) => headers.delete(key),
				write: (chunk: string | Uint8Array) => {
					chunks.push(typeof chunk === "string" ? new TextEncoder().encode(chunk) : chunk);
				},
				end: (data?: string | Uint8Array) => {
					if (data) {
						chunks.push(typeof data === "string" ? new TextEncoder().encode(data) : data);
					}
					const responseBody = new Uint8Array(chunks.reduce((acc, chunk) => acc + chunk.length, 0));
					let offset = 0;
					for (const chunk of chunks) {
						responseBody.set(chunk, offset);
						offset += chunk.length;
					}
					resolve(new Response(responseBody, { status: res.statusCode, headers }));
				},
				on: () => {},
			};

			app(req, res);
		});
	},
};
