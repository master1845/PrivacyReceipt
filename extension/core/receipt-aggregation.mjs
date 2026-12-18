import { ReceiptRejection } from "./bounded-receipt-json.mjs";
import { consentFixture, normalizeHostname } from "./domain-policy.mjs";
import { classifyObservation, resolveRegistrableDomain } from "./psl-domain-policy.mjs";
import { MAX_ATTEMPTS, MAX_HOSTS, MAX_ROWS } from "./receipt-parser.mjs";

const inputFields = ["mode", "site", "scope", "control", "availability", "events"];
const scopeFields = ["hosts", "coverage"];
const hostFields = ["scheme", "host"];
const controlFields = ["fixture", "revision", "protocol"];
const eventFields = ["phase", "scheme", "host"];

// This context applies only to synthetic inputs with the exact fixture tuple.
const syntheticFixtureContext = Object.freeze({
  mode: "controlled", fixture: consentFixture.id, revision: consentFixture.revision,
  protocol: consentFixture.protocol, fixtureScopeVerified: true,
});

/**
 * Count one attempt per already-admitted synthetic { phase, scheme, host } record.
 * Supply a v1 site and scope, fixture identity (null for standalone), and explicit
 * boolean availability for each mode-specific phase. Scope checks assert internal
 * consistency. This API has no browser admission, timing, or terminal status.
 * Inputs are trusted same-realm data records and dense arrays. External objects
 * and proxies are outside the contract. Failure returns no partial aggregate.
 */
export function aggregateReceiptAttempts(input) {
  try {
    const { mode, site, scope, control, availability, events } = record(input, inputFields);
    if (mode !== "standalone" && mode !== "controlled") reject();
    if (site !== null && resolveRegistrableDomain(hostname(site)) !== site) reject("UNSAFE_INPUT");

    const phases = readAvailability(mode, availability);
    const scopedHosts = readScope(mode, site, scope, control);
    const total = arrayLength(events, MAX_ATTEMPTS);
    let rowCount = 0;
    for (let index = 0; index < total; index++) {
      const { phase, scheme, host } = record(ownData(events, index), eventFields);
      if (typeof phase !== "string" || phase.length > "observation".length) reject();
      const aggregate = phases.get(phase);
      if (!aggregate) reject("INVALID_INVARIANT");
      const classified = scopedHosts.get(hostKey(scheme, host));
      if (!classified) reject("INVALID_INVARIANT");

      const { domain, party, rule } = classified;
      // Canonical domains and fixed enums contain no colon or empty string.
      const key = [domain, party, rule].join(":");
      const row = aggregate.rows.get(key);
      if (row) {
        row.count++;
      } else {
        if (rowCount === MAX_ROWS) reject();
        aggregate.rows.set(key, { domain, party, rule, count: 1 });
        rowCount++;
      }
      // The dense input length is capped at 10,000. Every counter is bounded by it.
      aggregate.total++;
    }

    const result = {};
    for (const [name, phase] of phases) {
      result[name] = phase === null ? null : Object.freeze({
        total: phase.total,
        rows: Object.freeze([...phase.rows.values()].sort(compareRows).map(Object.freeze)),
      });
    }
    return Object.freeze({ kind: "aggregated", phases: Object.freeze(result), total });
  } catch (error) {
    if (!(error instanceof ReceiptRejection)) throw error;
    return Object.freeze({ kind: "rejected", code: error.code });
  }
}

function readAvailability(mode, source) {
  const names = mode === "standalone" ? ["observation"] : ["baseline", "post"];
  const availability = record(source, names);
  const phases = new Map();
  let anyAvailable = false;
  for (const name of names) {
    const available = availability[name];
    if (typeof available !== "boolean") reject();
    phases.set(name, available ? { total: 0, rows: new Map() } : null);
    anyAvailable ||= available;
  }
  if (!anyAvailable) reject("INVALID_INVARIANT");
  return phases;
}

function readScope(mode, site, source, control) {
  const { hosts, coverage } = record(source, scopeFields);
  const controlled = mode === "controlled";
  if (coverage !== (controlled ? "fixture" : "limited")) reject("INVALID_INVARIANT");
  if (controlled) {
    const { fixture, revision, protocol } = record(control, controlFields);
    if (fixture !== consentFixture.id || revision !== consentFixture.revision ||
        protocol !== consentFixture.protocol) reject("UNSUPPORTED_VERSION");
    if (site !== null && site !== consentFixture.site) reject("INVALID_INVARIANT");
  } else if (control !== null) {
    reject("INVALID_INVARIANT");
  }

  const count = arrayLength(hosts, MAX_HOSTS);
  if (count === 0) reject();
  const scopedHosts = new Map();
  for (let index = 0; index < count; index++) {
    const { scheme, host } = record(ownData(hosts, index), hostFields);
    const key = hostKey(scheme, host);
    if (scopedHosts.has(key)) reject("INVALID_INVARIANT");
    if (controlled && (scheme !== consentFixture.scopeScheme || !consentFixture.hosts.includes(host))) {
      reject("INVALID_INVARIANT");
    }
    scopedHosts.set(key, host);
  }

  // Unique approved entries and full cardinality establish exact synthetic scope.
  const fixtureContext = controlled && site === consentFixture.site && count === consentFixture.hosts.length
    ? syntheticFixtureContext : undefined;
  for (const [key, host] of scopedHosts) {
    scopedHosts.set(key, classifyObservation(site, host, fixtureContext));
  }
  return scopedHosts;
}

function hostKey(scheme, host) {
  if (scheme !== "http" && scheme !== "https") reject();
  return `${scheme}:${hostname(host)}`;
}

function hostname(value) {
  if (typeof value !== "string" || value.length === 0 || value.length > 253 ||
      normalizeHostname(value) !== value) reject("UNSAFE_INPUT");
  return value;
}

function compareAscii(left, right) {
  const a = left ?? "";
  const b = right ?? "";
  return a === b ? 0 : a < b ? -1 : 1;
}

function compareRows(left, right) {
  return compareAscii(left.domain, right.domain) || compareAscii(left.party, right.party) ||
    compareAscii(left.rule, right.rule);
}

function reject(code = "INVALID_FIELDS") {
  throw new ReceiptRejection(code);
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
  if (Reflect.ownKeys(source).length !== fields.length) reject();
  const values = Object.create(null);
  for (const field of fields) values[field] = ownData(source, field);
  return values;
}

function arrayLength(source, limit) {
  if (!Array.isArray(source) || Object.getPrototypeOf(source) !== Array.prototype) reject();
  const { value: length } = Object.getOwnPropertyDescriptor(source, "length");
  if (length > limit || Reflect.ownKeys(source).length !== length + 1) reject();
  return length;
}
