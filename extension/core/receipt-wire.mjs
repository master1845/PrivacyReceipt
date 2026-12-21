import { ReceiptRejection } from "./bounded-receipt-json.mjs";
import { inspectReceiptDomains } from "./receipt-domain-validator.mjs";

const MAX_HOSTS = 16;
const MAX_ROWS = 128;
const MAX_STRING_CHARACTERS = 253;

const hostFields = { scheme: scalar, host: scalar };
const rowFields = { domain: scalar, party: scalar, rule: scalar, count: scalar };
const confirmationFields = {
  freshNormalUnusedSignedOut: scalar,
  sameDeviceLocale: scalar,
  sameCookieCacheSettings: scalar,
  sameEnabledExtensions: scalar,
  sameNetwork: scalar,
  sameStartingPage: scalar,
  interaction: scalar,
};
const controlFields = {
  fixture: scalar,
  revision: scalar,
  protocol: scalar,
  chrome: scalar,
  extension: scalar,
  versionSource: scalar,
  choice: scalar,
  startBeforeNavigation: scalar,
  readiness: scalar,
  marker: scalar,
  readyToChoice: interval,
  navToChoice: interval,
  choiceToStop: interval,
  confirm: (value) => record(value, confirmationFields),
};
const scopeFields = {
  hosts: (value) => list(value, MAX_HOSTS, (host) => record(host, hostFields), compareHosts),
  coverage: scalar,
};
const receiptFields = {
  v: scalar,
  run: scalar,
  mode: scalar,
  status: scalar,
  reason: scalar,
  site: scalar,
  domainRev: scalar,
  scope: (value) => record(value, scopeFields),
  control: (value) => value === null ? null : record(value, controlFields),
  phases,
  total: scalar,
};

const versionTwoFields = { v: scalar, policy: scalar, ...receiptFields };

/**
 * Serialize an exact versioned candidate from trusted in-process code. Records must be
 * ordinary same-realm objects (or null-prototype records) with own enumerable data
 * fields, and arrays must be ordinary dense same-realm arrays. External objects
 * and proxies are unsupported. Use the bounded parser for external receipt bytes.
 * Success returns a new Uint8Array checked by both validators, with no eligibility.
 */
export function serializeReceipt(candidate) {
  try {
    if (candidate === null || typeof candidate !== "object") reject();
    const version = ownData(candidate, "v");
    const wire = record(candidate, version === 2 ? versionTwoFields : receiptFields);
    const bytes = new TextEncoder().encode(JSON.stringify(wire));
    // Domain inspection starts by passing these same bytes to the bounded parser.
    const checked = inspectReceiptDomains(bytes);
    if (checked.kind !== "domain-validated") return rejection(checked.code);
    return Object.freeze({
      kind: "serialized", importEligible: false, comparisonEligible: false, bytes,
    });
  } catch (error) {
    if (!(error instanceof ReceiptRejection)) throw error;
    return rejection(error.code);
  }
}

function rejection(code) {
  return Object.freeze({ kind: "rejected", importEligible: false, comparisonEligible: false, code });
}

function reject() {
  throw new ReceiptRejection("INVALID_FIELDS");
}

function ownData(source, key) {
  const descriptor = Object.getOwnPropertyDescriptor(source, key);
  if (!descriptor?.enumerable || !Object.hasOwn(descriptor, "value")) reject();
  return descriptor.value;
}

function record(source, fields) {
  if (source === null || typeof source !== "object" || Array.isArray(source)) reject();
  const prototype = Object.getPrototypeOf(source);
  if (prototype !== null && prototype !== Object.prototype) reject();

  const entries = Object.entries(fields);
  // Inspect names, then read only allowlisted data descriptors. Values of extra
  // fields are never visited, even when they refer to a large graph.
  if (Reflect.ownKeys(source).length !== entries.length) reject();
  const output = Object.create(null);
  for (const [key, project] of entries) output[key] = project(ownData(source, key));
  return output;
}

function list(source, limit, project, compare) {
  if (!Array.isArray(source) || Object.getPrototypeOf(source) !== Array.prototype) reject();
  const { value: length } = Object.getOwnPropertyDescriptor(source, "length");
  if (length > limit || Reflect.ownKeys(source).length !== length + 1) reject();

  // Retain the array's JSON representation without inheriting serialization hooks.
  const output = Object.setPrototypeOf([], null);
  for (let index = 0; index < length; index++) output[index] = project(ownData(source, index));
  if (compare) Array.prototype.sort.call(output, compare);
  return output;
}

function scalar(value) {
  if (value === null || typeof value === "boolean" || Number.isSafeInteger(value)) return value;
  if (typeof value === "string" && value.length <= MAX_STRING_CHARACTERS) return value;
  reject();
}

function interval(value) {
  return value === null ? null : list(value, 2, scalar);
}

function phases(value) {
  if (value === null || typeof value !== "object") reject();
  let remaining = MAX_ROWS;
  const phaseFields = {
    total: scalar,
    rows(source) {
      const rows = list(source, remaining, (row) => record(row, rowFields), compareRows);
      remaining -= rows.length;
      return rows;
    },
  };
  const phase = (source) => source === null ? null : record(source, phaseFields);
  const fields = Object.hasOwn(value, "observation") ? { observation: phase } : { baseline: phase, post: phase };
  return record(value, fields);
}

function compareAscii(left, right) {
  if (left === right) return 0;
  if (left === null) return -1;
  if (right === null) return 1;
  // The validators require ASCII for these fields. Guard malformed scalar types
  // before sorting so no coercion can give them an ordering.
  if (typeof left !== "string" || typeof right !== "string") reject();
  return left < right ? -1 : 1;
}

function compareHosts(left, right) {
  return compareAscii(left.scheme, right.scheme) || compareAscii(left.host, right.host);
}

function compareRows(left, right) {
  return compareAscii(left.domain, right.domain) || compareAscii(left.party, right.party) ||
    compareAscii(left.rule, right.rule);
}
