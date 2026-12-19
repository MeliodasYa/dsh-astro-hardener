import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("scanner catches all 5 Astro SSR & island security flaws", () => {
  const dirty = [
    "<div set:html={userHtml} />",
    "export default { security: { checkOrigin: false } };",
    "const x = import.meta.env.PUBLIC_DATABASE_URL;",
    "return Astro.redirect(Astro.url.searchParams.get('next'));",
    "<Profile client:load passwordHash={u.passwordHash} />",
  ].join("\n");
  const rules = new Set(scanText(dirty, "index.astro").map((f) => f.ruleId));
  assert.equal(rules.size, 5);
  assert.equal(scanText("<Profile client:load name={u.name} />\n", "ok.astro").length, 0);
});

test("generator enforces strictOrigin and filters public island props", async () => {
  assert.equal(generate({ input: "strictOrigin=false" }).ok, false);
  const res = generate({ input: "defaultPath=/app strictOrigin=true" });
  assert.equal(res.ok, true);
  const mod = await import("data:text/javascript;base64," + Buffer.from(res.code).toString("base64"));
  assert.deepEqual(mod.pickPublicProps({ id: 1, passwordHash: "x" }, ["id"]), { id: 1 });
  assert.equal(mod.safeAstroRedirect("//evil.example.com"), "/app");
});

test("Cordis plugin owner gate works", async () => {
  const routes = []; const tools = new Map();
  applyPlugin({
    inject: (deps, fn) => {
      if (deps.includes("tools")) fn({ tools: { register: (t) => tools.set(t.name, t) } });
      if (deps.includes("webServer")) fn({ connection: { ownerId: "u1" }, webServer: { register: (r) => routes.push(r) } });
    },
  });
  let status = 0;
  const resMock = { headersSent: false, writeHead: (s) => { status = s; }, end: () => {} };
  await routes[0].handler({ method: "GET", url: "/dsh-astro-hardener/api/state", headers: {} }, resMock, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ method: "GET", url: "/dsh-astro-hardener/api/state", headers: {} }, resMock, { principal: { kind: "owner" } });
  assert.equal(status, 200);
  assert.equal(tools.size, 2);
});
