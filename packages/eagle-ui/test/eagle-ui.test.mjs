// node --test packages/eagle-ui/test/: the theme matches the brand tokens, the CSS uses only defined tokens, the lint catches hand-styling.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { themeSource } from "../scripts/build-theme.mjs";
import { lintText, lintFiles } from "../lint/eagle-ui-lint.mjs";
const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(pkg, "src/eagle-ui.css"), "utf8");

test("src/theme.js is generated from the brand tokens (npm run build -w @utopia-models/eagle-ui)", () => {
  assert.equal(readFileSync(join(pkg, "src/theme.js"), "utf8"), themeSource());
});

test("every var() in eagle-ui.css is a brand token or an --eui- alias defined in the sheet", () => {
  const tokens = JSON.parse(readFileSync(join(pkg, "../tokens/src/tokens.json"), "utf8"));
  const names = new Set();
  const walk = (n, p) => { for (const [k, v] of Object.entries(n)) { if (k.startsWith("$")) continue; if (v && typeof v === "object" && "$value" in v) names.add([...p, k].join("-")); else if (v && typeof v === "object") walk(v, [...p, k]); } };
  walk(tokens, []);
  const defined = new Set([...names].map((n) => `--uto-${n}`).concat([...names].filter((n) => n.startsWith("color-geist-")).map((n) => `--ds-${n.slice(12)}`)));
  for (const m of css.matchAll(/--eui-[a-z0-9-]+(?=\s*:)/g)) defined.add(m[0]);
  const used = [...new Set([...css.matchAll(/var\((--[a-z0-9-]+)(?![a-z0-9-]|\s*,)/g)].map((m) => m[1]))];
  assert.deepEqual(used.filter((v) => !defined.has(v)), []);
});

test("the package itself holds no colour literal (--self)", () => {
  assert.deepEqual(lintFiles([join(pkg, "src/eagle-ui.css"), join(pkg, "src/react"), join(pkg, "src/native")], { self: true, bannedImports: [] }), []);
});

test("the lint flags hand-styled screens and passes component screens", () => {
  const bad = `import { c } from "@/theme";\nexport const X = () => <Text style={{ color: "#d8c59a", backgroundColor: c.bg }}>x</Text>;\n`;
  const rules = lintText("a.tsx", bad).map((f) => f.rule).sort();
  assert.deepEqual(rules, ["EUI001", "EUI002", "EUI003", "EUI004"]);
  const good = `import { Body, ListRow } from "@utopia-models/eagle-ui/native";\n// fleet#9142 is not a colour\nexport const X = () => <Body>x</Body>;\n`;
  assert.deepEqual(lintText("b.tsx", good), []);
  assert.deepEqual(lintText("d.tsx", `import { theme } from "@utopia-models/eagle-ui/native";\nconst s = { backgroundColor: theme.color.bg, colors: 1 }; <R tintColor={theme.color.ink} />\n`), []);
  assert.deepEqual(lintText("c.tsx", `import { Body } from "@utopia-models/eagle-ui/native";\nconst a = { color: "#fff" }; // eagle-ui-lint: allow brand-approved exception\n`), []);
});

test("HTML pages must load eagle-ui.css and keep colour out of inline styles", () => {
  assert.deepEqual(lintText("p.html", `<link rel="stylesheet" href="https://brand.utopiamodels.ai/v1/eagle-ui.css"><main class="eui-root"></main>`), []);
  const r = lintText("q.html", `<style>.x{color:#d4a94e}</style><p style="color: red">x</p>`).map((f) => f.rule);
  assert.deepEqual(r, ["EUI005", "EUI005", "EUI005"]);
});

test("current_is_family: the rolled-out mark is family r1, with no agent product (fleet#18945)", () => {
  const cur = join(pkg, "logo/current");
  assert.equal(JSON.parse(readFileSync(join(cur, "current.json"), "utf8")).current.eagle, "family-r1/n1");
  assert.ok(existsSync(join(cur, "icon-512.png")));
  assert.ok(!existsSync(join(cur, "products/agent")));
});
