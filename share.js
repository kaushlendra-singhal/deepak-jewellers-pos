/*
 * One-command launcher: starts the Deepak Jewellers POS app AND opens a free public
 * HTTPS link (Cloudflare quick tunnel) so it can be tested on any phone (camera scanning
 * needs HTTPS, which this provides). Run:  npm install   then   npm run share
 * The public link is printed below. Keep this window open while testing.
 */
const { spawn } = require("child_process");
const PORT = process.env.PORT || 4000;
process.env.PORT = PORT;
require("./server.js");
function startTunnel() {
  let bin;
  try { bin = require("cloudflared").bin; } catch (e) {
    console.log("\n[!] Could not load the tunnel tool. Run 'npm install' first.\n"); return;
  }
  console.log("\nStarting your public link (first run downloads a small helper)…\n");
  const cf = spawn(bin, ["tunnel", "--url", "http://localhost:" + PORT]);
  let shown = false;
  const handle = (buf) => {
    const s = buf.toString();
    const m = s.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (m && !shown) {
      shown = true;
      console.log("\n==================================================");
      console.log("  DEEPAK JEWELLERS POS — PUBLIC LINK (open on phone):");
      console.log("  " + m[0]);
      console.log("  Admin:      admin@deepak.com / admin123");
      console.log("  Accountant: accounts@deepak.com / acc123");
      console.log("  Sales:      sales@deepak.com / sales123");
      console.log("  Keep this window open while you test.");
      console.log("==================================================\n");
    }
  };
  cf.stdout.on("data", handle); cf.stderr.on("data", handle);
  cf.on("error", (e) => console.log("\n[!] Tunnel error:", e.message, "\nFallback: in a new window run  npx localtunnel --port " + PORT + "\n"));
}
setTimeout(startTunnel, 1500);
