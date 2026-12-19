import path from "node:path";

const EXTS = new Set([".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".mts", ".cts", ".py", ".rs", ".go", ".svelte", ".astro", ".json", ".yml", ".yaml", ".toml", ".html", ".xml", ".rels"]);

export function isEligibleFile(filePath) {
  const norm = String(filePath || "").toLowerCase();
  const base = path.basename(norm);
  if (norm.endsWith(".d.ts") || norm.endsWith(".min.js") || base === "package-lock.json" || base === "last-scan.json") return false;
  return EXTS.has(path.extname(norm));
}

function codeLines(text, ext) {
  let src = String(text || "");
  const hashComment = ext === ".py" || ext === ".yml" || ext === ".yaml" || ext === ".toml";
  if (!hashComment) src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  return src.split(/\r?\n/).map((line) => (hashComment ? line.replace(/(^|\s)#.*$/, "$1") : line.replace(/(^|[^:"'\\])\/\/.*$/, "$1")));
}

export function scanText(rawText, fileLabel = "src/pages/index.astro") {
  const ext = path.extname(String(fileLabel).toLowerCase());
  const rawLines = String(rawText || "").split(/\r?\n/);
  const lines = codeLines(rawText, ext);
  const findings = [];
  const push = (ruleId, severity, i, col, message, fixHint) => {
    findings.push({ ruleId, severity, file: fileLabel, line: i + 1, column: Math.max(1, col + 1), snippet: String(rawLines[i] || "").trim().slice(0, 140), message, fixHint });
  };

  for (let i = 0; i < lines.length; i += 1) {
    const code = lines[i];
    if (!code.trim()) continue;
    if (/set:html=\{[^}]+\}/.test(code) && !/sanitize|DOMPurify/i.test(code)) {
      push("ASTRO_UNESCAPED_SET_HTML_XSS", "CRITICAL", i, 0,
        "Astro set:html={...} injects raw HTML directly without escaping (XSS).",
        "Sanitize markup with a strict allowlist before using set:html.");
    }
    if (/checkOrigin\s*:\s*false/.test(code)) {
      push("ASTRO_SECURITY_CHECK_ORIGIN_DISABLED", "CRITICAL", i, 0,
        "Disabling Astro security.checkOrigin weakens CSRF protection on SSR form submissions.",
        "Keep security: { checkOrigin: true } in astro.config.mjs.");
    }
    if (/PUBLIC_[A-Z0-9_]*(?:PRIVATE|ADMIN|DATABASE|INTERNAL|SIGNING)/i.test(code)) {
      push("ASTRO_PUBLIC_ENV_SENSITIVE_EXPOSURE", "CRITICAL", i, 0,
        "import.meta.env.PUBLIC_* variables are bundled into client island scripts.",
        "Remove PUBLIC_ prefix for server-only credentials.");
    }
    if (/Astro\.redirect\s*\(\s*Astro\.url\.searchParams/.test(code)) {
      push("ASTRO_OPEN_REDIRECT_PARAM", "HIGH", i, 0,
        "Passing Astro.url.searchParams directly to Astro.redirect() allows Open Redirects.",
        "Validate targets as single-slash relative paths.");
    }
    if (/client:(?:load|idle|visible|only)/.test(code) && /(?:passwordHash|internalKey|sessionRaw|privateCfg)/.test(code)) {
      push("ASTRO_ISLAND_PRIVATE_PROP_SERIALIZED", "CRITICAL", i, 0,
        "Props passed to client:* Astro islands are serialized as plaintext JSON in HTML.",
        "Pass only minimal public fields to hydrated client islands.");
    }
  }
  return findings;
}
