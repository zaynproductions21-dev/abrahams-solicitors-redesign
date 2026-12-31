/**
 * Checks that the instant lead text is sent to PublishOS with the internal
 * secret, and that nobody else is given it.  Run: node scripts/verify-lead-sms.mjs
 *
 * Runs the real /api/lead handler with every outside call mocked, so no text,
 * email or lead is ever sent. PublishOS refuses the text without this header,
 * and the route swallows that refusal (`sms: false`), so nobody would notice.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import ts from "typescript";

// Node knows neither the "@/" alias nor type-only imports; TypeScript drops the latter.
const src = new URL("../src/", import.meta.url);
registerHooks({
  resolve: (s, c, next) => {
    if (s === "next/server") return next("next/server.js", c);
    if (s.startsWith("@/")) return next(new URL(`${s.slice(2)}.ts`, src).href, c);
    return next(s, c);
  },
  load: (url, c, next) => {
    if (!url.startsWith(src.href)) return next(url, c);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});

const SECRET = "test-internal-secret";
Object.assign(process.env, {
  SALESHUB_API_KEY: "test",
  SALESHUB_API_KEY_HOUSING: "test",
  BREVO_API_KEY: "test",
});

let calls = [];
globalThis.fetch = async (input, init) => {
  calls.push({ url: String(input), headers: new Headers(init?.headers), body: init?.body });
  return Response.json({ success: true, id: "lead_1" });
};

const { NextRequest } = await import("next/server.js");
const { POST } = await import("../src/app/api/lead/route.ts");

async function submit(source) {
  calls = [];
  const res = await POST(new NextRequest("https://site.test/api/lead", {
    method: "POST",
    body: JSON.stringify({
      name: "Sam Lee", email: "sam@example.test", phone: "07700 900123",
      message: "Please call me about my case.", source,
      _t: Date.now() - 60_000, // the spam guard drops forms with no page-load time
    }),
  }));
  return { json: await res.json(), texts: calls.filter((c) => c.url.endsWith("/api/pipeline/sms")) };
}

for (const source of ["housing-disrepair-exit-intent", "adequate-maintenance-claim-meta"]) {
  process.env.POS_INTERNAL_SECRET = SECRET;
  const { json, texts } = await submit(source);
  assert.equal(texts.length, 1, `${source}: exactly one text`);
  assert.equal(texts[0].headers.get("x-pos-internal-secret"), SECRET, `${source}: secret sent`);
  assert.equal(texts[0].headers.get("content-type"), "application/json");
  assert.equal(JSON.parse(texts[0].body).leadData.phone, "+447700900123");
  assert.equal(json.sms, true);
  // The secret goes to PublishOS only, never to the CRM or email provider.
  const others = calls.filter((c) => new URL(c.url).host !== "publishos-eosin.vercel.app");
  assert.ok(others.length > 0);
  for (const c of others) assert.equal(c.headers.has("x-pos-internal-secret"), false, c.url);
  assert.ok(!JSON.stringify(json).includes(SECRET), "secret not in the response");

  // No secret set: the text still goes, with no made-up header.
  delete process.env.POS_INTERNAL_SECRET;
  const bare = await submit(source);
  assert.equal(bare.texts.length, 1);
  assert.equal(bare.texts[0].headers.has("x-pos-internal-secret"), false);
}

process.env.POS_INTERNAL_SECRET = SECRET;
assert.equal((await submit("contact-us")).texts.length, 0, "other forms send no text");

console.log("Lead text checks passed.");
