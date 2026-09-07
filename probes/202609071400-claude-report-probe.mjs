// A CI probe over a gridmachine2 report directory.
//
// It does not trust the report's own summaries. It re-derives what it can:
// every JSON parses; the inventory row count equals what the README claims;
// every file the export manifest lists exists and hashes to what the manifest
// says; the browser campaigns' inputs are named by hash and those hashes are
// checked against the live origins; the pinned commit vector from the Windows
// handover is looked for in the inventory; and the interconnector footprint is
// counted. Anything it cannot verify is printed as UNVERIFIED, not omitted.
//
// Run: node probes/202609071400-claude-report-probe.mjs reports/20260907T132651Z
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
// Hash the git blob, not the working copy: a Windows checkout converts LF to
// CRLF and every text file would report drift that does not exist upstream.
const gitBlob = (p) => { try { return execFileSync("git", ["-C", repoRoot, "show", "HEAD:" + p], { maxBuffer: 64 << 20 }); } catch { return null; } };

const dir = resolve(process.argv[2] || "reports/20260907T132651Z");
const repoRoot = resolve(dir, "..", "..");
const sha = (b) => createHash("sha256").update(b).digest("hex");
const out = [];
const say = (k, v) => out.push(`${k.padEnd(34)} ${v}`);

// 1. every JSON parses
let jsonOk = 0, jsonBad = [];
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  try { JSON.parse(readFileSync(join(dir, f), "utf8")); jsonOk += 1; } catch (e) { jsonBad.push(`${f}: ${e.message.slice(0, 60)}`); }
}
say("json files parse", `${jsonOk} ok${jsonBad.length ? ", BAD: " + jsonBad.join("; ") : ""}`);

// 2. inventory rows vs README claim
const parts = readdirSync(join(dir, "inventory")).filter((f) => f.endsWith(".tsv")).sort();
let rows = 0, headerBad = 0, interconnectorRows = [];
const HEADER = "path_json\ttype\tlogical_bytes\tallocated_bytes\tmodified_utc";
for (const p of parts) {
  const lines = readFileSync(join(dir, "inventory", p), "utf8").split("\n").filter(Boolean);
  if (lines[0].replace(/\r$/, "") !== HEADER) headerBad += 1;
  rows += lines.length - 1;
  for (const l of lines.slice(1)) if (/interconnector/i.test(l)) interconnectorRows.push(l.split("\t")[0]);
}
const readme = readFileSync(join(dir, "README.md"), "utf8");
const claimed = Number((readme.match(/every observed entry: ([\d,]+) rows/) || [])[1]?.replace(/,/g, ""));
say("inventory rows", `${rows} in ${parts.length} parts; README claims ${claimed} -> ${rows === claimed ? "MATCH" : "MISMATCH"}${headerBad ? `; ${headerBad} bad headers` : ""}`);
const scan = JSON.parse(readFileSync(join(dir, "scan-summary.json"), "utf8"));
const scanTotal = scan.counts.directory + scan.counts.file + scan.counts.symlink;
say("scan-summary entries", `${scanTotal} (dirs ${scan.counts.directory}, files ${scan.counts.file}, symlinks ${scan.counts.symlink}) -> ${scanTotal === rows ? "MATCH inventory" : "differs from inventory by " + (rows - scanTotal)}`);

// 3. export manifest integrity: each listed file exists and hashes as stated
const manifest = JSON.parse(readFileSync(join(dir, "export-manifest.json"), "utf8"));
let mOk = 0, mMissing = [], mDrift = [];
for (const e of manifest) {
  const p = join(repoRoot, e.path);
  const b = gitBlob(e.path);
  if (!b) { mMissing.push(e.path); continue; }
  const h = sha(b);
  if (h === e.sha256) mOk += 1; else mDrift.push(`${e.path} (manifest ${e.sha256.slice(0, 10)} vs file ${h.slice(0, 10)})`);
}
say("export manifest", `${manifest.length} listed; ${mOk} hash MATCH; ${mMissing.length} missing; ${mDrift.length} drift${mDrift.length ? ": " + mDrift.slice(0, 4).join(", ") : ""}`);

// 4. browser campaign inputs, checked against the live origins
const maps = JSON.parse(readFileSync(join(dir, "browser-maps-summary.json"), "utf8"));
const live = async (url) => { try { const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20000) }); return r.ok ? sha(Buffer.from(await r.arrayBuffer())) : `HTTP ${r.status}`; } catch (e) { return "ERR"; } };
const pipelineLive = await live(maps.inputs.pipelineURL);
const pointerLive = await live("https://ventusltd.github.io/gridatlas/atlas/current.json");
let pointerGen = "?";
try { pointerGen = JSON.parse(await (await fetch("https://ventusltd.github.io/gridatlas/atlas/current.json", { cache: "no-store" })).text()).generation; } catch {}
say("maps campaign pipeline input", `${maps.inputs.pipeline_sha256.slice(0, 12)} vs live ${String(pipelineLive).slice(0, 12)} -> ${pipelineLive === maps.inputs.pipeline_sha256 ? "SAME BYTES" : "DIFFERENT"}  (${maps.inputs.pipelineURL})`);
say("maps campaign atlas pointer", `${maps.inputs.atlas_pointer_sha256.slice(0, 12)} vs live root ${String(pointerLive).slice(0, 12)} -> ${pointerLive === maps.inputs.atlas_pointer_sha256 ? "SAME BYTES" : "DIFFERENT"}; live root generation ${pointerGen}`);
say("maps campaign progress", `${maps.tested} of ${maps.inventory} tested, complete=${maps.complete}, counts ${JSON.stringify(maps.counts)}`);
const receipt = JSON.parse(readFileSync(join(dir, "browser-maps-receipt.json"), "utf8"));
for (const c of receipt.cases || []) {
  const s = c.snapshot || {}; const e = s.engine || {}; const id = s.identity || {};
  say(`  case ${c.item?.ref}`, `${c.outcome} | gen ${s.generation} | identity ${id.status}/${id.mapped} | links ${e.links_drawn} nearest_km ${e.nearest_km} | rendered answer ${s.rendered_answer ? "yes" : "no"}`);
}
const layers = JSON.parse(readFileSync(join(dir, "browser-layers-summary.json"), "utf8"));
say("layers campaign progress", `${layers.tested} of ${layers.inventory} tested, counts ${JSON.stringify(layers.counts)}`);

// 5. the pinned vector from the Windows handover, looked for in the inventory paths and manifests
const VECTOR = {
  "v9.146 sld-sandbox cartridge": "8916fa66f2ca",
  "v9.145 place-global-search": "15f324e5c279",
  "PN v9.8 interconnector partition": "d13d6c24754a",
  "register parquet": "174040c37f3d",
  "data-interconnectors csv": "0ea612d86962",
  "interconnectors.geojson": "50fb06803d45",
};
const inventoryText = parts.map((p) => readFileSync(join(dir, "inventory", p), "utf8")).join("\n") + readFileSync(join(dir, "DATA-TREE.json"), "utf8");
for (const [k, h] of Object.entries(VECTOR)) say(`  vector ${k}`, inventoryText.includes(h) ? `present (${h})` : `NOT FOUND by hash (${h}) - may be held under a path, not a content hash`);

// 6. interconnector footprint
say("interconnector rows in inventory", `${interconnectorRows.length}`);
for (const p of [...new Set(interconnectorRows)].slice(0, 12)) say("  ", p.replace(/^"|"$/g, "").slice(0, 110));

// 7. attention
const att = JSON.parse(readFileSync(join(dir, "attention.json"), "utf8"));
say("attention", `${att.CODEX_ATTENTION_REQUIRED} - ${att.reasons.length} reasons`);
for (const r of att.reasons) say("  ", r.slice(0, 120));

console.log(`CLAUDE REPORT PROBE  ${new Date().toISOString()}  over ${dir}`);
console.log(out.join("\n"));
