#!/usr/bin/env node
// Drive the installed Brave Browser through Playwright, from the confined bash
// tool. Uses a throwaway profile in $TMPDIR, so sessions are logged out.
//
//   pw.mjs <url> [--screenshot <file>] [--wait <ms>] [--timeout <ms>] [--html] [--headed]
//
// Needs `playwright` resolvable from the current directory.

import { createRequire } from "node:module";
import { join } from "node:path";

const BRAVE = "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser";

function parseArgs(argv) {
    const options = { url: undefined, screenshot: undefined, wait: 0, timeout: 30000, html: false, headed: false };
    for (let index = 0; index < argv.length; index += 1) {
        const arg = argv[index];
        if (arg === "--screenshot") options.screenshot = argv[++index];
        else if (arg === "--wait") options.wait = Number(argv[++index]);
        else if (arg === "--timeout") options.timeout = Number(argv[++index]);
        else if (arg === "--html") options.html = true;
        else if (arg === "--headed") options.headed = true;
        else if (arg.startsWith("--")) throw new Error(`unknown flag: ${arg}`);
        else if (options.url !== undefined) throw new Error(`unexpected argument: ${arg}`);
        else options.url = arg;
    }
    if (options.url === undefined) throw new Error("usage: pw.mjs <url> [--screenshot <file>] [--wait <ms>] [--timeout <ms>] [--html] [--headed]");
    for (const key of ["wait", "timeout"]) {
        if (!Number.isFinite(options[key]) || options[key] < 0) throw new Error(`--${key} needs a non-negative number`);
    }
    return options;
}

const options = parseArgs(process.argv.slice(2));
const require = createRequire(join(process.cwd(), "noop.js"));
const { chromium } = require("playwright");

const browser = await chromium.launch({
    executablePath: BRAVE,
    // Brave's own sandbox cannot nest inside the sandbox pi's bash tool applies.
    chromiumSandbox: false,
    headless: !options.headed,
});

try {
    const page = await browser.newPage();
    const response = await page.goto(options.url, { waitUntil: "domcontentloaded", timeout: options.timeout });
    if (options.wait > 0) await page.waitForTimeout(options.wait);
    console.log(`status ${response?.status() ?? "-"} ${page.url()}`);
    console.log(`title ${await page.title()}`);
    if (options.screenshot !== undefined) await page.screenshot({ path: options.screenshot, fullPage: true });
    process.stdout.write(`${options.html ? await page.content() : await page.locator("body").innerText()}\n`);
} finally {
    await browser.close();
}
