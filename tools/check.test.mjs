import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { checkSite } from "./check.mjs";
import { escapeHtml, publishPrivacy, resolveExtensionDir } from "./publish-privacy.mjs";

function makeTempDir(prefix) {
  return mkdtempSync(join(tmpdir(), prefix));
}

describe("publish-privacy.mjs (PAS-1)", () => {
  it("escapes HTML metacharacters", () => {
    assert.equal(escapeHtml(`A & B <tag> "quoted" 'single'`), "A &amp; B &lt;tag&gt; &quot;quoted&quot; &#39;single&#39;");
    assert.equal(escapeHtml("Plain Name 2"), "Plain Name 2");
  });

  it("accepts valid extension ids and resolves them inside repo root", () => {
    const root = makeTempDir("pas1-valid-");
    try {
      assert.equal(resolveExtensionDir("plainlink", root), join(root, "plainlink"));
      assert.equal(resolveExtensionDir("opt-out-receipts", root), join(root, "opt-out-receipts"));
      assert.equal(resolveExtensionDir("ext2-beta", root), join(root, "ext2-beta"));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("rejects traversal and malformed extension ids", () => {
    const root = makeTempDir("pas1-invalid-");
    try {
      const badIds = [
        "../outside",
        "../../etc",
        "foo/../bar",
        "/tmp/evil",
        "a/b",
        "a\\b",
        ".",
        "..",
        "MyExt",
        "-leading",
        "trailing-",
        "double--hyphen",
        "has.dot",
        'evil" onclick="alert(1)',
        "<script>",
        "",
      ];
      for (const badId of badIds) {
        assert.throws(
          () => resolveExtensionDir(badId, root),
          /Invalid extension id|escapes repo root/,
          `expected ${JSON.stringify(badId)} to be rejected`,
        );
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("escapes HTML in name and prevents $ replacement expansion in h1", () => {
    const work = makeTempDir("pas1-publish-");
    const repoRoot = join(work, "site");
    mkdirSync(repoRoot, { recursive: true });
    const source = join(work, "privacy.html");
    const icon = join(work, "icon-128.png");
    writeFileSync(
      source,
      `<!doctype html><main><h1>Privacy</h1><p><a href="https://nickharder.github.io/plot-armor-site/support.html">Support</a></p></main>`,
    );
    writeFileSync(icon, "PNGDATA");

    try {
      const adversarialName = `Cash $& <img src=x onerror=1> "Carry" 'Co'`;
      publishPrivacy({ id: "cash-carry", name: adversarialName, source, icon, repoRoot });

      const outHtml = readFileSync(join(repoRoot, "cash-carry", "privacy.html"), "utf8");
      const expectedEscaped = "Cash $&amp; &lt;img src=x onerror=1&gt; &quot;Carry&quot; &#39;Co&#39;";

      assert.ok(outHtml.includes(`<title>${expectedEscaped} privacy</title>`), `unexpected <title> in:\n${outHtml}`);
      assert.ok(outHtml.includes(`<h1>${expectedEscaped} privacy</h1>`), `unexpected <h1> in:\n${outHtml}`);
      assert.ok(!outHtml.includes("<img src=x"), "unescaped HTML tag must not appear");
      assert.ok(!outHtml.includes("<h1>Privacy</h1>"), "$& must not expand to matched heading");
      assert.ok(outHtml.includes(`href="../support.html"`), "site URL should be rewritten to ../");
      assert.equal(readFileSync(join(repoRoot, "cash-carry", "icon.png"), "utf8"), "PNGDATA");
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });

  it("refuses to write outside repo root on path traversal id", () => {
    const work = makeTempDir("pas1-escape-");
    const repoRoot = join(work, "site");
    mkdirSync(repoRoot, { recursive: true });
    const source = join(work, "privacy.html");
    const icon = join(work, "icon-128.png");
    writeFileSync(source, "<main><h1>Privacy</h1></main>");
    writeFileSync(icon, "PNGDATA");

    try {
      assert.throws(() =>
        publishPrivacy({ id: "../escaped", name: "Escaped", source, icon, repoRoot }),
      );
      assert.equal(existsSync(join(work, "escaped")), false);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });

  it("rejects traversal id when invoked via CLI", () => {
    const scriptPath = fileURLToPath(new URL("./publish-privacy.mjs", import.meta.url));
    const result = spawnSync(process.execPath, [scriptPath, "../escaped", "Escaped", "privacy.html", "icon.png"], {
      encoding: "utf8",
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Invalid extension id/);
  });
});

describe("check.mjs (PAS-2)", () => {
  function setupSite(workDir) {
    const siteRoot = join(workDir, "site");
    mkdirSync(join(siteRoot, "ext"), { recursive: true });
    writeFileSync(siteRoot + "/page.css", "body {}");
    writeFileSync(siteRoot + "/privacy.html", `<!doctype html><html><body><h1 id="top">Privacy</h1></body></html>`);
    writeFileSync(
      siteRoot + "/ext/privacy.html",
      `<!doctype html><html><body><link rel="stylesheet" href="../page.css"><a href="../">Home</a></body></html>`,
    );
    writeFileSync(
      siteRoot + "/support.html",
      `<!doctype html><html><body><a href="#plot-armor">PA</a><a href="#ext">Ext</a><section id="plot-armor"></section><section id="ext"></section></body></html>`,
    );
    writeFileSync(
      siteRoot + "/index.html",
      `<!doctype html><html><body><a href="privacy.html#top">Privacy</a><a href="support.html#ext">Support</a></body></html>`,
    );
    return siteRoot;
  }

  it("passes on a valid site including links resolving to site root", () => {
    const work = makeTempDir("pas2-valid-");
    try {
      const siteRoot = setupSite(work);
      assert.deepEqual(checkSite(siteRoot), []);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });

  it("rejects links that escape the site root even when outside targets exist", () => {
    const work = makeTempDir("pas2-escape-");
    try {
      const siteRoot = setupSite(work);
      // Create real files outside siteRoot (including sibling with matching prefix)
      writeFileSync(join(work, "secret.html"), `<!doctype html><div id="leak">secret</div>`);
      mkdirSync(join(work, "site-evil"), { recursive: true });
      writeFileSync(join(work, "site-evil", "leak.html"), `<!doctype html><div id="x">x</div>`);

      writeFileSync(
        join(siteRoot, "index.html"),
        [
          `<a href="../secret.html">rel</a>`,
          `<a href="../secret.html#leak">rel-anchor</a>`,
          `<a href="../site-evil/leak.html">sibling</a>`,
          `<a href="/../secret.html">root-rel</a>`,
        ].join("\n"),
      );

      const problems = checkSite(siteRoot);
      assert.deepEqual(problems, [
        "index.html: ../secret.html escapes site root",
        "index.html: ../secret.html#leak escapes site root",
        "index.html: ../site-evil/leak.html escapes site root",
        "index.html: /../secret.html escapes site root",
      ]);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });

  it("still reports missing files and missing anchors inside the site root", () => {
    const work = makeTempDir("pas2-missing-");
    try {
      const siteRoot = setupSite(work);
      writeFileSync(
        join(siteRoot, "index.html"),
        `<a href="missing.html">missing</a><a href="privacy.html#nope">bad-anchor</a>`,
      );
      const problems = checkSite(siteRoot);
      assert.deepEqual(problems, [
        "index.html: missing.html is missing",
        "index.html: privacy.html#nope has no such section",
      ]);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });

  it("passes on the real repository", () => {
    assert.deepEqual(checkSite(), []);
  });
});
