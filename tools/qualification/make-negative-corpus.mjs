import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { negativeCorpus } from "./negative-corpus.mjs";

const args = process.argv.slice(2);
if (args.length !== 1) {
  process.stderr.write("Supply a new output directory.\n");
  process.exitCode = 1;
} else {
  try {
    const source = new URL("../../evidence/session-100-review/artifacts/", import.meta.url);
    const [a, b] = await Promise.all(["A-accept.json", "B-reject.json"].map(n => readFile(new URL(n, source))));
    const corpus = negativeCorpus(a, b);
    const destination = resolve(args[0]);
    await mkdir(destination); // Refuse existing directories and all overwrites.
    for (const [name, bytes] of Object.entries(corpus)) await writeFile(join(destination, name), bytes, { flag: "wx" });
    process.stdout.write("Synthetic qualification copies created.\n");
  } catch {
    process.stderr.write("Could not create the new synthetic corpus directory.\n");
    process.exitCode = 1;
  }
}
