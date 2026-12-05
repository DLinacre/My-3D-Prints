import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Standard CI/local runs use Playwright's bundled Chromium (`npx playwright install --with-deps chromium`).
 * Sandboxed environments without access to cdn.playwright.dev can pre-install @sparticuz/chromium into
 * /tmp/chromium-pkg (via the npm registry); we detect and inflate it automatically here.
 */
export default async function globalSetup() {
  if (process.env.CHROMIUM_EXECUTABLE_PATH) return;
  const sparticuzEntry = "/tmp/chromium-pkg/node_modules/@sparticuz/chromium/build/index.js";
  if (!existsSync(sparticuzEntry)) return;

  const mod = (await import(pathToFileURL(sparticuzEntry).href)) as {
    default: { executablePath: () => Promise<string> };
    inflate: (path: string) => Promise<string>;
    setupLambdaEnvironment: (libPath: string) => void;
  };
  const binDir = "/tmp/chromium-pkg/node_modules/@sparticuz/chromium/bin";
  if (!existsSync("/tmp/al2023/lib")) {
    await mod.inflate(join(binDir, "al2023.tar.br"));
  }
  mod.setupLambdaEnvironment("/tmp/al2023/lib");
  const executablePath = await mod.default.executablePath();
  process.env.CHROMIUM_EXECUTABLE_PATH = executablePath;
}
