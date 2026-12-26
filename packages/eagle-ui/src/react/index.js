// Eagle UI for React web (@utopia-models/eagle-ui/react). Each component renders the eui- classes of eagle-ui.css; it takes no
// colour, style or className for looks (className is for layout only). Plain createElement so any bundler loads it untranspiled.
import { createElement as h, Fragment, useEffect } from "react";

const cx = (...a) => a.filter(Boolean).join(" ");
const mod = (base, m) => (m ? `${base}--${m}` : null);

export function Button({ variant = "primary", size = "md", block, href, children, className, ...rest }) {
  const cls = cx("eui-btn", variant !== "primary" && mod("eui-btn", variant), size !== "md" && mod("eui-btn", size), block && "eui-btn--block", className);
  return href ? h("a", { className: cls, href, ...rest }, children) : h("button", { type: "button", className: cls, ...rest }, children);
}

export const Badge = ({ tone = "gray", mono, outline, children, className, ...rest }) =>
  h("span", { className: cx("eui-badge", tone !== "gray" && mod("eui-badge", tone), mono && "eui-badge--mono", outline && "eui-badge--outline", className), ...rest }, children);

export const Chip = ({ on = false, count, children, className, ...rest }) =>
  h("button", { type: "button", className: cx("eui-chip", className), "aria-pressed": on, ...rest }, children, count != null ? h("span", { className: "eui-count" }, String(count)) : null);

export const ChipRow = ({ scroll, children, className }) => h("div", { className: cx("eui-chips", scroll && "eui-chips--scroll", className) }, children);

export const Dot = ({ tone }) => h("span", { className: cx("eui-dot", tone && mod("eui-dot", tone)), "aria-hidden": true });

export function Field({ label, help, error, id, children }) {
  return h("label", { className: "eui-field", htmlFor: id, "data-invalid": error ? "" : undefined },
    label ? h("span", { className: "eui-label" }, label) : null, children,
    error || help ? h("span", { className: "eui-help" }, error || help) : null);
}
export const Input = ({ className, ...rest }) => h("input", { className: cx("eui-input", className), ...rest });
export const Textarea = ({ className, ...rest }) => h("textarea", { className: cx("eui-textarea", className), ...rest });
export const Select = ({ options = [], className, ...rest }) =>
  h("select", { className: cx("eui-select", className), ...rest }, options.map((o) => (typeof o === "string" ? h("option", { key: o, value: o }, o) : h("option", { key: o.value, value: o.value }, o.label))));
export const SearchField = ({ placeholder = "Search", ...rest }) => h("div", { className: "eui-search", role: "search" }, h("input", { className: "eui-input", type: "search", placeholder, "aria-label": placeholder, ...rest }));
export const Checkbox = ({ label, radio, ...rest }) => h("label", { className: "eui-check" }, h("input", { type: radio ? "radio" : "checkbox", ...rest }), label);

export function FilterButton({ summary, count = 0, onClick, ...rest }) {
  return h("button", { type: "button", className: "eui-filter-btn", "data-on": count ? "" : undefined, onClick,
    "aria-label": "Filter" + (summary ? `: ${summary}` : "") + (count ? `, ${count} on` : ""), ...rest },
    "Filter", summary ? h("span", { className: "eui-filter-btn__summary", title: typeof summary === "string" ? summary : undefined }, summary) : null, count ? h("span", { className: "eui-filter-btn__count" }, String(count)) : null);
}

export function Sheet({ open, onClose, title = "Filters", done = "Done", footer, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => e.key === "Escape" && onClose && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return h("div", { className: "eui-sheet", role: "dialog", "aria-modal": true, "aria-label": title },
    h("button", { type: "button", className: "eui-sheet__scrim", "aria-label": "Close", onClick: onClose }),
    h("div", { className: "eui-sheet__panel" },
      h("div", { className: "eui-sheet__head" }, h("h2", null, title), h(Button, { size: "sm", onClick: onClose }, done)),
      h("div", { className: "eui-sheet__body" }, children),
      footer ? h("div", { className: "eui-sheet__foot" }, footer) : null));
}
export const SheetSection = ({ title, children }) => h("section", { className: "eui-sheet__section" }, h("h3", null, title), children);
export const SheetOption = ({ label, checked, multi, onChange }) =>
  h("button", { type: "button", className: "eui-option", role: multi ? "checkbox" : "radio", "aria-checked": !!checked, onClick: () => onChange && onChange(!checked) },
    h("span", { className: "eui-option__mark", "aria-hidden": true }), label);

export function ListRow({ title, href, onClick, label, id, meta, status, dim, children }) {
  const tag = href ? "a" : onClick ? "button" : "div";
  return h(tag, { className: "eui-row", href, onClick, type: tag === "button" ? "button" : undefined, "data-dim": dim ? "" : undefined, "data-row": "" },
    h("div", { className: "eui-row__top" }, h("p", { className: "eui-row__title" }, title),
      label || id ? h("span", { className: "eui-row__aside" }, label ? h(Badge, { outline: true }, label) : null, id ? h("span", { className: "eui-row__id" }, `#${id}`) : null) : null),
    meta ? h("p", { className: "eui-row__meta" }, meta) : null,
    status ? h("div", { className: "eui-row__status" }, [].concat(status).map((s, i) => (typeof s === "string" ? h(Badge, { key: i }, s) : h(Fragment, { key: i }, s)))) : null,
    children ? h("div", { className: "eui-row__slot" }, children) : null);
}
export const List = ({ flush, children }) => h("div", { className: cx("eui-list", flush && "eui-list--flush") }, children);

export const Card = ({ eyebrow, title, raised, compact, href, children, className }) =>
  h(href ? "a" : "article", { href, className: cx("eui-card", raised && "eui-card--raised", compact && "eui-card--compact", className) },
    eyebrow ? h("p", { className: "eui-card__eyebrow" }, eyebrow) : null, title ? h("h3", { className: "eui-card__title" }, title) : null, children);

export const StatCard = ({ label, value, delta, trend, source }) =>
  h("div", { className: "eui-stat" }, h("span", { className: "eui-stat__label" }, label), h("span", { className: "eui-stat__value" }, value),
    delta ? h("span", { className: "eui-stat__delta", "data-trend": trend }, delta) : null, source ? h("span", { className: "eui-stat__source" }, source) : null);

export const CampaignCard = ({ name, channel, state, metrics = [], progress }) =>
  h("div", { className: "eui-campaign" },
    h("div", { className: "eui-campaign__head" }, h("h3", { className: "eui-campaign__name" }, name), channel ? h(Badge, { outline: true }, channel) : null, state ? h(Badge, { tone: state.tone }, state.label) : null),
    metrics.length ? h("dl", { className: "eui-campaign__metrics" }, metrics.map(([k, v]) => h("div", { key: k }, h("dt", null, k), h("dd", null, v)))) : null,
    progress != null ? h("div", { className: "eui-progress", role: "progressbar", "aria-valuenow": Math.round(progress * 100), "aria-valuemin": 0, "aria-valuemax": 100 }, h("span", { style: { width: `${Math.max(0, Math.min(1, progress)) * 100}%` } })) : null);

export const PageHeader = ({ eyebrow, title, description, actions, plain }) =>
  h("header", { className: cx("eui-page-header", plain && "eui-page-header--plain") },
    h("div", { className: "eui-page-header__text" }, eyebrow ? h("p", { className: "eui-page-header__eyebrow" }, eyebrow) : null,
      h("h1", { className: "eui-page-header__title" }, title), description ? h("p", { className: "eui-page-header__desc" }, description) : null),
    actions ? h("div", { className: "eui-btn-row" }, actions) : null);

export const Nav = ({ brand, logo, href = "/", links = [], actions, open, onMenu }) =>
  h("header", { className: "eui-nav", "data-open": open ? "" : undefined },
    h("a", { className: "eui-nav__brand", href }, logo, brand),
    h("ul", { className: "eui-nav__links", id: "eui-nav-links" }, links.map((l) => h("li", { key: l.href }, h("a", { href: l.href, "aria-current": l.current ? "page" : undefined }, l.label)))),
    actions ? h("div", { className: "eui-nav__actions" }, actions) : null,
    h("button", { type: "button", className: "eui-nav__menu", "aria-label": "Menu", "aria-controls": "eui-nav-links", "aria-expanded": !!open, onClick: onMenu },
      h("svg", { viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.5, "aria-hidden": true }, h("path", { d: "M3 7h14M3 13h14" }))));

export const Tabs = ({ tabs = [], value, onChange }) =>
  h("div", { className: "eui-tabs", role: "tablist" }, tabs.map((t) => h("button", { key: t.value, type: "button", role: "tab", "aria-selected": t.value === value, onClick: () => onChange && onChange(t.value) }, t.label)));

export const EmptyState = ({ icon, title, body, action }) =>
  h("div", { className: "eui-empty" }, icon ? h("div", { className: "eui-empty__icon", "aria-hidden": true }, icon) : null,
    h("p", { className: "eui-empty__title" }, title), body ? h("p", { className: "eui-empty__body" }, body) : null, action || null);

export function Table({ columns = [], rows = [], stack = true, rowKey = (r, i) => i }) {
  return h("div", { className: "eui-table-wrap" }, h("table", { className: cx("eui-table", stack && "eui-table--stack") },
    h("thead", null, h("tr", null, columns.map((c) => h("th", { key: c.key, scope: "col", "data-num": c.num ? "" : undefined }, c.label)))),
    h("tbody", null, rows.map((r, i) => h("tr", { key: rowKey(r, i) }, columns.map((c, j) => (j === 0 && c.header
      ? h("th", { key: c.key, scope: "row" }, r[c.key])
      : h("td", { key: c.key, "data-label": c.label || undefined, "data-num": c.num ? "" : undefined }, r[c.key]))))))));
}

export const Timeline = ({ steps = [] }) =>
  h("ol", { className: "eui-timeline" }, steps.map((s, i) => h("li", { key: s.key || i, "data-state": s.state || "pending" },
    h("span", { className: "eui-timeline__label" }, s.label), h("span", { className: "eui-timeline__at" }, s.at || ""), s.note ? h("span", { className: "eui-timeline__note" }, s.note) : null)));

export const Properties = ({ items = [] }) => h("dl", { className: "eui-props" }, items.map(([k, v]) => h(Fragment, { key: k }, h("dt", null, k), h("dd", null, v))));

export const Note = ({ tone, children }) => h("div", { className: cx("eui-note", tone && mod("eui-note", tone)), role: tone === "error" ? "alert" : "status" }, children);

export const Spinner = ({ label = "Loading" }) => h("div", { className: "eui-spinner", role: "status", "aria-label": label });

export const COMPONENTS = ["Button", "Badge", "Chip", "ChipRow", "Dot", "Field", "Input", "Textarea", "Select", "SearchField", "Checkbox", "FilterButton", "Sheet", "SheetSection", "SheetOption",
  "ListRow", "List", "Card", "StatCard", "CampaignCard", "PageHeader", "Nav", "Tabs", "EmptyState", "Table", "Timeline", "Properties", "Note", "Spinner"];
