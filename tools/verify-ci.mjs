import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { sep } from "node:path";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trimEnd();
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
assert.equal(process.version, "v22.23.4");

// The v0.1.0 tree pins all extension paths, modes and blob IDs even in a shallow clone.
assert.equal(git("rev-parse", "HEAD:extension"), "77c52770bca3b0dea8778d3eeb2a815d044e7723");
assert.equal(git("rev-parse", "HEAD:.gitattributes"), "0d8825e8f8454d6a5f1c6fc5df55716c48819816");
assert.equal(git("rev-parse", "HEAD:LICENSE"), "7fb74d39c00e277122a26981ba0b4af0be1bb660");
git("diff", "--exit-code", "HEAD", "--", ".gitattributes", "LICENSE", "extension");

// Session 128 fingerprint uses raw checkout bytes, including the vendor attributes
// and excluding the root MIT license. Check that license separately.
assert.equal(sha256(readFileSync("LICENSE")), "cd0674f89935582a397ab6e0567dea3546b0ad1fb2032bc0769695585693ee57");
const paths = readdirSync("extension", { recursive: true, withFileTypes: true })
  .filter(entry => !entry.isDirectory())
  .map(entry => {
    assert(entry.isFile(), "Unexpected non-file in extension");
    return [...entry.parentPath.split(sep).slice(1), entry.name].join("/");
  }).sort();
assert.equal(paths.length, 36);
const inventory = paths.map(path => ({ path, sha256: sha256(readFileSync("extension/" + path)) }));
assert.equal(sha256(JSON.stringify(inventory)), "e0d5ef14480428e67738659111a659e86299c90fa67c18a3675bbf421ff66f71");

const manifest = JSON.parse(readFileSync("extension/manifest.json", "utf8"));
assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.version, "0.1.0");
assert.equal(manifest.minimum_chrome_version, "123");
for (const entry of [manifest.action.default_popup, manifest.background.service_worker]) {
  assert(paths.includes(entry), "Missing manifest entry point");
}

// The inventory also pins both license texts and the complete source access notice.
const notice = readFileSync("extension/core/vendor/NOTICE.md", "utf8");
for (const reference of ["LICENSE.tldts", "LICENSE.psl", "597457f250c01dbc8781b73a5802402139433b28",
  "52389f110536e0a394bb64e93ed532183506f2da/public_suffix_list.dat"]) {
  assert(notice.includes(reference), "Missing vendor reference: " + reference);
}

const scripts = git("ls-files", "-z", "--", "*.js", "*.mjs", "*.cjs").split("\0").filter(Boolean);
assert(scripts.length > 0);
for (const file of scripts) execFileSync(process.execPath, ["--check", "--", file], { stdio: "inherit" });
console.log(`Verified ${paths.length} production files, licensing and ${scripts.length} tracked scripts.`);
