import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const standalone = path.join(root, ".next/standalone");

if (!fs.existsSync(path.join(standalone, "server.js"))) {
  throw new Error("Standalone server was not generated. Ensure next.config.ts sets output: 'standalone'.");
}

fs.cpSync(path.join(root, "public"), path.join(standalone, "public"), { recursive: true });
fs.mkdirSync(path.join(standalone, ".next"), { recursive: true });
fs.cpSync(path.join(root, ".next/static"), path.join(standalone, ".next/static"), { recursive: true });

console.log("Prepared .next/standalone with public and static assets.");
