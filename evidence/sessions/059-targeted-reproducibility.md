# Session 059 — Targeted reproducibility

21 December 2026 · Stage 03 Build

Codex recovered 87 missing pinned blobs after 47 supplied blobs matched the source tree. The missing 997-byte patch had Git blob `f5a8b27d8ed5a7bacd1620a467804b68fc2c4ff0`. The pinned tree was `1ba9d177f7daaa7ae399d8e98d68ecabfdbea0bf`.

The isolated Linux amd64 build used Node 24.21.0, Yarn 4.18.0, TypeScript 6.0.3 and Rollup 4.70.0. The official Node image digest was `sha256:51b1100cc2a83d370c6a60952e3f2989c8a43159d0e38586e090f3b3326efefd`. The container used a read-only root, UID 1000, dropped capabilities, no new privileges, bounded resources and no repository or Docker socket mount. The immutable install used `corepack yarn@4.18.0 install --immutable --mode=skip-build` with `YARN_ENABLE_SCRIPTS=0`. The Yarn registry SRI was `sha512-WV9H+/O8BPElO7GKzrKipTtCNt8/gBCUJaNAEOw4U/x2k17aZjseYzll4QhpZE4xIsEvo8bK6KvjhsXuHrclPg==`. Networking was disabled for generation and builds.

The full Lerna orchestration failed when child scripts selected Yarn Classic 1.22.22. The first incomplete targeted build also mismatched. Codex then invoked the locked tools directly from fresh source copies.

```sh
node node_modules/ts-node/dist/bin.js -O '{"module":"commonjs"}' ./packages/tldts-utils/bin/update.js
node node_modules/typescript/bin/tsc --build ./tsconfig.project.json
node node_modules/typescript/bin/tsc --build ./packages/tldts-core/tsconfig.bundle.json
node node_modules/typescript/bin/tsc --build ./packages/tldts/tsconfig.bundle.json
cd packages/tldts
node ../../node_modules/rollup/dist/bin/rollup --config ./rollup.config.mjs
```

Both clean runs reportedly generated three PSL data files matching pinned source. Rebuild A and B each produced 139,423 bytes with SHA-256 `ee647f675c09111686987c0b318c95c1ae2978ec5dafce7a0b026f95672f28e3`. Session 060 independently compared both retained outputs and the published reference with the current vendor file byte for byte.

The review archive SHA-256 is `e4c2431f1588626bb030529667ef169f6490a2c247bb38f055c40391c33fb91b`. Session 060 verified CRC, exact inventory of 135 entries and 134 payload hashes. The earlier review reported independent inspection of retained artifacts. Session 060 did not execute a rebuild or inspect the live build environment.

Complete raw Docker inspection and network probe logs, the full installation transcript and regenerated PSL files were not retained. Comparison records and reference files remain. Full upstream release orchestration remains unverified. Session 059 reported cleanup of its container and image and preservation of all 16 excluded/vendor files. Future distribution needs its own notice and source-access verification.

Requested effort was Medium. Exact served model, actual effort and active duration remain unrecorded. [Session 060](060-licensing-closure.md) records owner acceptance.
