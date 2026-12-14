// assemble.mjs: dist/site = Storybook (root) + v1/ (sand.js, tokens.css, tokens.json, fonts/, templates/<name>.json) + worker.js's static dir.
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
mkdirSync("dist/site/v1/templates", { recursive: true });
cpSync("packages/tokens/dist", "dist/site/v1", { recursive: true });
for (const n of readdirSync("templates", { withFileTypes: true }).filter((d) => d.isDirectory())) {
  cpSync(`templates/${n.name}/page.json`, `dist/site/v1/templates/${n.name}.json`);
}
cpSync("scripts/brand-lint.mjs", "dist/site/v1/brand-lint.mjs");
writeFileSync("dist/site/v1/index.json", JSON.stringify({ name: "@utopia-models/brand", files: ["sand.js", "tokens.css", "tokens.json", "fonts/geist-variable.woff2", "fonts/geist-mono-variable.woff2", "fonts/archivo-600-latin.woff2"], templates: readdirSync("templates", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) }, null, 2) + "\n");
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
