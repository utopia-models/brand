#!/usr/bin/env node
// release.mjs: freeze the current version into releases/ (eagle-ui-<v>.tgz + <v>/eagle-ui.css), committed, so every published
// version stays served at brand.utopiamodels.ai/v1/eagle-ui/ after later deploys (apps pin a tarball URL in their lockfile).
// Run after bumping "version": `npm run release -w @utopia-models/eagle-ui`. A released version is never rewritten.
import { readFileSync, existsSync, mkdirSync, cpSync, renameSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const v = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8")).version;
const rel = join(pkg, "releases");
if (existsSync(join(rel, `eagle-ui-${v}.tgz`))) { console.error(`eagle-ui ${v} is already released; bump "version"`); process.exit(1); }
mkdirSync(join(rel, v), { recursive: true });
cpSync(join(pkg, "src/eagle-ui.css"), join(rel, v, "eagle-ui.css"));
execFileSync("npm", ["pack", "--silent", "--pack-destination", rel], { cwd: pkg, stdio: ["ignore", "ignore", "inherit"] });
renameSync(join(rel, `utopia-models-eagle-ui-${v}.tgz`), join(rel, `eagle-ui-${v}.tgz`));
console.log(`eagle-ui ${v} released into releases/`);
