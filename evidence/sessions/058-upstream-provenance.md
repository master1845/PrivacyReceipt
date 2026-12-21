# Session 058 — Upstream provenance

21 December 2026 · Stage 03 Build

Codex performed authorized, read-only upstream retrieval outside the repository. The npm archive, tag, commit, submodule and 15 embedded source-map inputs were checked against pinned identities. The technical source-availability assessment covered the PSL input, derived trie, generator and build materials. The tldts tag and commit were unsigned according to the recorded GitHub response.

| Item | Recorded identity |
|---|---|
| tldts 7.6.9 commit | `597457f250c01dbc8781b73a5802402139433b28` |
| Annotated tag | `2409cd3021a6b9c3d159d4fe5d6d826c35d7620a` |
| PSL commit | `52389f110536e0a394bb64e93ed532183506f2da` |
| npm archive | 754,975 bytes, SHA-256 `e777f9bd29b4711e761e30095ae0b0f50b26af03a4e0a6d5c453004ae8179553` |
| npm SHA-1 | `24419d7d737e75abdd011fe2039d621e06682660` |
| npm SRI | `sha512-+fZ1JHVP1v8QVngQV2sh6E3gajCG6xB3rw8gteAud/JzE7zQn8THIA44Dtgz5maH7sjXpc6MHa5d7Q3QWBlCiQ==` |
| Published ESM | 139,423 bytes, SHA-256 `ee647f675c09111686987c0b318c95c1ae2978ec5dafce7a0b026f95672f28e3` |
| Source map | 342,133 bytes, SHA-256 `eba7fcdaeafc4dafd1e58016cb49c4d974557b197e381780b9d5e11a7857d739` |
| PSL input | 352,461 bytes, Git blob `e669819a5ba384a71e0486cdfa1ae695362f1383`, SHA-256 `29b7fe2c9816743363a3661a60cac7a656cb545b5a658d95075738e5f69eb45b` |
| Lockfile | 287,817 bytes, Git blob `58a674b82116ac1e4d0f6f09addff9b7c024df0e`, SHA-256 `6bf46d4fa55673953654c277b1dc55451cfc373bb70ee8af7f052332ace30e98` |
| Derived trie | 122,429 bytes, Git blob `5ee4470db76a8c3826a41ba63c7d8a580de74b52`, SHA-256 `297f271f8706bf1923e721fe883c2c204f9a9769272aae803e9b8e19d5708bc8` |

The published ESM matched the vendor file. MIT and MPL license copies matched the recorded upstream copies. The exact [PSL input](https://raw.githubusercontent.com/publicsuffix/list/52389f110536e0a394bb64e93ed532183506f2da/public_suffix_list.dat) and [pinned tldts source](https://github.com/remusao/tldts/tree/597457f250c01dbc8781b73a5802402139433b28) were technically available during Session 058. Recipient distribution compliance remains a release obligation.

The review archive SHA-256 is `d6e8fbe12e99a771e94cbc18863e482a3c12b850bd65232faa38357c1d9785ae` and the separate source evidence bundle SHA-256 is `062047254f2dfebe28aa00cb6fadcac51d07ada92e8bcd81a8dd2aaee4593dbe`. Session 060 independently checked both archives' CRC, inventories and 13/97 payload hashes. The upstream retrieval and provenance checks remain Codex-executed evidence.

No install or rebuild ran in Session 058. Node 24.21.0, Yarn 4.18.0 and a suitable isolated execution boundary were unavailable at that point. Requested effort was High. Exact served model, actual effort and cumulative duration remain unrecorded. [Session 059](059-targeted-reproducibility.md) records the continuation.
