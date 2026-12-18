// Usage: node update-posts.mjs <url1> [url2] [url3] [url4]
// Rewrites POSTS.json next to this script with the given X post URLs.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const urls = process.argv.slice(2);
if (urls.length < 1 || urls.length > 4) {
  console.error("give between one and four post URLs");
  process.exit(1);
}
const here = dirname(fileURLToPath(import.meta.url));
writeFileSync(join(here, "POSTS.json"), JSON.stringify({ posts: urls }, null, 2) + "\n");
console.log(`POSTS.json updated with ${urls.length} post(s)`);
