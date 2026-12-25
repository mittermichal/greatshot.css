import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const page = new URL("./social-preview.html", import.meta.url);
const output = fileURLToPath(new URL("../social-preview.png", import.meta.url));
const profile = mkdtempSync(join(tmpdir(), "greatshot-preview-"));

try {
  execFileSync(process.env.CHROME_BIN || "google-chrome", [
    "--headless",
    "--no-first-run",
    "--disable-background-networking",
    `--user-data-dir=${profile}`,
    "--window-size=1200,630",
    "--force-device-scale-factor=1",
    "--virtual-time-budget=2000",
    `--screenshot=${output}`,
    page.href,
  ], { stdio: "inherit" });
} finally {
  rmSync(profile, { recursive: true, force: true });
}
