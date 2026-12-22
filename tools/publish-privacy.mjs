// Publishes an extension's privacy page here, in the site's shared style (page.css).
// Usage: node tools/publish-privacy.mjs <id> "<Name>" <path to its privacy.html> <path to its icon-128.png>
// The words are the extension's own; only the heading, the icon and the support link are changed.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const [id, name, source, icon] = process.argv.slice(2);
if (!id || !name || !source || !icon) {
  console.error('Usage: node tools/publish-privacy.mjs <id> "<Name>" <privacy.html> <icon-128.png>');
  process.exit(1);
}
const main = readFileSync(source, "utf8").match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1];
if (main === undefined) throw new Error(`No <main> in ${source}`);
const words = main
  .replace(/\s*<img\b[^>]*>/g, "")
  .replace(/<h1>\s*Privacy\s*<\/h1>/, `<h1>${name} privacy</h1>`)
  .replaceAll("https://nickharder.github.io/plot-armor-site/", "../");
const body = /<header\b/.test(words)
  ? words.replace(/(<header\b)[^>]*>/, '$1>\n        <img src="icon.png" alt="">')
  : words.replace(/(<h1>[\s\S]*?<\/h1>)/, '<header>\n        <img src="icon.png" alt="">\n        $1\n      </header>');

const folder = fileURLToPath(new URL(`../${id}/`, import.meta.url));
mkdirSync(folder, { recursive: true });
copyFileSync(icon, `${folder}icon.png`);
writeFileSync(`${folder}privacy.html`, `<!doctype html>
<!-- Written by tools/publish-privacy.mjs from the extension's own privacy page. -->
<html lang="en" data-ext="${id}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${name} privacy</title>
    <link rel="icon" href="icon.png">
    <link rel="stylesheet" href="../page.css">
  </head>
  <body>
    <main>${body.trimEnd()}
    </main>
  </body>
</html>
`);
