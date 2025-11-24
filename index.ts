// Vercel Express entry point - uses native Express framework detection
import "dotenv/config";
import express from "express";
import { initInfisical } from "./server/src/external/infisical/initInfisical.js";
import { init } from "./server/src/init.js";

// Load Infisical secrets
await initInfisical();

// Create Express app instance (required for Vercel's Express detection)
const app = express();

// Initialize middleware and routes
await init({ app });

// Export the Express app
// Vercel automatically handles Request/Response conversion with Bun runtime
export default app;
