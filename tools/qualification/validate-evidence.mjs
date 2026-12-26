// Local operator evidence only. Never prints input values.
import { readFile, stat } from "node:fs/promises";
import { validateWorkerEvidence, syntheticWorkerEvidence } from "./worker-evidence.mjs";
import { functionalKinds, validateFunctionalEvidence, syntheticFunctionalEvidence } from "./functional-evidence.mjs";
const [action, kind, path] = process.argv.slice(2);
const worker = ["W01", "W02"].includes(kind), functional = functionalKinds.includes(kind);
if ((!worker && !functional) || !["template", "check"].includes(action) ||
    action === "check" && !path || action === "template" && path) {
  process.stderr.write("Usage: node tools/qualification/validate-evidence.mjs template|check KIND [FILE]\n");
  process.exitCode = 2;
} else if (action === "template") {
  const value = worker ? syntheticWorkerEvidence(kind) : syntheticFunctionalEvidence(kind);
  for (const k of Object.keys(value)) if (typeof value[k] === "boolean") value[k] = false;
  if (worker) value.observerInterference = true;
  for (const event of value.events) {
    event.state = "none"; event.count = 0;
    if (worker) event.generation = 0;
    else event.fixture = null;
  }
  process.stdout.write(JSON.stringify(value, null, 2) + "\n");
} else {
  try {
    const info = await stat(path);
    if (!info.isFile() || info.size > 32768) throw Error();
    const bytes = await readFile(path);
    if (bytes.length > 32768) throw Error();
    const input = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    const result = worker ? validateWorkerEvidence(kind, input) : validateFunctionalEvidence(kind, input);
    process.stdout.write(JSON.stringify(result) + "\n");
    if (result.verdict !== "logic-pass") process.exitCode = 1;
  } catch {
    process.stdout.write('{"verdict":"inconclusive"}\n');
    process.exitCode = 1;
  }
}
