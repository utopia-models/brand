// node --test packages/eagle-ui/test/native.test.mjs: the React Native layer follows the device in the family palette (fleet#19106).
// react and react-native are stubbed (test/stubs) through a resolve hook, so the real src/native/index.js loads in plain node.
import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
const stub = { react: new URL("./stubs/react.mjs", import.meta.url).href, "react-native": new URL("./stubs/react-native.mjs", import.meta.url).href };
registerHooks({ resolve: (spec, ctx, next) => (stub[spec] ? { url: stub[spec], shortCircuit: true } : next(spec, ctx)) });
const N = await import("../src/native/index.js");
const { theme } = N;
const BANNED = ["#0a0a0a", "#52a8ff", "#00a2c7"]; // Geist background, Geist blue, cyan
const lum = (hex) => { const c = hex.slice(1, 7).match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("light and dark style sets differ: the screen is the family ivory in light, night in dark", () => {
  const { light, dark } = N.EAGLE_THEMES;
  assert.equal(light.st.screen.backgroundColor.toUpperCase(), theme.eagle.light.bg.toUpperCase());
  assert.equal(dark.st.screen.backgroundColor.toUpperCase(), theme.eagle.dark.bg.toUpperCase());
  assert.notEqual(light.st.screen.backgroundColor, dark.st.screen.backgroundColor);
  assert.equal(light.C.ink.toUpperCase(), theme.eagle.light.text.toUpperCase());
  assert.equal(light.C.accent.toUpperCase(), theme.eagle.light.accent.toUpperCase());
  assert.equal(N.navThemeFor("light").dark, false);
  assert.equal(N.navThemeFor("dark").dark, true);
  assert.equal(N.screenOptionsFor("light").headerStyle.backgroundColor, light.C.bg);
  assert.equal(N.tabBarOptionsFor("dark").tabBarStyle.backgroundColor, dark.C.bg);
  assert.equal(N.navTheme, dark.navTheme); // 1.6 names stay, as the dark chrome
});

test("no Geist #0a0a0a, no Geist blue, no cyan in either set", () => {
  for (const s of ["light", "dark"]) {
    const E = N.EAGLE_THEMES[s];
    const all = JSON.stringify([E.C, E.T, E.st, E.danger, E.track, E.navTheme, E.screenOptions, E.tabBarOptions]).toLowerCase();
    for (const b of BANNED) assert.ok(!all.includes(b), `${s} holds ${b}`);
  }
});

test("ink on the accent fill passes WCAG AA (4.5) in both schemes", () => {
  for (const s of ["light", "dark"]) {
    const { C } = N.EAGLE_THEMES[s];
    assert.ok(ratio(C.accentInk, C.accent) >= 4.5, `${s} accentInk on accent ${ratio(C.accentInk, C.accent).toFixed(2)}`);
    assert.ok(ratio(C.ink, C.bg) >= 4.5, `${s} ink on bg`);
  }
});

test("components pick their set from useColorScheme(), light when the device reports none", () => {
  const bg = () => N.Screen({ children: null }).props.style.backgroundColor;
  globalThis.__scheme = null; assert.equal(bg(), N.EAGLE_THEMES.light.C.bg); assert.equal(N.schemeOf(null), "light");
  globalThis.__scheme = "dark"; assert.equal(bg(), N.EAGLE_THEMES.dark.C.bg);
  globalThis.__scheme = "light"; assert.equal(bg(), N.EAGLE_THEMES.light.C.bg);
  assert.equal(N.useEagleTheme().st, N.EAGLE_THEMES.light.st); // built once per scheme, not per render
  globalThis.__scheme = undefined;
});

test("every component renders in both schemes (no colour left at module level)", () => {
  const props = { Button: { title: "Go" }, Badge: { label: "x" }, Chip: { label: "x", count: 1 }, SearchField: { value: "a", onChangeText() {} }, TextField: { label: "l", error: "e" },
    FilterButton: { summary: "s", count: 2 }, Sheet: { open: true, onClose() {}, footer: "f" }, SheetSection: { title: "t" }, SheetOption: { label: "l", checked: true, multi: true },
    SheetFooter: { count: "1", onClear() {} }, ListRow: { title: "t", meta: "m", id: "1", label: "l", badge: "b", status: "s" }, Card: { title: "t" }, StatCard: { label: "l", value: 1, delta: "+1", trend: "up", source: "s" },
    CampaignCard: { name: "n", channel: "c", state: { label: "s", tone: "green" }, metrics: [["k", 1]], progress: 0.5 }, PageHeader: { eyebrow: "e", title: "t", description: "d" },
    EmptyState: { title: "t", body: "b" }, ErrorState: { error: new Error("x"), retry() {} }, Note: { tone: "error", text: "x" }, Timeline: { steps: [{ label: "a", state: "done" }, { label: "b", state: "failed", note: "n" }] },
    Properties: { items: [["k", "v"]] }, Table: { columns: [{ key: "a", label: "A" }, { key: "b", label: "B" }], rows: [{ a: 1, b: 2 }] } };
  for (const s of ["light", "dark", null]) {
    globalThis.__scheme = s;
    for (const name of N.COMPONENTS) { const out = N[name](props[name] ?? {}); assert.ok(out && typeof out === "object", `${name} in ${s}`); }
    const btn = N.Button({ title: "Go" }).props.style({ pressed: false });
    assert.equal(btn[1].backgroundColor, N.eagleThemeFor(s).C.accent);
  }
  globalThis.__scheme = undefined;
});

test("SheetOption shows its count and ListRow its trailing action; without them nothing is added (fleet#19228)", () => {
  const flat = (n) => (n == null || typeof n !== "object" ? [n] : Array.isArray(n) ? n.flatMap(flat) : [n, ...flat(n.children)]);
  assert.ok(flat(N.SheetOption({ label: "Fleet Email", multi: true, count: 0 })).includes("0"));
  assert.ok(!flat(N.SheetOption({ label: "Fleet Email", multi: true })).some((x) => x?.props?.style?.marginLeft === "auto"));
  const star = { props: { star: true } };
  assert.ok(flat(N.ListRow({ title: "t", trailing: star })).includes(star));
  assert.ok(!flat(N.ListRow({ title: "t" })).some((x) => x?.props?.testID === "row-top-right"));
});
