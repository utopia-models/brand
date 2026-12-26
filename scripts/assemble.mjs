// assemble.mjs: dist/site = Storybook (root) + v1/ (sand.js, tokens.css, tokens.json, fonts/, templates/<name>.json) + worker.js's static dir.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
mkdirSync("dist/site/v1/templates", { recursive: true });
cpSync("packages/tokens/dist", "dist/site/v1", { recursive: true });
// Eagle UI (packages/eagle-ui): the sheet at /v1/eagle-ui.css, the npm package as an immutable versioned tarball (React and React Native
// apps install it by URL), the lint, and the docs page at /eagle-ui/ (logo options at /eagle-ui/logos/ come from pages/).
const eui = JSON.parse(readFileSync("packages/eagle-ui/package.json", "utf8"));
// every released version (packages/eagle-ui/releases, frozen by `npm run release -w @utopia-models/eagle-ui`) stays served
mkdirSync("dist/site/v1/eagle-ui", { recursive: true });
cpSync("packages/eagle-ui/releases", "dist/site/v1/eagle-ui", { recursive: true });
if (!existsSync(`packages/eagle-ui/releases/eagle-ui-${eui.version}.tgz`)) throw new Error(`eagle-ui ${eui.version} is not released: npm run release -w @utopia-models/eagle-ui`);
cpSync("packages/eagle-ui/src/eagle-ui.css", "dist/site/v1/eagle-ui.css");
cpSync("packages/eagle-ui/lint/eagle-ui-lint.mjs", "dist/site/v1/eagle-ui/eagle-ui-lint.mjs");
// the current Eagle mark (rounds.json "current", exported by eagle-ui-work/logo-design/rollout.mjs) at a stable URL for every surface
cpSync("packages/eagle-ui/logo/current", "dist/site/v1/eagle-ui/logo", { recursive: true });
mkdirSync("dist/site/eagle-ui", { recursive: true });
cpSync("packages/eagle-ui/docs/index.html", "dist/site/eagle-ui/index.html");
cpSync("packages/eagle-ui/docs/examples.js", "dist/site/eagle-ui/examples.js");
for (const n of readdirSync("templates", { withFileTypes: true }).filter((d) => d.isDirectory())) {
  cpSync(`templates/${n.name}/page.json`, `dist/site/v1/templates/${n.name}.json`);
}
cpSync("scripts/brand-lint.mjs", "dist/site/v1/brand-lint.mjs");
writeFileSync("dist/site/v1/index.json", JSON.stringify({ name: "@utopia-models/brand", files: ["sand.js", "tokens.css", "tokens.json", "eagle-tokens.css", "eagle-tokens.json", "eagle.tokens.json", "eagle-ui.css", `eagle-ui/eagle-ui-${eui.version}.tgz`, "eagle-ui/eagle-ui-lint.mjs", "fonts/geist-variable.woff2", "fonts/geist-mono-variable.woff2", "fonts/archivo-600-latin.woff2"], templates: readdirSync("templates", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) }, null, 2) + "\n");
// a plain-HTML page template a consumer can copy: content in page.json, design from the CDN
const html = (name) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0a0a0a">
<title>Utopia Models</title>
<link rel="stylesheet" href="https://brand.utopiamodels.ai/v1/tokens.css">
<style>html,body{margin:0;background:#0a0a0a}</style></head>
<body><script type="module">
import { renderPage } from "https://brand.utopiamodels.ai/v1/sand.js";
const page = await (await fetch("./page.json")).json();
renderPage("${name}", page, document.body);
</script></body></html>
`;
for (const n of readdirSync("templates", { withFileTypes: true }).filter((d) => d.isDirectory())) {
  mkdirSync(`dist/site/templates/${n.name}`, { recursive: true });
  writeFileSync(`dist/site/templates/${n.name}/index.html`, html(n.name));
  cpSync(`templates/${n.name}/page.json`, `dist/site/templates/${n.name}/page.json`);
}
// pages/: finished one-off pages served as they are (pages/for/<who>/ -> brand.utopiamodels.ai/for/<who>/); a page's src/ (diagram sources) is not shipped.
cpSync("pages", "dist/site", { recursive: true, filter: (p) => !/(^|\/)src(\/|$)/.test(p.replace(/^pages\/?/, "")) });
console.log("assemble: dist/site ready");
