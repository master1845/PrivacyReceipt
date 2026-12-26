// Read-only candidate authentication. Run from the workspace root.
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const base = new URL("../../evidence/session-104-b-review/", import.meta.url);
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
async function tree(dir, prefix = "") {
  const rows = [];
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    const path = prefix + ent.name;
    if (ent.isDirectory()) rows.push(...await tree(new URL(ent.name + "/", dir), path + "/"));
    else if (ent.isFile()) rows.push({ path, sha256: hash(await readFile(new URL(ent.name, dir))) });
    else throw Error("Unexpected candidate entry.");
  }
  return rows;
}
try {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  if (git("branch", "--show-current") !== "stage/03-build" ||
      git("rev-parse", "HEAD") !== "756ec054cbda3dd5cc553b9970ca341582f3a9fb" ||
      git("diff", "--cached", "--name-only")) throw Error();
  const inventory = JSON.parse(await readFile(new URL("CANDIDATE-INVENTORY.json", base), "utf8"));
  for (const [key, folder] of [["production", "production-snapshot"], ["privacy", "p01-candidate"],
    ["worker", "worker-candidate"], ["calibration", "p01-calibration"]]) {
    const actual = await tree(new URL(folder + "/", base));
    const expected = inventory[key];
    if (actual.length !== expected.files.length ||
        expected.files.some(r => !actual.some(a => a.path === r.path && a.sha256 === r.sha256)) ||
        hash(JSON.stringify(expected.files)) !== expected.treeSha256) throw Error();
  }
  const prod = await tree(new URL("../../extension/", import.meta.url));
  if (prod.length !== inventory.production.files.length ||
      inventory.production.files.some(r => !prod.some(a => a.path === r.path && a.sha256 === r.sha256))) throw Error();
  process.stdout.write("Candidate files, branch, HEAD and index verified.\n");
} catch {
  process.stderr.write("Candidate authentication failed.\n");
  process.exitCode = 1;
}
