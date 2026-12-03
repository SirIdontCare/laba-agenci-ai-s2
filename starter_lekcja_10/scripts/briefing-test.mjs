import { call } from "./call.mjs";

// npm run briefing:test  -> lokalny serwer; npm run briefing:prod -> adres z APP_URL.
const prod = process.argv.includes("--prod");
await call({
  baseUrl: "http://localhost:3000",
  baseUrlEnv: prod ? "APP_URL" : undefined,
  path: "/api/cron/morning",
  secretName: "CRON_SECRET",
});
