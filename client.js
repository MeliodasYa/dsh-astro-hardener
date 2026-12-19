/**
 * dsh-astro-hardener — Browser UI (Apple HIG Astro Hardener Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-astro-hardener",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-astro-hardener-panel";
    const SIDE_ID = "dsh-astro-hardener-side";
    const API_BASE = "/dsh-astro-hardener/api";
    const STYLE_ID = "dsh-astro-hardener-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "Astro Hardener",
        "subtitle": "set:html XSS · checkOrigin:false · PUBLIC_ Key · Open Redirect · Island Secret Prop",
        "auditTab": "Astro Risks",
        "guardTab": "Middleware Gen",
        "hits": "Astro Risks",
        "scanBtn": "Audit Astro Site",
        "genBtn": "Generate Middleware",
        "noScan": "Click Audit Astro Site to prevent set:html XSS and sensitive props leaking into HTML.",
        "cleanMsg": "Astro islands serialize only safe public DTOs and enforce checkOrigin & headers."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "Astro Hardener 孤岛水合加固",
        "subtitle": "set:html XSS · 关来源校验 · PUBLIC_ 泄密 · 开放跳转 · 孤岛组件传私密属性",
        "auditTab": "Astro 隐患",
        "guardTab": "中间件生成",
        "hits": "Astro 风险",
        "scanBtn": "审计 Astro 项目",
        "genBtn": "生成安全中间件",
        "noScan": "点击「审计 Astro 项目」，抓出把私密字段直接塞进 HTML 孤岛 props 的泄密隐患。",
        "cleanMsg": "Astro checkOrigin、安全响应头与孤岛属性脱敏均已就绪！"
      }
    };

    const CSS = `
.as-root { --as-bg:#f5f5f7; --as-surface:#ffffff; --as-glass:rgba(255,255,255,0.78); --as-fill:rgba(118,118,128,0.12); --as-border:rgba(60,60,67,0.12); --as-text:#1d1d1f; --as-text-2:rgba(29,29,31,0.68); --as-blue:#0071e3; --as-green:#248a3d; --as-red:#d70015; --as-red-tint:rgba(255,59,48,0.14); --as-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --as-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--as-font); color:var(--as-text); background:var(--as-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .as-root,[data-theme="dark"] .as-root,[data-color-mode="dark"] .as-root { --as-bg:#000000; --as-surface:#1c1c1e; --as-glass:rgba(28,28,30,0.78); --as-fill:rgba(118,118,128,0.24); --as-border:rgba(255,255,255,0.12); --as-text:#f5f5f7; --as-text-2:rgba(245,245,247,0.70); --as-blue:#0a84ff; --as-green:#30d158; --as-red:#ff453a; --as-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .as-root { --as-bg:#000000; --as-surface:#1c1c1e; --as-glass:rgba(28,28,30,0.78); --as-fill:rgba(118,118,128,0.24); --as-border:rgba(255,255,255,0.12); --as-text:#f5f5f7; --as-text-2:rgba(245,245,247,0.70); --as-blue:#0a84ff; --as-green:#30d158; --as-red:#ff453a; --as-red-tint:rgba(255,69,58,0.18); } }
.as-num { font-variant-numeric:tabular-nums; }
.as-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--as-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--as-border); flex-wrap:wrap; }
.as-seg { display:inline-flex; padding:2px; gap:2px; background:var(--as-fill); border-radius:10px; }
.as-seg button { border:0; background:transparent; color:var(--as-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.as-seg button[aria-selected="true"] { background:var(--as-surface); color:var(--as-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.as-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--as-fill); color:var(--as-text); }
.as-btn-primary { background:var(--as-blue); color:#fff; }
.as-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.as-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.as-card { background:var(--as-surface); border:1px solid var(--as-border); border-radius:14px; padding:13px 15px; }
.as-kpi-label { font-size:11px; color:var(--as-text-2); font-weight:500; }
.as-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.as-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--as-border); background:var(--as-fill); cursor:pointer; }
.as-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.as-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--as-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--as-text); font-family:var(--as-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M12 3L19 19L14 16L12 20L10 16L5 19L12 3" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "as-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("defaultPath=/ strictOrigin=true");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "as-root" },
        h("div", { className: "as-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--as-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "as-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "as-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "as-btn as-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "as-body" },
          h("div", { className: "as-bento as-num" },
            h("div", { className: "as-card" }, h("div", { className: "as-kpi-label" }, t.filesScanned), h("div", { className: "as-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "as-card" }, h("div", { className: "as-kpi-label" }, t.hits), h("div", { className: "as-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--as-red)" : "var(--as-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "as-card" }, h("div", { className: "as-kpi-label" }, t.critical), h("div", { className: "as-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--as-red)" : "var(--as-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "as-card" }, h("div", { className: "as-kpi-label" }, t.liveAlerts), h("div", { className: "as-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "as-card", style: { color: "var(--as-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "as-card", style: { color: "var(--as-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "as-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--as-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "as-badge", style: { background: "var(--as-red-tint)", color: "var(--as-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--as-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--as-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "as-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "as-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "as-btn as-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--as-mono)", fontSize: 11.5, background: "var(--as-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "as-pill as-num", onClick, title: "Open Astro Hardener" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `ASTRO · ${c} risks` : "ASTRO · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 188, label: () => "Astro Hardener" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "Astro Hardener",
          guide: [{ id: "asguide", order: 178, title: () => "Astro Hardener", description: () => "Astro SSR, set:html & Island-Prop Auditor" }],
        }), "dsh-astro-hardener: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-astro-hardener-hdr", order: 160 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
