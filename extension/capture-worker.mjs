import { createChromeCaptureAdapter } from "./core/chrome-capture-adapter.mjs";
import { createIndexedReceiptStorage } from "./core/receipt-indexeddb.mjs";
import { createReceiptRepository } from "./core/receipt-repository.mjs";
import { createReceiptCommands } from "./core/receipt-commands.mjs";

const repository = createReceiptRepository(createIndexedReceiptStorage(indexedDB), {
  allocateId: () => globalThis.crypto.randomUUID().replaceAll("-", ""),
});
createChromeCaptureAdapter(chrome, globalThis, createReceiptCommands(repository));
