import { readReceiptJson, ReceiptRejection } from "./bounded-receipt-json.mjs";
import { consentFixture, normalizeHostname, partyForDomains } from "./domain-policy.mjs";

export const MAX_ATTEMPTS = 10_000;
export const MAX_ROWS = 128;
export const MAX_HOSTS = 16;
export const OBSERVATION_POLICY = "observational-start-v1";
export const CONTROLLED_OBSERVATION_POLICY = "observational-start-controlled-v1";
export const CHOICE_WINDOW_MS = 10_000;
export const TIMING_TOLERANCE_MS = 1_000;
const receiptFields = [
  "v", "run", "mode", "status", "reason", "site", "domainRev",
  "scope", "control", "phases", "total",
];
const controlFields = [
  "fixture", "revision", "protocol", "chrome", "extension", "versionSource",
  "choice", "startBeforeNavigation", "readiness", "marker", "readyToChoice",
  "navToChoice", "choiceToStop", "confirm",
];
const confirmationFields = [
  "freshNormalUnusedSignedOut", "sameDeviceLocale", "sameCookieCacheSettings",
  "sameEnabledExtensions", "sameNetwork", "sameStartingPage", "interaction",
];
const reasons = [
  null, "continuity", "permission", "tab-ended", "navigation", "attribution",
  "early-stop", "missing-marker", "capacity", "finalization",
];
const markerStates = ["observed", "unavailable", "ambiguous"];

const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const revisionIdentifier = /^[A-Za-z0-9][A-Za-z0-9._-]*$/u;
const reportedVersion = /^[0-9]+(?:\.[0-9]+){0,3}$/u;

/**
 * Inspect a versioned receipt from a non-shared Uint8Array. The only successful outcome is a
 * frozen candidate awaiting domain validation. This API has no import verdict.
 */
export function inspectReceiptBytes(bytes) {
  try {
    const candidate = readStructure(readReceiptJson(bytes));
    return Object.freeze({ kind: "domain-validation-required", importEligible: false, candidate });
  } catch (error) {
    if (!(error instanceof ReceiptRejection)) throw error;
    return Object.freeze({ kind: "rejected", importEligible: false, code: error.code });
  }
}

function reject(code = "INVALID_FIELDS") {
  throw new ReceiptRejection(code);
}

function invariant(condition) {
  if (!condition) reject("INVALID_INVARIANT");
}

function object(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) reject();
}

function exactFields(value, fields) {
  object(value);
  if (Object.keys(value).length !== fields.length ||
      !fields.every((field) => Object.hasOwn(value, field))) reject();
}

function oneOf(value, choices) {
  if (!choices.includes(value)) reject();
  return value;
}

function boundedInteger(value, minimum, maximum) {
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) reject();
  return value;
}

function safeText(value, maximum, pattern) {
  if (typeof value !== "string" || value.length === 0 || value.length > maximum) reject();
  if (!pattern.test(value)) reject("UNSAFE_INPUT");
  return value;
}

function nullableBoolean(value) {
  return oneOf(value, [null, true, false]);
}

function dnsName(value) {
  if (typeof value !== "string" || value.length === 0 || value.length > 253) reject();
  if (normalizeHostname(value) !== value) reject("UNSAFE_INPUT");
  return value;
}

function nullableDomain(value) {
  if (value === null) return null;
  const domain = dnsName(value);
  if (!domain.includes(".")) reject("UNSAFE_INPUT");
  return domain;
}

function readScope(value) {
  exactFields(value, ["hosts", "coverage"]);
  if (!Array.isArray(value.hosts) || value.hosts.length === 0 ||
      value.hosts.length > MAX_HOSTS) reject();

  const hosts = [];
  for (const entry of value.hosts) {
    exactFields(entry, ["scheme", "host"]);
    const scheme = oneOf(entry.scheme, ["http", "https"]);
    const host = dnsName(entry.host);
    const previous = hosts.at(-1);
    if (previous) {
      invariant(previous.scheme < scheme || (previous.scheme === scheme && previous.host < host));
    }
    hosts.push(Object.freeze({ scheme, host }));
  }
  const coverage = oneOf(value.coverage, ["limited", "fixture"]);
  return Object.freeze({ hosts: Object.freeze(hosts), coverage });
}

function readInterval(value) {
  if (value === null) return null;
  if (!Array.isArray(value) || value.length !== 2) reject();
  const low = boundedInteger(value[0], 0, 300_000);
  const high = boundedInteger(value[1], 0, 300_000);
  invariant(low <= high);
  return Object.freeze([low, high]);
}

function readConfirm(value) {
  exactFields(value, confirmationFields);
  return Object.freeze({
    freshNormalUnusedSignedOut: nullableBoolean(value.freshNormalUnusedSignedOut),
    sameDeviceLocale: nullableBoolean(value.sameDeviceLocale),
    sameCookieCacheSettings: nullableBoolean(value.sameCookieCacheSettings),
    sameEnabledExtensions: nullableBoolean(value.sameEnabledExtensions),
    sameNetwork: nullableBoolean(value.sameNetwork),
    sameStartingPage: nullableBoolean(value.sameStartingPage),
    interaction: oneOf(value.interaction, ["default", "fixture-script-1", "unconfirmed"]),
  });
}

function nullableVersion(value) {
  return value === null ? null : safeText(value, 32, reportedVersion);
}

function readControl(value, mode, observational) {
  if (mode === "standalone") {
    invariant(value === null);
    return null;
  }
  exactFields(value, controlFields);
  if (typeof value.fixture !== "string") reject();
  const revision = boundedInteger(value.revision, 1, 65_535);
  const protocol = boundedInteger(value.protocol, 1, 65_535);
  if (value.fixture !== consentFixture.id || revision !== consentFixture.revision ||
      protocol !== consentFixture.protocol) {
    reject("UNSUPPORTED_VERSION");
  }

  const choice = oneOf(value.choice, [null, "accept", "reject"]);
  const marker = oneOf(value.marker, markerStates);
  const readyToChoice = readInterval(value.readyToChoice);
  const navToChoice = readInterval(value.navToChoice);
  invariant(choice === null || marker === "observed");
  // The reported intervals must allow navigation to occur no later than readiness.
  if (readyToChoice !== null && navToChoice !== null) {
    invariant(navToChoice[1] >= readyToChoice[0]);
  }

  const chrome = nullableVersion(value.chrome);
  const extension = nullableVersion(value.extension);
  const versionSource = oneOf(value.versionSource, ["observed", "operator", "mixed"]);
  const startBeforeNavigation = nullableBoolean(value.startBeforeNavigation);
  const readiness = oneOf(value.readiness, markerStates);
  const choiceToStop = readInterval(value.choiceToStop);
  if (observational) {
    invariant(versionSource === "operator" || (chrome !== null && extension !== null));
    invariant(choice !== null && startBeforeNavigation === true &&
      readiness === "observed" && marker === "observed");
    invariant(readyToChoice !== null && navToChoice !== null && choiceToStop !== null);
    invariant(readyToChoice[0] >= CHOICE_WINDOW_MS - TIMING_TOLERANCE_MS &&
      readyToChoice[1] <= CHOICE_WINDOW_MS + TIMING_TOLERANCE_MS && choiceToStop[0] >= CHOICE_WINDOW_MS);
  }
  return Object.freeze({
    fixture: consentFixture.id,
    revision,
    protocol,
    chrome,
    extension,
    versionSource,
    choice,
    startBeforeNavigation,
    readiness,
    marker,
    readyToChoice,
    navToChoice,
    choiceToStop,
    confirm: readConfirm(value.confirm),
  });
}

function readRow(value, site, control) {
  exactFields(value, ["domain", "party", "rule", "count"]);
  const domain = nullableDomain(value.domain);
  const party = oneOf(value.party, ["first", "third", "unknown"]);
  const rule = oneOf(value.rule, [null, consentFixture.trackerRule]);
  const count = boundedInteger(value.count, 1, MAX_ATTEMPTS);

  invariant(party === partyForDomains(site, domain));
  if (rule !== null) {
    // F-02 allows only a compatible reported rule/domain claim. A row cannot
    // establish which host triggered the rule or authenticate the observation.
    invariant(control !== null && site === consentFixture.site &&
      domain === consentFixture.trackerDomain && party === "third");
  }
  return Object.freeze({ domain, party, rule, count });
}

function readPhase(value, site, control) {
  if (value === null) return null;
  exactFields(value, ["total", "rows"]);
  if (!Array.isArray(value.rows)) reject();
  const total = boundedInteger(value.total, 0, MAX_ATTEMPTS);
  const rows = [];
  const keys = new Set();
  let sum = 0;
  for (const valueRow of value.rows) {
    const row = readRow(valueRow, site, control);
    // Validated domains and enums contain neither the separator nor empty strings.
    const key = [row.domain, row.party, row.rule].join(":");
    invariant(!keys.has(key));
    keys.add(key);
    sum += row.count;
    invariant(sum <= total);
    rows.push(row);
  }
  invariant(sum === total);
  return Object.freeze({ total, rows: Object.freeze(rows) });
}

function readPhases(value, mode, status, site, control, total) {
  const names = mode === "standalone" ? ["observation"] : ["baseline", "post"];
  exactFields(value, names);

  let rowCount = 0;
  for (const name of names) {
    const phase = value[name];
    if (phase !== null) {
      exactFields(phase, ["total", "rows"]);
      if (!Array.isArray(phase.rows)) reject();
      rowCount += phase.rows.length;
    }
  }
  if (rowCount > MAX_ROWS) reject();

  const phases = {};
  let available = 0;
  let sum = 0;
  for (const name of names) {
    const phase = readPhase(value[name], site, control);
    phases[name] = phase;
    if (phase !== null) {
      available++;
      sum += phase.total;
    }
  }
  invariant(available > 0 && (status === "incomplete" || available === names.length));
  invariant(sum === total);
  return Object.freeze(phases);
}

function readStructure(value) {
  object(value);
  if (!Number.isSafeInteger(value.v)) reject();
  if (value.v !== 1 && value.v !== 2) reject("UNSUPPORTED_VERSION");
  const observational = value.v === 2;
  exactFields(value, observational ? [...receiptFields, "policy"] : receiptFields);
  if (observational) {
    if (value.policy !== OBSERVATION_POLICY && value.policy !== CONTROLLED_OBSERVATION_POLICY) {
      reject("UNSUPPORTED_POLICY");
    }
    invariant(value.mode === (value.policy === OBSERVATION_POLICY ? "standalone" : "controlled"));
  }

  const run = safeText(value.run, 36, uuidV4);
  const mode = oneOf(value.mode, ["standalone", "controlled"]);
  const status = oneOf(value.status, observational ? ["finalized"] : ["complete", "incomplete"]);
  const reason = oneOf(value.reason, reasons);
  invariant((status !== "incomplete") === (reason === null));

  const site = nullableDomain(value.site);
  const domainRev = safeText(value.domainRev, 32, revisionIdentifier);
  const scope = readScope(value.scope);
  invariant(scope.coverage === (mode === "standalone" ? "limited" : "fixture"));
  const control = readControl(value.control, mode, observational);
  const total = boundedInteger(value.total, 0, MAX_ATTEMPTS);
  const phases = readPhases(value.phases, mode, status, site, control, total);
  return Object.freeze({
    v: value.v, ...(observational && { policy: value.policy }),
    run, mode, status, reason, site, domainRev, scope, control, phases, total,
  });
}
