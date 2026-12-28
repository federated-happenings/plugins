// Checks that index.json tells the truth about the files: run by CI for every pull request.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const BASE = "https://raw.githubusercontent.com/federated-happenings/plugins/main/";
const { format, plugins } = JSON.parse(readFileSync("index.json", "utf8"));
const problems = [];
const names = new Set();
const used = new Set();
if (format !== 1) problems.push("format has to be 1");
for (const p of plugins) {
  const say = (text) => problems.push(`${p.name} ${p.version}: ${text}`);
  if (names.has(p.name)) say("listed twice");
  names.add(p.name);
  if (!p.source?.startsWith("https://")) say("source is missing");
  if (p.url !== `${BASE}files/${p.name}-${p.version}.wasm`) say("url does not fit name and version");
  const path = String(p.url).slice(BASE.length);
  if (!existsSync(path)) {
    say(`${path} is missing`);
    continue;
  }
  used.add(path);
  const file = readFileSync(path);
  if (file.length > 2 * 1024 * 1024) say("larger than 2 MB");
  if (createHash("sha256").update(file).digest("hex") !== p.sha256) say("sha256 does not fit the file");
  const module = new WebAssembly.Module(file);
  const imports = WebAssembly.Module.imports(module);
  if (imports.length) say(`has imports: ${imports.map((i) => `${i.module}.${i.name}`)}`);
  const exports = new Set(WebAssembly.Module.exports(module).map((e) => e.name));
  for (const e of ["memory", "alloc", "run"]) if (!exports.has(e)) say(`does not export ${e}`);
  const [section] = WebAssembly.Module.customSections(module, "happenings");
  if (!section) {
    say("has no manifest");
    continue;
  }
  const manifest = new TextDecoder().decode(section);
  const value = (key) => manifest.match(new RegExp(`^${key}\\s*=\\s*"(.*)"`, "m"))?.[1];
  for (const key of ["name", "title", "description", "version", "source"]) {
    if (value(key) !== p[key]) say(`${key} differs from the manifest: ${value(key)}`);
  }
  const reads = manifest.match(/^fields\s*=\s*\[(.*?)\]/ms)?.[1].match(/"[^"]+"/g)?.map((f) => f.slice(1, -1)) ?? [];
  if (reads.sort().join() !== [...(p.reads ?? [])].sort().join()) say(`reads differs from the manifest: ${reads}`);
  const model = /^\[model\]/m.test(manifest);
  if (model !== (p.model ?? false)) say(`model has to be ${model}`);
}
for (const f of readdirSync("files")) if (!used.has(`files/${f}`)) problems.push(`files/${f} is not listed`);
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
console.log(`${plugins.length} plugins, all fine`);
