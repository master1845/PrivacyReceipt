import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const entry = new URL("review-page.mjs", import.meta.url);
const key = (url) => {
  const path = relative(root, fileURLToPath(url)).split(sep).join("/");
  if (!/^(?:extension\/core|tools\/comparison)\/(?:[\w.-]+\/)*[\w.-]+\.mjs$/.test(path) ||
      path.split("/").includes("..")) throw new Error("Unsupported offline module path");
  return "review/" + path;
};
const read = (url) => readFileSync(url, "utf8").replace(/\r\n/g, "\n");
const encoded = (text) => Buffer.from(text).toString("base64");
const digest = (text) => "'sha256-" + createHash("sha256").update(text).digest("base64") + "'";

export function buildReviewPage() {
  const imports = Object.create(null);

  function embed(url) {
    const name = key(url);
    if (Object.hasOwn(imports, name)) return name;
    imports[name] = null;
    const source = read(url).replace(/^(import [^\n"']*?)(["'])([^"']+)\2;$/gm,
      (_line, clause, _quote, path) => {
        if (!path.startsWith("./") && !path.startsWith("../")) throw new Error("Nonlocal offline module");
        return clause + JSON.stringify(embed(new URL(path, url))) + ";";
      });
    imports[name] = "data:text/javascript;base64," + encoded(source);
    return name;
  }

  const main = embed(entry);
  const exampleFiles = ["accept", "reject"].map((choice) => readFileSync(
    new URL("../../tests/fixtures/controlled-v2/" + choice + ".json", import.meta.url)).toString("base64"));
  const map = JSON.stringify({ imports });
  const boot = "import { mountReviewPage } from " + JSON.stringify(main) + ";\n" +
    "mountReviewPage(document, " + JSON.stringify(exampleFiles) +
    ".map((data) => Uint8Array.from(atob(data), (char) => char.charCodeAt(0))));";
  const styles = read(new URL("review.css", import.meta.url));
  const policy = [
    "default-src 'none'",
    "script-src " + digest(map) + " " + digest(boot) + " data:",
    "style-src " + digest(styles),
    "connect-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");

  return read(new URL("review-template.html", import.meta.url))
    .replace("<!-- REVIEW_POLICY -->", '<meta http-equiv="Content-Security-Policy" content="' + policy + '">')
    .replace("<!-- REVIEW_STYLES -->", "<style>" + styles + "</style>")
    .replace("<!-- REVIEW_MODULE_MAP -->", '<script type="importmap">' + map + "</script>")
    .replace("<!-- REVIEW_ENTRY -->", '<script type="module">' + boot + "</script>");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.length !== 3) throw new Error("Provide a new output HTML path");
  writeFileSync(process.argv[2], buildReviewPage(), { flag: "wx" });
}
