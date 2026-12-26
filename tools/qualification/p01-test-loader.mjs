// Socket-free test redirection only. Never used by the packaged extension.
import "../../evidence/session-104-b-review/p01-candidate/privacy-observer.js";
import { registerHooks } from "node:module";
const production = new URL("../../extension/", import.meta.url).href;
const candidate = new URL("../../evidence/session-104-b-review/p01-candidate/", import.meta.url).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    const result = nextResolve(specifier, context);
    return result.url.startsWith(production) && !result.url.endsWith("?missing-policy")
      ? { ...result, url: candidate + result.url.slice(production.length) } : result;
  },
});
