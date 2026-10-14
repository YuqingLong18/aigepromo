// pm2 process file. Run from the repo root: pm2 start deploy/ecosystem.config.cjs
// Reads secrets from a .env file in the repo root (same file used for Docker deployment).
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const envPath = path.join(root, ".env");
const envFromFile = {};

if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    envFromFile[key] = value;
  }
}

module.exports = {
  apps: [
    {
      name: "aigepromo",
      script: "./.next/standalone/server.js",
      cwd: root,
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        HOSTNAME: "127.0.0.1",
        PORT: "3040",
        DATABASE_PATH: "./data/aigepromo.sqlite",
        ...envFromFile,
      },
    },
  ],
};
