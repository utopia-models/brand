// Eagle UI for React Native (@utopia-models/eagle-ui/native): the same components and names as the web layer, drawn with
// StyleSheet from the generated theme (src/theme.js, from the brand tokens). Screens import these; they hold no colour.
// The layer follows the device: one set of styles per scheme (theme.themes.light / .dark, the family Pale gold palette, ivory
// and night), built once at load; each component picks its set with useColorScheme() (light when the device reports none).
// Mapping to Jetpack Compose later (audit/eagle-eye-native-1214.md): each component here is one @Composable with the same props.
import { createElement as h, Fragment } from "react";
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme } from "react-native";
import { theme } from "../theme.js";

const S = theme.space, R = theme.radius, F = theme.font;
export { theme };
export const MONO = Platform.select({ ios: "Menlo", android: "monospace", default: "ui-monospace, Menlo, Consolas, monospace" });

const styles = (C) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, height: theme.control.md, paddingHorizontal: S.md, borderRadius: R.control },
  btnText: { fontSize: F.size.md, fontWeight: F.weight.strong },
  badge: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", height: 20, paddingHorizontal: S.sm, borderRadius: R.pill, borderWidth: 1 },
  badgeText: { fontSize: F.size.xs, fontWeight: F.weight.strong },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, height: theme.control.sm, paddingHorizontal: S.md, borderRadius: R.pill, borderWidth: 1 },
  input: { flex: 1, minHeight: theme.control.md, paddingHorizontal: S.md, color: C.ink, fontSize: F.size.md },
  inputBox: { flexDirection: "row", alignItems: "center", borderRadius: R.control, borderWidth: 1, borderColor: C.line, backgroundColor: C.bg },
  filter: { flexDirection: "row", alignItems: "center", gap: S.sm, maxWidth: "52%", height: 44, paddingHorizontal: S.md, borderRadius: R.control, borderWidth: 1, backgroundColor: C.bg },
  count: { minWidth: 20, textAlign: "center", color: C.accentInk, backgroundColor: C.accent, borderRadius: 10, overflow: "hidden", fontSize: F.size.xs, fontWeight: "600", paddingHorizontal: 5, paddingVertical: 1 },
  sheet: { maxHeight: "82%", backgroundColor: C.bg, borderTopLeftRadius: R.sheet, borderTopRightRadius: R.sheet, borderTopWidth: 1, borderColor: C.line, paddingBottom: S.xl },
  sheetBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: S.lg, paddingVertical: S.md },
  cap: { color: C.ink3, fontSize: 11, fontWeight: "600", letterSpacing: 0.6, textTransform: "uppercase" },
  option: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44, paddingHorizontal: 10, borderRadius: 8 },
  mark: { width: 18, height: 18, borderRadius: 4, alignItems: "center", justifyContent: "center" },
  row: { marginHorizontal: S.md, marginVertical: S.xs, padding: S.md, minHeight: 64, borderRadius: R.card, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line },
  card: { backgroundColor: C.bg, borderRadius: R.card, borderColor: C.line, borderWidth: 1, padding: S.md },
  title: { color: C.ink, fontSize: F.size.lg, fontWeight: F.weight.strong },
  meta: { color: C.ink2, fontSize: F.size.sm, marginTop: 3 },
  dot: { width: 10, height: 10, marginTop: 5, borderRadius: 5, borderWidth: 1.5 },
});

const navFonts = { regular: { fontFamily: "System", fontWeight: "400" }, medium: { fontFamily: "System", fontWeight: "500" }, bold: { fontFamily: "System", fontWeight: "600" }, heavy: { fontFamily: "System", fontWeight: "700" } };

// One scheme's set: role colours C (bg, ink, ink2, ink3, line, lineHi, accent, accentInk, link, error, success, warning, surface ...),
// tone pairs T for Badge, Note and row status (family neutrals for blue and teal: no cyan, no Geist blue), the StyleSheet st, the two
// scale steps components draw (danger fill, progress track), and the react-navigation / expo-router chrome for that scheme.
function build(scheme) {
  const P = theme.themes[scheme], C = P.color, T = P.tone;
  return Object.freeze({
    scheme, C, T, st: styles(C), danger: P.geist["red-800"], track: P.geist["gray-300"],
    navTheme: { dark: scheme === "dark", colors: { primary: C.ink, background: C.bg, card: C.bg, text: C.ink, border: C.line, notification: C.error }, fonts: navFonts },
    screenOptions: { headerStyle: { backgroundColor: C.bg }, headerTintColor: C.ink, headerShadowVisible: false, contentStyle: { backgroundColor: C.bg } },
    tabBarOptions: { tabBarStyle: { backgroundColor: C.bg, borderTopColor: C.line }, tabBarActiveTintColor: C.ink, tabBarInactiveTintColor: C.ink3 },
  });
}
export const EAGLE_THEMES = Object.freeze({ light: build("light"), dark: build("dark") });
export const schemeOf = (scheme) => (scheme === "dark" ? "dark" : "light");
export const eagleThemeFor = (scheme) => EAGLE_THEMES[schemeOf(scheme)];
// the device's set: { scheme, C, T, st, navTheme, screenOptions, tabBarOptions }; light when useColorScheme() is null
export function useEagleTheme() { return eagleThemeFor(useColorScheme()); }
export const navThemeFor = (scheme) => eagleThemeFor(scheme).navTheme;
export const screenOptionsFor = (scheme) => eagleThemeFor(scheme).screenOptions;
export const tabBarOptionsFor = (scheme) => eagleThemeFor(scheme).tabBarOptions;
// the 1.6 names stay: the dark chrome (use navThemeFor(useColorScheme()) to follow the device)
export const navTheme = EAGLE_THEMES.dark.navTheme, screenOptions = EAGLE_THEMES.dark.screenOptions, tabBarOptions = EAGLE_THEMES.dark.tabBarOptions;

export function Button({ title, children, variant = "primary", size = "md", onPress, disabled, block, testID }) {
  const E = useEagleTheme(), { C, T, st } = E;
  const bg = { primary: C.accent, secondary: C.bg, tertiary: "transparent", error: E.danger }[variant];
  const fg = variant === "primary" ? C.accentInk : C.ink;
  return h(Pressable, { testID, accessibilityRole: "button", disabled, onPress, style: ({ pressed }) => [st.btn, { height: theme.control[size] ?? theme.control.md, backgroundColor: disabled ? C.surface : bg,
    borderWidth: variant === "secondary" || disabled ? 1 : 0, borderColor: C.line, opacity: pressed ? 0.8 : 1 }, block && { alignSelf: "stretch", flex: 1 }] },
    h(Text, { style: [st.btnText, { color: disabled ? C.ink3 : fg }] }, title ?? children));
}

export function Badge({ label, tone = "gray", outline, mono, testID }) {
  const E = useEagleTheme(), { C, T, st } = E;
  const t = T[tone] ?? T.gray;
  return h(View, { testID, style: [st.badge, { backgroundColor: outline ? "transparent" : t.fill, borderColor: outline ? C.line : t.fill }] },
    h(Text, { numberOfLines: 1, style: [st.badgeText, { color: outline ? C.ink2 : t.ink }, mono && { fontFamily: MONO, fontWeight: "400" }] }, label));
}

export const Chip = ({ label, on, count, onPress, testID }) => { const E = useEagleTheme(), { C, T, st } = E; return h(Pressable, { testID, accessibilityRole: "button", accessibilityState: { selected: !!on }, onPress, style: [st.chip, { borderColor: on ? C.accent : C.line, backgroundColor: on ? C.accent : C.bg }] },
    h(Text, { style: { color: on ? C.accentInk : C.ink, fontSize: F.size.sm, fontWeight: F.weight.strong } }, label),
    count != null ? h(Text, { style: { color: on ? C.accentInk : C.ink2, fontFamily: MONO, fontSize: F.size.xs, opacity: on ? 0.7 : 1 } }, String(count)) : null); };

export const ChipRow = ({ children }) => h(ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, style: { flexGrow: 0 }, contentContainerStyle: { paddingHorizontal: S.md, gap: S.sm, paddingVertical: 6 } }, children);

export function SearchField({ value, onChangeText, onSubmit, placeholder = "Search", testID, clearTestID }) {
  const E = useEagleTheme(), { C, T, st } = E;
  return h(View, { style: [st.inputBox, { flex: 1 }] },
    h(TextInput, { testID, value, onChangeText, placeholder, placeholderTextColor: C.ink3, autoCapitalize: "none", autoCorrect: false, returnKeyType: "search", onSubmitEditing: onSubmit, style: st.input }),
    value ? h(Pressable, { testID: clearTestID, accessibilityLabel: "Clear search", hitSlop: 10, onPress: () => { onChangeText && onChangeText(""); onSubmit && onSubmit(""); }, style: { paddingHorizontal: S.md } },
      h(Text, { style: { color: C.ink2, fontSize: F.size.lg } }, "✕")) : null);
}

export const TextField = ({ label, help, error, ...rest }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { style: { gap: 6 } }, label ? h(Text, { style: { color: C.ink2, fontSize: F.size.sm, fontWeight: F.weight.strong } }, label) : null,
    h(View, { style: [st.inputBox, error && { borderColor: C.error }] }, h(TextInput, { placeholderTextColor: C.ink3, style: st.input, ...rest })),
    error || help ? h(Text, { style: { color: error ? C.error : C.ink3, fontSize: F.size.sm } }, error || help) : null); };

export function FilterButton({ summary, count = 0, onPress, testID = "filter", summaryTestID, countTestID }) {
  const E = useEagleTheme(), { C, T, st } = E;
  return h(Pressable, { testID, accessibilityRole: "button", accessibilityLabel: "Filter" + (summary ? ": " + summary : "") + (count ? ", " + count + " on" : ""), onPress,
    style: [st.filter, { borderColor: count ? C.lineHi : C.line }] },
    h(Text, { style: { color: C.ink, fontSize: F.size.md, fontWeight: F.weight.strong } }, "Filter"),
    summary ? h(Text, { testID: summaryTestID, numberOfLines: 1, style: { flexShrink: 1, color: C.ink2, fontSize: F.size.sm, borderLeftWidth: 1, borderLeftColor: C.line, paddingLeft: 6 } }, summary) : null,
    count ? h(Text, { testID: countTestID, style: st.count }, String(count)) : null);
}

// The filter box: a bottom sheet (Geist Drawer, Material 3 bottom sheet) with sections of options, Done on top, a count and Clear at the foot
export function Sheet({ open, onClose, title = "Filters", done = "Done", footer, children, testID = "sheet" }) {
  const E = useEagleTheme(), { C, T, st } = E;
  return h(Modal, { visible: open, transparent: true, animationType: "slide", onRequestClose: onClose },
    h(Pressable, { testID: testID + "-scrim", onPress: onClose, style: { flex: 1, backgroundColor: C.scrim } }),
    h(View, { testID, style: st.sheet },
      h(View, { style: [st.sheetBar, { borderBottomWidth: 1, borderBottomColor: C.line }] },
        h(Text, { style: { color: C.ink, fontSize: 17, fontWeight: F.weight.title } }, title),
        h(Button, { testID: testID + "-done", size: "sm", onPress: onClose, title: done })),
      h(ScrollView, { contentContainerStyle: { paddingHorizontal: S.sm, paddingBottom: S.md } }, children),
      footer ? h(View, { style: [st.sheetBar, { paddingBottom: 0, borderTopWidth: 1, borderTopColor: C.line }] }, footer) : null));
}
export const SheetSection = ({ title, children }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { style: { marginTop: S.md } }, h(Text, { style: [st.cap, { marginHorizontal: 10, marginBottom: 4 }] }, title), children); };
export function SheetOption({ label, checked, multi, count, onPress, testID }) {
  const E = useEagleTheme(), { C, T, st } = E;
  return h(Pressable, { testID, accessibilityRole: multi ? "checkbox" : "radio", accessibilityState: { checked: !!checked }, onPress, style: [st.option, { backgroundColor: checked && !multi ? C.surface : "transparent" }] },
    multi ? h(View, { style: [st.mark, { borderWidth: 1, borderColor: checked ? C.accent : C.lineHi, backgroundColor: checked ? C.accent : "transparent" }] }, checked ? h(Text, { style: { color: C.accentInk, fontSize: 12, fontWeight: "800" } }, "✓") : null)
      : h(Text, { style: { width: 18, color: C.ink, fontSize: F.size.md } }, checked ? "✓" : ""),
    h(Text, { style: { color: checked ? C.ink : C.ink2, fontSize: 15, fontWeight: checked ? F.weight.strong : F.weight.body, flexShrink: 1 } }, label),
    count != null ? h(Text, { style: { marginLeft: "auto", color: C.ink2, fontSize: 15, fontVariant: ["tabular-nums"] } }, String(count)) : null);
}
export const SheetFooter = ({ count, onClear, countTestID, clearTestID }) => { const E = useEagleTheme(), { C, T, st } = E; return h(Fragment, null,
  h(Text, { testID: countTestID, style: { color: C.ink2 } }, count),
  h(Pressable, { testID: clearTestID, onPress: onClear, hitSlop: 10 }, h(Text, { style: { color: C.ink, textDecorationLine: "underline" } }, "Clear"))); };

// ONE row for every list (Linear's row anatomy): title, top right the type label and #id, meta line, quiet badge line, status pill, then the caller's slot
export function ListRow({ title, meta, id, label, trailing, badge, status, statusTone = "pill", dim, onPress, children, testID }) {
  const E = useEagleTheme(), { C, T, st } = E;
  return h(Pressable, { testID, onPress, style: ({ pressed }) => [st.row, { opacity: dim ? 0.55 : 1, backgroundColor: pressed ? C.surface : C.bg }] },
    h(View, { style: { flexDirection: "row", alignItems: "flex-start" } },
      h(Text, { numberOfLines: 2, style: [st.title, { flex: 1, flexShrink: 1, color: dim ? C.ink2 : C.ink }] }, title),
      label || id || trailing ? h(View, { testID: "row-top-right", style: { flexDirection: "row", alignItems: "center", flexShrink: 0, marginLeft: S.sm, marginTop: 2, gap: S.sm } },
        label ? h(Badge, { testID: "row-label", label, outline: true }) : null,
        id ? h(Text, { testID: "row-id4", numberOfLines: 1, style: { color: C.ink3, fontFamily: MONO, fontSize: F.size.xs } }, "#" + id) : null, trailing || null) : null),
    meta ? h(Text, { numberOfLines: 2, style: st.meta }, meta) : null,
    badge ? h(Text, { testID: "row-versions", numberOfLines: 1, style: { color: C.ink3, fontFamily: MONO, fontSize: 11, marginTop: 3 } }, badge) : null,
    status && statusTone === "pill" ? h(View, { style: { flexDirection: "row", marginTop: 6 } }, h(Badge, { testID: "row-stage", label: status }))
      : status ? h(Text, { numberOfLines: 3, style: { color: C.ink, fontSize: F.size.sm, marginTop: 4 } }, status) : null,
    children);
}

export const Card = ({ title, children, testID, style }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { testID, style: [st.card, { marginTop: S.md }, style] }, title ? h(Text, { style: [st.cap, { marginBottom: S.sm }] }, title) : null, children); };

export const StatCard = ({ label, value, delta, trend, source }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { style: [st.card, { flex: 1, gap: 2 }] }, h(Text, { style: { color: C.ink2, fontSize: F.size.sm } }, label),
    h(Text, { style: { color: C.ink, fontSize: 28, fontWeight: F.weight.title, fontVariant: ["tabular-nums"] } }, String(value)),
    delta ? h(Text, { style: { color: trend === "up" ? C.success : trend === "down" ? C.error : C.ink3, fontFamily: MONO, fontSize: F.size.xs } }, delta) : null,
    source ? h(Text, { style: { color: C.ink3, fontSize: F.size.xs } }, source) : null); };

export const CampaignCard = ({ name, channel, state, metrics = [], progress, onPress }) => { const E = useEagleTheme(), { C, T, st } = E; return h(Pressable, { onPress, style: [st.card, { gap: S.md }] },
    h(View, { style: { flexDirection: "row", alignItems: "center", gap: S.sm } }, h(Text, { numberOfLines: 1, style: [st.title, { flex: 1, fontSize: 15 }] }, name),
      channel ? h(Badge, { label: channel, outline: true }) : null, state ? h(Badge, { label: state.label, tone: state.tone }) : null),
    metrics.length ? h(View, { style: { flexDirection: "row", gap: S.sm } }, metrics.map(([k, v]) => h(View, { key: k, style: { flex: 1 } },
      h(Text, { style: { color: C.ink3, fontSize: F.size.xs } }, k), h(Text, { style: { color: C.ink, fontSize: F.size.lg, fontWeight: F.weight.title } }, String(v))))) : null,
    progress != null ? h(View, { style: { height: 4, borderRadius: 2, backgroundColor: E.track, overflow: "hidden" } }, h(View, { style: { width: `${Math.max(0, Math.min(1, progress)) * 100}%`, height: 4, backgroundColor: C.ink } })) : null); };

export const PageHeader = ({ eyebrow, title, description, children }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { style: { gap: 4 } }, eyebrow ? h(Text, { style: { color: C.ink2, fontSize: F.size.md, fontWeight: F.weight.strong } }, eyebrow) : null,
    h(Text, { style: { color: C.ink, fontSize: 22, fontWeight: F.weight.title, letterSpacing: -0.4 } }, title),
    description ? h(Text, { style: { color: C.ink2, fontSize: F.size.md } }, description) : null, children); };

export const EmptyState = ({ title, body, action, testID }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { testID, style: { alignItems: "center", gap: S.sm, margin: S.md, padding: S.xl, borderRadius: R.card, borderWidth: 1, borderColor: C.line } },
    h(Text, { style: { color: C.ink, fontSize: F.size.lg, fontWeight: F.weight.title, textAlign: "center" } }, title),
    body ? h(Text, { style: { color: C.ink2, fontSize: F.size.md, textAlign: "center" } }, body) : null, action || null); };

export const Spinner = ({ style }) => { const E = useEagleTheme(), { C, T, st } = E; return h(ActivityIndicator, { color: C.ink, style: [{ marginTop: S.xl }, style] }); };
export const Loading = () => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { style: st.screen }, h(Spinner)); };
export const ErrorState = ({ error, retry }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { style: [st.screen, { padding: S.lg, gap: S.md }] }, h(Note, { tone: "error", text: (error && error.message) || String(error) }), retry ? h(Button, { variant: "secondary", onPress: retry, title: "Retry" }) : null); };

export function Note({ tone, text, children }) {
  const E = useEagleTheme(), { C, T, st } = E;
  const t = tone ? T[{ error: "red", success: "green" }[tone] ?? "gray"] : T.gray;
  return h(View, { style: { padding: S.md, borderRadius: R.control, borderWidth: 1, borderColor: t.line, backgroundColor: t.fill } }, h(Text, { style: { color: t.ink } }, text ?? children));
}

// Timeline: one dot and line per step; state done (filled), failed (red), cancelled (struck), queued (dashed), else pending (hollow)
export function Timeline({ steps = [] }) {
  const E = useEagleTheme(), { C, T, st } = E;
  return h(View, null, steps.map((x, i) => {
    const col = x.state === "done" ? C.ink : x.state === "failed" ? C.error : C.ink3;
    return h(View, { key: (x.key ?? "") + i, testID: x.testID, style: { flexDirection: "row" } },
      h(View, { style: { width: 22, alignItems: "center" } },
        h(View, { style: [st.dot, { borderColor: col, backgroundColor: x.state === "done" || x.state === "failed" ? col : "transparent", borderStyle: x.state === "queued" || x.state === "pending_dashed" ? "dashed" : "solid" }] }),
        i < steps.length - 1 ? h(View, { style: { flex: 1, width: 1.5, backgroundColor: C.line } }) : null),
      h(View, { style: { flex: 1, paddingBottom: S.sm } },
        h(View, { style: { flexDirection: "row", justifyContent: "space-between", gap: S.sm } },
          h(Text, { style: { flexShrink: 1, color: x.state === "done" || x.state === "failed" ? C.ink : C.ink2, fontWeight: F.weight.strong, textDecorationLine: x.state === "cancelled" ? "line-through" : "none" } }, x.label),
          h(Text, { style: { color: C.ink3, fontSize: F.size.xs, fontFamily: MONO } }, x.at ?? "")),
        x.note ? h(Text, { selectable: true, style: { color: x.state === "failed" ? C.error : C.ink2, fontSize: F.size.sm } }, x.note) : null,
        x.children ?? null));
  }));
}

export const Properties = ({ items = [] }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, null, items.map(([k, v]) => h(View, { key: k, style: { flexDirection: "row", justifyContent: "space-between", gap: S.md, paddingVertical: 3 } },
  h(Text, { style: { color: C.ink3 } }, k), h(Text, { selectable: true, style: { color: C.ink, flexShrink: 1, textAlign: "right" } }, v)))); };

export const Table = ({ columns = [], rows = [] }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { style: { borderWidth: 1, borderColor: C.line, borderRadius: R.card, overflow: "hidden" } }, rows.map((r, i) =>
    h(View, { key: i, style: { padding: S.md, borderTopWidth: i ? 1 : 0, borderTopColor: C.line, gap: 2 } }, columns.map((c, j) =>
      j === 0 ? h(Text, { key: c.key, style: { color: C.ink, fontWeight: F.weight.strong } }, String(r[c.key] ?? ""))
        : h(View, { key: c.key, style: { flexDirection: "row", justifyContent: "space-between" } }, h(Text, { style: { color: C.ink3 } }, c.label), h(Text, { style: { color: C.ink2 } }, String(r[c.key] ?? ""))))))); };

// Text roles, so screens never set a text colour: Body, Muted, Caption, Mono, Link
export const Body = ({ children, style, ...rest }) => { const E = useEagleTheme(), { C, T, st } = E; return h(Text, { style: [{ color: C.ink, fontSize: F.size.md }, style], ...rest }, children); };
export const Muted = ({ children, style, ...rest }) => { const E = useEagleTheme(), { C, T, st } = E; return h(Text, { style: [{ color: C.ink2, fontSize: F.size.md }, style], ...rest }, children); };
export const Caption = ({ children, style, ...rest }) => { const E = useEagleTheme(), { C, T, st } = E; return h(Text, { style: [{ color: C.ink3, fontSize: F.size.xs }, style], ...rest }, children); };
export const Mono = ({ children, style, ...rest }) => { const E = useEagleTheme(), { C, T, st } = E; return h(Text, { style: [{ color: C.ink3, fontSize: F.size.xs, fontFamily: MONO }, style], ...rest }, children); };
export const Link = ({ children, onPress, testID }) => { const E = useEagleTheme(), { C, T, st } = E; return h(Pressable, { onPress, testID, hitSlop: 6 }, h(Text, { style: { color: C.ink, fontWeight: F.weight.strong, textDecorationLine: "underline" } }, children)); };
export const Screen = ({ children, testID }) => { const E = useEagleTheme(), { C, T, st } = E; return h(View, { testID, style: st.screen }, children); };

export const COMPONENTS = ["Button", "Badge", "Chip", "ChipRow", "SearchField", "TextField", "FilterButton", "Sheet", "SheetSection", "SheetOption", "SheetFooter", "ListRow", "Card", "StatCard",
  "CampaignCard", "PageHeader", "EmptyState", "Spinner", "Loading", "ErrorState", "Note", "Timeline", "Properties", "Table", "Body", "Muted", "Caption", "Mono", "Link", "Screen"];
