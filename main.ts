// Boost X entry validator.
// Reads POSTS.json, checks every link really is an X status address,
// insists they all belong to one account with no repeats, then copies
// the file to the output folder and proves the copy matches byte for byte.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function fail(reason) {
  console.error(`POSTS.json rejected: ${reason}`);
  process.exit(1);
}

let raw;
try {
  raw = readFileSync(join(botDir, "POSTS.json"));
} catch {
  fail(`cannot read POSTS.json inside ${botDir}`);
}

let parsed;
try {
  parsed = JSON.parse(raw.toString("utf8"));
} catch {
  fail("file is not valid JSON");
}

const posts = parsed?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail("expected a posts array holding between one and four links");
}

const statusPattern = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const seenIds = new Set();
let account = null;

for (const link of posts) {
  if (typeof link !== "string") fail("every entry must be a string link");
  const match = statusPattern.exec(link.trim());
  if (!match) fail(`not an X status link: ${link}`);
  const [, handle, id] = match;
  if (id.length < 15 || id.length > 25) fail(`status id ${id} has an implausible length`);
  if (account === null) account = handle;
  if (handle.toLowerCase() !== account.toLowerCase()) {
    fail(`links mix accounts @${account} and @${handle}`);
  }
  if (seenIds.has(id)) fail(`status ${id} appears more than once`);
  seenIds.add(id);
}

mkdirSync(outDir, { recursive: true });
const destination = join(outDir, "POSTS.json");
writeFileSync(destination, raw);

const copied = readFileSync(destination);
if (!copied.equals(raw)) fail("copied file differs from the original");

console.log(`POSTS.json OK: ${posts.length} post(s) from @${account}, copied to ${destination}`);
