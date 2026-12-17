const MAX_BYTES = 64 * 1024;
const MAX_DEPTH = 8;
const MAX_TOKENS = 4096;
const MAX_ARRAY_ITEMS = 128;
const MAX_STRING_CHARACTERS = 253;
const forbiddenKeys = new Set(["__proto__", "constructor", "prototype"]);

const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const byteLength = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength").get;
const arrayTag = Object.getOwnPropertyDescriptor(typedArrayPrototype, Symbol.toStringTag).get;
const arrayBuffer = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer").get;
const ordinaryBufferLength = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "byteLength").get;

export class ReceiptRejection extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

function reject(code = "MALFORMED") {
  throw new ReceiptRejection(code);
}

// Internal syntax tree. Callers must validate and reconstruct it before returning data.
export function readReceiptJson(bytes) {
  if (arrayTag.call(bytes) !== "Uint8Array") reject();
  if (byteLength.call(bytes) > MAX_BYTES) reject("FILE_SIZE");

  let text;
  try {
    // The getter rejects shared backing memory, which may change or grow during decode.
    ordinaryBufferLength.call(arrayBuffer.call(bytes));
    // Retain a BOM so the JSON grammar can reject it as a non-whitespace character.
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    reject();
  }

  return new ReceiptJsonReader(text).read();
}

const escapes = {
  '"': 34,
  "\\": 92,
  "/": 47,
  b: 8,
  f: 12,
  n: 10,
  r: 13,
  t: 9,
};

function isDigit(character) {
  return character >= "0" && character <= "9";
}

function hexValue(code) {
  if (code >= 48 && code <= 57) return code - 48;
  if (code >= 65 && code <= 70) return code - 55;
  if (code >= 97 && code <= 102) return code - 87;
  reject();
}

class ReceiptJsonReader {
  constructor(text) {
    this.text = text;
    this.position = 0;
    this.tokens = 0;
  }

  read() {
    const value = this.readValue(0);
    this.skipWhitespace();
    if (this.position !== this.text.length) reject();
    return value;
  }

  peek() {
    return this.text[this.position];
  }

  skipWhitespace() {
    while (true) {
      const code = this.text.charCodeAt(this.position);
      if (code !== 32 && code !== 9 && code !== 10 && code !== 13) return;
      this.position++;
    }
  }

  countToken() {
    if (++this.tokens > MAX_TOKENS) reject();
  }

  take(character) {
    if (this.peek() !== character) return false;
    this.countToken();
    this.position++;
    return true;
  }

  require(character) {
    if (!this.take(character)) reject();
  }

  readValue(depth) {
    this.skipWhitespace();
    const first = this.peek();
    switch (first) {
      case "{":
        return this.readObject(depth + 1);
      case "[":
        return this.readArray(depth + 1);
      case '"':
        return this.readString();
      case "t":
        return this.readLiteral("true", true);
      case "f":
        return this.readLiteral("false", false);
      case "n":
        return this.readLiteral("null", null);
      default:
        if (first === "-" || isDigit(first)) return this.readNumber();
        reject();
    }
  }

  readObject(depth) {
    if (depth > MAX_DEPTH) reject();
    this.require("{");
    const object = Object.create(null);
    this.skipWhitespace();
    if (this.take("}")) return object;

    do {
      this.skipWhitespace();
      if (this.peek() !== '"') reject();
      const key = this.readString();
      if (forbiddenKeys.has(key)) reject("UNSAFE_INPUT");
      if (Object.hasOwn(object, key)) reject();
      this.skipWhitespace();
      this.require(":");
      object[key] = this.readValue(depth);
      this.skipWhitespace();
      if (this.take("}")) return object;
    } while (this.take(","));

    reject();
  }

  readArray(depth) {
    if (depth > MAX_DEPTH) reject();
    this.require("[");
    const array = [];
    this.skipWhitespace();
    if (this.take("]")) return array;

    do {
      if (array.length === MAX_ARRAY_ITEMS) reject();
      array.push(this.readValue(depth));
      this.skipWhitespace();
      if (this.take("]")) return array;
    } while (this.take(","));

    reject();
  }

  readString() {
    this.require('"');
    let decoded = "";
    let characters = 0;
    let previous = 0;

    while (this.position < this.text.length) {
      let code = this.text.charCodeAt(this.position++);
      if (code === 34) return decoded;
      if (code < 32) reject();
      if (code === 92) code = this.readEscape();

      // Count a surrogate pair as one decoded character, including escaped pairs.
      const paired = previous >= 0xd800 && previous <= 0xdbff &&
        code >= 0xdc00 && code <= 0xdfff;
      if (!paired && ++characters > MAX_STRING_CHARACTERS) reject();
      decoded += String.fromCharCode(code);
      previous = code;
    }

    reject();
  }

  readEscape() {
    const escape = this.text[this.position++];
    if (Object.hasOwn(escapes, escape)) return escapes[escape];
    if (escape !== "u") reject();

    let code = 0;
    for (let digit = 0; digit < 4; digit++) {
      code = code * 16 + hexValue(this.text.charCodeAt(this.position++));
    }
    return code;
  }

  readLiteral(spelling, value) {
    this.countToken();
    if (!this.text.startsWith(spelling, this.position)) reject();
    this.position += spelling.length;
    return value;
  }

  readDigits() {
    const start = this.position;
    while (isDigit(this.peek())) this.position++;
    if (start === this.position) reject();
    return this.position - start;
  }

  readNumber() {
    this.countToken();
    const start = this.position;
    if (this.peek() === "-") this.position++;
    const integerStart = this.position;
    if (this.peek() === "0") {
      this.position++;
      if (isDigit(this.peek())) reject();
    } else {
      this.readDigits();
    }

    let fractionLength = 0;
    if (this.peek() === ".") {
      this.position++;
      fractionLength = this.readDigits();
    }
    const significandEnd = this.position;

    let exponent = 0;
    if (this.peek() === "e" || this.peek() === "E") {
      const exponentStart = ++this.position;
      if (this.peek() === "+" || this.peek() === "-") this.position++;
      this.readDigits();
      exponent = Number(this.text.slice(exponentStart, this.position));
    }

    const value = Number(this.text.slice(start, this.position));
    if (!Number.isSafeInteger(value)) reject("INVALID_FIELDS");

    // A rounded or underflowed Number can look integral. Check the exact
    // decimal digits that would remain to the right of the shifted point.
    let remaining = fractionLength - exponent;
    for (let index = significandEnd - 1; index >= integerStart && remaining > 0; index--) {
      const digit = this.text[index];
      if (digit === ".") continue;
      if (digit !== "0") reject("INVALID_FIELDS");
      remaining--;
    }

    return value === 0 ? 0 : value;
  }
}
