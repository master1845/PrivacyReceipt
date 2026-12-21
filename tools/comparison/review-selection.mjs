import { canonicalReceipt, readLocalReceipt } from "../../extension/core/popup-receipt.mjs";
import { reviewReportedFixtureComparison } from "./reported-fixture-comparison.mjs";

const empty = Object.freeze({ kind: "empty" });
const rejected = (code) => Object.freeze({ kind: "rejected", code });

function selection(result) {
  if (result.kind !== "receipt") return { view: rejected(result.code) };
  return {
    bytes: result.bytes,
    view: Object.freeze({ kind: "receipt", receipt: result.receipt }),
  };
}

/** Both file reads and confirmation are scoped to the current in-memory selection. */
export function createReviewSelection(render) {
  let slots = [{ view: empty }, { view: empty }];
  let synthetic = false;
  let attempt;
  let pending;
  let outcome;

  function publish() {
    render({
      slots: slots.map(({ view }) => view), synthetic, outcome, busy: !!attempt,
      confirmation: pending?.display,
    });
  }

  function invalidate() {
    const previous = pending;
    attempt = pending = outcome = undefined;
    previous?.resolve(false);
  }

  function clear() {
    invalidate();
    synthetic = false;
    slots = [{ view: empty }, { view: empty }];
    publish();
  }

  async function choose(index, file) {
    if (!file || (index !== 0 && index !== 1)) return;
    invalidate();
    if (synthetic) {
      synthetic = false;
      slots = [{ view: empty }, { view: empty }];
    }
    const reading = { view: Object.freeze({ kind: "reading" }) };
    slots[index] = reading;
    publish();
    let loaded;
    try {
      loaded = selection(await readLocalReceipt(file));
    } catch {
      loaded = { view: rejected("READ_FAILED") };
    }
    if (slots[index] !== reading) return rejected("STALE_SELECTION");
    slots[index] = loaded;
    publish();
    return loaded.view;
  }

  function examples(left, right) {
    invalidate();
    synthetic = true;
    slots = [left, right].map((bytes) => selection(canonicalReceipt(bytes)));
    publish();
  }

  async function review() {
    if (attempt || slots.some(({ view }) => view.kind !== "receipt")) return rejected("SELECTION_REQUIRED");
    const selected = Symbol();
    const [left, right] = slots;
    attempt = selected;
    outcome = undefined;
    publish();

    const result = await reviewReportedFixtureComparison(left.bytes, right.bytes, (request) => {
      if (attempt !== selected) return false;
      return new Promise((resolve) => {
        pending = { resolve, display: Object.freeze({ token: selected, request }) };
        publish();
      });
    });
    if (attempt !== selected || left !== slots[0] || right !== slots[1]) return rejected("STALE_SELECTION");

    attempt = pending = undefined;
    outcome = result;
    publish();
    return result;
  }

  function confirm(token, decision) {
    if (!pending || pending.display.token !== token || attempt !== token) return false;
    const { resolve } = pending;
    pending = undefined;
    publish();
    resolve(decision === true);
    return true;
  }

  publish();
  return Object.freeze({ choose, examples, review, confirm, clear });
}
