// Fails when a page links to a file or section that isn't here, or when an extension on the support
// page has no privacy page. No dependencies.
import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const SITE = "https://nickharder.github.io/plot-armor-site/";
const problems = [];
const ids = (file) => new Set([...readFileSync(file, "utf8").matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

for (const page of globSync("**/*.html", { cwd: root })) {
  const html = readFileSync(join(root, page), "utf8");
  for (const [, raw] of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
    const link = raw.startsWith(SITE) ? `/${raw.slice(SITE.length)}` : raw;
    if (/^[a-z]+:/.test(link)) continue;
    const [path, anchor] = link.split("#");
    const file = path === "" ? page : path.startsWith("/") ? path.slice(1) || "index.html" : normalize(join(dirname(page), path));
    if (!existsSync(join(root, file))) problems.push(`${page}: ${raw} is missing`);
    else if (anchor && file.endsWith(".html") && !ids(join(root, file)).has(anchor)) problems.push(`${page}: ${raw} has no such section`);
  }
}
const support = readFileSync(join(root, "support.html"), "utf8");
for (const [, id] of support.matchAll(/<section id="([^"]+)"/g)) {
  const policy = id === "plot-armor" ? "privacy.html" : `${id}/privacy.html`;
  if (!existsSync(join(root, policy))) problems.push(`support.html: ${id} has no ${policy}`);
  if (!support.includes(`href="#${id}"`)) problems.push(`support.html: ${id} is not in the list at the top`);
}
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
