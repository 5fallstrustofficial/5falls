// One-time Google sign-in for the admin dashboard.
// Reads GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET from .env.local and saves
// GOOGLE_REFRESH_TOKEN there. The token is never printed.
// Usage: node scripts/google-signin.mjs
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";

const ENV_FILE = ".env.local";
const env = readFileSync(ENV_FILE, "utf8");
const read = (name) =>
  env.match(new RegExp(`^\\s*${name}\\s*=(.*)$`, "m"))?.[1].trim().replace(/^["']|["']$/g, "");

const clientId = read("GOOGLE_CLIENT_ID");
const clientSecret = read("GOOGLE_CLIENT_SECRET");
if (!clientId || !clientSecret) {
  console.error(`Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to ${ENV_FILE} first.`);
  process.exit(1);
}

const SCOPES = [
  "https://www.googleapis.com/auth/analytics.readonly",
  "https://www.googleapis.com/auth/webmasters.readonly",
];
const state = randomBytes(16).toString("hex");
let redirectUri;

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri);
  if (url.searchParams.get("state") !== state) {
    res.writeHead(404).end();
    return;
  }
  const finish = (message, code) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(message);
    console.log(message);
    server.close();
    process.exitCode = code;
  };

  const code = url.searchParams.get("code");
  if (!code) return finish("Sign-in was cancelled.", 1);

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    }),
  });
  const data = await tokenRes.json();
  if (!data.refresh_token) {
    return finish(`Sign-in failed: ${data.error_description || "no token returned."}`, 1);
  }
  if (!SCOPES.every((s) => data.scope?.includes(s))) {
    return finish("Please run it again and tick BOTH permission boxes.", 1);
  }

  const line = `GOOGLE_REFRESH_TOKEN=${data.refresh_token}`;
  const current = readFileSync(ENV_FILE, "utf8");
  const pattern = /^\s*GOOGLE_REFRESH_TOKEN\s*=.*$/m;
  writeFileSync(
    ENV_FILE,
    pattern.test(current) ? current.replace(pattern, () => line) : `${current.trimEnd()}\n${line}\n`
  );
  finish(`Signed in. The token is saved in ${ENV_FILE}. You can close this tab.`, 0);
});

server.listen(0, "127.0.0.1", () => {
  redirectUri = `http://127.0.0.1:${server.address().port}`;
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    state,
  })}`;
  console.log(`Open this link and sign in:\n\n${authUrl}\n`);
  if (process.platform === "win32") {
    spawn("rundll32", ["url.dll,FileProtocolHandler", authUrl], { detached: true }).unref();
  }
});
