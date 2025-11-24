// Entry point: Load Infisical secrets, then start the app
import "dotenv/config";
import cluster from "node:cluster";
import http from "node:http";
import os from "node:os";
import { initInfisical } from "./external/infisical/initInfisical.js";

// Load Infisical secrets into process.env ONLY in master/primary process
// Infisical will NOT override existing env vars (from .env above)
if (cluster.isPrimary) {
	await initInfisical();
}

// Dynamic imports to ensure env vars are loaded first
const { client } = await import("./db/initDrizzle.js");
const { logger } = await import("./external/logtail/logtailUtils.js");
const { init } = await import("./init.js");
const express = await import("express");

const startServer = async () => {
	const app = express.default();
	await init({ app });
	const server = http.createServer(app);
	server.keepAliveTimeout = 120000; // 120 seconds
	server.headersTimeout = 120000; // 120 seconds should be >= keepAliveTimeout

	const PORT = process.env.SERVER_PORT
		? Number.parseInt(process.env.SERVER_PORT)
		: 8080;

	// Bind to 0.0.0.0 for AWS ECS/Docker containers
	server.listen(PORT, () => {
		console.log(`Server running on port ${PORT}`);
	});
};

async function gracefulShutdown() {
	console.log("Shutting down worker, closing DB connections...");
	try {
		await client.end();
		console.log("DB connection closed. Exiting process.");
		process.exit(0);
	} catch (err) {
		console.error("Error closing DB connection:", err);
		process.exit(1);
	}
}

function registerShutdownHandlers() {
	process.on("SIGTERM", gracefulShutdown);
	process.on("SIGINT", gracefulShutdown);
}

if (process.env.NODE_ENV === "development") {
	await startServer();
	registerShutdownHandlers();
} else {
	const numCPUs = os.cpus().length;

	if (cluster.isPrimary) {
		console.log(`Master ${process.pid} is running`);
		console.log("Number of CPUs", numCPUs);

		const numWorkers = 2;

		for (let i = 0; i < numWorkers; i++) {
			cluster.fork();
		}

		cluster.on("exit", (worker, _code, _signal) => {
			logger.error(`WORKER DIED: ${worker.process.pid}`);
			cluster.fork();
		});
	} else {
		await startServer();
		registerShutdownHandlers();
	}
}
