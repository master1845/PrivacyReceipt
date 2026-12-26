import { finalizeObservation } from "./finalize-observation.mjs";

const idPattern = /^[a-f0-9]{32}$/;
const reject = (code) => Object.freeze({ kind: "rejected", code });
const decode = (bytes) => new TextDecoder().decode(bytes);

export function createReceiptCommands(repository) {
  let current;
  let deletion;
  let deleting = false;
  let reviewed;
  let selectionRevision = 0;
  let importTicket;

  function clearSelection() {
    selectionRevision++;
    reviewed = deletion = undefined;
  }

  function terminal(run, observation) {
    if (!current || current.session !== run) {
      const value = finalizeObservation(observation, run);
      current = value.kind === "serialized"
        ? { session: run, bytes: value.bytes, json: decode(value.bytes), controlled: observation.mode === "controlled" }
        : { session: run, code: value.code };
    }
    return current.code ? reject(current.code) : { kind: "receipt-ready", comparisonEligible: false };
  }

  function discard() {
    current = undefined;
  }

  function handle(message, session) {
    switch (message.type) {
      case "current-receipt": {
        if (message.session !== session || !current || current.session !== session || !current.bytes) {
          return reject("RECEIPT_UNAVAILABLE");
        }
        if (!deleting && !deletion) current.ticket ??= globalThis.crypto.randomUUID();
        return {
          kind: "current-receipt", json: current.json, operation: current.ticket, saved: current.saved === true, comparisonEligible: false,
        };
      }
      case "save": {
        if (deleting || deletion) return reject("BUSY");
        if (!current?.ticket || message.session !== session || current.session !== session ||
            message.operation !== current.ticket) return reject("STALE_COMMAND");
        const selected = current;
        selected.ticket = undefined;
        const prepared = repository.prepareSave(selected.bytes, false, selected.controlled === true);
        return prepared.kind === "prepared" ? repository.save(prepared.command).then((result) => {
          if (result.kind === "saved" || result.kind === "duplicate") selected.saved = true;
          return result;
        }) : prepared;
      }
      case "import-ticket":
        if (deleting || deletion) return reject("BUSY");
        importTicket = globalThis.crypto.randomUUID();
        return { kind: "import-ticket", operation: importTicket };
      case "save-import": {
        if (deleting || deletion || !importTicket || message.operation !== importTicket) return reject("STALE_COMMAND");
        importTicket = undefined;
        if (typeof message.json !== "string" || message.json.length > 65536) return reject("INVALID_RECEIPT");
        const prepared = repository.prepareSave(new TextEncoder().encode(message.json), true);
        return prepared.kind === "prepared" ? repository.save(prepared.command) : prepared;
      }
      case "clear-selection":
        clearSelection();
        return { kind: "cleared" };
      case "list-saved": return repository.list();
      case "refresh-saved":
        if (deleting) return reject("BUSY");
        clearSelection();
        importTicket = undefined;
        if (current) current.ticket = undefined;
        return repository.refresh();
      case "read-saved": {
        clearSelection();
        const revision = selectionRevision;
        return repository.read(message.id).then((record) => {
          if (revision !== selectionRevision) return reject("STALE_COMMAND");
          if (record.kind !== "record") return record;
          reviewed = record.id;
          return { kind: "record", id: record.id, imported: record.imported,
            json: decode(record.copyBytes()), comparisonEligible: false };
        });
      }
      case "prepare-delete": {
        if (deleting) return reject("BUSY");
        if (typeof message.id !== "string" || !idPattern.test(message.id)) return reject("INVALID_ID");
        if (reviewed !== message.id) return reject("RECORD_REVIEW_REQUIRED");
        deletion = undefined;
        const revision = ++selectionRevision;
        return repository.read(message.id).then((record) => {
          if (revision !== selectionRevision) return reject("STALE_COMMAND");
          if (record.kind !== "record") {
            clearSelection();
            return record;
          }
          deletion = { id: record.id, operation: globalThis.crypto.randomUUID() };
          return { kind: "delete-review", ...deletion, json: decode(record.copyBytes()) };
        });
      }
      case "cancel-delete":
      case "delete": {
        if (!deletion || message.id !== deletion.id || message.operation !== deletion.operation) {
          return reject("STALE_COMMAND");
        }
        if (message.type === "cancel-delete") {
          deletion = undefined;
          return { kind: "cancelled" };
        }
        if (message.confirmed !== true) return reject("CONFIRMATION_REQUIRED");
        clearSelection();
        importTicket = undefined;
        if (current) current.ticket = undefined;
        const prepared = repository.prepareDelete(message.id, true);
        if (prepared.kind !== "prepared") return prepared;
        deleting = true;
        return repository.delete(prepared.command).finally(() => { deleting = false; });
      }
      default: return undefined;
    }
  }

  return Object.freeze({ terminal, handle, discard });
}
