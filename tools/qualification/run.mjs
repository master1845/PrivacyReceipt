import { createInterface } from "node:readline";
import { startQualificationService } from "./fixture-service.mjs";
import { phases } from "./fixture-model.mjs";

const args = process.argv.slice(2);
if (args.length && !(args.length === 1 && args[0] === "--controlled-failure")) {
  process.stderr.write("Usage: node tools/qualification/run.mjs [--controlled-failure]\n");
  process.exitCode = 1;
} else {
  let service;
  try { service = await startQualificationService({ controlledFailure: args.length === 1 }); }
  catch {
    process.stderr.write("Qualification fixture could not bind to loopback port 80.\n");
    process.exitCode = 1;
  }
  if (service) {
    const input = createInterface({ input: process.stdin, terminal: false });
    process.stdout.write("Qualification fixture on 127.0.0.1:80. Commands: phase NAME, snapshot, release, quit.\n");
    if (!args.length) process.stdout.write("Phases: " + Object.keys(phases)
      .filter(x => x !== "controlled-failure").join(", ") + "\n");
    const snapshot = () => process.stdout.write(JSON.stringify(service.snapshot()) + "\n");
    let stopping = false;
    async function stop() {
      if (stopping) return;
      stopping = true;
      input.close();
      try { await service.close(); }
      catch { process.stderr.write("Fixture shutdown failed.\n"); process.exitCode = 1; }
    }
    input.on("line", line => {
      const command = line.trim();
      if (command === "snapshot") snapshot();
      else if (command === "release") process.stdout.write(service.release() ? "Released.\n" : "No held response.\n");
      else if (command === "quit") void stop();
      else if (command.startsWith("phase ") && service.begin(command.slice(6))) {
        process.stdout.write("Phase armed.\n");
      } else process.stdout.write("Command unavailable.\n");
    });
    input.on("close", () => void stop());
    for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => void stop());
  }
}
