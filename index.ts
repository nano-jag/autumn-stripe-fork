// Vercel Express entry point - uses native Express framework detection
import "dotenv/config";
import express from "express"; // Required for Vercel's Express detection
import { initInfisical } from "./server/src/external/infisical/initInfisical.js";
import { init } from "./server/src/init.js";

// Load Infisical secrets
await initInfisical();

// Initialize and export the Express app
// Vercel automatically handles Request/Response conversion with Bun runtime
const app = await init();

export default app;
