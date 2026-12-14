// Eagle brand sheet (UTO-19710): the chosen mark (#46, 12-14), every logo round, the palette with AA contrast, the product screens and the
// logo inventory. Rendered into /eagle-ui/ (packages/eagle-ui/docs/index.html) and /eagle-ui/brand/. Every colour is a token: hex labels
// and contrast ratios are read from the live tokens (/v1/eagle-tokens.css) with getComputedStyle, as /eagle-ui/palette/ does.
const B = "/eagle-ui/brand/";
// the chosen marks per product, read from the archive index (rounds.json "current"): eagle = twin-r3/n46, eagle-live = live-marks-r2/L9
let CUR = { eagle: "twin-r3/n46", "eagle-live": "live-marks-r2/L9" };
try { const r = await fetch("/eagle-ui/archive/rounds.json"); if (r.ok) CUR = { ...CUR, ...((await r.json()).current || {}) }; } catch {}
const LIVE_ID = CUR["eagle-live"].split("/").pop(), LIVE = `/eagle-ui/live-marks/r2/${LIVE_ID}/`;
// per-product files: Eagle Live uses its own chosen mark (L9), the others the #46 family
const F = (id) => id === "live"
  ? { tile: LIVE + "icon-dark.svg", i192: `${LIVE}${LIVE_ID}-192-dark.png`, f32: `${LIVE}${LIVE_ID}-32.png`, f16: `${LIVE}${LIVE_ID}-16.png` }
  : { tile: `${B}marks/n46-${id}/icon.svg`, i192: `${B}marks/n46-${id}/icon-192.png`, f32: `${B}marks/n46-${id}/favicon-32.png`, f16: `${B}marks/n46-${id}/favicon-16.png` };
const PRODUCTS = [
  { id: "eye", name: "Eagle Eye", note: "Leads and accounts: app.eagleeye.sh, eagleeye.sh, the Android app" },
  { id: "live", name: "Eagle Live", title: `Eagle Live: ${LIVE_ID} (chosen 12-14)`, note: `The voice waveform under the horizon, never red (<a class="eui-link" href="/eagle-ui/live-marks/">live marks</a>). Call copilot and prompter: eagle-live.utopiamodels.ai and the window on Ra` },
  { id: "agent", name: "Agent Eagle", note: "The agent that drives the session" },
  { id: "kit", name: "Resource kit", note: "The open-source research and prior-art kit" },
];
const KEPT = [["n39", 39, "Horizon, two-tone blue (parent of #46)"], ["v01", 1, "Classic twin"], ["v10", 10, "Crafted depth"], ["v12", 12, "Horizon"], ["n20", 20, "Depth, sphere eye"], ["n21", 21, "Depth, ground plane"], ["n28", 28, "Faceted glass"], ["n30", 30, "Layered paper"], ["n35", 35, "Crafted depth, ocean blue"], ["n36", 36, "Crafted depth, two-tone blue"]];
const SHOTS = [
  { t: "app.eagleeye.sh sign-in, dark", used: "Eagle Eye", ph: "app-eagleeye-dark-phone", dk: "app-eagleeye-dark-desktop", url: "https://app.eagleeye.sh/" },
  { t: "app.eagleeye.sh sign-in, light", used: "Eagle Eye", ph: "app-eagleeye-light-phone", dk: "app-eagleeye-light-desktop", url: "https://app.eagleeye.sh/" },
  { t: "eagleeye.sh", used: "Eagle Eye", ph: "eagleeye-phone", dk: "eagleeye-desktop", url: "https://eagleeye.sh/" },
  { t: "eagleeye.sh/pricing", used: "Eagle Eye", ph: "pricing-phone", dk: "pricing-desktop", url: "https://eagleeye.sh/pricing" },
  { t: "eagle-live.utopiamodels.ai", used: "Eagle Live", ph: "eaglelive-site-phone", dk: "eaglelive-site-desktop", url: "https://eagle-live.utopiamodels.ai/" },
  { t: "Eagle Live UI (window on Ra)", used: "Eagle Live,Agent Eagle", ph: "eaglelive-ui-phone", dk: "eaglelive-ui-desktop", url: "" },
  { t: "utopiamodels.ai/eagle", used: "Eagle Eye,Eagle Live", ph: "utopia-eagle-phone", dk: "utopia-eagle-desktop", url: "https://utopiamodels.ai/eagle" },
  { t: "Eagle Eye Android app", used: "Eagle Eye", app: true },
];
// every logo round so far, oldest first; Twin rounds come from the Twin sheet's own data at runtime
const fam = (dir, ids) => ids.map(([id, n]) => ({ n, src: `${dir}/${id}` }));
const ROUNDS = [
  { t: "Round 0: first true-eagle options", s: "archived", link: "/eagle-ui/logos/", items: [{ n: "Falcon (current Eagle Eye)", src: "/eagle-ui/logos/falcon-current.svg" }] },
  { t: "Falcon round 1: eagles in the falcon's style", s: "archived", link: "/eagle-ui/falcon/", items: [{ n: "Falcon (current)", src: "/eagle-ui/falcon/falcon-current.svg" }, { n: "E1 Classic", src: "/eagle-ui/falcon/eagle-1.svg" }, { n: "E2 Brow", src: "/eagle-ui/falcon/eagle-2.svg" }, { n: "E3 Compact", src: "/eagle-ui/falcon/eagle-3.svg" }] },
  { t: "Explore: 14 directions", s: "c05 Akhet eye chosen (card fb1ee35b)", link: "/eagle-ui/explore/", items: ["Falcon-style eagle", "Aperture eye", "Wing E", "Faceted eagle", "Akhet eye", "Sand eagle", "Rising sun", "Radar", "Shield", "Chevron wings", "Dot matrix", "Monoline", "Eagle pin", "Strata eagle"].map((n, i) => { const c = "c" + String(i + 1).padStart(2, "0"); return { n: `${c.toUpperCase()} ${n}`, src: `/eagle-ui/explore/marks/${c}-eye.svg`}; }) },
  { t: "Akhet final, round 1", s: "archived", link: "/eagle-ui/mark/", items: [{ n: "Akhet eye (chosen)", src: "/eagle-ui/mark/eye.svg" }, ...fam(B + "history", [["akhet1-a.svg", "A Flat Akhet"], ["akhet1-b.svg", "B Falcon eye"], ["akhet1-c.svg", "C Bold Akhet"]])] },
  { t: "Akhet final, round 2: whole pyramids", s: "archived", link: "/eagle-ui/final/", items: fam(B + "history", [["akhet2-a.svg", "A Flat Akhet"], ["akhet2-b.svg", "B Falcon eye"], ["akhet2-c.svg", "C Bold Akhet"]]) },
  { t: "Akhet final, round 3: the family on Flat Akhet", s: "archived", link: "/eagle-ui/final/r3/", items: ["flat", "bold"].flatMap((w) => PRODUCTS.map((p) => ({ n: `${w === "flat" ? "Flat" : "Bold"} ${p.name}`, src: `/eagle-ui/final/r3/${w}-${p.id}/icon.svg` }))) },
  { t: "Round 4: Giza pyramids at sunrise", s: "rejected: glow and static beams", dim: true, link: "/eagle-ui/final/", items: [["twin", "Twin Akhet"], ["giza", "Giza dawn"], ["capstone", "Rising capstone"]].map(([id, n]) => ({ n, src: `/eagle-ui/final/${id}-eye/icon.svg` })) },
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const badges = (list) => list.split(",").map((p) => `<span class="eui-badge eui-badge--outline">${esc(p.trim())}</span>`).join("");
const fig = (it, cls = "") => `<figure class="${cls}${it.work ? " work" : ""}"><a href="${it.href || it.src}"><img src="${it.src}" alt="${esc(it.n)}" loading="lazy" decoding="async"></a><b>${esc(it.k || "")}</b>${esc(it.n)}</figure>`;

export function logo() {
  return `<div class="used">${badges("Eagle Eye,Eagle Live,Agent Eagle,Resource kit")}</div>
  <div class="card hero"><img src="${B}marks/n46-eye/icon.svg" alt="Eagle mark #46, 39 engraved" width="240" height="240">
    <div><p class="lab">Chosen 12-14</p><p style="margin:0;font:600 20px/28px var(--eui-sans)">#46 39 engraved</p>
    <p class="eui-muted" style="margin:6px 0 0">Parent: <b>#39 Horizon, two-tone blue</b> (the #12 Horizon twin, two Giza pyramids mirrored on one horizon, with a two-tone cyan eye). #46 adds fine engraved lines on the shadow faces and a triple horizon, like a banknote vignette. Eye contrast against the tile 6.28:1 (WCAG 1.4.11 needs 3:1). Copies <a class="eui-link" href="https://stripe.com/newsroom/brand-assets">Stripe brand assets</a> (a small confident mark with space around it) and <a class="eui-link" href="https://en.wikipedia.org/wiki/Guilloch%C3%A9">banknote engraving</a>; the family follows <a class="eui-link" href="https://atlassian.design/foundations/logos">Atlassian's product family</a> (one shape, one tile per product). Every earlier round stays saved below.</p>
    <p class="eui-muted" style="margin:8px 0 0">All #39 iterations: <a class="eui-link" href="/eagle-ui/twin/">the Twin sheet</a>.</p></div></div>
  <h3>The four product marks</h3>
  <p class="eui-muted" style="margin:0 0 10px">Each: the 512 app tile, the 192 icon, and the favicons at real 32 and 16 px (and zoomed).</p>
  <div class="products">${PRODUCTS.map((p) => `<div class="card prod"><h4>${p.title || p.name}</h4><div class="used">${badges(p.name)}</div>
    <p class="eui-muted" style="margin:0;font-size:12px">${p.note}</p>
    <img class="tile" src="${F(p.id).tile}" width="256" height="256" alt="${p.name} app icon, 512 tile" loading="lazy">
    <div class="sizes"><figure><img src="${F(p.id).i192}" width="72" height="72" alt="">192</figure>
      <figure><img src="${F(p.id).f32}" width="32" height="32" alt="">32</figure>
      <figure><img src="${F(p.id).f16}" width="16" height="16" alt="">16</figure>
      <figure><img class="px" src="${F(p.id).f32}" width="64" height="64" alt="">32 zoom</figure>
      <figure><img class="px" src="${F(p.id).f16}" width="48" height="48" alt="">16 zoom</figure></div></div>`).join("")}</div>
  <h3>On an Android home screen</h3><div class="used">${badges("Eagle Eye,Eagle Live,Agent Eagle,Resource kit")}</div>
  <div class="home"><p class="clock">9:41</p><div class="row4">${PRODUCTS.map((p) => `<figure><img src="${F(p.id).i192}" alt="">${p.name}</figure>`).join("")}</div></div>
  <h3>Kept marks</h3>
  <p class="eui-muted" style="margin:0 0 10px">Still in the running, small, for Eye, Live, Agent and Kit. Full size and favicons on <a class="eui-link" href="/eagle-ui/twin/">the Twin sheet</a>.</p>
  <div class="kept">${KEPT.map(([id, n, name]) => `<a class="card" href="/eagle-ui/twin/"><span class="num">#${n}</span><span class="nm">${name}</span>${PRODUCTS.map((p) => `<img src="${B}marks/${id}-${p.id}/icon-192.png" alt="#${n} ${p.name}">`).join("")}</a>`).join("")}</div>`;
}

export async function logos(el) {
  const round = (r, open) => `<details class="round"${open ? " open" : ""}><summary>${esc(r.t)} <span>· ${r.items.length} · ${esc(r.s)} · <a class="eui-link" href="${r.link}">open</a></span></summary>
    <div class="grid">${r.items.map((it) => fig(it, r.dim ? "dim" : "")).join("")}</div></details>`;
  el.innerHTML = `<p class="lead">Every Eagle logo direction so far, oldest first, numbered as on its own sheet. The chosen marks have a blue ring: #46 (chosen 12-14; #39 is its parent) and, for Eagle Live, ${LIVE_ID}. Tap a round to open it.</p><div id="bs-rounds">${ROUNDS.map((r) => round(r, false)).join("")}</div><div id="bs-twin"><p class="eui-muted">Loading the Twin rounds…</p></div>`;
  try {
    const M = await (await fetch("/eagle-ui/twin/variants.json")).json();
    const it = (v) => ({ k: "#" + v.num, n: v.name, src: `/eagle-ui/twin/${v.members[0].files["icon-192"]}`, work: String(v.num) === "46" });
    const r1 = M.variants.filter((v) => +v.num <= 14), r2 = M.variants.filter((v) => +v.num >= 15 && +v.num <= 39), r3 = M.variants.filter((v) => +v.num > 39);
    const twin = [
      { t: "Twin round 1: 14 variations", s: "#1, #10, #12 kept; the rest removed", link: "/eagle-ui/twin/", items: r1.map((v) => ({ ...it(v), dimmed: v.group === "removed" })) },
      { t: "Twin round 2: iterations, museum ideas, blue shades", s: "#39 is the parent of the chosen #46", link: "/eagle-ui/twin/#shades", items: r2.map(it) },
    ];
    const LM = [["Pulse rings", "Broadcast arcs", "Waveform", "Soft-blue live dot", "Prompter lines", "Lens iris"], ["Full ring", "Side signal", "Voice waveform", "Live halo", "Live bar", "Record pupil"]];
    const liveRounds = LM.map((names, k) => ({ t: `Eagle Live marks, round ${k + 1}: L${k * 6 + 1}-L${k * 6 + 6} on #46`, s: k ? `${LIVE_ID} chosen 12-14` : "no red", link: "/eagle-ui/live-marks/", items: names.map((n, i) => { const id = "L" + (k * 6 + i + 1); return { k: id, n, src: `/eagle-ui/live-marks/${k ? "r2/" : ""}${id}/icon-dark.svg`, work: id === LIVE_ID }; }) }));
    if (r3.length) twin.push({ t: "Twin round 3: iterations of #39 and the kept marks", s: "#46 chosen 12-14", link: "/eagle-ui/twin/", items: r3.map(it) });
    twin.push(...liveRounds);
    el.querySelector("#bs-twin").innerHTML = twin.map((r, i) => `<details class="round"${i === twin.length - 1 || /Twin round 3/.test(r.t) ? " open" : ""}><summary>${esc(r.t)} <span>· ${r.items.length} · ${esc(r.s)} · <a class="eui-link" href="${r.link}">open</a></span></summary>
      <div class="grid">${r.items.map((x) => fig(x, x.dimmed ? "dim" : "")).join("")}</div></details>`).join("") + (r3.length ? "" : `<p class="eui-muted" style="margin-top:8px">Twin round 3 (iterations of #39) is in progress on <a class="eui-link" href="/eagle-ui/twin/">the Twin sheet</a>; it appears here when published.</p>`);
  } catch { el.querySelector("#bs-twin").innerHTML = `<p class="eui-muted">Twin rounds: <a class="eui-link" href="/eagle-ui/twin/">open the Twin sheet</a>.</p>`; }
}

const PAL = `<section class="mode eui"><b></b>
  <p class="lab">Blues</p><div class="sw">
    <div class="chip"><i data-v="--eagle-color-accent"></i><b>Accent (official)</b><code data-v="--eagle-color-accent"></code></div>
    <div class="chip"><i data-v="--hz-light"></i><b>horizon-light</b><code data-v="--hz-light"></code></div>
    <div class="chip"><i data-v="--hz-deep"></i><b>horizon-deep</b><code data-v="--hz-deep"></code></div>
    <div class="chip"><i data-v="--eagle-color-accent-text"></i><b>Accent text</b><code data-v="--eagle-color-accent-text"></code></div>
    <div class="chip"><i data-v="--eagle-color-accent-hover"></i><b>Accent hover</b><code data-v="--eagle-color-accent-hover"></code></div>
    <div class="chip"><i data-v="--eagle-color-accent-subtle"></i><b>Accent subtle</b><code data-v="--eagle-color-accent-subtle"></code></div></div>
  <p class="lab">Cyan 1-12</p><div class="scale" data-scale="cyan"></div><div class="nums"></div>
  <p class="lab">Status</p><div class="sw">
    <div class="chip"><i data-v="--eagle-color-success"></i><b>Green, jade</b><code data-v="--eagle-color-success"></code></div>
    <div class="chip"><i data-v="--eagle-color-error"></i><b>Red, ruby</b><code data-v="--eagle-color-error"></code></div>
    <div class="chip"><i data-v="--eagle-color-warning"></i><b>Warning</b><code data-v="--eagle-color-warning"></code></div></div>
  <p class="lab">Jade 1-12</p><div class="scale" data-scale="jade"></div><div class="nums"></div>
  <p class="lab">Ruby 1-12</p><div class="scale" data-scale="ruby"></div><div class="nums"></div>
  <p class="lab">Slate greys 1-12</p><div class="scale" data-scale="slate"></div><div class="nums"></div>
  <div class="sw"><div class="chip"><i data-v="--eagle-color-bg"></i><b>Background</b><code data-v="--eagle-color-bg"></code></div>
    <div class="chip"><i data-v="--eagle-color-surface"></i><b>Surface</b><code data-v="--eagle-color-surface"></code></div>
    <div class="chip"><i data-v="--eagle-color-text"></i><b>Text</b><code data-v="--eagle-color-text"></code></div></div></section>`;

export function palette(el) {
  // the two Horizon blues are the DARK-scale cyan 11 and cyan 8 (the mark's eye); read them from a dark probe and pin them on el
  const probe = document.createElement("div"); probe.dataset.theme = "dark"; probe.className = "eui"; probe.hidden = true; el.append(probe);
  const cs = getComputedStyle(probe);
  el.style.setProperty("--hz-light", cs.getPropertyValue("--eagle-cyan-11").trim());
  el.style.setProperty("--hz-deep", cs.getPropertyValue("--eagle-cyan-8").trim());
  el.insertAdjacentHTML("beforeend", `<div class="used">${badges("Eagle Eye,Eagle Live,Agent Eagle,Resource kit")}</div>
    <p class="lead">Clear sky, read live from <a class="eui-link" href="/v1/eagle-tokens.css">/v1/eagle-tokens.css</a> (Radix Colors slate and cyan, jade, ruby). The official accent stays <b>cyan 9</b>. The two Horizon blues of #39 (parent of the chosen #46) are proposed as tokens; they are not in the token package yet. #46 keeps the cyan eye: a cyan 12 to cyan 7 gradient with a cyan 11 ring. <a class="eui-link" href="/eagle-ui/palette/">Palette card</a></p>
    <div class="modes" data-pal></div>
    <h3>Proposed tokens</h3>
    <div class="card tbl"><table class="aa"><thead><tr><th>Token</th><th>Hex</th><th>Radix step</th><th>Role</th></tr></thead><tbody>
      <tr><td><code>--eagle-color-horizon-light</code></td><td><code data-hex="--hz-light"></code></td><td>cyan 11 (dark scale)</td><td>eye top in the mark; link text on dark</td></tr>
      <tr><td><code>--eagle-color-horizon-deep</code></td><td><code data-hex="--hz-deep"></code></td><td>cyan 8 (dark scale); near light cyan 11</td><td>eye base in the mark; focus ring</td></tr>
      <tr><td><code>--eagle-color-accent</code> (official)</td><td><code data-hex="--eagle-color-accent"></code></td><td>cyan 9 (both scales)</td><td>buttons, selected state, logo blue</td></tr>
    </tbody></table></div>
    <h3>AA contrast for each blue</h3>
    <div class="card tbl"><table class="aa" data-aa><thead><tr><th>Blue</th><th>Text on dark</th><th>Text on light</th><th>Dark ink on the blue</th></tr></thead><tbody></tbody></table>
    <p class="eui-muted" data-verdict style="margin-top:12px"></p></div>`);
  const host = el.querySelector("[data-pal]");
  for (const m of ["dark", "light"]) {
    host.insertAdjacentHTML("beforeend", PAL);
    const n = host.lastElementChild; n.dataset.theme = m; n.querySelector("b").textContent = m === "dark" ? "Dark" : "Light";
    for (const s of n.querySelectorAll("[data-scale]")) {
      for (let i = 1; i <= 12; i++) { const c = document.createElement("i"); c.style.background = `var(--eagle-${s.dataset.scale}-${i})`; s.append(c); }
      s.nextElementSibling.innerHTML = Array.from({ length: 12 }, (_, i) => `<span>${i + 1}</span>`).join("");
    }
    for (const x of n.querySelectorAll("i[data-v]")) x.style.background = `var(${x.dataset.v})`;
    for (const x of n.querySelectorAll("code[data-v]")) x.textContent = getComputedStyle(n).getPropertyValue(x.dataset.v).trim();
  }
  for (const x of el.querySelectorAll("code[data-hex]")) x.textContent = getComputedStyle(host.firstElementChild).getPropertyValue(x.dataset.hex).trim();
  // WCAG 2.2 contrast from the computed colours
  const [dk, lt] = host.children, dot = document.createElement("i"); dot.hidden = true;
  const rgbOf = (scope, v) => { scope.append(dot); dot.style.color = `var(${v})`; return getComputedStyle(dot).color.match(/[\d.]+/g).slice(0, 3).map(Number); };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => p - q); return (y + 0.05) / (x + 0.05); };
  const grade = (r) => r >= 4.5 ? ["green", "AA"] : r >= 3 ? ["blue", "AA large / UI"] : ["red", "fails"];
  const cell = (r, style, theme) => { const [k, t] = grade(r); return `<td class="eui" data-theme="${theme}"><span class="smp" style="${style}">Aa</span> ${r.toFixed(2)}:1 <span class="eui-badge eui-badge--${k}">${t}</span></td>`; };
  const BLUES = [["Accent (official), cyan 9", "--eagle-color-accent"], ["horizon-light (proposed)", "--hz-light"], ["horizon-deep (proposed)", "--hz-deep"]];
  const res = {};
  el.querySelector("[data-aa] tbody").innerHTML = BLUES.map(([label, v]) => {
    const blue = rgbOf(dk, v), r = [ratio(blue, rgbOf(dk, "--eagle-color-bg")), ratio(blue, rgbOf(lt, "--eagle-color-bg")), ratio(rgbOf(dk, "--eagle-color-accent-ink"), blue)]; res[v] = r;
    return `<tr><td>${label}<br><code>${getComputedStyle(dk).getPropertyValue(v).trim()}</code></td>${cell(r[0], `color:var(${v});background:var(--eagle-slate-1)`, "dark")}${cell(r[1], `color:var(${v});background:var(--eagle-slate-1)`, "light")}${cell(r[2], `background:var(${v});color:var(--eagle-color-accent-ink)`, "dark")}</tr>`;
  }).join("");
  const pass = (v) => res[v].filter((r) => r >= 4.5).length;
  const better = ["--hz-light", "--hz-deep"].some((v) => pass(v) > pass("--eagle-color-accent"));
  el.querySelector("[data-verdict]").innerHTML = better ? "A Horizon blue passes more AA checks than cyan 9: review it before the final pick."
    : "<b>Verdict: keep cyan 9 as the UI accent.</b> Neither Horizon blue tests better. horizon-light is the strongest on dark (text and dark ink) but fails as text on light; horizon-deep misses 4.5:1 on both backgrounds and with dark ink, so it fits only large text, icons and focus rings. Cyan 9 takes dark ink at the same ratio in both modes, which is why one accent serves light and dark. The Horizon pair stays in the mark's eye, where the 3:1 non-text rule applies.";
}

export function designs() {
  return `<p class="lead">Current screens, phone (412 x 915) and desktop (1440 x 900), taken 2026-12-14 17:55 UTC with headless Chromium after the Clear sky palette shipped. The Eagle Live calendar is blurred (private events).</p>
  <div class="screens">${SHOTS.map((s) => s.app
    ? `<div class="card shot"><h4>${s.t}</h4><div class="used">${badges(s.used)}</div>
    <div class="pair"><a href="${B}screens/android-app-phone.webp"><img src="${B}screens/android-app-phone.webp" alt="Eagle Eye Android app, Leads" loading="lazy"></a><a href="${B}screens/android-drawer-icon.webp"><img src="${B}screens/android-drawer-icon.webp" alt="Eagle Eye #46 launcher icon in the app drawer" loading="lazy" style="max-width:180px"></a></div>
    <p class="cap">Fleet phone (571), APK 4.4.0, runtime 14, installed 2026-12-14 19:36 UTC, Clear sky. Right: the #46 launcher icon in the app drawer.</p></div>`
  : `<div class="card shot"><h4>${s.t}</h4><div class="used">${badges(s.used)}</div>
      <div class="pair"><a href="${B}screens/${s.ph}.webp"><img src="${B}screens/${s.ph}.webp" alt="${s.t}, phone" loading="lazy"></a><a href="${B}screens/${s.dk}.webp"><img src="${B}screens/${s.dk}.webp" alt="${s.t}, desktop" loading="lazy"></a></div>
      <p class="cap">Phone and desktop${s.url ? ` · <a class="eui-link" href="${s.url}">${s.url.replace("https://", "")}</a>` : " · served on Ra at /app/"}</p></div>`).join("")}</div>`;
}

export async function inventory(el) {
  el.innerHTML = `<p class="lead">Every place an Eagle logo, favicon or app icon lives. With #46 chosen (12-14), each row gets the new mark and is read back live. Source: <code>eagle-ui-work/logo-design/inventory.yaml</code>.</p><div class="card tbl"><p class="eui-muted">Loading…</p></div>`;
  try {
    const d = await (await fetch(B + "inventory.json")).json();
    el.querySelector(".tbl").innerHTML = `<table class="aa inv"><thead><tr><th>Place</th><th>File or URL</th><th>Current mark</th><th class="hide-sm">Repo</th><th>After pick</th></tr></thead><tbody>${d.places.map((p) => `<tr><td>${esc(p.place)}<div class="used">${badges(p.product)}</div></td><td><code>${esc(p.path)}</code>${p.url ? `<br><a class="eui-link" href="${p.url}">${esc(p.url.replace("https://", ""))}</a>` : ""}${p.note ? `<br><span class="eui-muted">${esc(p.note)}</span>` : ""}</td><td>${esc(p.current)}</td><td class="hide-sm"><code>${esc(p.repo)}</code></td><td>${p.update_after_pick ? `<span class="eui-badge eui-badge--blue">update after pick</span>` : ""}</td></tr>`).join("")}</tbody></table>`;
  } catch { el.querySelector(".tbl").innerHTML = `<p class="eui-muted">Inventory unreadable: see inventory.yaml in the brand repo.</p>`; }
}

// every Eagle UI design page made this session, as numbered cards, then every frozen round from the archive index
const PAGES = [
  ["/eagle-ui/", "Eagle UI sheet", "This page: logos, palette, designs, inventory, components"],
  ["/eagle-ui/brand/", "Eagle brand page", "The same brand sections on one page, with live components"],
  ["/eagle-ui/palette/", "Clear sky palette card", "One official blue (cyan 9), jade and ruby status, light and dark"],
  ["/eagle-ui/logos/", "Round 0: first true-eagle options", "Head, Crest, Soar next to the current falcon"],
  ["/eagle-ui/falcon/", "Falcon round 1", "Three eagles in the falcon's style, three palettes, logo tools"],
  ["/eagle-ui/explore/", "Explore: 14 directions", "Colour mark directions with families and future palettes"],
  ["/eagle-ui/mark/", "Akhet eye (chosen direction)", "The c05 Akhet eye family"],
  ["/eagle-ui/final/", "Akhet final rounds", "Round 4 Giza (rejected) and round 3 Flat Akhet (r3)"],
  ["/eagle-ui/twin/", "Twin sheet", "Twin rounds 1-3: #39 and its iterations, #46 chosen"],
  ["/eagle-ui/live-marks/", "Eagle Live marks", "L1-L12 options on #46; L9, the voice waveform, chosen 12-14"],
  ["/eagle-ui/archive/", "Archive", "Every mark round frozen, never overwritten"],
  ["/eagle-ui/rollout/", "Rollout", "The #46 and L9 rollout to every Eagle surface: before, after, status"],
];
export async function pages(el) {
  el.innerHTML = `<p class="lead">Every Eagle UI design page made in this session, numbered. Tap one to open it.</p>
    <div class="kept">${PAGES.map(([u, t, d], i) => `<a class="card" href="${u}"><span class="num">${i + 1}</span><span class="nm"><b style="color:var(--eui-ink);display:block">${t}</b>${d}</span></a>`).join("")}</div>
    <h3>Frozen rounds (archive)</h3><div class="kept" data-arch><p class="eui-muted">Loading…</p></div>`;
  try {
    const A = await (await fetch("/eagle-ui/archive/rounds.json")).json();
    el.querySelector("[data-arch]").innerHTML = A.rounds.map((r, i) => `<a class="card" href="${r.url.replace("https://brand.utopiamodels.ai", "")}"><span class="num">A${i + 1}</span><span class="nm"><b style="color:var(--eui-ink);display:block">${esc(r.id)}</b>${esc(r.title)}${r.verdict ? ` · ${esc(r.verdict)}` : ""}</span></a>`).join("");
  } catch { el.querySelector("[data-arch]").innerHTML = `<p class="eui-muted"><a class="eui-link" href="/eagle-ui/archive/">Open the archive</a></p>`; }
}

// the #46 rollout checklist (built by the marks job at /eagle-ui/rollout/); shown as a link with its state
export async function rollout(el) {
  let data = null;
  for (const f of ["rollout.json", "status.json"]) { try { const r = await fetch("/eagle-ui/rollout/" + f); if (r.ok) { data = await r.json(); break; } } catch {} }
  const rows = data && (data.surfaces || data.rows || data.items);
  el.innerHTML = `<p class="lead">The chosen marks, #46 and Eagle Live ${esc(LIVE_ID)}, go to every Eagle surface: before, after and status per surface. <a class="eui-link" href="/eagle-ui/rollout/">Open the rollout checklist</a> · <a class="eui-link" href="#inventory">where the logo appears</a></p>` +
    (Array.isArray(rows) ? `<div class="card tbl" style="margin-top:10px"><table class="aa"><thead><tr><th>Surface</th><th>Product</th><th>Status</th></tr></thead><tbody>${rows.map((x) => { const st = String(x.status || x.state || ""); return `<tr><td>${esc(x.surface || x.place || x.name || "")}</td><td>${esc(x.product || "")}</td><td><span class="eui-badge eui-badge--${st === "done" ? "green" : "blue"}">${esc(st)}</span></td></tr>`; }).join("")}</tbody></table></div>` : "");
}
