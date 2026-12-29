// Publishes an extension's privacy page here, in the site's shared style (page.css).
// Usage: node tools/publish-privacy.mjs <id> "<Name>" <path to its privacy.html> <path to its icon-128.png>
// The words are the extension's own; only the heading, the icon and the support link are changed.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DEFAULT_REPO_ROOT = resolve(fileURLToPath(new URL("../", import.meta.url)));
const EXTENSION_ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HTML_ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

export function resolveExtensionDir(id, repoRoot = DEFAULT_REPO_ROOT) {
  if (typeof id !== "string" || !EXTENSION_ID_PATTERN.test(id)) {
    throw new Error(`Invalid extension id: ${String(id)}`);
  }
  const resolvedRoot = resolve(repoRoot);
  const rootWithSep = resolvedRoot.endsWith(sep) ? resolvedRoot : `${resolvedRoot}${sep}`;
  const targetDir = resolve(resolvedRoot, id);
  if (!targetDir.startsWith(rootWithSep)) {
    throw new Error(`Extension id escapes repo root: ${id}`);
  }
  return targetDir;
}

export function publishPrivacy({ id, name, source, icon, repoRoot = DEFAULT_REPO_ROOT }) {
  const folder = resolveExtensionDir(id, repoRoot);
  const safeName = escapeHtml(name);
  const main = readFileSync(source, "utf8").match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1];
  if (main === undefined) throw new Error(`No <main> in ${source}`);
  const words = main
    .replace(/\s*<img\b[^>]*>/g, "")
    .replace(/<h1>\s*Privacy\s*<\/h1>/, () => `<h1>${safeName} privacy</h1>`)
    .replaceAll("https://nickharder.github.io/plot-armor-site/", "../");
  const body = /<header\b/.test(words)
    ? words.replace(/(<header\b)[^>]*>/, '$1>\n        <img src="icon.png" alt="">')
    : words.replace(/(<h1>[\s\S]*?<\/h1>)/, (_, heading) => `<header>\n        <img src="icon.png" alt="">\n        ${heading}\n      </header>`);

  mkdirSync(folder, { recursive: true });
  copyFileSync(icon, join(folder, "icon.png"));
  writeFileSync(join(folder, "privacy.html"), `<!doctype html>
<!-- Written by tools/publish-privacy.mjs from the extension's own privacy page. -->
<html lang="en" data-ext="${id}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${safeName} privacy</title>
    <link rel="icon" href="icon.png">
    <link rel="stylesheet" href="../page.css">
  </head>
  <body>
    <main>${body.trimEnd()}
    </main>
  </body>
</html>
`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [id, name, source, icon] = process.argv.slice(2);
  if (!id || !name || !source || !icon) {
    console.error('Usage: node tools/publish-privacy.mjs <id> "<Name>" <privacy.html> <icon-128.png>');
    process.exit(1);
  }
  publishPrivacy({ id, name, source, icon });
}
