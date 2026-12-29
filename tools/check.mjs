// Fails when a page links to a file or section that isn't here, or when an extension on the support
// page has no privacy page. No dependencies.
import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DEFAULT_ROOT = resolve(fileURLToPath(new URL("../", import.meta.url)));
const SITE = "https://nickharder.github.io/plot-armor-site/";
const ids = (file) => new Set([...readFileSync(file, "utf8").matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));

export function checkSite(siteRoot = DEFAULT_ROOT) {
  const root = resolve(siteRoot);
  const rootWithSep = root.endsWith(sep) ? root : `${root}${sep}`;
  const problems = [];

  for (const page of globSync("**/*.html", { cwd: root })) {
    const html = readFileSync(join(root, page), "utf8");
    for (const [, raw] of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
      const link = raw.startsWith(SITE) ? `/${raw.slice(SITE.length)}` : raw;
      if (/^[a-z]+:/.test(link)) continue;
      const [path, anchor] = link.split("#");
      const file = path === "" ? page : path.startsWith("/") ? path.slice(1) || "index.html" : normalize(join(dirname(page), path));
      const target = resolve(root, file);
      if (target !== root && !target.startsWith(rootWithSep)) {
        problems.push(`${page}: ${raw} escapes site root`);
        continue;
      }
      if (!existsSync(target)) problems.push(`${page}: ${raw} is missing`);
      else if (anchor && file.endsWith(".html") && !ids(target).has(anchor)) problems.push(`${page}: ${raw} has no such section`);
    }
  }
  const support = readFileSync(join(root, "support.html"), "utf8");
  for (const [, id] of support.matchAll(/<section id="([^"]+)"/g)) {
    const policy = id === "plot-armor" ? "privacy.html" : `${id}/privacy.html`;
    if (!existsSync(join(root, policy))) problems.push(`support.html: ${id} has no ${policy}`);
    if (!support.includes(`href="#${id}"`)) problems.push(`support.html: ${id} is not in the list at the top`);
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const problems = checkSite();
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
}
