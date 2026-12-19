function parseKv(input) {
  const out = {};
  for (const part of String(input || "").trim().split(/\s+/)) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export function generate({ input = "defaultPath=/ strictOrigin=true" } = {}) {
  const kv = parseKv(input);
  const defaultPath = kv.defaultPath || "/";
  const strictOrigin = kv.strictOrigin !== "false";
  if (!defaultPath.startsWith("/") || defaultPath.startsWith("//") || !strictOrigin) {
    return { ok: false, error: "defaultPath must be single-slash relative and strictOrigin must be true." };
  }
  const lines = [
    "export const ASTRO_SEC = " + JSON.stringify({ defaultPath, checkOrigin: strictOrigin }) + ";",
    "",
    "export function pickPublicProps(obj, allowKeys) {",
    "  const out = {};",
    "  for (const k of allowKeys) if (obj && Object.hasOwn(obj, k)) out[k] = obj[k];",
    "  return out;",
    "}",
    "",
    "export function safeAstroRedirect(target) {",
    "  const s = String(target || \"\").trim();",
    "  return s.startsWith(\"/\") && !s.startsWith(\"//\") && !s.startsWith(\"/\\\\\") ? s : ASTRO_SEC.defaultPath;",
    "}",
  ];
  return { ok: true, defaultPath, strictOrigin, code: lines.join("\n") + "\n" };
}
