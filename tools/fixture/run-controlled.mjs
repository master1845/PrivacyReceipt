import { startFixtureService } from "./fixture-service.mjs";

// Explicit operator invocation only. The browser uses the default HTTP port.
const service = await startFixtureService(80, { controlled: true });
process.stdout.write("PrivacyReceipt controlled fixture listening on loopback port 80. Press Ctrl+C to stop.\n");
let stopping = false;
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, async () => {
  if (stopping) return;
  stopping = true;
  await service.close();
  process.exitCode = 0;
});
