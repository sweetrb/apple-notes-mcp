## [Unreleased]

## [2.16.19] - 2026-12-30
### Changed
- Bumped the bundled `@modelcontextprotocol/sdk` from 1.32.2 to 1.32.3, which caps the number of validation issues collected per array or record. Dev dependencies: typescript-eslint 8.77.0, globals 17.15.1.

## [2.16.18] - 2026-12-23

### Security

- **Raised the `hono` override floor to `>=4.13.26 <5`** (GHSA-fchq-xxfc-3c5m, low: AWS Lambda adapters did not check the `Host` header). Reached via `@modelcontextprotocol/sdk`; this stdio server does not ship the affected adapters.

## [2.16.17] - 2026-12-16

### Fixed

- `get-note-content` now keeps combining accents in inline hashtags. Pasting
  `#caféine` with a separate accent no longer adds a truncated `cafe` tag.

## [2.16.16] - 2026-12-16

### Security

- **Raised the `semver` override floor to `>=7.8.6 <8`** (GHSA-rfgr-cjwv-66j6, moderate: ReDoS in range parsing). Dev-only, reached via `@vitest/coverage-v8` -> `istanbul-lib-report` -> `make-dir`; not in the shipped bundle.

## [2.16.15] - 2026-12-08

### Security

- **Raise the `minimatch` override floor to `>=11.0.10 <12`** (pnpm override, both the
  `>=3.0.0 <4` and `>=10.0.0 <11` keys) for GHSA-3924-r96c-gp9w (low, proto key bypasses
  cache-key weighting in the shared matcher cache), which affects 11.0.6 through 11.0.9.
  Dev-only: reached via `eslint` and `@typescript-eslint/typescript-estree`; minimatch is
  not in the shipped bundle, so `build/index.js` is byte-identical. 11.0.10 cleared the
  7-day `minimumReleaseAge` soak with no carve-out; 11.0.11 has not, so the floor stops
  at 11.0.10.

## [2.16.14] - 2026-12-06

### Security

- **Floor `cross-spawn` at `>=7.1.2 <8`** (pnpm override) for GHSA-ghv9-86vm-4v8m
  (critical), GHSA-m6qr-m48x-3xhh (high) and GHSA-w3gc-668g-rf8f (high), which affect
  the previously resolved 7.0.6 and are patched in 7.1.1. Reached via
  `@modelcontextprotocol/sdk` (runtime dependency) and `eslint` (dev). 7.1.2 cleared the
  7-day `minimumReleaseAge` soak with no carve-out; the range stays below the 8.x major.

## [2.16.13] - 2026-11-30

### Fixed

- **Installing with npm's `strict-allow-scripts` no longer fails with
  `ESTRICTALLOWSCRIPTS` (#345).** The published package carried a `preinstall` script,
  a contributor-only guard that refuses npm/yarn inside a git checkout, so
  `npm install --strict-allow-scripts=true apple-notes-mcp` and an uncached
  `npx -y apple-notes-mcp` under that setting (as the Codex plugin runs it) refused to
  install. The package now has no install scripts at all: the unchanged pnpm-only guard
  runs from `prepare`, which npm never executes for a registry install, and still
  stops `npm install` in a clone before husky and the build.

Reported by @wsmartf (#345).

## [2.16.12] - 2026-11-30

### Fixed

- **A straight quote followed by a literal semicolon no longer makes a note read-only
  (#343, #344).** Notes can export `"` plus a literal `;` as a single `&quot;`, so the
  HTML's visible text lost the semicolon and stopped matching the NoteStore text. Link
  restoration then refused the note, exact-ID reads reported `writable: false`, and an
  HTML write could land but report unverified rich-link readback. The semicolon is now
  recovered from the NoteStore text, and only when the whole reconciled text matches;
  any other mismatch is still rejected. `update-note` and `append-to-note` verify the
  write against that reconciled readback instead of the raw HTML.

Contributed by @wsmartf (#344).

## [2.16.11] - 2026-11-21

### Documentation

- `shortcuts/README.md` no longer says the macOS 26.6.2 `append-native` heading mapping is
  "one level higher than macOS 27" (#337). Re-measured: it is relative to each appended
  fragment, so the highest heading level becomes Title and every deeper level becomes
  Heading, and Subheading is unreachable. The earlier "`##` lands as Title" held only
  when `##` was the top level in that append. The `create-note` HTML-route row is
  unchanged.

Measured by Andy Manettas (@AndyManettas).

## [2.16.10] - 2026-11-20

### Fixed

- **`doctor`'s feature matrix no longer reports the Markdown bridge available on Notes
  builds without "Interpret as Markdown" (#337).** 2.16.9 withdrew `create-note-markdown`
  in `get-capabilities`, but the OS feature matrix that `doctor` and `get-capabilities`
  both print still said `markdownNoteBridge.available: true` with no reason. The
  matrix now reads the same Notes App Intents metadata and reports the bridge
  unavailable with reason `notes_markdown_import_missing` when Create Note positively
  lacks the option; when that is unknown (unreadable metadata, detection turned off)
  the requirement is listed under `unverified` and availability is unchanged.

### Documentation

- `shortcuts/README.md` now records the styles that actually land on macOS 26.6.2
  (#337): the `create-note` HTML route renders `#`, `##` and `###` as bold body text,
  and `append-native` Markdown renders `##` as Title and `###` as Heading, so nothing
  reaches Subheading on either path. It also notes the one cold-start
  `timeout_indeterminate` seen on the first `append-html` after installing.

Measured on an affected build by Andy Manettas (@AndyManettas).

## [2.16.9] - 2026-11-20

### Fixed

- **Markdown no longer lands as literal text on Notes builds without "Interpret as
  Markdown" (#337).** On macOS 26.6.2 (Notes 4.13) Notes' generic Create Note and
  Append to Note actions have no `interpretAsMarkdown` parameter (Markdown has its own
  Create Note from Markdown and Append Markdown to Note actions there), so both
  Markdown bridges saved `#`, `##` and `**` as plain text and the readback reported
  the write unverified. macOS 27.2 builds that also report Notes 4.13 still have the
  parameter, so the server now reads Notes' App Intents metadata
  (`Notes.app/Contents/Resources/Metadata.appintents/extract.actionsdata`, a plain
  file read that never contacts Notes) and, only when it positively shows the
  parameter missing:
  - `create-note` with `format: "markdown"` and no `markdownRoute` uses the
    `"html"` route, and says so in the response (`markdownRoute: "html"` in the
    structured result); an explicit `markdownRoute: "shortcut"` is refused before
    anything is created, and `get-capabilities` reports `create-note-markdown`
    unavailable with the reason;
  - `append-native` with `format: "markdown"` sends the server's HTML rendering
    through the bridge's existing `append-html` branch, as `format: "html"` does
    (`###` renders as Heading there, not Subheading);
  - `doctor` adds a "Notes Markdown import" warning and `setup --check` prints it.
  An unreadable file or unlisted action changes nothing. Set
  `APPLE_NOTES_MCP_IGNORE_NOTES_INTENTS=1` to turn the detection off. A bridge
  built on the dedicated Markdown actions has not shipped yet: it has to be built
  and signed in Shortcuts.app on an affected release. This was not verified
  against a live affected Notes build.
- **The Markdown bridge's first-run link in `shortcuts/README.md` used the
  pre-2.16.1 name** (`Apple Notes MCP - Create Markdown Note`), so it did not find
  the bridge `setup` installs as `Notes MCP Markdown`.

Reported, with the `extract.actionsdata` diagnosis and the intent table, by Andy
Manettas (@AndyManettas).

## [2.16.8] - 2026-11-12
### Security
- **System tools are spawned by absolute path.** `sqlite3`, `osascript` and `codesign` were
  run by bare name and resolved through the server's `PATH`, so a writable directory early
  in `PATH` could substitute its own copy and see every query and script the server runs.
  They now run from `/usr/bin`, like the server's other tools already did, and a source-scan
  regression test fails on any new bare-name spawn. The end-to-end tests that inject a fake
  `osascript` use the explicit `APPLE_NOTES_MCP_TEST_OSASCRIPT` setting instead of `PATH`.

Reported by Huỳnh Quang Thái (@thaihuynhquang), finding 3 of the report fixed in 2.16.7.

## [2.16.7] - 2026-11-12

### Security

- **Write destinations no longer reach private locations** ([GHSA-j663-w4cg-r8h8](https://github.com/sweetrb/apple-notes-mcp/security/advisories/GHSA-j663-w4cg-r8h8)).
  `save-attachment`, `export-attachments`, `export-paper-image` and the `outputPath` /
  `assetsDir` of `export-notes-markdown` and `export-notes-html` checked only the Notes
  data folder, so a prompt-injected client could save an attachment from a shared note as
  `~/Library/LaunchAgents/*.plist`, `~/.zshenv` or a project's `.git/hooks/*`, which macOS,
  the shell or git then runs. Writes now refuse the same places reads already refuse: any
  hidden file or directory below the allowed root, at any depth and in any letter case, and
  `~/Library` outside iCloud Drive and `~/Library/CloudStorage`. Set
  `APPLE_NOTES_MCP_ALLOW_PRIVATE_SAVE_PATHS=1` to opt out.
- Failure logs no longer carry note titles, folder names or account names. MCP hosts
  persist stderr (Claude Desktop writes it under `~/Library/Logs/Claude`), so those values
  ended up in plain log files; they are now left out of the message and redacted from
  AppleScript error text.

Reported, with the fix and its regression tests, by Huỳnh Quang Thái (@thaihuynhquang).

## [2.16.6] - 2026-11-11

### Changed

- Dependency bump via Dependabot; committed bundle rebuilt. (automated)

## [2.16.5] - 2026-11-11

### Changed

- **`doctor` now starts its report with the server version (#325).** The first line is
  `apple-notes-mcp X.Y.Z`, taken from the same `package.json` version the server reports
  to MCP clients and `--version`, so a pasted report says which release produced it. The
  structured result carries the same value as `version`.

## [2.16.4] - 2026-11-10

### Documentation

- **Install examples now use `apple-notes-mcp@latest` instead of a pinned 2.15.1 (#328).**
  The README and `docs/FULL-DISK-ACCESS.md` pinned every `npx` and `npm install`
  example to 2.15.1, and nothing updated the pin, so anyone following them got a
  release that predates the macOS 12 fixes in 2.16.2 (#325). The section on pinning
  now uses an `X.Y.Z` placeholder, and a test fails CI if an exact version appears in
  the README, CLAUDE.md or `docs/` again. Thanks @Calorion.

## [2.16.3] - 2026-11-10

### Fixed

- **`setup` no longer opens the Tags and Background bridges before macOS 13 (#325).**
  Both call Notes' App Intents actions, which macOS 12 does not have, so importing them
  there could never work. Like the Markdown bridge before macOS 26, `setup` now leaves
  them unopened, and `setup` and `setup --check` report each as skipped with
  `requires_macos_13` instead of sending you to install them.

## [2.16.2] - 2026-11-10

### Fixed

- **`doctor` and `setup --check` can inspect the Shortcut bridges on macOS 12 (#325).**
  macOS 12's `shortcuts list` has no `--show-identifiers`, so the inspection failed with
  an unknown-option error. When `shortcuts` rejects that option, the server now lists by
  name and runs a bridge by its exact name, which `shortcuts run` accepts. Duplicate
  names are still refused; other `shortcuts` failures are not retried.
- **The public native helper builds with SDKs older than macOS 26 (#325).** Its
  `SpeechAnalyzer`/`SpeechTranscriber` route is now compiled only when the SDK declares
  those APIs (`#if canImport(Speech, _version: 3500)` inside `#if compiler(>=6.2)`);
  `@available` could not hide types an older SDK lacks. Without them the helper
  transcribes through `SFSpeechRecognizer`, and `speech_status` reports that it needs a
  grant even on macOS 26. Verified by compiling against the macOS 15.4, 26 and 27.2 SDKs
  targeting macOS 12; not run on macOS 12.
- **`get-capabilities` puts the Native Tags and Background Operations bridges at macOS 13
  (#325).** Both call Notes' App Intents actions, which macOS 12 does not have; they
  reported a 12.0 floor. On macOS 12 they now report `requires_macos_13`.
- **Full Disk Access guidance fits macOS 12 and clients other than Claude Desktop (#325).**
  The message now says macOS never prompts for Full Disk Access, names the macOS 12
  System Preferences pane, says to add the exact Node path `doctor` prints, and says most
  desktop clients other than Claude Desktop need the grant on the client app itself.
  `setup --permissions` names the System Preferences pane before macOS 13.

### Documentation

- **README has a macOS compatibility table (#325):** what works on macOS 12, 13–15 and
  26+, from each feature's declared minimum. `docs/FULL-DISK-ACCESS.md` covers the
  missing prompt, the macOS 12 pane, and the helper's older-SDK build.

## [2.16.1] - 2026-11-09

### Changed

- **The Shortcut bridges have short names: `Notes MCP Tags`, `Notes MCP Background v6`
  and `Notes MCP Markdown`.** The old names were cut off on Shortcuts.app's tiles, so v5
  and v6 of the background bridge looked identical. A bridge installed under its old
  name (`Apple Notes MCP - Native Tags`, `Apple Notes MCP - Background Operations v6`,
  `Apple Notes MCP - Create Markdown Note`) keeps working when nothing is installed under
  the new one, so this needs no reinstall. The incompatible v5 bridge is never used.

## [2.16.0] - 2026-11-09

### Fixed

- **A PDF attached with `add-attachment` (and `create-note-with-attachment`,
  `add-attachment-from-pasteboard`) now goes into the note once (#321).** 2.15.18 removed
  AppleScript's duplicate body reference for files Notes lists, but Notes on macOS 27
  never lists a PDF, so a PDF still appeared twice. The tool now inserts every file with
  Notes' own Add File to Note action through the Background Operations bridge, which
  writes one body reference (verified on macOS 27.2 for PDF and PNG). The result carries
  `insertedBy: "shortcut"`. Without the bridge, or when no line of the note's text
  identifies it uniquely, the tool falls back to the AppleScript path and its duplicate
  handling (`insertedBy: "applescript"`).

### Changed

- **Background Operations bridge v6 replaces v5.** Its input is the JSON request,
  optionally followed by one file, and it adds the `add-file` operation. Run `setup`
  to install it, run it once in the foreground in Shortcuts.app and choose **Always
  Allow**, then delete `Apple Notes MCP - Background Operations v5` from Shortcuts.app.
  The other operations behave as in v5.

## [2.15.18] - 2026-11-06

### Fixed

- **`add-attachment` (and `create-note-with-attachment`, `add-attachment-from-pasteboard`)
  no longer leaves the file in the note twice (#321).** Notes.app's AppleScript
  `make new attachment` writes the new attachment into the note body twice: one
  attachment object, two body references, so Notes shows the image or file twice. Every
  form of the command does it (verified on macOS 27.2). The tool now deletes the extra
  entries by index in the same AppleScript call, which removes only their body
  references and keeps the attachment and its file, then checks that Notes lists the
  attachment once. #197 (2.8.41) read the doubled listing as an enumeration glitch and
  de-duplicated it, which hid this.
- **A duplicate the tool cannot remove is reported, not passed as success.** Notes on
  macOS 27 does not list PDF attachments, so a PDF's extra copy is out of AppleScript's
  reach. The NoteStore body decoder now counts every attachment reference, and when the
  database shows a new attachment more than once the tool returns an error naming it, so
  the agent asks the user to delete the extra copy instead of attaching again.

## [2.15.17] - 2026-11-04

### Changed

- Dependency bump via Dependabot; committed bundle rebuilt. (automated)

## [2.15.16] - 2026-10-29

### Fixed

- **`get-note-content` by exact id no longer reports a note that exists as `not_found`
  when Notes.app is slow (#316).** Root cause: the AppleScript runner retries a timed-out
  call, and when the retry then failed differently (Notes.app, still busy with the
  abandoned event, answering "Can't get note id") that second error replaced the timeout,
  so a 30-second AppleEvent timeout came back as a definitive `not_found`. The runner now
  keeps the first timeout's diagnostic and appends the retry's error ("… A retry then
  failed: …"), so the result stays `timeout_indeterminate` for every tool, not just this
  one.
- **`get-note-content` by id reads existence and the password flag from the NoteStore
  database** (the same exact-ID read `get-note-structure` makes) when it holds the note, and
  skips the AppleScript metadata step that timed out in #316. That leaves one Notes.app
  round trip (the body) instead of two. Without Full Disk Access, or for a note not yet saved
  to the database, the AppleScript metadata read runs as before. Content and `contentHash`
  still come from the AppleScript body, so hashes stay compatible with every write guard.
- **A body read that Notes.app answers with "not found" is checked against the database:**
  when the store still holds the live note, the result is `notes_unavailable` (Notes.app
  busy, retry), not `not_found`; when it does not, the result is `not_found` (it was
  previously misclassified as `verification_failed`).
- **A body-read timeout on a note with no attachments no longer blames a large image.** The
  error says Notes.app was most likely busy, suggests a retry or a longer `timeoutSeconds`,
  and points to `get-note-structure` for a read that does not need Notes.app.

## [2.15.15] - 2026-10-29

### Security

- **`body-parser` floor added at `>=2.4.0 <3`** for GHSA-27r3-jxmh-p828 (high), fixed in
  2.4.0 (published 2026-10-22, soak cleared 2026-10-29T11:40Z). Reached through
  `@modelcontextprotocol/sdk` → express, the HTTP transport this stdio server never enters,
  so exposure is near-zero.
- **`@hono/node-server` exact pin `2.0.10` replaced by the two-sided floor `>=2.1.3 <3`** for
  GHSA-rmxm-3fg6-px4f (moderate, `serveStatic` double-decode), fixed in 2.1.3. The exact pin
  was a ceiling that held the tree on the vulnerable release. Same reachability as above.
  Clears the `pnpm audit` findings for both packages.

## [2.15.14] - 2026-10-28

### Security

- **`qs` floor raised to 6.16.1** for GHSA-6pq8-jhm2-2vcw (medium: `qs.stringify` with
  `arrayFormat: 'comma'` throws an uncaught TypeError on array elements carrying a
  non-callable own `toString`). Reached through `@modelcontextprotocol/sdk` → express, the
  HTTP transport this stdio server never enters, so exposure is near-zero. 6.16.1 was
  published 2026-10-14, past the 7-day `minimumReleaseAge` soak. Clears the `pnpm audit` finding; Dependabot has not raised an alert for it here yet.

## [2.15.13] - 2026-10-27

### Security

- **`fast-uri` floor raised to `>=3.1.9 <4`**, closing 4 open Dependabot alerts
  (#42, low, GHSA-333x-w4r6-6crp; #43, medium, GHSA-wjr9-j795-jxcr; #44, low,
  GHSA-xhq7-xmqj-769h; #45, medium, GHSA-w74x-v6f9-j3xg), all fixed in 3.1.9.
  Reached via `@modelcontextprotocol/sdk` → `ajv`; IS in the shipped bundle.
  Two-sided range, never an exact pin. Deferred for the 7-day
  `minimumReleaseAge` soak, which cleared 2026-10-26T23:06Z.

## [2.15.12] - 2026-10-24

### Fixed

- **Native Markdown append now uses Notes' own "Interpret as Markdown" parser** (#308,
  @thelancehaun). The Background Operations bridge's `append-markdown` branch pre-rendered
  the text with Shortcuts' Make Rich Text from Markdown, which on macOS 27.0.1 could drop
  every heading and bold in an append that also contained a block quote. It now hands
  Append to Note the plain Markdown with `interpretAsMarkdown`, the same parser the Create
  Markdown Note bridge already uses. The bridge keeps its name (v5) and probe marker, so
  nothing breaks for existing installs. **Re-add the signed shortcut and run it once in
  the foreground to pick up the fix**; an older install keeps the previous behaviour.

## [2.15.11] - 2026-10-23

### Security

- **Upgrade Zod to `^4.6.6`** (locks 4.6.7) to address GHSA-mrhx-c7xc-m3w5 (high: memory
  exhaustion validating oversized constrained collections). The advertised `tools/list`
  contract is unchanged: a new `installSchemaContracts` seam keeps closed (strip) and open
  (passthrough) objects advertised exactly as under Zod 3, integer parameters keep the full
  integer domain (`integerNumber()`, no new safe-integer bounds), and one-argument
  `z.record(X)` becomes `z.record(z.string(), X)`. Approach ported from apple-mail-mcp
  #326/#327 (@jjoanna2-debug).
- **`ip-address` floor raised to `>=10.7.4 <11`** for GHSA-rxp7-6hxx-x8q5 (moderate). Reached
  only via `@modelcontextprotocol/sdk` → `express-rate-limit`; not in the shipped bundle.

## [2.15.10] - 2026-10-22

### Changed

- Raised the `vite` security floor to `>=7.3.7 <8`, closing 5 open Dependabot alerts
  (GHSA-587h-7wmj-h5pm, GHSA-rq7h-c2jc-7f22, GHSA-r825-w8mm-5pxw, GHSA-698v-4r3x-3vcv,
  GHSA-9jrq-w75r-8gcw). `vite` reaches this tree only as a peerDependency of
  `vitest`/`@vitest/mocker`, which a `pnpm-workspace.yaml` override cannot move (confirmed
  stale at 7.3.6 through `pnpm install`/`--force`/`pnpm dedupe`); added as an explicit
  `>=7.3.7 <8` devDependency range instead, which resolves correctly. Dev-only; not in the
  shipped bundle.

## [2.15.9] - 2026-10-14

### Changed

- Dependency bump via Dependabot; committed bundle rebuilt. (automated)

## [2.15.8] - 2026-10-13

### Added

- `setup --gemini-spark` prints the Server Name, Description, and Command for
  Gemini Spark macOS builds offering Local MCP. The guide exits before server
  configuration loading or effectful setup, rejects mixed setup options, and
  leaves client registration and permissions to the user. README instructions
  cover sandbox and runtime permission diagnostics and distinguish the local
  stdio integration from URL-based Cloud MCP. Gemini tool execution has not
  been verified end to end.

## [2.15.7] - 2026-10-13

### Fixed

- `batch-move-notes` accepts the existing `ifFolderId`, `ifAncestorFolderId`
  and `forbiddenAncestorFolderIds` preconditions. Each note's live folder and
  the destination's forbidden ancestry are checked in the same AppleScript
  immediately before its move. A scope mismatch reports a failure for that
  exact note ID and leaves it unchanged while the other items continue;
  successful moves still verify the note's actual destination folder ID.
  Batch error certainty is derived from every item's outcome: a scope
  refusal cannot make a separate move/readback failure claim no writes.
  Unknown outcomes remain indeterminate and require exact-ID readback
  before retrying. Empty status slots retain their exact note position rather
  than borrowing a later note's success or refusal. The per-note handler is
  declared in a script object so the generated batch remains valid inside
  the executor's bounded timeout block.

## [2.15.6] - 2026-10-13

### Fixed

- `get-note-tables` pages whole tables under a configurable UTF-8 response
  budget that includes the structured-content text mirror and repeated
  Markdown. Oversized individual tables return explicit metadata-only
  entries, and paging advances without dropping or truncating table rows.
  The default budget is 4 MiB and the maximum is 8 MiB (#193).

## [2.15.5] - 2026-10-13

### Fixed

- Native write preflight refuses object placeholders without a matching ID/type in their covering native attribute run and stored payload metadata. Object summaries must match the first reference's type and range; repeated later references backed by the same attachment remain valid. Metadata loss after dispatch still reports an indeterminate outcome.
- Checklist appends now refuse before dispatch when existing items are followed by text or native objects, or form separate groups. Notes can insert into the earlier group rather than append to the note; the strict retained-content end-append check remains unchanged.
- Attachment and background write verification now requires complete native preservation metadata and checks retained text and whitespace, formatting, link ranges, checklist identities/state/ranges, and native object payloads and placement. End-appends and removal of mapped native tag pills have explicit allowed changes; known paragraph UUID regeneration retains the existing decoder policy.
- Attachment readback failures after insertion starts now remain explicitly indeterminate, including read races and missing preservation metadata. Temporary-file cleanup cannot override that outcome or a verified receipt. Native tag additions also preserve retained zero-length formatting metadata.

## [2.15.4] - 2026-10-13

### Fixed

- `add-native-tags` advertises uppercase Core Data store identifiers as valid,
  matching its existing runtime validation. Fresh hashes and scope requirements
  are unchanged.
- Native tag readback accepts revision-consistent rich metadata even when the
  note cannot be represented completely as AppleScript HTML. Missing or
  inconsistent preservation metadata still refuses the write.
- Native tag verification now preserves retained text and whitespace, links,
  formatting, checklist identities/state/ranges, native object payloads and
  existing tag labels around only proven new tag additions. Ambiguous objects
  or unsupported conversion ranges fail closed. A post-dispatch read failure
  reports `verification_failed` with an indeterminate outcome and keeps the
  Shortcut diagnosis, so callers read before retrying.

## [2.15.3] - 2026-10-13

### Added

- `native-checklist-state` reads exact native todo identifiers and checked state
  through the existing opt-in read-only helper, with contiguous, consistent,
  and multi-line flags for ambiguous runs. The helper's `read_checklist` action
  preserves read-only stores and disabled migration. Private note reads resolve
  exact Core Data IDs directly from the database after helper readiness checks,
  without an AppleScript fallback.

## [2.15.2] - 2026-10-12

### Fixed

- Preserve initial exact-ID note metadata read errors in `get-note-content`.
  Automation refusals, timeouts and malformed metadata are reported with their
  diagnostics instead of being collapsed into a missing-note result. The
  legacy nullable metadata getter and title-based lookup retain their behavior.
- Validate command-line arguments before loading configuration or initializing
  the MCP runtime. Unknown commands and setup flags fail with usage instead of
  importing Shortcuts; help and version commands exit without setup side effects.
  Preserve the shipped broker setup target and require its uninstall/signing
  options to select that target with a nonempty signing identity.
- Capability and doctor reports now distinguish stored transcripts from new
  transcription and classic drawing decode, verify public-helper integrity and
  status with bounded non-prompting calls, and retain unknown Shortcut consent
  and language/model readiness as unverified requirements. Full Disk Access
  guidance includes native verification and guarded mutations.

## [2.15.1] - 2026-10-12

### Fixed

- Native HTML append verification now treats `<del>` as inline text. Notes
  rewrites `one<del>two</del>three` as `one<strike>two</strike>three`, but the
  verifier inserted spaces around `<del>` and reported the complete append
  as indeterminate. Reproduced through Background Operations v5 on macOS
  27.2. The shared comparator now agrees with that readback without changing
  revision, identity, link, native object, checklist or formatting guards.
  This fixes a demonstrated trigger related to #283; the trigger in the
  original private-note reports has not been established.

## [2.15.0] - 2026-10-09

### Added

- Opt-in permission broker (#220). `apple-notes-mcp setup --broker` builds
  `~/Applications/Apple Notes MCP Broker.app` and installs the per-user
  LaunchAgent `apple-notes-mcp.broker`. MCP clients relay stdio to a server
  spawned by the broker, so Full Disk Access and Notes Automation belong to
  that signed app. `--check` reports its state, `--uninstall` removes it, and
  `--sign-identity` selects an existing signing identity. Multiple qualifying
  identities require an explicit choice; ad-hoc signing warns that grants
  must be renewed after rebuilding.
- `doctor` and `get-capabilities` report whether the broker is in use and why
  an installed broker was bypassed. Doctor names the broker app when advising
  a brokered client about Full Disk Access. Per-tool permission failures also
  identify the broker app when the request runs in a brokered session.
- Native security regression harness (`pnpm run test:broker-security`) tests
  direct socket requests and signed fixture bundles without accessing Notes
  or granting permissions. CI runs it on macOS.

### Security

- Socket configuration accepts only an explicit list of numeric resource and
  timing limits. Helper/code paths, shortcuts, private-content access,
  unverified writes, unknown settings and loader variables cannot be selected
  by a client. Brokered children skip user JSON configuration and cannot run
  the separately installed public or private helpers.
- The server entry and runtime configuration are sealed inside the signed app.
  The broker validates its signature and hardened runtime at startup and
  before each spawn, pins a canonical Node runtime by SHA-256, and refuses
  changed code. Setup requires a standalone Node runtime with only system
  dynamic-library dependencies. Clients match both the package version and
  entry digest, so another installation cannot silently serve stale code.
- Broker signing enables the hardened runtime without library-validation or
  DYLD-injection exceptions. Node and server paths are no longer accepted in
  LaunchAgent arguments. Child stderr travels back to its own client's stderr
  over the existing socket, separate from MCP stdout; no caller-selected log
  path is opened under the broker's permissions.
- Documented the same-user trust boundary: the owner-only socket excludes
  other users, but every process running as its owner can use the server's
  Notes capabilities with the broker's grants. It does not authenticate MCP
  hosts or isolate them from other applications owned by the same user.

### Changed

- Reinstall and uninstall confirm that launchd has removed the old service
  before replacing or deleting installed files. Stop and cleanup failures are
  reported; uninstall removes the legacy log and empty state directory while
  preserving unrelated files.
- Broker protocol 3 carries separate stdout, stderr and exit status with bounded
  frames and backpressure. Broker diagnostics use macOS unified logging instead
  of an unbounded shared file; child diagnostics return to the originating MCP
  client.
- Nothing changes unless `setup --broker` is run. Without an available,
  matching broker the server runs in-process. `APPLE_NOTES_MCP_BROKER=off`
  bypasses it for one client; uninstall stops the service for all clients.
- Integration tests disable broker routing. Setting
  `APPLE_NOTES_MCP_INTEGRATION_SKIP_LIVE=1` additionally skips Apple events and
  note-creation fixtures while preserving pure path and MCP schema checks.

## [2.14.3] - 2026-10-08

### Fixed

- `append-to-note` and `append-native` no longer advertise `<table>`
  `<tbody>` `<tr>` `<td>` `<th>` `<thead>` as accepted native-append HTML.
  `appendNative()` has always rejected table markup before any mutation
  ("Use create-table for verified native table insertion"), but those
  elements were still listed in `NATIVE_APPEND_ELEMENTS`, which both tool
  descriptions and the README/skill docs build their advertised HTML subset
  from — a guarded append built from the advertised description was a
  guaranteed failure. The table redirect now also catches a bare fragment
  (`<tr>`/`<td>`/... without an outer `<table>`), which previously slipped
  past it and into the general element check (#286).

## [2.14.2] - 2026-10-07

### Fixed

- `append-to-note` (and `update-note`) no longer report a complete HTML write
  as unverified when the HTML uses named character references such as
  `&mdash;`, `&rarr;`, `&hellip;`, `&rsquo;` or `&ldquo;`. Notes decodes those
  on import and reads them back as the bare characters ("—", "→", "…"), but
  the visible-text verifier decoded only `amp`/`lt`/`gt`/`quot`/`nbsp`/`apos`,
  so the requested text kept `&mdash;` literal and the readback could never
  contain it: the native append returned `verification_failed` /
  `indeterminate: true` ("Appended text not verified") and the AppleScript
  append "visible text did not match", although the note held the full
  append. Reproduced live on macOS 27.0.1 through the AppleScript append path,
  which shares the verifier. The verifier now decodes all 252 HTML 4 names
  plus `apos` (at their HTML5 code points), and numeric references the way an
  HTML parser does (C1 controls as their Windows-1252 characters; zero,
  surrogates and out-of-range values as U+FFFD). A link label written with a
  named reference is compared as its character too. A name outside that set
  stays literal, so an append whose text is missing, changed or undecodable
  is still reported as indeterminate, and the ID, revision, prior-body, link,
  checklist and native-object guards are unchanged. Reported by @oliverames
  in #283.

## [2.14.1] - 2026-10-07

### Security

- Raised `@modelcontextprotocol/sdk` to `^1.31.0` (resolves 1.31.0) for
  GHSA-6qxp-vccf-f47h, an OAuth client credential disclosure to a
  server-selected authorization server. Not reachable here: the SDK's OAuth
  client lives in its `client/auth` module, and this stdio server bundles
  only the SDK's server, stdio and shared protocol modules — `build/index.js`
  contains none of the OAuth client code before or after the bump. The
  bundle's code is unchanged apart from the SDK version in its module path
  comments. Reported by @oliverames in #278.
- Floored `source-map-js` at `>=1.2.2 <2` in `pnpm-workspace.yaml` for
  GHSA-68fv-2mgg-jv7q (event-loop denial of service from indexed source-map
  offsets). Development scope only (vitest → vite → postcss, and
  `@vitest/coverage-v8` → magicast); it is not in the shipped bundle.
  Reported by @oliverames in #278.

## [2.14.0] - 2026-10-03

Split out of #262 per review: paragraph anchors and the opt-in anchor
resolver, without the private writer.

### Added

- Paragraph anchors, so a paragraph can be found again after it is edited,
  moved, or given a new ID by Notes. `create-paragraph-anchor`, or
  `get-paragraph-link` with `recordAnchor` and `list-note-paragraphs` with
  `recordAnchors`, record the note's UUID, the paragraph ID, the normalized
  text and its fingerprint, the neighbouring paragraphs' fingerprints and the
  block index in a local registry file (0600, replaced atomically under a
  lock). `resolve-paragraph-anchor` finds the paragraph by its ID, then its
  exact text, then similar text between its neighbours, with a confidence
  score. It returns the current `applenotes://` link only when the match is
  certain and the ID is unique, reports `ambiguous` rather than guessing, and
  reports `needs-reminting` with the matched block when the paragraph's ID is
  shared or missing. `list-paragraph-anchors`, `get-paragraph-anchor` and
  `prune-paragraph-anchors` (a dry run by default) manage the registry. None
  of these tools changes Notes. `resolve-paragraph-anchor` has no `remint`
  input: this package cannot set a paragraph ID.
- `apple-notes-mcp anchors serve`, an opt-in resolver that answers
  `GET /a/<anchor-id>` with a redirect to the paragraph's current link. It
  binds 127.0.0.1 unless `--tailnet` is given, needs a token on every
  request, checks the Host header, and never changes Tailscale or firewall
  settings. After 20 failed token checks in a minute from one peer address,
  that peer gets 429. The count is per peer, so one bad client cannot lock
  out another, and requests refused for their method or Host never count.
  `APPLE_NOTES_MCP_ANCHOR_FILE` and `APPLE_NOTES_MCP_ANCHORS_TOKEN` configure
  the registry path and a stable token.
- `src/utils/localServer.ts`: the tailnet address scan, token generation,
  Bearer parsing, constant-time comparison and Host authority the resolver
  uses, kept in one module so another opt-in local server can share them.

### Changed

- `list-note-paragraphs` and `get-paragraph-link` are no longer annotated
  read-only. With `recordAnchors` or `recordAnchor` they write the local
  anchor registry, and MCP annotations are static per tool. Without those
  parameters they still write nothing, and their descriptions say which
  parameter writes.

## [2.13.0] - 2026-10-03

Split out of #262 per review: the local template editor, on its own.

### Added

- `apple-notes-mcp templates edit [name]` starts a local web editor for
  Markdown export templates. It validates the template JSON as you type with
  the same validator as `validate-markdown-template`, previews it with the
  export renderer against built-in sample notes, and saves through the
  template library (create-only unless "replace" is ticked). A real note is
  read only with `--note <id>`, once and read-only. The server listens on
  `127.0.0.1` on a free port, requires a per-run token on every request,
  refuses foreign `Host` headers and cross-origin requests, serves one page
  with no external resources, and stops on Ctrl-C or after 30 idle minutes
  (`--idle-minutes`). It is a command-line tool: the MCP server never starts
  it and registers no new tool.
- `templates edit --tailnet` listens on this Mac's Tailscale IPv4 address
  instead, with the same token and origin checks, so the editor can be used
  from another device on the tailnet. It is off unless the flag is given,
  refuses to start without a Tailscale address, and never changes Tailscale,
  Serve/Funnel or firewall settings. The startup warning, `--help`, the docs
  and `SECURITY.md` say that `--note` with `--tailnet` exposes the full note
  body to anyone who has the URL.
- `src/utils/localServer.ts`: the Tailscale address scan, per-run token,
  Bearer parsing, constant-time token comparison, Host authority and
  cross-origin check that the editor uses, kept in one module so a second
  local server can share them.

## [2.12.0] - 2026-10-03

### Added

- `apple-notes-mcp setup --permissions` checks Full Disk Access, Automation of
  Notes.app, the Shortcut bridges, and Speech Recognition for the app that
  launched it, with the same read-only probes as `doctor` and
  `get-capabilities`. For each missing grant it names the System Settings pane
  and its `x-apple.systempreferences:` URL, opens the pane only with `--open`,
  and checks again each time the user presses Enter (`--once` and `--json` for
  scripts). It never changes a setting or a grant.
- The Automation check is opt-in. It sends one read-only Apple event to
  Notes.app, which can raise macOS's consent prompt, so it runs only with
  `--probe-automation`. By default the Automation item reports `unknown` (not
  probed) with the command that checks it, and it does not count as a pending
  item and does not change the exit code. It also reports `unknown` under
  `--check`, which reports state only and never sends an Apple event, and
  whenever `SSH_CONNECTION` is set, because nobody at the remote shell can
  answer the prompt. The exit code is 1 only when a required grant is missing
  or a probe that ran could not verify it.
- An optional checklist window with Open Settings and Re-check buttons:
  `apple-notes-mcp setup --permissions-window` compiles it from the packaged
  Swift source, signs it ad hoc and installs it in Application Support like the
  public helper; `setup --permissions --window` opens it (add
  `--probe-automation` to include the Automation check; otherwise the window
  shows Automation as "Not checked" with no Open Settings button). The window
  probes nothing itself, and the server never uses it.
- The public native helper gains a `speech_status` action that reads the Speech
  Recognition status without prompting. Changing the helper source means an
  installed helper reports stale until `apple-notes-mcp setup --public-helper`
  runs again: until then `get-note-drawings` and `transcribe-note-audio` stop
  with `helper_stale`, and `export-notes-html` with `vectorDrawings: true`
  keeps every drawing's PNG (`fallbackReasons: { helper_stale }`).

## [2.11.0] - 2026-10-03

### Added

- `export-notes-html` can render classic PencilKit drawings as SVG. Pass
  `vectorDrawings: true` to decode them through the public native helper, as
  `get-note-drawings` does, instead of using Notes' fixed-size PNG. The SVG is
  embedded or written to the sidecar directory under the same size limits as
  other assets. The option is off by default: without it every drawing keeps
  the PNG and the helper never runs. Paper drawings keep the PNG either way. A
  drawing that cannot be decoded (helper not built, decode error, stroke limit,
  too large) falls back to the PNG without failing the export, and the new
  receipt field `vectorDrawings` counts SVG and PNG drawings with the fallback
  reasons.

## [2.10.0] - 2026-10-02

Split out of #262 per the maintainer's review.

### Added

- `query-notes` has two more `has:` facets. `has:url` matches a link preview
  card (a `public.url` attachment), which still counts as `has:link`, as
  inline links do. `has:map` matches a map attachment
  (`com.apple.mapkit.map`).
- `query-notes` has a `quicknote` flag, also written `is:quicknote`. It reads
  the database's Quick Note flag (`ZISSYSTEMPAPER`), the same one
  `list-special-notes kind=quick-notes` uses. On a store without that column
  it matches nothing, like the other metadata flags.

### Changed

- **Behavior change in `query-notes`:** a bare `quicknote` (or `-quicknote`)
  in a query used to be an ordinary word that matched a note's title or body.
  It is now the Quick Note flag, so those queries return different notes.
  Quote the word (`"quicknote"`) to search it as text, as with `"pinned"`.
  `search-notes` is not affected: it passes the caller's text as one literal
  term and never parses query syntax.
- `query-notes` `scanLimit` now goes up to 10000 (it was 5000). The default
  stays 500. A larger scan decodes more note bodies, so it takes longer.
  `search-notes`' database body search keeps its 5000-note window, now a
  fixed `SEARCH_CONTENT_SCAN_LIMIT` rather than following the query ceiling,
  because `search-notes` has no scan parameter.

## [2.9.35] - 2026-10-02

### Fixed

- `add-attachment`'s NoteStore verification of a PDF on macOS 27 (#236) now
  checks more than the new row's bytes. The row's type must fit the file's
  extension, and when the decoded note body lists attachments it must
  reference the new one, so a stray row or a file Notes has not placed in the
  note is no longer reported as success. A row that fails either check is an
  error that names the attachment and says not to attach the file again. The
  existing poll for database lag now also waits for the body to reference the
  row, and the returned `contentHash` is read after verification finishes
  instead of right after insertion, so it matches the note when Notes writes
  the body late and the next guarded write does not fail with a revision
  conflict. Follow-up to #240. Only the database path changed. A note whose
  body lists no attachment yet cannot be checked against the body, and that
  part of the check is skipped.

## [2.9.34] - 2026-10-02

### Security

- **`brace-expansion` 1.1.18 → 1.1.21 and 5.0.9 → 5.0.12, clearing GHSA-q2hr-2g5m-vwhr (medium) — dev toolchain only, not in the shipped bundle.** A further incomplete-fix variant of the same unbounded-expansion class as GHSA-mh99-v99m-4gvg. Per the advisory's reported ranges, only the 1.x and 5.x lines were vulnerable; the 2.x floor (2.1.4) is untouched. Reached via eslint → minimatch on both lines, so development scope only. `pnpm-workspace.yaml`'s two-sided override ranges are raised accordingly. Clears Dependabot alerts #33 and #32.

## [2.9.33] - 2026-09-30

### Changed

- Dependency bump via Dependabot; committed bundle rebuilt. (automated)

## [2.9.32] - 2026-09-29

### Security

- Raised the `fast-uri` override floor to `>=3.1.7 <4` (GHSA-58mr-gqgx-xq4g,
  high). `fast-uri` is in the shipped bundle (via
  `@modelcontextprotocol/sdk` -> `ajv`).
- Raised the `ip-address` override floor to `>=10.5.1 <11`
  (GHSA-2vr4-cq9g-pvrc, medium). Not in the shipped bundle (reached via
  `@modelcontextprotocol/sdk` -> `express-rate-limit`, dev/transitive only).

## [2.9.31] - 2026-09-26

### Fixed

- Clients that pass the model only a tool result's text, such as Claude
  Desktop, can now complete guarded writes (#264, reported by @aaronaccessvr).
  The `contentHash` revision token that `update-note`, `append-to-note`,
  `delete-note`, `add-native-tags`, `add-attachment` and the other guarded
  writes require as `expectedContentHash` was returned only in
  `structuredContent`, which those clients drop, so every guarded write failed
  with a revision conflict. Every result that has `structuredContent` now ends
  with one more text block, `structuredContent: {...}`, holding the same data
  as a single JSON line, as the MCP spec recommends for backward
  compatibility. An audit found the gap across most tools registered in
  `src/index.ts`: `get-note-content` (`contentHash`, `writable`,
  `nativeTags`, `links`), `get-native-objects` (`contentHash`, `nativeTags`,
  object and checklist ids; its text was only "Native objects read from the
  exact note"), `create-note`, `update-note` and `append-to-note` (the new
  `contentHash`), `delete-note` (`guardContentHash`), `list-native-tags` for a
  folder, stable `identifier` UUIDs on list and read tools, and the `code`,
  `committed` and `indeterminate` of every error result, including the SDK's
  input-validation errors. Tools whose text already is that JSON (the native
  and direct-operation tools, `get-note-by-id`, `get-note-details`,
  `export-notes-json`) get no extra block. A long value the text already
  shows, such as the note body, appears as `"[shown in full above]"` rather
  than twice; if the line would still exceed 16 KB, fields over 1 KB are left
  out and named in `_omitted`. `structuredContent` itself is unchanged. The
  wrapper is installed on the server before any tool registers, so tools
  added later get it too.

## [2.9.30] - 2026-09-25

2.9.29 was never published: a timing flake failed CI on main after it merged,
so the publish step did not run. 2.9.30 is the first release that includes
2.9.29's fix (#261), described below.

### Fixed

- The `execution options` tests for `executeAppleScript` asserted an exact
  process timeout, but each attempt's timeout is computed as
  `deadline - Date.now()`, so a millisecond ticking between the two calls read
  29999 instead of 30000 and failed CI. They now freeze `Date.now`, so they
  check the configured value deterministically. Test-only change.

## [2.9.29] - 2026-09-25

### Fixed

- The Background Operations tools (`create-table`, `append-native`,
  `create-checklist-item(s)`, `set-note-pinned`, `add-native-tags` and the
  others that take `scopeText`) now refuse a `scopeText` found only in the
  note's title line, before running the Shortcut. The bridge's Find Notes step
  matches `scopeText` against the note's body, which leaves out the title, so
  such a request was always refused by the Shortcut. On macOS 27.2 a title
  phrase was refused on every try while a phrase from below the title worked
  seconds later on the same note (#248). The error says to pass a phrase from
  below the title, and nothing is written; the error result carries
  `code: "validation_error"`, `committed: false`, `indeterminate: false`.

## [2.9.28] - 2026-09-24

### Security

- `analyze-svg`'s `path` and the Markdown template tools' `templateFile`
  (`export-notes-markdown`, `validate-markdown-template`,
  `save-markdown-template`) are now read under the same policy as
  `create-note`'s `contentPath` and the attachment tools, through the shared
  `readAllowedFile` helper. That means a regular file in home, temp or
  `/Volumes`. Hidden paths and `~/Library` outside iCloud Drive and
  `~/Library/CloudStorage` are refused, and so are hidden entries inside those
  two. The check runs on the literal path, again after realpath and again
  after open. The file is opened with `O_NONBLOCK` and must be a regular,
  non-empty file. `APPLE_NOTES_MCP_ALLOW_PRIVATE_CONTENT_PATHS=1` covers both.
  Before, both paths were bounded only by those roots, so a prompt could point
  `templateFile` at `~/.docker/config.json` or another credential JSON.
- Refusals and parse errors from both tools no longer quote the file.
  `analyze-svg` refuses a file whose first element is not `<svg>` before any
  error can name one of its tags or attributes, and a disallowed named entity
  is no longer echoed. Template JSON errors already reported only line and
  column.

### Fixed

- A scope-guard refusal (`Scope guard failed: …`) is now `revision_conflict`
  with `committed: false`. Before, its "read the note's current folder … before
  retrying" advice matched the unverified-write rule, so it came back as
  `verification_failed` with `indeterminate: true`, although the guard runs
  before anything is written.
- A read refused by that policy ("Refusing to read …") is `validation_error`
  rather than `operation_failed`, as a refused write already was.

## [2.9.27] - 2026-09-24

Data-correctness fixes across reads, counts, guards and exports, contributed by
@oliverames in #258.

### Fixed

- `get-note-blocks` no longer reports the empty line before a checklist item
  appended on macOS 27.2 as a second checklist block with the same item id
  (#192). That item's run starts on the preceding newline; the empty line now
  follows the same first-non-newline rule the checklist readers use. Note text
  that starts with U+FEFF is no longer cut by one character when decoded, which
  made every run length overflow and failed the read with `invalid-runs`.
- `query-notes`: a body predicate on a locked or undecodable note is now
  unknown rather than false, so its negation (`-body:x`, `-has:attachment`,
  `NOT tag:y`) no longer matches that note either (#182). A definite metadata
  branch still decides, so `-body:x OR pinned` matches a pinned locked note.
- `get-note-tables` reads the tables of a note that also holds a `tel:` or
  `sms:` link (#193). It used the strict rich-text read that write guards need,
  which refuses those schemes; tables never feed a rewrite, so that read now
  leaves such links out instead.
- `rename-folder` `expectedParentId` and `delete-folder-by-id`
  `expectedAccountId` accept a Notes UUID or numeric key, like the other folder
  and account inputs (#190), so `list-folders`' `parentIdentifier` works there.
- `transcribe-note-audio` (#231): a speech-model download with
  `downloadAssets: true` now counts against the take's deadline, so the helper
  answers before the server stops waiting and a long download no longer turns
  a take into `indeterminate`. The response is fitted to the size limit
  measuring both copies of the transcript (text and structured content), and
  `responseOversized: true` says when the transcripts had to be dropped. Before
  macOS 26, Speech Recognition access that was never requested now returns
  `permission_not_requested` instead of advice to allow an app that System
  Settings does not list yet.
- `get-note-drawings` (#230): ink removed with the pixel eraser no longer comes
  back; a partly erased stroke is returned as its visible pieces
  (`masked: true`) and `hiddenStrokeCount` counts fully erased strokes. A
  drawing with no strokes no longer fails with `encode_failed` (its bounds are
  zeros), and the helper exits non-zero whenever it writes that fallback error.
  A stroke cut by the point limit now reports the points returned and
  `pointsTruncated: true`. Past the response limit, points and then SVG are
  dropped from the decoded result (`svgOmitted`) without running the helper
  again, and a result that still does not fit is an error.
- `list-note-links` no longer fails with a TypeError, or reports a negative
  `notesWithoutBody`, when a note enters the scope between its note read and
  its body reads (#217).
- Folder scope guards: a `forbiddenAncestorFolderIds` entry that matches no
  folder now fails the guard instead of passing every write, and scope ids are
  compared in the spelling Notes returns, so a zero-padded key cannot slip
  past (#215). `delete-note` compares a guard note with the target in
  canonical form and the delete script refuses a guard whose live id is the
  target's, so no spelling of the same note can guard its own delete (#214).
- `export-notes-markdown` and `export-notes-html` (#209, #210): a folder export
  cut at `limit` now says so with `truncated: true`. An assets directory that
  cannot be created fails the export with `[invalid-path]` instead of marking
  every attachment unavailable in a successful export. An unreferenced file or
  PDF with no preview image no longer throws a TypeError in HTML export.
- Verification no longer throws on a numeric reference past U+10FFFF
  (`&#1114112;`, `&#x110000;`), which turned a committed write into an error;
  such a reference decodes to U+FFFD as in HTML (#211).
- Attachments (#202, #203): `list-paper-attachments` sets
  `fallbackImageStale` and `export-paper-image` sets `stale` when Notes'
  recorded rendering is missing and an older one was used. `export-attachments`
  reports Notes' own renderings (a drawing's PNG, a scan's PDF) as
  `exportedKind: "fallback"` with that format's extension instead of an
  `"asset"` under the stored filename, marks attachments the body no longer
  shows with `inBody: false`, and no longer exports the children of a container
  Notes has deleted.
- When stdin closes while a request is still being handled (for example
  `transcribe-note-audio`), the server now answers it before exiting, waiting
  up to 30 seconds, instead of exiting as soon as stdout drains (#186).
- Word counts (`wordCount`, `words:`, `list-recent-notes` `wordCounts`, and
  transcription word counts) split Chinese, Japanese, Thai, Lao, Khmer and
  Myanmar text at word boundaries instead of counting each unspaced run as one
  word (#244). `body:` and `matchedIn` now share one definition of the body.
- `create-note` with Markdown no longer refuses a valid folder because another
  account has a smart folder with the same path (#245). It refuses only when
  the path is a smart folder in every account that has it; the move still
  refuses a smart folder in the account the note landed in.
- `add-attachment-from-pasteboard` refuses several copied images or PDFs
  (`multiple_items`) instead of attaching only the first, and takes the PDF
  when a copy offers both a PDF and a raster preview of it (#238).
- `get-native-objects` reads a note that also holds a `tel:` or `sms:` link,
  using the same read-only path as `get-note-tables` (#193); it used the strict
  read that write guards need and failed on those links.
- `get-note-structure` counts words with the shared word count, so its
  `wordCount` equals the `words:` filter and the other tools' counts: a run of
  punctuation is no longer a word, and unspaced scripts are split (#244).
- Markdown and HTML exports, `export-attachments` and `list-attachments` paths
  flag a Notes rendering taken from an older generation because the recorded
  one is missing (`stats.staleRenderings`, `stale: true`, `fallbackStale`),
  as `list-paper-attachments` already does (#203).

## [2.9.26] - 2026-09-24

### Security

- `add-attachment` and `create-note-with-attachment` now read their `path`
  under the same scope `create-note`'s `contentPath` got in 2.9.24: a regular
  file in home, temp or `/Volumes`, with hidden paths (`~/.ssh`, `~/.config`, a
  project `.env`) and `~/Library` outside iCloud Drive and
  `~/Library/CloudStorage` refused, checked on the literal path and again after
  realpath, so a symlinked directory, a letter-case variant (`~/library`) or a
  `/Volumes` alias cannot slip past. Before, both tools opened any absolute
  path, so a prompt could attach `~/.ssh/id_ed25519` to a note that syncs to
  iCloud (the same class as #195), and a FIFO blocked the server on open; the
  file is now opened with `O_NONBLOCK` and must be a regular file.
  `APPLE_NOTES_MCP_ALLOW_PRIVATE_CONTENT_PATHS=1` covers both tools as well as
  `contentPath`. A refused read is `validation_error` with `committed: false`
  (or `committed: true` once `create-note-with-attachment` has created its
  note). Both paths now share one helper, `readAllowedFile` in
  `src/utils/attachmentFs.ts`. Found while reviewing @oliverames's #256.

## [2.9.25] - 2026-09-24

### Fixed

- Error codes no longer depend on words inside a note title. Classification
  matched the whole message, and messages quote the title, so a missing note
  titled "Meeting timed out" came back as `timeout_indeterminate` with
  `indeterminate: true`, and one titled "Draft uncertain" as
  `verification_failed`. Double-quoted text is now removed before the rules
  run, the note-not-found responses in `src/index.ts` set `not_found`
  directly, and the AppleScript error mapping no longer reads a title such as
  "Lost connection plan" or "Access denied log" as a dropped connection or a
  permission refusal (#185).
- A Notes UUID or numeric key that cannot be resolved now keeps its code.
  Resolution runs in the input schema, so the MCP SDK reported the failure as
  a validation error with no `structuredContent`. Every input-schema rejection
  now carries `code: "validation_error"` and `committed: false`, and an
  unresolved identifier carries `not_found` or `full_disk_access_missing`
  (#190).
- A write tool (`create-note`, `update-note`, `append-to-note`, `insert-link`,
  `delete-note`, `move-note`, `create-folder`, `delete-folder`,
  `batch-delete-notes`, `batch-move-notes`) that fails with
  `notes_unavailable`, such as "Lost connection to Notes.app", now reports
  `indeterminate: true`, since the write may have landed (#185).
- `get-capabilities` reported `paragraphLinks` and `audioTranscription` as
  `not_implemented` although `list-note-paragraphs`, `get-paragraph-link`,
  `get-audio-transcripts` and `transcribe-note-audio` ship. Both are now
  database reads gated on Full Disk Access, and `fullDiskAccessReads` lists
  every tool that requires Full Disk Access. A test checks that each tool the
  matrix names is registered (#184).
- `create-checklist-items` reported an item as `not-written` when the readback
  after a bridge run threw, although the item may have landed, so a retry
  could duplicate it. Any failure after the run starts is now `uncertain`, and
  a readback that throws inside the shared background write path is
  `verification_failed` with `indeterminate: true`. An `ok: false` result is
  now an error result with a `code`, always includes `landed`, and omits
  `contentHash` after an uncertain item (#201).
- `delete-folder-by-id` could report a plain error with no outcome after
  Notes.app accepted the delete, when the existence readback or the store
  tombstone read threw. The first is now `verification_failed` with
  `indeterminate: true`, and the second leaves `storeTombstoned: false` (#219).
- `delete-note` reported a note as deleted when the re-read of its original
  folder failed. That case is now `verification_failed` with
  `indeterminate: true`, and `batch-delete-notes` lists it as uncertain (#195).
- `export-attachments` returned success when every copy failed. It now returns
  an error with `code: "operation_failed"` when nothing was exported and at
  least one copy failed; the per-attachment results are kept (#202).
- `create-note-with-attachment` told the caller to attach with
  `add-attachment` after any attach failure, including one where the file may
  already be in the note. That hand-off is now used only for failures before
  insertion; after insertion the error is `verification_failed` with
  `indeterminate: true` and asks for a read first (#196). Every failure after
  the note is created carries `committed: true`, so a pre-insertion revision
  conflict no longer reads as `committed: false` and invites a retry that
  would create a second note.
- `insert-link` now reports "The text was written, but link verification
  failed" with `committed: true`, and keeps the append step's own error code
  when that step fails (#212).
- The private helper client no longer calls a crash or an oversized response a
  timeout. Only `ETIMEDOUT` is a timeout; a helper ended by a signal reports
  `helper_crashed` with the signal's name, and output past the buffer limit is
  `invalid_response`. A helper timeout is `operation_failed` rather than
  `timeout_indeterminate`, since every helper action is a read. A zero or
  negative `APPLE_NOTES_MCP_PRIVATE_HELPER_TIMEOUT_MS` falls back to the
  default instead of failing with `ERR_OUT_OF_RANGE` (#204).
- `get-note-blocks` and the Markdown and HTML exports map note reader
  failures by their own code: undecodable data (`invalid-runs`,
  `malformed-protobuf`, `decompress-failed`) is `unsupported` rather than
  `validation_error`, and `no-body` and `query-failed` are `operation_failed`
  (#192). `list-smart-folders` on a database without the smart folder columns
  is `unsupported` (#191).
- `get-audio-transcripts` treated a folder or attachment key as a note with no
  audio. The note lookup now requires an `ICNote` row, so such an id is
  `not_found` (#194).
- `executeAppleScript` with `maxRetries: 0` threw "Cannot read properties of
  null". Zero now means one attempt.

## [2.9.24] - 2026-09-24

### Fixed

- `analyze-svg` no longer builds a whole flattened subpath before charging it
  to the geometry budget. A single cubic can flatten to 65,536 points, so a
  1 MiB path of short cubics under a large `transform` could exhaust the Node
  heap before `svg_complexity_limit` was raised. Points are now charged as they
  are emitted, and the coordinate limit is checked on each subpath's control
  points before flattening (a flattened curve stays inside them), so such a
  file is refused with `svg_geometry_invalid` without subdividing anything.
- `analyze-svg` resolves CSS escapes before looking for `url(` and `@import`,
  so `u\72 l(https://…)` is refused like `url(https://…)`, and removes ASCII
  tab, newline and carriage return from an `href` before the scheme check, as
  a browser's URL parser does, so `java&#9;script:` is refused.
- `analyze-svg` now follows the cascade and CSS keyword rules browsers use:
  a later `display` declaration can show content an earlier `display="none"`
  hid, keywords such as `NONE` (including `fill` and `stroke`), `EvenOdd` and
  `Round` match case-insensitively,
  and a plain `href` wins over `xlink:href`, as in SVG 2.
- The SVG reader checks duplicate attributes with a set instead of a scan per
  attribute (a 1 MiB element took tens of seconds), links each element's
  namespace scope to its parent instead of copying it, and caps an element at
  1,024 attributes and a document at 1,024 namespace declarations.
- Reading a template (`templateFile`, the saved template library), a hashed
  export asset, or a copied file for `add-attachment-from-pasteboard` opens the
  file with `O_NONBLOCK`, so a FIFO at that path is refused as not a regular
  file instead of blocking the server's event loop.
- `save-markdown-template` removes its temporary file when writing it fails,
  and reports a template it cannot open for a reason other than a symbolic link
  (for example `EACCES`) as that error instead of `unsafe-path`.
- A templated Markdown export copies an asset to a temporary name and links it
  into place, so an interrupted copy no longer leaves a truncated file under
  the content-hashed name that every later export reported as `name-taken`.
- `create-note`'s `contentPath` refuses hidden paths (any component starting
  with `.`, such as `~/.ssh`, `~/.aws` or `~/.config/gh/hosts.yml`) and
  `~/Library`, which hold keys, tokens and app data, unless the server sets
  `APPLE_NOTES_MCP_ALLOW_PRIVATE_CONTENT_PATHS=1` (#195). iCloud Drive
  (`~/Library/Mobile Documents`) and cloud storage folders
  (`~/Library/CloudStorage`: Dropbox, Google Drive, OneDrive) stay readable,
  since they hold documents. It also opens the
  file with `O_NONBLOCK` and, after opening, resolves the path again and
  requires it to name the same file as the open descriptor, since
  `O_NOFOLLOW` only guards the last path component.
- `export-attachments` passes a stored attachment identifier through the same
  one-component check as file names, with a constant fallback, and refuses any
  destination whose directory is not the export directory.

## [2.9.23] - 2026-09-24

### Documentation

- The README's Author section now has a Contributors list crediting
  Oliver Ames (@oliverames) for his many merged pull requests and bug reports.

## [2.9.22] - 2026-09-24

### Documentation

- The README's opening paragraph now says what the server does and which
  clients it is documented for, and a short Contents list links the main
  sections. A new "Other MCP clients" note gives the stdio command any client
  can run.
- The Features table now covers native tags, checklist and table creation,
  pinning, links, paragraph structure, Markdown and HTML export with templates,
  adding attachments, audio and drawings, and incremental sync.
- Stale limitations are corrected: pin state can be set with `set-note-pinned`,
  links can be inserted with `insert-link` and `insert-note-link`, checklist
  items can be created through Shortcuts, and writes take exact IDs rather than
  titles.
- The native background tools (`append-native`, `create-checklist-item`,
  `create-table`, `set-note-pinned`, `remove-native-tags`,
  `replace-native-tag`, `insert-note-link`), `add-native-tags` and
  `get-native-objects` now have parameter tables. `move-note` documents
  `account`, `append-to-note` documents `scopeText`, and `update-note`,
  `append-to-note`, `delete-note` and `move-note` document `timeoutSeconds`.
- The environment variable table adds `APPLE_NOTES_MCP_PUBLIC_HELPER_DIR`,
  `APPLE_NOTES_MCP_PUBLIC_HELPER_TIMEOUT_MS`, the three Shortcut name
  overrides, and `APPLE_NOTES_MCP_PASTEBOARD_NAME`, and no longer describes a
  private-helper timeout as an uncertain write.
- The Full Disk Access list adds `query-notes`, `get-native-objects`,
  `get-note-tables`, `list-smart-folders`, `delete-folder-by-id`,
  `get-note-drawings`, `transcribe-note-audio` and `native-note-state`.
- `package.json` has a fuller description (mirrored to the GitHub repository
  description) and more search keywords.
- `docs/APPLESCRIPT-LIMITATIONS.md` no longer says pin state cannot be set or
  links cannot be inserted: its pinned-notes and note-to-note-links conclusions
  now keep the AppleScript finding and name `set-note-pinned`,
  `list-note-links`, `insert-link` and `insert-note-link` as the routes the
  server uses instead.
- Thanks to @oliverames for auditing the README against the live tool list and
  input schemas (#254).

## [2.9.21] - 2026-09-24

### Documentation

- `get-note-content`'s tool description no longer says every mutation refuses
  attachment-bearing notes. It now states each route: `update-note` refuses a
  full-body replacement, `append-to-note` with `scopeText` appends natively at
  the end and keeps the attachments, `add-attachment` adds a file, and
  `move-note` / `delete-note` work as usual. The README's lossy-body warning
  gets the same correction.
- The README and `docs/APPLESCRIPT-LIMITATIONS.md` no longer claim that typed
  `#hashtags` become real Notes tags. Text written through AppleScript stays
  plain text; `get-note-content` reports it as textual `hashtags`, and native
  tags are written with `add-native-tags`. This matches the `get-note-content`
  and `list-native-tags` sections. Thanks to @oliverames for spotting both in
  #252.

## [2.9.20] - 2026-09-24

### Documentation

- The bundled skill (`skills/apple-notes/SKILL.md` and its generated copies)
  now matches the current tool set. Its tool tables list `append-native`,
  `insert-note-link`, `set-note-pinned`, `get-folder-by-id`, `rename-folder`,
  `create-table`, `create-checklist-item`, `get-native-objects`, and a Native
  Tags group (`native-tags-status`, `add-native-tags`, `remove-native-tags`,
  `replace-native-tag`), and `list-folders` mentions the `smartFolder` flag.
- The skill no longer says `append-to-note` refuses notes with attachments. It
  routes them, like other notes with native objects, to native end-append with
  `scopeText`; only `update-note` refuses them. The skill now also names the
  other reasons `update-note` refuses a note (`writable: false`: checklists,
  native tags, and superscript, subscript, alignment, or highlight), explains
  link preservation and `allowLinkChanges`, and says to start an HTML
  `newContent` with the title line.
- Formatting guidance adds rules for list items (one line of inline text, no
  block elements, no empty items, no `<br>` to fake sub-items), plain-text
  titles, text color, formatting that makes a note unwritable, `<blockquote>`,
  and native tables. Formatting Limits now point to the Markdown route for
  block quotes, highlights, and real headings, and say dashed lists have no
  route. Verification notes that plain text shows neither list markers nor
  table text and points to `get-note-blocks` and `get-note-tables`.
- Error handling covers `create-note`'s "may have been created" result and
  `update-note`'s readback mismatch: read the note instead of retrying.
  The smart-folder refusal list now includes `create-note-with-attachment`
  and `create-folder` paths.

## [2.9.19] - 2026-09-24

### Fixed

- `create-table`, `append-native`, `create-checklist-item(s)`,
  `set-note-pinned` and the native-tag tools no longer report a Background
  Operations Shortcut that ran nothing as an uncertain write (#248). The
  Shortcut ends in `…_REFUSED` when its Find Notes step does not return
  exactly one note with the exact title and scope text, and exits 0, so the
  server ignored it and `create-table` said only "Native table cells not
  verified" with `indeterminate: true`. The refusal is now read from the
  Shortcut's output and named in the error, and a Shortcut that stops with its
  own action error (for example "The action “Find Notes” could not run") is
  passed through the same way. When either happens and the note reads back
  unchanged, the result is `code: "operation_failed"`, `committed: false`,
  `indeterminate: false`, so a caller knows a retry is safe;
  `create-checklist-items` reports that item as `not-written`. A timeout, or a
  failed readback on a note that did change, is still indeterminate.
- The same tools no longer call a write "uncertain" when the Background
  Operations Shortcut is not installed at all: the Shortcut never ran, so the
  error is now `code: "shortcut_not_installed"`, `committed: false`,
  `indeterminate: false`, instead of `verification_failed` with a
  "Native table cells not verified" prefix (found while live-testing #248).

## [2.9.18] - 2026-09-24

### Fixed

- `add-attachment`, `create-note-with-attachment`, and
  `add-attachment-from-pasteboard` no longer report a written file between
  25 and 64 MiB as `verification_failed` / `indeterminate` (#243). The
  post-write check read Notes' copy through the base64 fetch path, capped at
  `APPLE_NOTES_MCP_MAX_ATTACHMENT_BYTES` (25 MiB by default), below the
  64 MiB the tools accept, so an agent could attach the same file twice. The
  check now saves Notes' copy and compares its size and a streamed SHA-256
  with the source through one `O_NOFOLLOW` descriptor, with no cap of its
  own. The NoteStore fallback (#236) streams its hash the same way.
- `list-folders` marks smart folders with `smartFolder: true` (and
  `(smart folder)` in the text list) when Full Disk Access lets it read the
  Notes database (#247). Notes' AppleScript lists smart folders like ordinary
  folders, at least on macOS 27, and has no folder-type property, so they were
  indistinguishable there. The `folderStore.ts` module comment, which said
  `folders of account` omits smart folders, now says the opposite, and the
  `list-smart-folders` description and smart-folder refusal text no longer
  imply `list-folders` shows only ordinary folders.

## [2.9.17] - 2026-09-24

### Added

- `add-attachment-from-pasteboard` attaches the image, PDF, or file on the
  pasteboard to an exact note. The pasteboard is read once through AppKit's
  public `NSPasteboard` (a constant JXA script with inputs passed as argv, no
  native build) and frozen into a private 0700 temporary directory: a copied
  file's bytes are copied with `O_NOFOLLOW`, and image or PDF data is written
  from the preferred type (PNG, JPEG, HEIC, GIF, TIFF, PDF). The change count
  is compared before and after the read, and the pasteboard is never written.
  The frozen file goes through `add-attachment`'s verified path, including its
  `filename` override; a name without an extension gets the pasted type's
  extension. The result adds `source` (kind, type, default filename).
  `APPLE_NOTES_MCP_PASTEBOARD_NAME` points the tool at a private named
  pasteboard for testing, so live tests never touch the user's clipboard.
- Paste privacy (macOS 15.4+): before reading the general pasteboard the tool
  checks `NSPasteboard.accessBehavior` and reads only when it is
  `alwaysAllow`, or `default`/`ask` with the `allowPasteAlert: true`
  argument (which lets macOS show its paste alert). Otherwise it reads nothing
  and returns `permission_denied` with `pasteboardCode:
"pasteboard_access_denied"` and the `accessBehavior`. `alwaysDeny` is never
  overridden. macOS before 15.4 has no such property and reads as before.
- The note is resolved and `expectedContentHash` checked (and a malformed
  `filename` refused) before the pasteboard is read, so an invalid request
  never captures the clipboard.
- Several copied files are refused with `pasteboardCode: "multiple_files"`
  and a `count`, rather than attaching only one.
- Pasteboard errors use the coded error envelope (`code`, `pasteboardCode`,
  `committed: false`); `unsupported_content` lists the pasteboard types it
  found and the supported ones. The read honors the per-call automation
  timeout and `APPLE_NOTES_MCP_TIMEOUT_MS`, and a timeout is reported as
  `pasteboard_timeout`.
- Known limitation (#236): a pasted PDF, like one sent to `add-attachment`,
  is inserted but reported as uncertain on macOS 27, because AppleScript does
  not list PDF attachments.

## [2.9.16] - 2026-09-24

### Added

- Markdown template library tools: `list-markdown-templates`,
  `show-markdown-template` (portable form, or `expanded` with every rule),
  `validate-markdown-template` (by name, inline JSON or file; returns every
  problem with a JSON path), `save-markdown-template` (lowercase slug names,
  create-only unless `force`, validated first, 256 KiB cap, written to a
  temporary file and moved into place with mode 0600 in a 0700 directory) and
  `delete-markdown-template`. Built-in names are reserved. Listing skips
  unreadable, invalid and symlinked entries and counts them.
- `export-notes-markdown` `template` also accepts a saved template's name.
- `APPLE_NOTES_MCP_TEMPLATE_DIR` sets the library directory (default
  `~/Library/Application Support/apple-notes-mcp/templates`).
- The capability matrix lists the library as `markdownTemplateLibrary`.
- `validate-markdown-template` and `save-markdown-template` read
  `templateFile` with the same rules as `export-notes-markdown` (`.json`
  only) and return none of a file's contents when it is not a template.

## [2.9.15] - 2026-09-24

### Added

- `export-notes-markdown` accepts `template` (built-in `standard-markdown` or
  `obsidian`) or `templateFile` (a JSON template in an allowed location). A
  template is portable, data-only JSON (schema version 1) with 43 rules for
  every block style, inline format, highlight color, attachment kind,
  per-note header and footer, and note separator; five rule modes (`wrap`,
  `linePrefix`, `pattern`, `plain`, `omit`); line or paragraph joins; an
  inline nesting order; `{{placeholder}}` tokens with `:raw` and `:yaml`
  modifiers for YAML front matter (title, dates, folder, account, tags, ids);
  rich-link images with italic captions; and asset modes `copy`,
  `reference` and `omit` with relative or absolute links. Validation reports
  every problem with a JSON path before any note is read
  (`[invalid-template]`). Templated copies get stable content-hashed names,
  are reused on repeat exports, and never replace a different file.
  Templated receipts add `template`, `warnings` (seven codes, such as
  `missing_asset`) and `assetFiles`. docs/markdown-templates.md documents the
  schema.
- Template errors never quote the template file's contents: a JSON syntax
  error reports only its line and column, a wrong value is reported by its
  allowed values or type, long keys and placeholders are shortened, and a
  file without `"schemaVersion": 1` gets that one error and nothing else.
  `templateFile` must end in `.json`.
- Templated exports read each note's metadata (UUID, dates, folder, account)
  only when a rule or asset setting uses one of those placeholders, so a
  `standard-markdown` export runs no extra database reads.
- `src/utils/markdownTemplate.ts` (schema, validation, built-ins),
  `templateRender.ts` (renderer; `standard-markdown` output is tested equal
  to the default renderer), `templateAssets.ts` (hashed and reference
  writers, template file reads), and `readExportNoteMeta` in
  `noteExportData.ts` (UUID, dates, folder and account, read-only, with
  feature-detected columns and a bound note key).

### Unchanged

- `export-notes-markdown` without a template produces the same output as
  2.9.14.

## [2.9.14] - 2026-09-24

### Added

- `search-notes` and `query-notes` results report `matchedIn`: `["title"]`,
  `["body"]`, or `["title", "body"]`, saying where the search text occurs
  (the body is the text after the first line). It is computed from note text
  the search already decoded, with no extra AppleScript call. `query-notes`
  looks for a `title:` term only in the title and a `body:` term only in the
  body, and returns an empty list when a note matched only through a non-text
  branch such as `pinned OR x`. The field is omitted when the text is not
  available: locked or undecodable notes, queries without a text term, and
  AppleScript searches without `includeWordCount`.
- `includeWordCount` on `search-notes` and `query-notes` adds `wordCount` per
  result (`null` for locked or unreadable notes), the same count the
  `words:` filter uses. When a search did not already read bodies (an
  AppleScript title or content search, or a metadata-only query), the
  returned notes' bodies are read in one batched read-only database query.
  For `search-notes` that read also adds `matchedIn`; without Full Disk
  Access the results are unchanged and `wordCountUnavailable` says why.
- The text output appends these details to each result line, for example
  `· matched in title, body · 245 words`.

## [2.9.13] - 2026-09-24

### Fixed

- Smart folders are refused as destinations. AppleScript resolves a smart
  folder by name like any other folder and Notes.app accepts `move` and
  `make` against it: `move-note` and `batch-move-notes` sent the note to
  Recently Deleted while reporting that the folder may not exist, and
  `create-note` stored the new note inside the smart folder, where no folder
  shows it, while reporting failure. `create-note` (every route),
  `create-note-with-attachment`, `move-note`, `batch-move-notes`, and
  `create-folder` (any path segment) now refuse a destination that names only
  a smart folder with `Refused: "<path>" is a smart folder…` and
  `structuredContent` `{ code: "unsupported", committed: false, reason:
"smart_folder_destination" }`, before anything is written. An ordinary
  folder with the same name as a smart folder is still found. Smart folders
  are identified read-only from the NoteStore database with the
  `list-smart-folders` reader, so the guard needs Full Disk Access; without
  it, destinations resolve as before.

## [2.9.12] - 2026-09-24

### Fixed

- A note holding a large image can be read and deleted again (#237). This
  follows up #242, which explained the failure but left it in place. Notes.app
  returns a body with each inline image embedded as base64, so a 40 MB TIFF
  makes a body of about 110 MB. That exceeded the 64 MB AppleScript output cap,
  and because Node stops osascript with the same signal it uses for a timeout,
  `get-note-content` reported a 30-second timeout and retried. Body reads now
  accept up to 512 MB (the longest string Node.js can hold).
- `delete-note` and `batch-delete-notes` no longer refuse a note whose body is
  over 5 MB. They embedded the reviewed body in their AppleScript, and a single
  5 MB image already exceeds that limit. A longer body is now written to a
  private temporary file (mode 0600 in a fresh directory, removed afterwards)
  that the delete script reads, so the comparison before the delete still
  covers the whole body, including a `guardNoteId` body. The `contentHash` of
  every note is unchanged.
- Output past the AppleScript output cap now fails at once with an error that
  names the cap, instead of being reported as a timeout and retried. A body
  read that still overflows is explained by #242's message as a size limit:
  it names the note's large attachments and says that retrying or a longer
  `timeoutSeconds` will not help, rather than suggesting a longer timeout.
  `APPLE_NOTES_MCP_MAX_BUFFER` values past the longest string Node.js can hold
  are clamped to it.

## [2.9.11] - 2026-09-23

### Added

- `transcribe-note-audio` transcribes a note's voice recordings and audio
  attachments on this Mac with the Speech framework, through the public native
  helper. Recognition is on-device only (`SpeechAnalyzer` on macOS 26+,
  `SFSpeechRecognizer` with on-device recognition required before that). Takes
  a BCP-47 `locale`, an optional `attachmentId`, `includeText`,
  `downloadAssets`, and `maxSeconds`. Each recording and take reports `ok`,
  `partial`, `error` (with a code), or `indeterminate` when the helper timed
  out. Audio files are located read-only from the recording's takes and their
  media rows, and resolved only inside the note's account folder with the same
  path helpers `list-attachments` uses. Call-level errors use the coded error
  envelope: `validation_error` for a malformed `locale` or `maxSeconds`,
  `not_found` for an `attachmentId` that is not one of the note's audio
  attachments, and the same helper and note codes as `get-note-drawings`.
- The server never asks for Speech Recognition access. The helper reads the
  current authorization status first and returns `permission_required`, with
  where to grant access (System Settings > Privacy & Security > Speech
  Recognition, for the app running the server), instead of prompting. Before
  macOS 26 the recognizer needs that grant; on macOS 26+ an explicit refusal
  stops `SpeechAnalyzer` too. Permission is decided from that status, not from
  error text. The helper's Info.plist carries no Speech usage description.
- Transcription runs the helper asynchronously, so the server keeps answering
  other requests. Cancelling the MCP request kills the running helper, and
  `maxSeconds` (default 900, 30 to 3600) caps the whole call across takes; a
  take that is not started in time reports `time_limit`.
- A language whose on-device speech model is not installed returns
  `asset_unavailable` at once. `downloadAssets: true` lets macOS download it.
- The public native helper gains a `transcribe` action, added to the
  server's action allowlist, and links AVFoundation and Speech. Rebuild it
  with `apple-notes-mcp setup --public-helper`; the old binary is reported
  stale until you do.
- `scripts/test-public-helper.mjs` also transcribes synthetic `say` speech.

### Changed

- A helper call's own timeout (used for transcription, which scales with the
  recording length) now takes precedence over
  `APPLE_NOTES_MCP_PUBLIC_HELPER_TIMEOUT_MS`, which remains the default for
  other calls.

## [2.9.10] - 2026-09-23

### Fixed

- A body read that times out on a note holding a very large image now says
  why (#237). Notes.app returns images inside `body of note` as base64, so a
  multi-megabyte image can make the read outlast the timeout; the error used
  to be a bare "Failed to read content", which also left `delete-note` with
  no way forward. When the read times out or overflows the output buffer,
  `get-note-content` and every tool that verifies a note's revision first
  (such as `delete-note`) now return the underlying error, the likely cause,
  and the remedy, and with Full Disk Access they name the note's attachments
  of 5 MB or more. `get-note-content` now accepts `timeoutSeconds` (1-120),
  so the read can be given the same extra time `delete-note` already
  allowed. A title lookup now reads the body of the exact note it resolved.
  Thanks to @oliverames for the report.

## [2.9.9] - 2026-09-23

### Fixed

- `add-attachment` (and `create-note-with-attachment`) can verify a PDF on
  macOS 27 (#236). The attachment was created, but Notes' AppleScript never
  lists PDF attachments there, so every PDF attach ended "insertion outcome
  uncertain" and a caller that retried got duplicates. When AppleScript shows
  no new attachment and Full Disk Access is available, the tool now reads the
  note's attachment rows from the read-only NoteStore database: it reports
  success, with `verifiedBy: "database"`, only when exactly one new
  top-level row appeared for that note and its media file matches the source
  bytes. A new row whose bytes do not match is an error that names the
  attachment and says not to attach the file again. With no new row, or
  without Full Disk Access, the result stays uncertain; the no-access message
  now says why. Thanks to @oliverames for the diagnosis.

## [2.9.8] - 2026-09-23

### Added

- `analyze-svg`, a standalone, read-only SVG preflight. It reads one local
  SVG file (a regular file of at most 1 MiB of UTF-8 in home, temp, or
  `/Volumes`) and reports whether it can be represented as editable monoline
  strokes: a `classification` (`safe`, `lossy`, `unsupported`), the
  `requiredLosses` (`geometry-approximation`, `paint-approximation`,
  `drop-content`), located `issues`, work-budget counts, the source SHA-256,
  and an `analysisDigest` over the canonical analysis and normalized drawing;
  `includeDrawing` adds the drawing. It supports the basic shapes and paths,
  groups, nested `svg`, local `defs`/`symbol`/`use`, transforms, `viewBox` and
  `preserveAspectRatio`, solid colors, `currentColor`, opacity, fill rules,
  and dashes. Scripts, event handlers, `<style>` elements, animation, DOCTYPE
  and entities, and external references are refused. The XML reader is
  written for this purpose and adds no dependency. Registered as the
  `svgAnalysis` feature in `get-capabilities`.

## [2.9.7] - 2026-09-23

### Fixed

- `export-notes-markdown` escapes a body paragraph that starts with `##` to
  `######` (previously only a single `#` was escaped), so a plain paragraph
  such as `## Notes` no longer renders as a heading. A body line of `---` (or
  `-----`) is escaped instead of rendering as a thematic break, and the text
  after a list item's own marker gets the same treatment, so a bullet whose text
  starts with `## ` or `1. ` no longer nests a heading or list. `wrap` no longer
  breaks a line just before a word that would open a block at the start of the
  next line (`#`, `-`, `+`, `*`, `1.`, `===`). Notes' own headings and lists
  are unchanged. Reported by @oliverames (#232).

## [2.9.6] - 2026-09-23

### Added

- `get-note-drawings` decodes a note's classic PencilKit drawings
  (`com.apple.drawing.2` and `com.apple.drawing` attachments) into strokes
  (ink type, sRGB color with alpha, width, points in drawing coordinates) and
  standalone SVG documents. The drawing bytes are read read-only from
  `ZMERGEABLEDATA1` (or `ZMERGEABLEDATA` on older schemas) through a
  parameterized query; each drawing reports its own `ok`/`error` status.
  Call-level errors use the coded error envelope: `unsupported` (with the
  helper's own `helperCode`) when the helper is not built, stale, or modified,
  `not_found` for a missing note, and `unsupported` for a locked note.
- A public native helper, built on the user's Mac with
  `apple-notes-mcp setup --public-helper` (`--check` to inspect). It is a Swift
  program that links public frameworks only (AppKit, PencilKit), compiled with
  `xcrun swiftc`, signed ad hoc, handshake-verified, and installed under
  `~/Library/Application Support/apple-notes-mcp/public-helper/` with a
  manifest of source and binary SHA-256 digests that is re-checked before
  every call, and the server sends it only `hello` and `decode_drawing`
  (anything else is refused before spawning). No prebuilt binary ships.
  `APPLE_NOTES_MCP_PUBLIC_HELPER_DIR` and
  `APPLE_NOTES_MCP_PUBLIC_HELPER_TIMEOUT_MS` override the install folder and
  per-call timeout.
- `scripts/test-public-helper.mjs` checks an installed helper against the
  synthetic PencilKit fixture used by the unit tests.

## [2.9.5] - 2026-09-23

### Added

- `list-note-links` lists links in one note (by exact id), or across a
  folder, an account or the whole library, read-only from the NoteStore
  database. Each link has a `kind`: `inline` (a hyperlink on text), `card` (a
  rich link preview), `note` (a native link chip to another note) or
  `section` (a native link chip to a heading or paragraph). Rows carry the
  URL, label, `linkSafe`, target note and paragraph UUIDs parsed from Notes
  deep links, the card's `previewPath`, and the source `noteId`, note title
  and modification date, folder path and account. Folder paths, account
  matching (exact name, then a unique prefix), the Recently Deleted and
  folderless exclusions and card previews come from the same shared helpers
  as `list-folders`, `list-special-notes` and `list-attachments`. Cards are
  identified by the `public.url` attachment type, the same rule
  `get-note-structure` uses, so both tools count the same cards. A `folder`
  scope includes its subfolders unless `includeSubfolders` is false. Inline
  links need every body in scope decoded, so a folder, account or library
  scan includes them only with `includeInline: true`. Results page with
  `offset`/`limit` and can be filtered by `kinds`. Contributed by
  @oliverames (#217).

## [2.9.4] - 2026-09-23

### Added

- `list-note-paragraphs` lists a note's non-empty paragraphs, read-only from
  the NoteStore database, with `blockIndex`, text, style, the stored
  `paragraphId`, and `paragraphIdStatus` (`unique`, `shared`, `missing`).
  A `unique` paragraph also gets a direct
  `applenotes://showNote?identifier=<note>&paragraphID=<paragraph>` link. The
  note is chosen by `id` (including a Notes UUID) or by exact `title`,
  optionally narrowed by `folder` as list-folders writes it. Title lookups
  skip Recently Deleted, as list-notes does.
- `get-paragraph-link` selects one paragraph by snippet (`contains`), whole
  text (`match`) or `blockIndex`, with `occurrence` for repeated text, and
  returns its direct link only when the paragraph's ID appears in no other
  paragraph of the note. Notes copies paragraph IDs when a paragraph is split,
  so a shared ID is refused rather than risk opening the wrong paragraph.
  Refusals use the standard error envelope, with the specific cause in
  `structuredContent.reason` (for example `paragraph-id-shared`). The tool
  never creates or repairs an ID.

## [2.9.3] - 2026-09-23

### Added

- `get-note-structure` returns a read-only overview of one note from the
  NoteStore database: decoded text, a block summary, every link with its kind
  (`inline` hyperlink, rich link `card`, native `note` link chip, native
  `section` link chip) and its target note and paragraph UUIDs when the URL
  carries them, native tags, and attachments. Attachments come from the same
  reader `list-attachments` uses, so both tools report the same `kind`, body
  order, `previewPath` and `firstImage` for an attachment; gallery and
  recording children are nested under their parent. Metadata covers
  `deepLink`, `isShared` (the note or any enclosing folder is shared),
  `isLocked`, `isPinned`, `inRecentlyDeleted` (including stores that mark
  Recently Deleted only by its `TrashFolder` identifier), `lastViewed` with a
  `lastViewedStatus`, `wordCount`, `charCount`, `attachmentCount` (top-level
  only), `checklistTotal`/`checklistDone` and `hasDrawing`. A
  password-protected note returns its metadata and attachment rows, with the
  body-derived fields null. The id accepts the same forms as the other
  exact-id tools.
- `src/utils/noteLinks.ts` classifies link kinds and parses Notes deep links
  for the link features that follow.
- TECHNICAL_NOTES.md documents where Notes stores each link kind, how preview
  renditions map to files, the never-viewed `lastViewed` value, and how sharing
  is derived.

## [2.9.2] - 2026-09-23

### Added

- `list-recent-notes` lists notes from NoteStore (read-only) by stored
  modification time, for incremental sync. With `since`, rows come oldest
  first after that point and `nextSince` is the last row's cursor, so every
  call advances, including one that fills its `limit`. `saturated` (count
  equals limit) means more changes may follow; call again with `nextSince`
  until it is `false`. `since` takes a `modifiedCheckpoint` cursor, an ISO
  8601 date (local midnight), or an ISO date-time (local unless it carries an
  offset). Each row's `modifiedCheckpoint` is an opaque
  `cdts1:<bits>:<key>` cursor: the stored timestamp's exact IEEE-754 bits,
  read and bound through sqlite3's `ieee754` functions so they never pass
  through a JavaScript `Date` or a rounded decimal, plus the note's database
  key, which orders notes that share one timestamp so paging never skips or
  repeats them. A first full sync starts from `since: "1970-01-01"` and
  reaches a library of any size. Without `since`, rows come newest first and
  `nextSince` is set only when every match was returned. Options: `account`,
  `folder`, `limit` (default 50, max 1000), `includeDeleted` (Recently
  Deleted, notes awaiting deletion, and folderless rows), `wordCounts`
  (`wordCount`/`charCount` from the shared body decoder; `null` for locked or
  unavailable bodies, `0` for known-empty ones), and `bodyPreview` (180
  characters plus `textDecoded`). The docs note two limits of a
  modification-date cursor: an edit iCloud delivers later from another device
  with an older timestamp can be missed, and deletions are invisible unless
  `includeDeleted` is set.
- `list-folder-tree` returns each account's folder hierarchy with direct
  (`noteCount`) and cumulative (`totalNoteCount`) note counts, folder kind
  (regular, smart, Recently Deleted), ids, and paths in one read.
  `includeDeleted` adds folders marked for deletion.

### Changed

- `list-notes`' description now points to `list-recent-notes` for date
  order, sync cursors, or word counts. Its behavior is unchanged.

## [2.9.1] - 2026-09-23

### Added

- `delete-note` accepts `guardNoteId` and `expectedGuardContentHash` for
  copy-then-retire: the original is deleted only while a second note still has
  the reviewed revision and is active (unlocked, outside Recently Deleted, not
  a Quick Note). The guard's revision is re-read just before the delete, and
  its body, lock state, and folder are checked again inside the delete
  AppleScript, with the same fail-closed Recently Deleted test as the note
  being deleted. `requireActiveNoteId` requires a second note to stay active
  without fingerprinting its content. The Quick Note check reads the database,
  so the guard needs Full Disk Access; a guard note the database has not saved
  yet passes on the live checks. The pair is not one transaction.

## [2.9.0] - 2026-09-23

### Added

- Opt-in, **read-only** native private helper (#181, #204, thanks
  @oliverames). A small Objective-C program, shipped as source in
  `native/private-helper/` and built on the user's Mac with
  `apple-notes-mcp setup --native-helper`, opens the Notes store through
  Apple's private NotesShared model and speaks a versioned JSON protocol with
  a fixed action list (`hello`, `probe`, `read_note_state`). It is off unless
  `APPLE_NOTES_MCP_ENABLE_PRIVATE=1`, and the server checks the helper's
  source and binary SHA-256 before every call. Two tools:
  - `native-helper-status`: build and opt-in state plus a live probe of the
    framework, required selectors, model properties, and store access, with
    a reason code.
  - `native-note-state`: a note's native title, dates, flags, iCloud version
    counters, and an opaque change token.
- The helper is read-only by construction: every store it opens uses
  `NSReadOnlyPersistentStoreOption` with migration disabled, it refuses to
  continue if Core Data reports a writable store, no code path saves a
  context, and setup refuses to install a helper that does not report
  `readOnly: true` or offers any action outside the read-only whitelist. A
  source test fails the build if a save or write path reappears. Helper
  errors use the shared `code`/`committed` error envelope (#185).
- Write support was deliberately deferred by the maintainer. The proposed
  `native-append-plain-text` action was removed before merge: a second writer
  beside a running Notes.app, CRDT replica identity, and the iCloud upload lag
  (a helper-written change was not uploaded until Notes.app next saved that
  note) are unresolved. The capability matrix's write-dependent placeholders
  (`checklistToggle`, `smartFolders`, `paragraphLinks`, `audioTranscription`)
  stay `not_implemented`; their requirement is now labelled
  `native_write_helper`.

## [2.8.49] - 2026-09-23

### Fixed

- `delete-note` and `batch-delete-notes` no longer delete a note whose folder
  Notes.app cannot report (#198). The Recently Deleted guard only ran when the
  note's container could be read, so a note whose container read failed went
  straight to `delete` and, if it was already in Recently Deleted, was removed
  permanently. Such a note is now refused before anything is deleted, with a
  message that nothing was deleted and a hint to retry (or quit and reopen
  Notes.app if it keeps failing). Completes the fail-closed guard from 2.8.48.

## [2.8.48] - 2026-09-23

### Fixed

- `delete-note` and `batch-delete-notes` no longer permanently delete a note
  that was moved to Recently Deleted earlier in the same Notes session (#214,
  follow-up to #198). Notes.app reports such a note's container as something
  that is not a folder, so the Recently Deleted check, which compared the
  container's folder id and name, did not match it, and deleting it again
  removed it for good. The delete script now fails closed: a container that is
  not a folder, or whose class cannot be read, is treated as Recently Deleted
  and the note is refused with the existing `in-recently-deleted` status.
  Thanks to @oliverames for finding this live on macOS 27.2.

## [2.8.47] - 2026-09-23

### Fixed

- The Full Disk Access advice in `doctor`, `health-check`, the database tools'
  errors and the setup guide no longer says that granting Claude.app is enough
  (#220). Claude Desktop starts MCP servers through a helper that disclaims
  responsibility, so macOS checks the grant on the Node binary itself and
  ignores the one on Claude.app. `doctor` now prints the path of the Node binary
  running the server and says to add it in Full Disk Access, notes that a
  version-manager path (nvm, fnm, Volta, asdf, mise) changes with each Node
  version, and suggests a restart if quitting and relaunching is not enough.
  Granting the terminal app is still enough when the server runs from a
  terminal.

## [2.8.46] - 2026-09-23

### Fixed

- `create-folder` no longer reports success without creating anything when a
  folder at the same path was deleted earlier in the Notes session (#213).
  Notes.app keeps resolving a name reference (`folder "A" of folder ...`) to
  the deleted folder for the rest of the session, while `exists folder id`
  reports it gone. Each path segment is now resolved to a folder that still
  exists by id, and the new folder is confirmed by id afterwards; if it cannot
  be, the call fails instead of claiming success. The confirmation also reads
  the bare folder id Notes returns, so the created folder's id is reported
  instead of an empty string.
- `delete-folder`, `create-note` with a `folder`, `move-note` and
  `batch-move-notes` resolve their folder the same way, so they never target a
  folder deleted earlier in the session, and a live folder is chosen over a
  deleted one with the same name.

## [2.8.45] - 2026-09-23

### Added

- `delete-folder-by-id` deletes one exact, empty, ordinary folder through a
  plan-then-apply handshake. It requires the folder id plus the current name,
  account id, and parent id (or `expectedRoot: true`). A dry run returns a
  revision over the checked state, and the apply call must pass it back
  unchanged. It refuses Recently Deleted, smart folders, default and system
  folders, shared folders, and non-empty folders, with no override. Folder
  type and the stable identifier are read from the local Notes database
  (read-only), because AppleScript resolves and can delete a smart folder by
  id even though it never lists one. The guard is a pre-check followed by an
  AppleScript delete, not one atomic transaction; the Notes.app-visible checks
  repeat inside the delete script. Two Notes.app quirks are handled: a folder's
  `folders` list keeps a child deleted earlier in the session (only children
  that still exist are counted), and the local store can keep a just-deleted
  note in its old folder for minutes (Notes.app is asked where each such note
  is now).
  Failures carry the coded error envelope: `revision_conflict` for drift,
  `unsupported` for a refused folder, `verification_failed` (indeterminate)
  for an uncertain outcome, and `full_disk_access_missing` without Full Disk
  Access. `id` and `expectedParentId` also accept the folder's Notes UUID or
  numeric key.
- `get-folder-by-id` also returns `accountId` and `isRoot`.

## [2.8.44] - 2026-09-23

### Added

- Folder scope guards on `update-note`, `append-to-note`, `delete-note`, and
  `move-note`: optional `ifFolderId` (the note is in exactly this folder),
  `ifAncestorFolderId` (the note is inside this folder's subtree), and
  `forbiddenAncestorFolderIds` (the note, and a move destination, are outside
  these subtrees). The checks walk Notes.app's live folder chain inside the
  same AppleScript as the write, immediately before it. A native append to a
  protected note runs through Shortcuts, so there the check is a separate read
  just before the append.
  Each guard folder id accepts the x-coredata id, the folder's Notes UUID, or
  its numeric key, like every other exact id field.

## [2.8.43] - 2026-09-23

### Fixed

- `search-notes` with `searchContent: true` no longer times out on a broad
  term when Full Disk Access is available (#100). AppleScript's
  `whose body contains` makes Notes.app scan every note body before `limit`
  applies, so a query such as "the" timed out at 30 s on every run even with
  the default limit of 50. Body search now reads the Notes database through
  the `query-notes` reader, which answers the same question in well under a
  second. The caller's text is passed as one literal term, never parsed as
  query syntax; `account` (Notes.app's default account when omitted),
  `folder`, `modifiedSince` and `limit` keep their meaning. The database path
  matches the note's plain text (title line included) rather than its HTML,
  excludes Recently Deleted as `list-notes` does, reports folder paths, and
  scans the 5000 most recently modified notes, saying so when older notes
  were left out. Without Full Disk Access, or if the database cannot be read,
  the search falls back to AppleScript as before, and a timeout there now
  says that granting Full Disk Access fixes it and suggests `folder` or
  `modifiedSince`. The response's new `source` field says which path
  answered.

## [2.8.42] - 2026-09-23

### Security

- `save-attachment` no longer accepts a destination inside the Notes library
  folder, `~/Library/Group Containers/group.com.apple.notes` (#208). The home
  folder is on the save allowlist, so a path in Notes' own storage passed it;
  writing there could confuse Notes or corrupt its media. The shared save-path
  check now refuses any destination inside the container after the allowlist,
  comparing both the path as given and its symlink-resolved form, without
  regard to letter case, against both spellings of the container. The check
  runs before any directory is created, and covers every tool that writes
  through it.

## [2.8.41] - 2026-09-23

### Fixed

- `list-shared-notes` no longer returns a note twice when Notes.app
  enumerates it twice (#183). `id of notes of account` can list the same note
  id more than once, and every row was appended as-is; the listing now keeps
  one row per note id, in first-seen order.
- `list-attachments` and `get-native-objects` no longer list a newly added
  attachment twice (#197). Both AppleScript attachment listings (by id and by
  title) keep one row per attachment id, and the note-body reader reports
  each native object once, at its first position, with one metadata row per
  object id, so `objects`, `tables` and native tag object ids carry no
  repeats. First-seen order is preserved throughout.

## [2.8.40] - 2026-09-23

### Fixed

- Notes with subscript text can be read again (#188). Notes stores
  subscript as a baseline offset of -1, a sign-extended 10-byte varint, and
  the shared protobuf reader stopped at 35 bits, so `parseRichNote`,
  `get-checklist-state` and every other reader of the note body failed on it
  and the note read as not writable. `decodeVarint` now reads the full 64-bit
  value (still refusing anything over 10 bytes) and returns it as a signed
  number; 5-byte values no longer wrap through a 32-bit shift, and a negative
  length stops decoding instead of reading backwards.
- `update-note` no longer silently drops formatting that Notes' AppleScript
  HTML does not carry (#189). When the stored body has superscript, subscript,
  a non-left paragraph alignment or a highlight on visible text, the read
  reports `writable: false` with a warning naming what would be lost, and
  full-body edits (`update-note`, AppleScript `append-to-note`) are refused.
  `append-to-note` with `scopeText` takes the native path, which already
  verifies existing formatting. `richContentComplete` is unchanged, so native
  tag and attachment operations still work on these notes.

## [2.8.39] - 2026-09-23

### Fixed

- `list-notes` no longer returns notes in Recently Deleted as if they were
  live (#207). Notes.app's account-wide `notes` includes them, so the listing
  now asks Notes.app for the notes in the Recently Deleted folder in the same
  script and leaves them out, reporting how many in
  `excludedRecentlyDeleted`. `includeRecentlyDeleted: true` lists them with
  `inRecentlyDeleted: true` and a `[RECENTLY DELETED]` marker. Exports and
  other callers of the shared listing exclude them too.
- `delete-note` and `batch-delete-notes` refuse a note that is already in
  Recently Deleted, where deleting it would remove it permanently (#198).
  The note's folder is read live from Notes.app inside the delete script,
  not from the database, which can show a just-deleted note in its old folder
  for several seconds.

### Added

- `src/utils/trashFolders.ts` reads the ids of the Recently Deleted folders
  from NoteStore read-only (`ZFOLDERTYPE = 1`, or a `TrashFolder` identifier
  prefix). Without Full Disk Access both fixes fall back to the English
  folder name "Recently Deleted".

## [2.8.38] - 2026-09-23

### Added

- `export-notes-html` writes one note (by exact id) or a folder's notes to one
  standalone HTML file rendered from the decoded note body. Tables are
  semantic `<table>` elements; images, drawings (fallback image or preview),
  scans, audio, video, files and link cards (title, domain, preview) appear
  in body order, and anything without a usable source shows a visible
  "unavailable" marker. Assets are embedded as data URLs by default (each up
  to 10 MiB, 256 MiB per document), or copied with `embedAssets: false` to a
  sidecar directory (`assetsDir`, default `<output stem>.assets`) and linked
  by relative URL. `outputPath` is required and create-only
  (`[output_exists]`), sidecar copies never replace existing files, and the
  document never contains a `file:` URL, a Notes library path or a script. A
  folder document is a presentation format, not a restore format.
- `src/utils/htmlExport.ts` renders the HTML from the shared attachment plans
  in `exportRender.ts`.

## [2.8.37] - 2026-09-23

### Added

- `export-notes-markdown` exports one note (by exact id) or a folder's notes
  as one Markdown document rendered from the decoded note body: headings,
  bulleted, dashed and numbered lists with indent, checklists with state,
  block quotes, fenced monospaced blocks, bold, italic, strikethrough,
  underline, highlight, superscript, subscript and safe links. Tables render
  as GitHub tables and attachments stay in body order. With `assetsDir`,
  attachment files are copied (existing files are never replaced; taken names
  get `-2`, `-3`, ...) and linked; without it they render as labeled
  placeholders, and a missing file renders a visible "unavailable" marker.
  `outputPath` is create-only and refuses an existing file with
  `[output_exists]`; without it the Markdown is returned inline under half of
  `APPLE_NOTES_MCP_EXPORT_MAX_BYTES`. `wrap` hard-wraps prose. A folder
  document separates notes with `---` and is a presentation format, not a
  restore format. Neither path may point inside the Notes library container.
- `src/utils/noteExportData.ts` loads a note's blocks and attachment rows
  read-only (column names feature-detected, note key bound as a parameter);
  `exportAssets.ts` finds attachment files, previews and fallback images
  confined to their account directory and opens them with `O_NOFOLLOW`;
  `exportRender.ts` holds the format-neutral attachment plans the HTML export
  will share.

### Unchanged

- `get-note-markdown` keeps its HTML-conversion contract and output.

## [2.8.36] - 2026-09-23

### Added

- `list-special-notes` lists sets AppleScript cannot enumerate: pinned notes,
  Quick Notes, notes in Recently Deleted, and password-protected notes
  (`kind`). It reads NoteStore read-only and returns
  metadata only, newest first: id, Notes UUID, title, folder path, account,
  dates, state flags, and the stored snippet (never for locked notes). The
  `locked` listing adds any password hint and deliberately includes trashed
  and folderless locked notes. `account` and `limit` (default 100, max 1000)
  are optional, and `total` reports matches before the limit. Detection is
  feature-tested per macOS version: a kind whose column is missing answers
  `supported: false`, and Recently Deleted is recognized by folder type or by
  its `TrashFolder` identifier. Folderless Quick Note drafts, which Notes.app
  never shows, are excluded.
- `list-native-tags` gains an account-wide inventory: omit `folder` to get
  every native tag with its distinct `noteCount` and per-account counts,
  across all accounts or one `account`. A tag counts only while the note body
  still references it; locked or unreadable bodies are counted from the tag
  objects and reported as `unverifiedNotes`. `account` is now optional in
  folder mode as well and defaults to Notes.app's default account.

## [2.8.35] - 2026-09-23

### Added

- `list-paper-attachments` reports a note's Paper drawings (`com.apple.paper`)
  and classic drawings (`com.apple.drawing`, `com.apple.drawing.2`): whether
  the Paper bundle is on disk, the path of Notes' full rendering
  (`FallbackImages/<id>/<generation>/FallbackImage.png`, or the older flat
  shape) and of its largest thumbnail in `Previews/`, the validated format and
  size of the image an export would copy, and the handwriting text Notes
  stored in `ZHANDWRITINGSUMMARY`, when there is any. Read-only; needs Full Disk
  Access.
- `export-paper-image` saves that rendering to a new file. It prefers Notes'
  full rendering over the thumbnail, requires the matching extension, checks
  the PNG signature and IHDR (or JPEG frame) before and after copying, creates
  the file owner-only (0600), never overwrites, follows the `save-attachment` path allowlist, and refuses the
  Notes data folder. Strokes are not decoded: Notes' Paper bundle has no public
  reader.

## [2.8.34] - 2026-09-23

### Added

- `list-attachments` takes `includePaths` and `firstImage` (both need the note
  `id` and Full Disk Access; both read NoteStore and the Notes data folder
  read-only). `includePaths` adds each attachment's `identifier`, `uti`,
  `kind`, `bodyIndex`, `assetPaths` (the attachment's own files: its media
  file, or Notes' fallback image or PDF), `previewPath` (the largest rendered
  thumbnail by pixel area, always the image file even when Notes stores the
  rendition as a directory holding `Preview.png`), and `paths`. `firstImage`
  returns the note's lead visual in strict body order: the first image even
  when its asset has not downloaded, else the first scan or drawing, with
  gallery pages considered at the gallery's position. It falls back to
  creation order, and says so in `orderSource`, when the body records no
  attachment order.
- `export-attachments` copies a note's attachment files, or only its lead
  visual, into a directory. Each result reports `exportedKind`: `"asset"`,
  `"preview"` (only when no asset is on disk), or `null`. Existing files are
  never replaced; collisions get `-2`, `-3`, and so on. The directory must
  pass the same allowlist as `save-attachment` and may not be inside the Notes
  data folder. Sources are opened without following symlinks, and every
  discovered path must resolve inside the Notes account folder.

## [2.8.33] - 2026-09-23

### Added

- `create-note` with `format: "markdown"` accepts the block constructs Notes'
  own Markdown importer maps to native styles: `- [ ]`/`- [x]` lines become
  checklist items with that done state, `>` lines a block quote, a bare
  ` ``` ` fence Monospaced paragraphs (code text kept literal), a `---`
  line after a blank line a divider, and `` `inline code` `` highlighted text
  (not monospace). The readback now checks block-quote text, Monospaced text,
  each checklist item's text and done state, the divider count and the
  highlighted text before the note is moved or reported. Constructs the
  importer would not render faithfully or the server cannot yet verify stay
  refused, with a specific reason (language after a fence, `~~~` fences,
  nested or indented quotes, a quote followed directly by text, `---` directly
  under text, `[X]` or `*`/`+` checklist markers, checklist items next to
  ordinary list items, padded inline code, tables and strikethrough). These
  constructs have their own gate, `create-note-markdown-blocks` in
  `get-capabilities`, live-verified on macOS 27.2: one created note carried
  the quote flag on the quoted lines, Monospaced style on the code lines
  (indentation and literal `*`/`_` kept), two checklist items with done
  states 0 and 1, one `dividerline` attachment, and one highlight run.
- `readRichNote` style runs carry the decoded paragraph style, block-quote flag
  and highlight flag alongside the existing comparison signature.

### Unchanged

- `append-native`'s `format: "markdown"` still refuses these constructs. Its
  Shortcuts Markdown converter is a different one: a live test on macOS 27.2
  rendered a quote and a fenced block as plain body text, `- [ ]`/`- [x]` as
  bullets with literal brackets, and inline code as plain text, and dropped
  `---`.
- `markdownRoute: "html"` is unaffected: it still renders `- [ ]`/`- [x]` as
  ☐ / ☑ glyph rows (not native checklist items), keeps a `---` line as literal
  text, and refuses block quotes, fenced code and inline code, which only the
  Shortcut route imports natively.

## [2.8.32] - 2026-09-23

### Added

- `create-note-with-attachment` creates a note and attaches one local file in
  a single call. It checks the file and name before creating anything, then
  attaches with `add-attachment`'s byte verification. If the attach step fails
  after the note exists, the error names the new note's id so the caller can
  attach to it instead of creating a second note.
- `add-attachment` takes an optional `filename`, the name the attachment gets in
  Notes. Notes names a file attachment after the file it receives, so the
  server names its private temporary copy accordingly. The name must be one
  path component that keeps the source extension. The result reports the
  `name` Notes shows and, with `filename`, whether it matched.
- `create-table` accepts an omitted `rows` and then inserts an empty 2 x 2
  table, the size Notes inserts from Format > Table, with its empty cells
  verified like any other table.

### Fixed

- `add-attachment` no longer reports a successful insertion as "Native
  metadata changed during read". Its note read required the rich read to be
  writable, which is false for any note holding a native object, and every
  note holds one once the attachment lands. So the post-insertion readback
  always failed, and a note that already had an attachment was refused before
  insertion. The read now requires a consistent metadata revision, as the
  native background writes do; preservation of existing objects is still
  checked. Verified on macOS 27.2.

## [2.8.31] - 2026-09-23

### Added

- `create-note` takes `contentPath`, an absolute path to a local UTF-8 file, as
  an alternative to `content`. The read is bounded by the same roots as
  `save-attachment` (home, temp, `/Volumes`), refuses symbolic links,
  non-regular files, invalid UTF-8 and files over 1 MiB, and happens before
  anything is written.
- `create-note` takes `markdownRoute: "html"` with `format: "markdown"`. It
  converts the bounded Markdown subset to HTML and creates the note through
  AppleScript, so it works in any account, accepts `tags`, and needs no
  Shortcut, at the cost of real Heading styles. On this route `- [ ]` and
  `- [x]` task items become list rows that start with a visible `☐` or `☑`
  character, counted in `taskItemsRendered`. They are text, not native
  checklist items. The default Shortcut route is unchanged.
- `create-note`, `update-note`, `append-to-note`, `delete-note` and
  `move-note` accept `timeoutSeconds` (1-120). It sets the timeout of each
  AppleScript, JXA or Shortcuts step the call runs, overriding
  `APPLE_NOTES_MCP_TIMEOUT_MS` for that call only.

### Changed

- `format: "markdown"` removes a first line that is exactly `# <title>`, plus
  one blank line after it, because the title is supplied separately. Such a
  note used to start with the title twice. A different first heading is kept,
  and the response reports `strippedDuplicateTitle: true` when it applies.
- `delete-note` and `batch-delete-notes` check, in the same AppleScript as the
  delete, that the note left its original folder. A delete that Notes.app
  accepts without moving the note is now reported as "nothing was deleted"
  instead of success.
- `append-to-note`'s `position: "before"` is documented as inserting directly
  below the title line, which is what it has always done.

## [2.8.30] - 2026-09-23

### Added

- `get-audio-transcripts` reads the transcripts Notes already computed for the
  audio recordings in a note, plus the summary when Notes generated one. It
  returns one entry per top-level audio attachment in body order, with its
  attachment id, duration, joined transcript text, word count, speakers and a
  per-attachment `status`: `ok`, `none` (no transcript stored) or
  `undecodable` with a reason. `includeSegments` adds word-level segments
  (text, start, duration, speaker), capped per attachment by `maxSegments`
  (default 2000). The transcript is decoded read-only from the recording's
  mergeable data in the NoteStore database, so the tool needs Full Disk Access
  and refuses password-protected notes. Recordings extended with more takes
  are joined fragment by fragment in stored order; that path is verified with
  synthetic fixtures only. Responses over `APPLE_NOTES_MCP_EXPORT_MAX_BYTES`
  drop segments first, then shorten text, and say so.
- The internal protobuf decoder can keep fixed-width fields
  (`decodeMessage(buf, { keepFixed: true })`) and read 64-bit doubles. Existing
  callers are unchanged.

## [2.8.29] - 2026-09-23

### Added

- `get-note-tables` reads every native table in one note, in body order, as
  GitHub-flavored Markdown and as JSON `rows` with stable `rowIds` and
  `columnIds`. The first row is the Markdown header, pipes are escaped as `\|`,
  backslashes are doubled, and line breaks inside a cell become `<br>`. A cell
  holding an embedded object is returned as `null`, listed in
  `incompleteCells`, and shown as `[undecoded cell]`; a table that cannot be
  decoded at all is reported with `complete: false` and a `reason`, never with
  guessed rows. `tableCellsComplete` summarizes both cases. The tool reads the
  NoteStore database read-only, needs Full Disk Access, and refuses
  password-protected notes.

## [2.8.28] - 2026-09-23

### Added

- `get-note-blocks` decodes one note's body, read-only, into typed blocks:
  paragraph style (title, heading, subheading, body, monospaced, bulleted,
  dashed, numbered, checklist with done state), indent, alignment, block quote
  and paragraph UUID, plus inline runs with bold, italic, underline,
  strikethrough, superscript, subscript, color, emphasis highlight, links and
  fonts, and attachment markers in body order. Responses page by block
  (`offset`/`limit`) and stay under `APPLE_NOTES_MCP_BLOCKS_MAX_BYTES`
  (default 4 MB). Errors carry a stable code such as `[encrypted]`; an id
  that names a folder or attachment rather than a note is `[not-found]`. Like
  the other note tools, `id` also accepts a Notes UUID or numeric key.
- `src/utils/noteBlocks.ts` exposes the block model (`decodeNoteBlocks`,
  `decodeCompressedNoteBlocks`, `readNoteBlocks`, `pageNoteBlocks`) for later
  Markdown, HTML and link features. `protobuf.ts` gains a lossless wire
  decoder (`decodeWireFields`) that keeps fixed32/fixed64 fields and reads
  64-bit varints, so negative values such as subscript offsets decode.
- TECHNICAL_NOTES.md documents the verified AttributeRun and ParagraphStyle
  field map and how each field was confirmed. Fields whose meaning is not
  confirmed are reported in `undecodedFields` rather than interpreted.

### Unchanged

- `parseRichNote`, its `revision` value and its `styleRuns` signatures are
  untouched; a new golden test locks them. It still refuses links with
  schemes outside http(s), notes, applenotes and mailto, which keeps such
  notes out of full-body rewrites. `get-note-blocks` reports those links as
  data with `linkSafe: false`.

## [2.8.27] - 2026-09-23

### Added

- `list-smart-folders` lists every Smart Folder with its account, parent, and
  CoreData and stable identifiers, read-only from the NoteStore database. Each
  folder's stored query is decoded into `match` (`all`, `any`, or `none`) and
  `filters`, each with a readable `description`; folder rules name the folder
  they point to, and nested rule groups keep their own `match`. `query` is the
  stored query without Notes' outer `{"deleted": false}` wrapper,
  `includesRecentlyDeleted` reports that wrapper, and `rawQuery` is the stored
  JSON verbatim. Unrecognized rules are kept as `unknown` filters and clear
  `fullyDecoded`. With `includeMatchingNotes`, the tool also asks Notes.app
  which notes each smart folder currently shows (`matchingNoteCount` and up to
  `limit` notes), so membership is Notes' own evaluation of the rules.

## [2.8.26] - 2026-09-23

### Added

- Every tool that takes a note id now also accepts the note's Notes UUID (the
  `ZIDENTIFIER` used by `notes://showNote?identifier=` links) or its numeric
  Core Data key (the digits after `p` in the `x-coredata` id). One shared
  normalizer in the input schema resolves either form to the `x-coredata` id
  before the handler runs, so no tool's code path changes; batch id arrays
  resolve in a single query. Resolution reads the Notes database read-only and
  matches only rows of the note entity (looked up in `Z_PRIMARYKEY`), so a
  numeric key can never reach a folder or attachment. Without Full Disk Access
  these two forms fail with an error naming it, while `x-coredata` ids work
  exactly as before. `show-folder`, `get-folder-by-id`, and `rename-folder`
  accept a folder's UUID or numeric key the same way.
- With Full Disk Access, list and read tools return stable identifiers beside
  each `id`, read in one batched query per call: `identifier`,
  `folderIdentifier`, and `accountIdentifier` on notes (`search-notes`,
  `list-notes`, `get-selected-notes`, `list-shared-notes`, `get-note-content`,
  `get-note-by-id`, `get-note-details`); `identifier`, `parentIdentifier`, and
  `accountIdentifier` on folders (`list-folders`, `get-folder-by-id`,
  `get-default-location`); and `identifier` on accounts (`list-accounts`,
  `get-default-location`). The fields are omitted when the database cannot be
  read.

## [2.8.25] - 2026-09-23

### Added

- Every tool error result (`isError: true`) now carries a stable
  machine-readable `code` in `structuredContent`, with its text unchanged:
  `not_found`, `ambiguous`, `permission_denied`, `full_disk_access_missing`,
  `shortcut_not_installed`, `timeout_indeterminate`, `verification_failed`,
  `revision_conflict`, `validation_error`, `unsupported`, `notes_unavailable`,
  or `operation_failed`. Uncertain write outcomes also report
  `indeterminate: true` (read by exact id before any retry), plus
  `committed: true` when Notes accepted the write but readback did not confirm
  it; definite refusals such as a revision conflict report `committed: false`.
  Classification lives in one place, `src/utils/errorCodes.ts`, and every tool
  wrapper uses it. The envelope validates against every advertised
  outputSchema, which a test checks against the built server, so MCP clients
  that validate `structuredContent` on error results accept it. Errors the MCP
  SDK raises before a tool runs, such as input-schema failures, are unchanged.

## [2.8.24] - 2026-09-23

### Added

- `get-capabilities` and `doctor` report an OS-version-aware feature matrix:
  `runtimeOS` (`platform`, `macOSVersion`, `darwinRelease`) and a `features`
  object with one entry per feature group (AppleScript core, Full Disk Access
  reads, the Shortcuts bridges and each bridge, plus `not_implemented`
  placeholders for features that need a native helper). Each entry reports
  `available`, `osSupported`, `minimumMacOSVersion`, `requirements`,
  `missing`, `unverified`, `tools`, and a machine-readable `reason`
  (`unsupported_platform`, `not_implemented`, `unknown_os_version`,
  `requires_macos_<major>`, `full_disk_access_missing`,
  `shortcuts_unavailable`, `shortcut_not_installed`). The probe runs
  `sw_vers`, one read-only database query, and one `shortcuts list`; it never
  opens Notes.app, runs a Shortcut, or mutates anything. Existing output keys
  are unchanged, and the matrix never changes `doctor`'s `healthy`. A new
  feature registers with one entry in `src/services/capabilityMatrix.ts`.

## [2.8.23] - 2026-09-23

### Added

- `query-notes`, a boolean query language evaluated against the Notes database
  read-only (#100). Bare words and quoted phrases match title or body in one
  call; fields `title:`, `body:`, `text:`, `folder:`, `account:`, and `tag:`
  take quoted values; `has:link|attachment|checklist|drawing|image|video|audio|pdf|table|scan|tag`,
  `checklist:open|done`, and the `pinned`, `locked`, and `shared` flags test
  note structure; `words:`, `created:`, and `modified:` compare with `=`, `>`,
  `>=`, `<`, `<=` against numbers or local `YYYY-MM-DD` dates. AND is implicit,
  and `OR`, `NOT`, a leading `-`, and parentheses combine terms. Quoting an
  operator searches it literally, and an unknown field is an error rather than a
  silent text search. Queries are capped at 256 tokens and 64 nesting levels.
  The tool scans the 500 most recently modified notes by default (`scanLimit`
  up to 5000) and returns up to `limit` notes (default 50, max 500) with id,
  title, folder path, account, dates, and a snippet, plus the total match count
  and whether older notes were left unscanned. Recently Deleted and folderless
  notes are excluded unless `includeDeleted` is set. Locked notes match on
  title and metadata only. Requires Full Disk Access; the database is never
  written. A broad body query returns in about a tenth of a second, where
  `search-notes` with `searchContent: true` can exceed its 30 s timeout.

## [2.8.22] - 2026-09-23

### Added

- `create-checklist-items` appends 1 to 20 unchecked native checklist items to
  one note in the order given. Each item is one run of the verified
  `create-checklist-item` bridge, chained on the previous run's verified
  revision. After every run the server checks that exactly one new unchecked
  item with that text and a new native identity appeared and that items
  appended earlier kept theirs; a final check confirms the new items are the
  note's last checklist items in order. The first uncertain result stops the
  call and returns `ok: false` with the verified `landed` items, the item it
  `stoppedAt` (with `outcome` `"not-written"` or `"uncertain"`), and the items
  `notAttempted`. It is gated with `create-checklist-item`.
  The cap is 20 because each item is a synchronous bridge run of a few
  seconds; a larger batch could outlast an MCP client's request timeout, and a
  client that retried the whole call would append duplicates.

## [2.8.21] - 2026-09-23

### Added

- `insert-link` adds one URL to an exact note as its own paragraph, at the end
  or directly under the title. `mode: "raw"` shows the URL itself as a stored
  link, or as plain text with `linked: false`; `mode: "hyperlink"` shows a
  `label` that links to the URL. It uses `append-to-note`'s guards (fresh
  `expectedContentHash`, attachment block, existing links must survive) and
  routes notes with native objects to native end-append. The result is proven
  from the note's stored link runs and reports `linkStored` and `storedUrl`.
  Rich URL preview cards are not produced: no public automation route creates
  one.

## [2.8.20] - 2026-09-23

### Fixed

- `create-checklist-item` no longer reports "Operation outcome uncertain…
  Native checklist item not verified" after a successful append on macOS 27.2
  (#187). Notes there stores an appended item's checklist style starting at
  the newline before the new line (`"\nItem"`), not at its first character
  (`"Item\n"`). Both checklist parsers gave a style run to the line holding its
  first character, so `get-native-objects`, `get-checklist-state` and the
  tool's own readback named the line above the item. They now attribute a run
  to the line of its first non-newline character. A run made only of newlines
  still belongs to the line it ends, because Notes splits off a line's
  terminator as its own run when that line's characters carry different
  attributes. `revision` and `styleRuns`, which the write guards compare, are
  unchanged.

## [2.8.19] - 2026-09-23

### Fixed

- A write whose visible text contains `&` inside a link no longer reports a
  readback mismatch after saving correctly. Notes' AppleScript HTML writes the
  text `a=1&b=2` inside a link as `a=1&ampb=2`, without the semicolon, and the
  visible-text comparison only decoded `&amp;`. It now decodes the HTML legacy
  references (`amp`, `lt`, `gt`, `quot`, `nbsp`) with or without the
  semicolon, in a single pass so `&amp;lt;` still reads as the literal `&lt;`.

## [2.8.18] - 2026-09-23

### Fixed

- The server no longer truncates a response when the client closes stdin right
  after a request. Shutdown on stdin `end`/`close` (and SIGINT/SIGTERM) now
  waits for pending stdout writes to drain, capped at two seconds, before
  exiting. Before, any response larger than the 64 KiB pipe buffer was cut off
  mid-message, which `tools/list` was close to reaching and which one-shot
  clients such as `docsTruth.test.ts` hit as an unparseable line.

## [2.8.17] - 2026-09-17

### Fixed

- Every generated AppleScript now builds its field and record separators with
  `character id` (#162). 2.8.11 made that change for `list-notes` only; the
  search, folder, account, stats, selection, attachment and batch-move scripts
  still used `ASCII character`, a Standard Additions command that Notes.app
  answers as a separate Apple Event each time, several per returned item.
  Output is unchanged. Median of 3 runs on a 361-note, 3-account library:

  | Call                                    | Before | After  |
  | --------------------------------------- | ------ | ------ |
  | `search-notes "the"` (title, 13 hits)   | 1.49 s | 1.08 s |
  | `search-notes "the"` (content, 50 hits) | 6.09 s | 4.27 s |
  | `list-folders`                          | 0.53 s | 0.36 s |
  | `list-accounts`                         | 0.41 s | 0.30 s |
  | `get-notes-stats`                       | 1.37 s | 1.12 s |

## [2.8.16] - 2026-09-17

### Added

- `create-note` accepts `format: "markdown"` (#172). A third, optional
  packaged Shortcut, Create Markdown Note, runs Notes' Create Note action with
  "Interpret as Markdown", so `#`/`##`/`###` become real Title, Heading and
  Subheading styles in a new note with no seed line. Content uses the same
  bounded Markdown subset as `append-native`, and Markdown that Notes would
  rewrite (such as `_` emphasis or backslash escapes) is refused before
  anything is written. Notes interprets Markdown only in
  iCloud, so the note is created in the iCloud default folder, verified by
  exact-ID readback of its text, heading levels and links, and then moved to
  `folder`; `account` and `tags` are refused with this format (add tags
  afterwards with `add-native-tags`). A `folder` that exists only in another
  account is reported after creation as missing from the account the note
  landed in, naming the note's id for `move-note`. The operation is gated like
  the other native writes and reported by `get-capabilities` as
  `create-note-markdown`.
- `apple-notes-mcp setup` and `doctor` list the Create Markdown Note bridge as
  optional: readiness and `doctor`'s native-write status depend only on the
  Native Tags and Background Operations v5 bridges, so an upgrade without the
  new Shortcut stays ready. `setup` opens it when missing only on macOS 26 or
  later.

### Fixed

- `append-native`'s `format: "markdown"` refuses Markdown that Notes' importer
  rewrites before anything is written (#172): `_` or `__` emphasis outside a
  word, backslash escapes, character references, `---`/`===` lines, indented
  headings or list items, `1)` lists, closing `#`s, and formatting inside link
  labels. Since 2.8.14 sends raw Markdown to that importer, content such as
  `_x_` was written to the note as italics and then reported as
  "Operation outcome uncertain", because verification still expected the
  underscores. Underscores inside an inline link destination, such as
  `[docs](https://example.com/_next/static)`, are exempt, since CommonMark
  never forms emphasis there.

## [2.8.15] - 2026-09-17

### Fixed

- A native write stalled by an unanswered **first-run Shortcuts consent
  prompt** now says so (#172). The server runs the bridge Shortcuts headless,
  where Shortcuts cannot display that prompt, so the run waited out the
  transport timeout and readback failed with no hint of the cause while
  `doctor` and `get-capabilities` still reported the bridges installed.
  - A bridge timeout (`append-native`, `set-note-pinned`, `create-checklist-item`,
    `create-table`, `insert-note-link`, `remove-native-tags`,
    `replace-native-tag`) now says it may be an unanswered first-run consent
    prompt and names the Shortcut to run once in the foreground in
    Shortcuts.app with **Always Allow**.
  - The Native Tags bridge's failure carries the same hint, plus its Shortcut
    name and timeout code, so `replace-native-tag`'s add phase names it too.
  - `add-native-tags` no longer drops that transport diagnosis when readback
    then fails — its "Shortcuts ran, but exact-ID … readback was not verified"
    error hid it.
  - `doctor`'s "Native write Shortcuts" check and `apple-notes-mcp setup` now
    remind that each bridge needs one foreground run after install or upgrade.
    This is a reminder, not a detection: the `shortcuts` CLI exposes no consent
    state or run history.

  Thanks to @vladbisceanu for root-causing this as a Shortcuts first-run
  consent prompt rather than a rate or stale-state issue.

### Documentation

- README (Quick Start, `native-tags-status`, native background operations, and
  a new Troubleshooting entry), `shortcuts/README.md`, `TECHNICAL_NOTES.md` and
  the bundled skill now say to run each bridge Shortcut —
  `Apple Notes MCP - Native Tags` and `Apple Notes MCP - Background Operations v5`
  — once in the foreground in Shortcuts.app and choose Always Allow after
  install or upgrade (#172).

## [2.8.14] - 2026-09-17

### Fixed

- `append-native`'s `format: "markdown"` no longer collapses `###` (Subheading)
  to the same style as `##` (Heading) (#172). Markdown content was always
  converted to our own HTML subset first and sent through the bridge's
  `append-html` operation, which runs Notes' HTML importer — that importer
  only distinguishes two heading levels. Markdown requests are now sent as raw
  Markdown text on the bridge's existing (previously unused) `append-markdown`
  operation, which runs Shortcuts' native Markdown-to-rich-text action and
  preserves Title/Heading/Subheading for `#`/`##`/`###`. Thanks to
  @vladbisceanu for the root-cause pointer — the macOS 27 "Interpret as
  Markdown" Create Note intent reading back `###` correctly showed Notes could
  store the level, isolating the bug to the HTML import path.
- `append-native`'s appended-link verification no longer reports a successful
  write as `"Appended HTML link not verified"` when the link is a bare
  `http(s)` origin with no path, e.g. `https://growthpath.systems` (#172).
  Notes rewrites a path-less origin to add a trailing slash on save; the
  verification compared the pre-write URL against the post-write readback
  verbatim. `linkSignature` now normalizes a bare origin and the same origin
  with a trailing slash to the same signature before comparing. Thanks to
  @vladbisceanu for the report.

### Documentation

- `create-note`'s README entry and the bundled skill now note that `<h2>`/`<h3>`
  (and the `<span style="font-size: …px">` heading form) in its `content` do
  **not** produce real Notes Heading/Subheading styles — `create-note` sets the
  body directly via AppleScript's `body` property, which only special-cases the
  title as `<h1>` — and that real interior headings currently require
  `append-native` with `format: "markdown"` on a note that already exists
  (#172).

## [2.8.13] - 2026-09-16

### Fixed

- Full-body `update-note` (and `get-note-content`'s rich-text reconciliation)
  no longer rejects a note whose body contains a straight double quote
  immediately followed by a letter, e.g. `say "hello" now` (#166). AppleScript
  emits that quote as `&quot` with no trailing semicolon; the character
  extractor's `(?![a-z0-9=])` guard is an HTML5 rule for _attribute-value_
  parsing (it exists so a query string like `?x&amp=1` survives), not for text
  content, so applying it here caused an un-decoded `&quot` to desync the
  AppleScript HTML from the database's rich text and throw "Notes HTML and
  rich text do not match; retry after sync" — surfaced to callers as the
  generic "Rich Notes metadata could not be read or matched" warning, blocking
  every full-body edit on the affected note. `amp`, `lt`, `gt`, `quot`, and
  `nbsp` are HTML5 "legacy" named references and are now decoded with or
  without a trailing semicolon regardless of what follows, matching real
  browser behavior for text content; `apos` is not on that legacy list and
  still requires the semicolon. Thanks to @oliverames for the root-cause
  analysis and the exact repro.
- `enrichNoteRead`'s fallback warning now appends the actual exception message
  instead of discarding it, e.g. `... retry after sync. (Notes HTML and rich
text do not match; retry after sync)` — the bare `catch {}` previously threw
  away the one diagnostic that would have shown this was a decoding bug and
  not a Full Disk Access or sync problem (#166).

## [2.8.12] - 2026-09-15

### Fixed

- Native append (`append-native`, and `append-to-note` on a note that holds
  native objects) no longer rejects HTML that `update-note` and `create-note`
  accept (#164). `<tt>` and `<code>` — the monospace spans the bundled skill
  recommends for paths and commands — and `<span style="font-size: …px">`, the
  form Notes itself stores a heading as, were refused with
  `Unsupported HTML element: tt` / `: span`, so a heading read out of Notes
  could not be appended back into one. The accepted elements are now `<a> <b>
<br> <code> <del> <div> <em> <h1> <h2> <h3> <i> <li> <ol> <p> <s> <span>
<strong> <table> <tbody> <td> <th> <thead> <tr> <tt> <u> <ul>`, with `href`
  on `<a>` and a `font-size` style on `<span>` as the only attributes. Every
  other style on `<span>` (colour, font family, background) is still refused.
- A stalled or failed Shortcuts run now names the Shortcut it was waiting on:
  `Shortcuts timed out waiting for the "Apple Notes MCP - Background
Operations v5" Shortcut; …` instead of a bare `Shortcuts timed out`. The
  "install the bridge first" errors and the native-tag failure message name it
  too, so a missing or unapproved Shortcut can be found in Shortcuts.app
  without guessing which one it was (#164).

### Changed

- A rejected element or attribute now names itself _and_ the accepted subset in
  the error, instead of `Unsupported HTML element: <name>` alone (#164).
- The `append-to-note` and `append-native` tool descriptions, the README Tool
  Reference and `skills/apple-notes/SKILL.md` state the native-append HTML
  subset, along with the other native-path constraints (`scopeText` required,
  default blank-line separator, `position: "after"` only). The description text
  is generated from the validator's own list, so the two cannot drift.

## [2.8.11] - 2026-09-14

### Fixed

- `export-notes-json` no longer drops the MCP connection on a large library
  (#162). It sent the whole library as one JSON-RPC message, carried twice
  (as `structuredContent` and as a JSON text block): 95 MB for a 359-note
  library with inline images. MCP SDK stdio clients, Claude Code included,
  close the connection on any message over 10 MB, so the caller saw only
  `Connection closed` although the server had finished normally.
- `list-notes` no longer spends two Apple Events on every returned note
  (#162). Its record separators used `ASCII character`, a Standard Additions
  command that Notes.app answers as a separate round trip each time; they now
  use `character id`, which AppleScript evaluates locally. A `limit` that
  covers the whole collection also reads it directly instead of through a
  slower `notes 1 thru N` range. On a 359-note library an unbounded listing
  went from 3.3 s to 0.23 s and `limit: 700` from 5.5 s to 0.23 s, keeping
  larger libraries clear of `AppleEvent timed out`.
- `list-shared-notes` reads sharing state with bulk property reads instead of
  one Apple Event per note: 4.2 s to 0.9 s on the same library, same result.

### Changed

- `export-notes-json` returns pages. New optional `offset`, `limit` (default
  50, max 500) and `modifiedSince` parameters, and a `page` object with
  `totalAvailable`, `returned`, `nextOffset`, `hasMore` and
  `stoppedAtSizeLimit`; call again with `offset` set to `page.nextOffset`
  while `hasMore` is true. Each page stays under
  `APPLE_NOTES_MCP_EXPORT_MAX_BYTES` (default 8 MB), and a note too large on
  its own comes back with oversized inline images replaced (`strippedImages`)
  or its body omitted (`contentOmitted`) instead of failing. Only the page's
  notes are read. With no arguments it now returns the first 50 notes rather
  than the entire library.

## [2.8.10] - 2026-09-13

### Added

- `apple-notes-mcp setup` checks both packaged native-write bridges and opens
  only missing signed workflows. `--check` is read-only. macOS still requires
  the user to approve **Add Shortcut** for each import.
- `doctor`, `native-tags-status`, and `get-capabilities` now point to the exact
  setup command when a required bridge is missing.

## [2.8.9] - 2026-09-13

### Added

- A packaged Background Operations v5 Shortcut enables verified native append,
  checklist and table creation, pin state changes, static Notes-link insertion,
  and native tag removal without replacing the note body.
- `get-capabilities` distinguishes implementation, live verification,
  installation, and platform limitations for every background operation.
- `replace-native-tag` adds and verifies the new tag before removing the old
  across an explicit list of freshly read notes.

## [2.8.8] - 2026-09-13

### Added

- `native-tags-status` detects one uniquely installed Native Tags Shortcut.
- `add-native-tags` adds real native tag objects through the packaged signed
  Shortcut, then verifies the exact note's revision, tags, text, links, and
  existing native objects. Ambiguous selection and uncertain writes are refused.

## [2.8.7] - 2026-09-13

### Added

- `get-folder-by-id` and guarded `rename-folder` rename a folder in place while
  preserving its identity, notes, and descendants. Renames refuse stale parent
  metadata and sibling name conflicts.
- `add-attachment` inserts one local file through Notes.app without replacing
  the note body, then verifies prior rich content and the exact fetched bytes.

## [2.8.6] - 2026-09-13

### Added

- `get-native-objects` reads exact native object, checklist, and table
  identities without modifying Notes. Native table cells include row and column
  identifiers, and incomplete metadata is reported instead of inferred.
- `list-native-tags` lists actual native tag objects and matching note IDs in
  one explicit account and folder, with partial-read reporting.

## [2.8.5] - 2026-09-13

### Fixed

- Recover link destinations omitted by Notes.app's AppleScript HTML export from
  the requested note's read-only rich-text record. `get-note-content` and
  Markdown now preserve those links, including repeated labels and UTF-16 text.
- Include rich-text metadata in revision tokens and reject full-body writes
  when links or native objects cannot be preserved. Updates require explicit
  `allowLinkChanges` before changing existing destinations and verify links
  after saving.

### Added

- `get-note-content` now reports restored `links`, actual `nativeTags`,
  `richContentComplete`, and `writable` so clients can distinguish textual
  hashtags from native Notes objects and avoid lossy writes.

## [2.8.4] - 2026-09-10

### Fixed

- `update-note` / `append-to-note` no longer report a spurious "readback visible
  text did not match" for a write that actually succeeded (#145). Notes.app
  **merges adjacent inline runs of the same style** when it saves — verified
  against Notes.app on 2026-09-10, where `<b>merge</b><b>me</b>` is stored as
  `<b>mergeme</b>`. `comparableVisibleText` replaced _every_ tag with a space, so
  the written side normalised to `merge me` while the readback normalised to
  `mergeme`, and the verifier failed a successful write with an error telling the
  user not to retry and to inspect the note by hand.
  Inline tags now collapse to nothing rather than a space, which also matches how
  the markup actually renders — `<b>foo</b><b>bar</b>` shows as `foobar`, so the
  old transform mis-described the written side too. The change is an allow-list of
  tags that are non-separating by definition; `div`, `p`, `li`, headings, table
  cells, `<br>` and any unrecognised tag still separate words exactly as before.

### Documentation

- #145's other reported edge case — the linefeed-tolerant conflict guard masking a
  concurrent one-linefeed edit — was investigated against Notes.app and **refuted**.
  Notes normalises trailing linefeeds: a body set to `X`, `X\n` or `X\n\n` all read
  back as exactly `X\n`. There is therefore no distinct "differs by one trailing
  linefeed" state for the tolerance to mask, and the guard is sound as written.

## [2.8.3] - 2026-09-09

### Fixed

- **A genuine Automation refusal was not recognised on a non-US-English Mac,
  and three separate copies of the check could each drift from the others.**
  macOS emits the TCC refusal in the system language: an `en_GB` / `en_AU` /
  `en_IE` Mac says `Not authorised to send Apple events to Notes. (-1743)`,
  which the American-only `not authorized` spelling never matched. The
  consequences on those locales: `health-check` reported
  `permissions: passed: true` on a real denial and then misdirected the user to
  configure accounts they already had, and the error mapping never normalised
  the refusal to the remediation message — so nobody outside `en_US` was ever
  told to grant automation access.

  Structurally, the same knowledge lived in three independent places — an
  inline literal inside `ERROR_MAPPINGS`, and two raw `.includes()` substring
  checks in `healthCheck` — and the health-check copies re-tested substrings
  that the mapping had already _replaced_, so each was free to drift from the
  mapping and from the OS. `src/utils/applescript.ts` now exports a single
  `PERMISSION_DENIED_PATTERN`, the matching `PERMISSION_DENIED_MESSAGE`, and an
  `isPermissionDenied()` helper that deliberately accepts **both** the raw
  AppleScript text and the normalised message, so a caller cannot be caught out
  by which side of the mapping it reads. `ERROR_MAPPINGS` and both
  `healthCheck` call sites now run that one classifier.

  The pattern is `/not author(?:i[sz])ed|not permitted|access.*denied|\(-1743\)/i`.
  `-1743` is `errAEEventNotPermitted`, which AppleScript reports **regardless of
  system language** — it is the only signal that classifies a fully localised
  (fr/de/es) refusal no English regex can match, and classification runs against
  the raw osascript output because the `execution error:` extraction strips that
  trailing code. Same class of bug as `sweetrb/apple-mail-mcp#218`, found by
  extension; this repo additionally never received mail's structural fix.

## [2.8.2] - 2026-09-03

### Security

- **Raised the `fast-uri` `pnpm-workspace.yaml` override floor from `^3.1.5` to
  `>=3.1.6 <4`**, closing four open high-severity Dependabot alerts:
  [GHSA-jqff-g426-hqxp](https://github.com/advisories/GHSA-jqff-g426-hqxp)
  (host confusion via percent-encoded scheme normalization),
  [GHSA-fph4-wmhf-6fwf](https://github.com/advisories/GHSA-fph4-wmhf-6fwf)
  (SSRF via repeated hostname percent-decoding),
  [GHSA-f65p-4m7j-42xc](https://github.com/advisories/GHSA-f65p-4m7j-42xc)
  (SSRF via malformed IPv6 normalization), and
  [GHSA-5jgf-p345-68v8](https://github.com/advisories/GHSA-5jgf-p345-68v8)
  (host confusion via skipped IDN canonicalization). `fast-uri` arrives
  transitively via `@modelcontextprotocol/sdk` -> `ajv`, so Dependabot cannot
  bump it directly; the existing `^3.1.5` override was already satisfied by
  the installed, vulnerable 3.1.5, so `pnpm install` never re-resolved past
  it. All four are fixed upstream in `fast-uri@3.1.6`. `fast-uri` is bundled
  into `build/index.js` (it ships), so this release rebuilds the bundle.

## [2.8.1] - 2026-09-01

### Fixed

- **`batch-move-notes` validated IDs with the looser `sanitizeId` instead of
  `sanitizeNoteId` like every other #144-hardened mutation.** `sanitizeId`
  accepts any `IC<Entity>` CoreData type plus a legacy `temp-*` fallback;
  `updateNoteByIdIfUnchanged`, `deleteNoteByIdIfUnchanged`, and single-note
  `moveNoteById` were all tightened to the strict ICNote-only `sanitizeNoteId`
  when #144 shipped, but `batchMoveNotes` was missed. Not exploitable — the
  `batch-move-notes` tool's Zod schema already enforces the canonical
  `x-coredata://.../ICNote/p\d+` pattern at the boundary — but this closes the
  manager-layer consistency gap so validation doesn't depend on the schema
  above it. (#146)

## [2.8.0] - 2026-08-28

### Changed

- **Mutations now target exact note IDs and reject stale or attachment-bearing
  rewrites.** `update-note`, `append-to-note`, and `delete-note` require the
  `contentHash` returned by `get-note-content`; title-only mutation is no longer
  accepted. The complete-body comparison and write/delete happen in one
  no-retry AppleScript transaction, compared with `considering case` (plain
  AppleScript string comparison is case-insensitive by default, which would
  let a case-only concurrent edit slip past the guard), so a newer edit cannot
  be silently replaced between checking and saving. Update and append refuse notes with attachments,
  then reread the same ID and report the post-save hash plus
  `verifiedVisibleText` (Apple Notes normalizes HTML, so byte-identical rich
  formatting is not claimed). `move-note` requires the exact ID and verifies the
  actual destination folder ID before reporting success. `create-note` no
  longer invents a temporary ID when Notes.app does not return a canonical one.
  `batch-delete-notes` now takes reviewed `{id, expectedContentHash}` snapshots
  and spawns one guarded AppleScript per note instead of one script for the
  whole batch, since each note needs its own body-revision check; a max-size
  (500-note) batch now costs 500 spawns instead of 1. Proved with
  duplicate-title, stale-writer, attachment, and destination-folder
  disposable-note tests against Notes.app, plus the complete unit and live
  integration suites. Also removes the pre-hardening unguarded mutation
  methods (`deleteNote`, `deleteNoteById`, `updateNote`, `updateNoteById`,
  `moveNote`, the single-script `batchDeleteNotes`) — dead code once every
  tool moved to the guarded equivalents, and the exact class of unsafe
  mutation this release closes.

- **Supply-chain soak raised from 1 day to 7 days** (`minimumReleaseAge: 10080` in
  `pnpm-workspace.yaml`). This is a development/CI-time policy — no shipped bytes change.
  It is not redundant with Dependabot's existing 7-day cooldown: the cooldown governs only
  what Dependabot _proposes_ (direct dependencies), while `minimumReleaseAge` governs
  everything a resolution _installs_, including transitive packages Dependabot never sees.
  Verified against this repo's committed lockfile, which needs no churn to satisfy it.
  Prompted by [sweetrb/apple-mail-mcp#174](https://github.com/sweetrb/apple-mail-mcp/pull/174)
  (@anupamme), applied across all four Apple MCP repos so the value cannot drift.

## [2.7.5] - 2026-08-14

### Fixed

- **A symlink inside an allowed root carried an attachment save straight out of it.** `assertSafeSavePath` resolved the destination with `resolve()` and compared that against the allowed roots. `resolve()` collapses `..` but knows nothing about symlinks, so a link living inside a root passed the prefix check and Notes' AppleScript `save` followed it out — `~/probe/escape -> /etc` made `~/probe/escape/hosts` an ALLOWED destination returning `/Users/<you>/probe/escape/hosts`. The module docstring has always claimed "no writing outside sensible roots, no path traversal"; it delivered only the lexical half of the second clause.

  The destination file normally does not exist yet, so the whole path cannot simply be canonicalized. The deepest **existing** ancestor is canonicalized instead — that is the only place a symlink can be — checked against the canonicalized roots, and the fully reassembled destination is checked as well. A destination that **already exists as a symlink** is now refused outright rather than followed, which is how a file outside the roots would otherwise be clobbered.

  Canonicalization uses `fs.realpathSync.native`, not `fs.realpathSync`: the JS emulation resolves symlinks but preserves whatever casing the caller supplied, and macOS APFS is case-insensitive, so an exact-case comparison is defeated by respelling one segment. The roots go through the same call. That is also what keeps the legitimate cases working — macOS's `/tmp` is a symlink to `/private/tmp` and `/var/folders` to `/private/var/folders`, so a caller passing the already-resolved real path must not be refused, and is not. The returned value is still the caller's own spelling, so `/tmp/x` continues to write to `/tmp/x`.

  The root boundary is a path **segment**, not a string prefix, so a sibling that merely shares a prefix (`/Volumes-evil`, `/Users/robother`) cannot slip through.

- **`ensureParentDir` created the parent directory before anything validated the path.** `mkdirSync(…, { recursive: true })` builds directories **through** a symlink, so a validate-after-mkdir arrangement plants exactly the escape the check exists to prevent. It now validates first and throws the same errors `assertSafeSavePath` does. The one call site (`saveAttachmentById`) already validated first; re-checking inside the function makes the ordering a property of the function rather than of its callers.

  **Proved by breaking it.** Reverting the guard fails 4 of the 19 tests in `attachmentFs.test.ts` (581/581 → 577/581 suite-wide), and the `mkdir` test fails on the directory it actually created out at `/private/var/tmp`, not merely on a missing error — the side effect is asserted before the throw for that reason. Restoring it returns 19/19 and 581/581. Two tests hold the opposite direction, so the fix cannot pass by refusing everything: a symlink that stays **inside** the roots is still accepted, and so is the real `/private/var/folders` spelling of a temp directory.

## [2.7.4] - 2026-08-13

### Documentation

- **The `.mcp.json` entrypoint excerpt was fenced ` ```json ` but is not JSON.** The block under "The entrypoint is written as:" is a bare object member — `"args": ["${CLAUDE_PROJECT_DIR:-.}/build/index.js"]` — so anything that treats a ` ```json ` fence as a copyable document (a reader, a tool, an agent extracting config from the docs) gets `Unexpected non-whitespace character after JSON at position 6`. Retagged ` ```text ` and labelled in prose as an excerpt of that file rather than a whole config. It was retagged, **not** added to an allowlist: an allowlist is how the guard below would have become decorative on its first day. README.md ships in the npm tarball (it is in package.json `files[]`), which is why a docs-only fix is released rather than parked.

### Added

- **Two guards that hold the docs to the software that actually exists** (`src/docsTruth.test.ts`). `claudeMdEscaping.test.ts` and `readmeEscaping.test.ts` made the escaping _examples_ executable after the four-backslash defect shipped; nothing covered the rest of the documented surface, and the other defect that week — "the default account is iCloud" outliving the code that assumed it — was the same failure in a different sentence: a doc that nothing compares to reality.

  **Guard A — every documented example is real.** (a) Every fenced ` ```json ` block in README.md, CLAUDE.md and `docs/*.md` must parse as JSON, because a malformed example in setup docs actively breaks whoever copies it; the scanner handles indented and longer-run fences so a block cannot dodge it by nesting in a list. (b) Every `APPLE_*_MCP_*` variable named in those docs must appear under `src/`, so a renamed or deleted knob cannot keep being advertised. A family prefix written in prose (`APPLE_NOTES_MCP_*`) is accepted only when it is a **strict prefix** of a real variable — judged structurally, with no repo-specific names hardcoded — so `APPLE_NOTES_MCP_TIMEOUT` (a prefix of the real `APPLE_NOTES_MCP_TIMEOUT_MS`, but not written as a family) still fails.

  **Guard B — the README Tool Reference matches the advertised tool surface, in both directions:** no advertised tool undocumented (a tool shipped without docs is undiscoverable), and no documented tool absent from the server (a documented tool that does not exist sends every caller into a `-32602`). The truth is read from the **built server over stdio** (`initialize` → `tools/list`), not by regexing `src/index.ts`, because the wire is the contract users actually see; the documented set is parsed from the `## Tool Reference` section **only**, since the rest of the README names tools in prose and workflows and scanning the whole file would mask exactly the drift this catches. Both directions agree today — 36 advertised, 36 documented.

  **Placement was the point.** Twice a guard was written that never ran in CI. `vitest.config.ts` includes `src/**/*.test.ts` and is what `pnpm test` / `pnpm run test:coverage` execute, which is what the **required** `test (22)` / `test (24)` contexts run — so this file lives in `src/`, not `test/`, whose config backs no required context. `build/index.js` is git-tracked and package.json's `prepare` script rebuilds it during CI's `pnpm install --frozen-lockfile`, before the test step, so it is present when Guard B spawns it; there is deliberately **no** skip-if-missing branch, which is how a guard passes vacuously forever.

  **Every assertion was proved by breaking what it protects.** A trailing comma in the `search-notes` example fails with `README.md:233 — a ```json example does not parse as JSON … Expected double-quoted property name`; documenting `APPLE_NOTES_MCP_ATTACHMENT_CACHE_TTL` fails with "does not appear anywhere under src/"; deleting the `get-note-link` entry fails with "the server advertises 1 tool(s) that README.md's Tool Reference never documents: get-note-link"; adding a phantom `pin-note` entry fails with "documents 1 tool(s) the server does not advertise: pin-note". Each check also has a vacuity floor, proved the same way: retagging every `json` fence away, emptying the Tool Reference section, deleting it outright, stripping every environment-variable mention, and hiding `build/index.js` each **fail** rather than pass on an empty set.

## [2.7.3] - 2026-08-13

### Documentation

- **README.md told callers to send FOUR backslashes for one literal backslash, and README.md is the file that ships.** The "common patterns requiring escaping" list said to send `Mobile\\\\ Documents`, `C:\\\\Users\\\\` and `\\\\d+` to store the literal texts `Mobile\ Documents`, `C:\Users\` and `\d+`, and the worked example's `content` field carried the same four-backslash form. Four backslashes in a JSON string literal decode to **two** literal backslashes, so an agent following those instructions stored `Mobile\\ Documents`, `C:\\Users\\` and `\\d+` — every escaped path and every regex silently doubled. The prose under the example was self-contradictory in the same way: it claimed `\\\\` in JSON becomes `\\` in the actual string "which represents a single `\`", but `\\` in the resulting string is two characters, not one. CLAUDE.md has said `\\` since it was written, so the two docs contradicted each other inside one repo — and the **shipped** one was the wrong one, because README.md is in package.json `files[]` and goes out in the npm tarball while CLAUDE.md does not. Every corrected example was verified by decoding it through `JSON.parse`, not by counting backslashes; eyeballing is how the original survived review.

- **Dropped the Windows examples from README.md and CLAUDE.md.** This server drives Apple Notes through AppleScript and cannot run anywhere but macOS, so `C:\Users\` was generic MCP boilerplate that was never localized — and it is not a coincidence that the wrong escaping hid on the one platform nobody here could test against. The generic rule (one literal backslash is sent as `\\`) already covers every platform, so no coverage is lost. CLAUDE.md's Windows worked example is replaced by two macOS-native ones — a regex, and a **literal double backslash**, which is the table's second row and precisely the form the README was misusing; README.md gains the same pair, one as a fenced JSON payload and one as a patterns bullet.

### Added

- **The doc guard now covers README.md, not just CLAUDE.md.** `src/readmeEscaping.test.ts` joins the existing `src/claudeMdEscaping.test.ts`; both live under `src/` deliberately, since `vitest.config.ts` includes `src/**/*.test.ts` only and the required `test (22)` / `test (24)` CI contexts run `pnpm test`. It parses every "common patterns" bullet and asserts the documented JSON payload decodes to exactly the documented plain text — the assertion that catches the bug above — parses each worked fenced JSON block as JSON and asserts its `content` field equals the `→ arrives as:` annotation on the line after the closing fence, and fails if either doc reintroduces a Windows example. Each check also asserts it found something to check, so a doc rewrite that changes the format fails loudly instead of passing vacuously. Proved against the real defect before shipping: restoring the four-backslash Windows bullet fails with `README.md escaping bullet "- Windows paths: ..." is self-contradictory: "Windows paths" says to send C:\\\\Users\\\\, but that JSON string literal decodes to "C:\\Users\\", not C:\Users\`.

## [2.7.2] - 2026-08-12

### Fixed

- **Every tool was refused by the client, because the advertised schemas declared JSON Schema draft-07.** MCP has standardized on JSON Schema 2020-12 (SEP-834 / SEP-1613 / SEP-2106) and current clients reject any other dialect outright — `Tool '<name>' has an invalid outputSchema: JSON Schema declares an unsupported dialect ("$schema": "http://json-schema.org/draft-07/schema#"). The default validator supports JSON Schema 2020-12 only.` — so this is not a degraded tool here and there, it is all **36 tools** unusable at once. The dialect comes from the SDK, not from this repo: `server/mcp.js` calls its zod→JSON-Schema converter with **no `target`**, `mapMiniTarget(undefined)` resolves to `draft-7`, and the result is stamped onto every `inputSchema` **and** `outputSchema`. Upgrading zod does not fix it — verified empirically on SDK 1.30.0 with zod 4.4.3, where the v4 branch still emits draft-07 — so the fix normalizes the outgoing `tools/list` payload at the transport boundary, the only public seam that does not reach into SDK internals. No tool, zod schema or handler changed. The converter also rewrites the keywords whose spelling or meaning changed in 2020-12 (`definitions`→`$defs` and the `$ref`s pointing at them, tuple `items`→`prefixItems`, `additionalItems`, `dependencies`→`dependentRequired`/`dependentSchemas`, draft-4 boolean `exclusiveMinimum`/`exclusiveMaximum`). That part is a no-op on today's emitted bodies — they use none of those — but it means a future zod construct cannot quietly reintroduce a dialect mismatch. Reported against the sibling server as sweetrb/apple-mail-mcp#147; all four Apple MCP servers were affected identically.

- **The dialect converter rewrote caller-chosen tool parameter names as if they were schema keywords.** Caught before release, in the converter added above. `convertNode` recursed uniformly and then switched on every key it met — but the keys of a `properties` map are **tool parameter names**, not keywords. So a tool declaring a parameter named `definitions` would have had it renamed to `$defs` on the wire, and one named `$schema` would have been **silently deleted** while `required` still listed it, producing a schema **no input can satisfy**; parameters named `dependencies` (restructured into `dependentRequired`/`dependentSchemas`) and `additionalItems` (dropped outright) failed the same way. Symmetrically, `enum`/`const`/`default`/`examples` hold instance **data**, not schemas, so recursing into them rewrote a caller's literal values — a `default` of `{"definitions": 1}` came back as `{"$defs": 1}`. The converter is now position-aware: a key means a keyword only at a schema position, schema-map values are converted through the caller's names untouched, and data keywords pass through verbatim. Verified latent, not live: all **36** tools advertise byte-identical schemas before and after this fix (`get-checklist-state`'s `properties.items` collides with the `items` keyword but lands in a safe branch), so nothing shipped was corrupted — it is fixed before release rather than after. One known, deliberate limitation is documented in the code: only a `$ref` with the exact root prefix `#/definitions/` is rewritten, because a pointer _through_ a nested `definitions` block is indistinguishable from one addressing a property _named_ `definitions` without resolving it — the SDK emits neither.

### Added

- **The outputSchema contract test now asserts the advertised dialect.** It boots the real built server over stdio and fails if any tool's `inputSchema`/`outputSchema` declares anything but `https://json-schema.org/draft/2020-12/schema`, mentions `draft-07`, or carries a draft-07-only construct (a nested `$schema`, `definitions`, `dependencies`, `additionalItems`, tuple-form `items`, boolean `exclusiveMinimum`/`exclusiveMaximum`, or a `#/definitions/` `$ref`). Asserted against the schemas the server actually advertises, not against the converter in isolation: the fix lives at the transport boundary, so a unit test alone could pass while the server shipped unwrapped.

### Security

- **Bumped the pinned `pnpm/action-setup` to v6.0.10 and `github/codeql-action/*` to v4.37.6.** Dependabot's weekly `github-actions` group PR landed these in apple-mail-mcp (#146) and apple-numbers-mcp (#62) but **skipped this repo**, so `conformance-check.sh` reported drift in `ci.yml`, `publish.yml`, `dependabot-rebuild.yml`, `codeql.yml` and `scorecard.yml`. The four servers are meant to carry a byte-identical workflow set, and a silent group-skip is the recurring way that breaks — this is the same failure recorded for the scorecard pin in 2026-08-05. `.github/` does not ship, so this owed no version bump of its own; it lands here because 2.7.2 is the release that drains it.

## [2.7.1] - 2026-08-12

### Fixed

- **Operations ignored Notes.app's real default account and used the literal string `"iCloud"`.** Every method that took an optional `account` fell back to a hardcoded `"iCloud"`, so the implicit path was wrong for anyone whose default account is not iCloud, whose account name is localized, or whose account name carries a trailing U+F8FF (Apple logo) character — the last is what the reporter actually hit, and no amount of passing the "right" name helped, because the name they could see was not the name AppleScript matched. The default path now resolves through AppleScript's own `default account`. The health check's `operations` probe had the same bug in a second form — it listed notes in `accounts[0]`, whichever account happened to enumerate first, and called it the default; it now exercises the real default. Diagnosed by @lakerfan0306 in #128.

- **An explicit `account` was matched only exactly, and the obvious fix would have made destructive operations silently target the wrong account.** Explicit names now resolve as: exact match wins outright, a _unique_ prefix match resolves, and a prefix matching more than one account is **refused** with every candidate named. The refusal is the load-bearing part. The natural repair for the bug above — `first account whose name starts with "X"`, as proposed in #128 — resolves an ambiguous prefix to whichever account AppleScript happens to list first and reports success; applied across the ~10 account-scoped call sites that includes `delete-note`, `move-note` and `batch-move-notes`, so the failure mode is a delete or a move landing in someone else's account with no error. On a library with `rob@superiortech.io` and `robert.b.sweet@gmail.com`, `account="rob"` is now an error naming both, while `account="robert"` still resolves. Same resolution shape as the sibling fix in apple-mail-mcp #137.

- **An unresolvable account was reported as "note not found".** The methods that swallow AppleScript failures into `false`/`null` could not distinguish a precondition error from a real outcome, so naming a nonexistent or ambiguous account sent the caller hunting for a missing note that was never the problem — worst on exactly the destructive paths where the distinction matters. Account-resolution failures are now tagged and re-raised with their real message by `delete-note`, `move-note`, `batch-move-notes`, `create-note`, `update-note`, `create-folder`, `delete-folder`, `get-note-content`, `get-note-plaintext` and `get-note-details`. Genuine operation failures still return `false`/`null` as before.

- **Returned payloads reported the account as `"iCloud"` when the caller had not named one.** `list-folders` and `create-folder` now carry the account name back from the same AppleScript call that resolved it (no extra round trip); `create-note`, `search-notes` and `get-note-details` report it via a default-account lookup cached for the life of the server process — one `osascript` call total, since the manager is a module-level singleton. `list-folders`' text summary now also echoes the **resolved** name rather than the requested one, so a unique-prefix match shows what it actually resolved to.

### Documentation

- Every `account` parameter description in the tool schemas, the README tool reference, and the manager's JSDoc said "defaults to iCloud". All now state the real behavior. The README's **Working with Accounts** section documents the resolution ladder, the ambiguity refusal and why it is a refusal rather than a best guess.

## [2.7.0] - 2026-08-09

### Changed

- **`list-notes` now returns each note's id alongside its title, not titles alone.** `notes` was `string[]`; it is now `Array<{title, id}>`. This is a public contract change: any caller destructuring `notes` as an array of strings will break. The motivation is the same identity problem fixed in `exportNotesAsJson` below: AppleScript's `note "<name>"` specifier resolves an ambiguous (duplicated) title deterministically to one particular note every time, so a caller that lists titles via `list-notes` and then re-resolves an id by title (e.g. via `search-notes`) for a duplicated title silently gets the same note back instead of the one it meant. The manager gained a new `listNoteRefs()` method (same `account`/`folder`/`modifiedSince`/`limit` filtering as `listNotes()`, which is unchanged and still returns `string[]` for existing internal callers) that returns `{title, id}` pairs directly from the same bulk AppleScript listing that already fetches ids internally (`parseBulkListOutput` has returned `{title, id}` since the `exportNotesAsJson` fix below) — no additional AppleScript cost. The `list-notes` tool now calls `listNoteRefs()` instead of `listNotes()`. The human-readable line is now `  - <title> [id: <id>]`, matching `search-notes`' existing format, so hosts that surface only the text content — not `structuredContent` — can see the ids too; without that, two same-titled notes still rendered as two identical lines and the trap this fixes survived on the text path. Bumped **minor**, not patch: unlike the 2.6.9 `search-notes` limit-default change (also a contract change, but one that kept the response _type_), this changes the type of `notes`, so `notes.map(t => t.toUpperCase())` throws rather than returning less. (#126, #127)

### Security

- **Floored `js-yaml` to `^4.3.1`, clearing GHSA-5p4m-2wfm-xmqj (high).** Quadratic CPU consumption while resolving `!!omap` keys — a malicious YAML document can be made to burn CPU superlinearly in the number of map entries. The advisory notes the CVE-2026-59870 fix was never backported to the 3.x line, so 4.3.1 is the first complete release. `js-yaml` reaches the tree as `eslint` -> `js-yaml`, which is **development scope**, and it does not appear in the committed `build/index.js` — verified, 0 references — so no published artifact ever carried it and this owes no version bump. No `js-yaml` override existed here before; apple-mail-mcp carried one pinned at `^4.2.0` — below this fix — which is how the gap was found.

## [2.6.16] - 2026-08-06

### Fixed

- **Every tool advertised an output schema that rejected undeclared keys, discarding otherwise-correct results.** The MCP **client** validates a result's `structuredContent` against the JSON Schema the server _advertised_, not against the server's own zod object — and a bare zod raw shape renders as `additionalProperties: false`. So any field a handler emits that its schema doesn't enumerate is a hard client-side `-32602 … data must NOT have additional properties`, throwing away a payload the handler computed correctly. The server never notices, because zod's own parse silently _strips_ unknown keys instead of failing, which is exactly why the `registerTool`/`outputSchema` migration's "all fields optional, no `.strict()`" read as permissive: it covered optionality, not undeclared keys. All **36 tools** in this repo were advertising `additionalProperties: false`. Every tool now registers through a wrapper applying `.passthrough()`, advertising `additionalProperties: true` — the contract that migration intended. Found while fixing the same defect in the sibling apple-mail-mcp (sweetrb/apple-mail-mcp#135), where it was not latent: it broke `get-mail-stats` on every call for anyone with IMAP configured.

### Added

- **The outputSchema contract test now asserts that every tool tolerates undeclared keys.** The existing checks — every tool has an `outputSchema`, none requires a field — could not see this class, because they inspect the advertised schema and round-trip only the diagnostic tools; a tool whose payload carries an undeclared key passes CI and fails in the user's client. The suite now fails any tool advertising `additionalProperties: false`, so this cannot silently return.

## [2.6.15] - 2026-08-05

### Changed

- Dependency bump via Dependabot; committed bundle rebuilt. (automated)

### Security

- **Bumped the pinned `ossf/scorecard-action` to `2d1146689b8cda280b9bc96326124645441f03bc` (v2.4.4).** Dependabot's weekly `github-actions` group PR landed this in apple-mail-mcp (#134) and apple-numbers-mcp (#56) but skipped this repo and apple-photos-mcp, so `conformance-check.sh` reported `DRIFT: .github/workflows/scorecard.yml differs`. The four servers are meant to carry a byte-identical workflow set, and a silent group-skip is the recurring way that breaks. `.github/` does not ship, so this owes no version bump.

### Added

- **`version-guard` now requires every version bump to be documented under a real `## [X.Y.Z]` CHANGELOG heading.** The guard already refused a bump to a version that was already on npm, but it never checked that the new version was described anywhere. Notes parked under `## [Unreleased]` are orphaned the moment the release ships: nothing in the release path renames that section — the `version` lifecycle script only syncs the plugin manifests — so the published version goes out undocumented while its release notes sit under a heading still claiming they are unreleased. **This repo is where that actually happened**: 2.6.10 and 2.6.11 both shipped with their notes stranded under `## [Unreleased]`, and were only filed under real headings retroactively. A bump whose version has no matching heading now hard-fails the PR, with an error naming the heading to add. Keep an empty `## [Unreleased]` at the top regardless — `dependabot-rebuild.yml` hard-exits without that marker, and since it already inserts a real heading, bot PRs pass unchanged. The guard file lives in `.github/`, which does not ship, so this owes no version bump. Matches apple-mail-mcp#124, keeping the guard identical across the four servers. (#117)

## [2.6.14] - 2026-08-03

### Security

- **Floored `hono` to `^4.12.34`, clearing GHSA-8j4g-w8fx-2239 (moderate).** This was deferred earlier the same day: the fix release was still inside the repo's 24-hour `minimumReleaseAge` soak — it missed by under three minutes — and no `minimumReleaseAgeExclude` carve-out was added, because the soak is the point. It matured at 2026-08-04T02:36:40Z and is floored now. `pnpm audit` reports **no known vulnerabilities**.
- **`fast-uri` was pinned to the exact version an advisory later superseded, so the fix could never reach the bundle.** `pnpm-workspace.yaml` carried `fast-uri: 3.1.4` as a security _floor_, but an exact override is also a **ceiling**: when GHSA-7p8r-x3mc-p8w7 (high — host confusion via a backslash authority introducer) landed with a 3.1.5 fix, the pin held the tree on the vulnerable 3.1.4 and `pnpm audit` reported the advisory indefinitely with no way to clear it. `fast-uri` is reached through `@modelcontextprotocol/sdk` → `ajv`/`ajv-formats` and **is inlined into the shipped `build/index.js`**, so the vulnerable parser was in the published package, not just the dev tree. Rewritten as the caret range `^3.1.5`, which stays inside the major the parent's API expects while letting patch fixes flow in on their own. Resolves 3.1.4 → 3.1.5, and the rebuilt bundle now carries the fixed authority-introducer validation. Matches apple-mail-mcp 2.10.2 (#128), keeping the override discipline identical across the four servers.
- **`ip-address` floored to `^10.3.1`** for GHSA-mwp4-54f8-5fhr (high — `Address4` decodes leading-zero octets as decimal while resolvers decode them as octal, allowing SSRF and trust-boundary bypass), plus GHSA-4xrf-jv44-h6hh (a CIDR suffix left on the parsed address) and GHSA-22jq-vg5j-6vgg (IPv4-mapped/NAT64 misclassification). `@modelcontextprotocol/sdk` → `express-rate-limit` capped it at 10.2.0, which is vulnerable to all three. Resolves 10.2.0 → 10.4.0. Not in the shipped bundle (0 references in `build/index.js`), so this hardens the dependency tree rather than fixing shipped bytes — the bump this release owes comes from `fast-uri`.
- **`postcss` floored to `^8.5.23`** for GHSA-fxqj-rqcc-2cmp (moderate — incomplete fix of GHSA-6g55-p6wh-862q). Development scope only (`vitest` → `vite` → `postcss`) and not in the shipped bundle; resolves 8.5.19 → 8.5.25.
- **`hono` is deliberately _not_ floored yet.** GHSA-8j4g-w8fx-2239 (moderate — ReDoS in the CORS middleware) is fixed in 4.12.34, published 2026-08-03T02:36:40Z, which is still inside this repo's 24 h `minimumReleaseAge` supply-chain gate: `^4.12.34` fails the install outright with `ERR_PNPM_NO_MATURE_MATCHING_VERSION`. No `minimumReleaseAgeExclude` carve-out was added — the gate is the point, and punching a hole in it to satisfy an audit line would trade a real supply-chain control for a cosmetic one. `hono` is reached via `@hono/node-server` → `@modelcontextprotocol/sdk` and has **0 references in `build/index.js`**, so nothing vulnerable ships in the meantime. `pnpm-workspace.yaml` records the pending floor and the reason; add `hono: ^4.12.34` once the release clears the gate.

## [2.6.13] - 2026-08-03

### Fixed

- **Full Disk Access was documented and diagnosed as a checklist-only concern, understating what breaks without it.** `docs/FULL-DISK-ACCESS.md` — the page every FDA failure message hyperlinks to — opened with "**One feature area** needs Full Disk Access" and closed with "**All other tools work normally**", and the README, `doctor`, and `health-check` all said the same. Three more tools read the same protected `NoteStore.sqlite`: `get-note-metadata` fails outright without FDA, `get-note-link`'s primary path is a database read (its AppleScript `note link` fallback exists only on macOS 12–15 and is gone from the SDEF on macOS 26+), and `get-sync-status` degrades silently — it still answers, but reports no pending uploads and no active sync. A user who ran `doctor`, saw the warning scoped to checklists they don't use, and skipped the grant got unexplained failures elsewhere. All five are now enumerated, with each one's no-FDA behaviour, in the guide, the README, the `doctor` check detail and the `health-check` line. `get-note-link`'s own tool description, which said only "requires macOS 12+" and never mentioned FDA at all, now states the requirement and the fallback's version window.
- **`get-note-content`'s lossiness was invisible to `structuredContent` consumers.** Inline base64 images over `APPLE_NOTES_MCP_MAX_INLINE_IMAGE_BYTES` (default 256 KB) are replaced with `[inline image omitted: …]` text placeholders, but the only signal was prose appended to the _text_ block — the structured payload carried the lossy body with no flag, which is precisely what an agent consuming `structuredContent` reads. Following the documented read-modify-write recipe (`get-note-content` → `update-note`) therefore replaced a note's real images with placeholder text, permanently. The output schema now carries `strippedImages` (count) and `truncated` (boolean); the tool description, the README `get-note-content` Returns block, the skill, and the warning string itself now say not to write the returned body back, and point at `append-to-note` instead.
- **`create-note` blamed Notes.app for a folder it never creates.** `createNote` addresses the target folder directly and does not create it, but the failure returned "Check that Notes.app is configured and accessible" — sending callers on a TCC/permissions hunt in the one case where Notes.app is demonstrably fine. The message now names the missing folder and points at `list-folders` / `create-folder` (or, for a bad `account`, at `list-accounts`), keeping the automation-permission advice as the fallback. The requirement is also stated in the tool description, the `folder` parameter description, and the README, matching the wording `move-note` already used.
- **Automation-permission errors were the only setup-failure class with no docs URL and no `doctor` pointer**, though the Full Disk Access path has carried both since 2.5.11. Both strings (the generic executor error mapping in `src/utils/applescript.ts`, which fronts every tool, and the `health-check` permission probe) now share one `AUTOMATION_REMEDIATION` constant in `src/utils/docsUrls.ts` that names the app to grant, says to quit and relaunch it, and ends with the absolute troubleshooting URL plus "run the doctor tool to verify".

### Documentation

- **The docs claimed several shipped capabilities were impossible.** `docs/APPLESCRIPT-LIMITATIONS.md` still asserted there is "no readable or constructable `applenotes://` / `notes://` deep link" and that the `show` command "is deliberately **not** wrapped as a tool" — while `get-note-link` returns exactly that URL and `show-note` / `show-folder` / `show-account` / `show-attachment` all ship; and its pinned section argued that reading `NoteStore.sqlite` was "outside what an AppleScript-based server should do" and concluded "pinned read/write is not supported", after `get-note-metadata` had shipped doing it. Both sections are rewritten around what remains true — a `note` has no `URL`/`url`/`link` property (error `-2753`), link _relationships_ still cannot be read or inserted, and pin state still cannot be **set** — with the database-backed paths that superseded the rest recorded alongside. The same obsolete claims are corrected in the README's limitations bullet and its "No pinned notes" row.
- **README Roadmap deleted.** It listed pinned-note support (#28), tags/hashtags (#29), note links (#30) and a local integration suite (#31) as "deliberately deferred to a future release, tracked as open issues". All four issues closed on 2026-06-20; the capabilities ship as `get-note-metadata`, `get-note-content`'s `hashtags`, `get-note-link`, and the required `integration` CI job. The two genuine residual limits (pin state unsettable, no note-to-note linking within a body) are already stated in the AppleScript-limitations section and the Known Limitations table, so nothing is lost.
- **`docs/STABILITY-PERF-AUDIT-2026-06-19.md` marked all 17 findings "Open".** Every one is closed. The status column now records the release each landed in, with L1 (#28) and L3 (#30) marked _partial_ — pin state is readable but not settable, and `get-note-link` supersedes only half of the note-links finding — and L2 (#29) marked read-only. The "Target release: **2.0.0**" line is replaced with a note that the fixes landed across 2.0.0–2.6.x and the document is a historical record, not a live backlog. The audit body is left as the dated 1.4.4 snapshot it is.
- **`TODO.md` and `TECHNICAL_NOTES.md` both still listed prepend as "GUI-only under every approach".** `append-to-note` has done append _and_ prepend over ordinary AppleScript since 2.6.0, with no Shortcuts bridge. Corrected in both, along with TODO.md's stale "As of v2.1.0" header; the Shortcuts-inventory table keeps "Prepend to a body" in its right-hand column (Notes genuinely ships no such Shortcuts action) but the column is retitled and footnoted so it no longer reads as a global impossibility. `append-to-note`'s candidate bullet is amended rather than deleted, since a true _in-place_ append that cannot disturb attachments is still unbuilt.
- **The agent-facing skill and CLAUDE.md were missing five shipped tools**, including the whole deep-link/UI group: `append-to-note`, `show-note`, `get-note-link`, `get-selected-notes`, `get-default-location`. The skill's canonical "Add milk to my shopping list" example walked an agent through reading the whole body and resending it via `update-note` — the destructive path — six releases after the purpose-built tool existed. The Updating Notes recipe now splits addition (`append-to-note`) from replacement (`update-note`), and the tool tables and CLAUDE.md cover all five. The Attachment-Safe Updates guidance is unchanged: `append-to-note` also rewrites the full body, so it is not an attachment-safe alternative.
- **`CLAUDE.md` said `get-checklist-state` "Returns `null`"** when a note has no checklists or the database is unreadable. It never returns null — all six failure modes come back as MCP error responses (`isError: true`), including the routine "this note has no checklist items", which an agent would otherwise treat as a tool failure. Replaced with the actual contract and the message text that distinguishes each case.
- **`create-folder` was documented as flat-name-only, with an error it cannot raise.** The README said `name` was a "Name for the new folder" and that the call errors "if folder already exists"; it in fact takes a whole nested path, creates every intermediate segment, skips existing ones, and is idempotent — which is what its live schema has always said. Corrected, and `create-folder` and `batch-move-notes` added to CLAUDE.md's nested-path list.
- **The 500-id cap on `batch-delete-notes` / `batch-move-notes` was undocumented in prose.** The schema already emitted `maxItems: 500` to machine callers, but no README table, tool description, skill, or CLAUDE.md entry mentioned it. Added to all four.
- **Fixed a silently retargeted link.** `docs/FULL-DISK-ACCESS.md`'s "See also: Known Limitations" pointed at `#known-limitations`, which GitHub resolves to the _first_ matching heading — a Features-level subsection about pinned notes and note links that says nothing about checklists or Full Disk Access. That subsection is renamed to "AppleScript limitations", matching its own body, so the anchor reaches the Known Limitations table again. The README's own FDA heading is renamed from "Full Disk Access for Checklist Features" to "Full Disk Access" (its two inbound anchors updated) now that the section covers more than checklists.

## [2.6.12] - 2026-08-01

### Fixed

- **`export-notes-json` no longer silently drops and duplicates notes that share an exact title.** `exportNotesAsJson` listed each folder's note titles, then re-fetched each note a second time by title via `getNoteDetails(title, account)` / `getNoteContent(title, account)`. AppleScript's `note "<name>"` specifier is a named-element reference that resolves ambiguous names deterministically to one particular match, so every iteration for a title with N duplicates re-fetched the _same_ underlying note N times — the id-based dedup one call earlier (`parseBulkListOutput`, which correctly dedups by id) had already proven there were N distinct notes, but titles are all that survived into the export loop. The result: one note repeated N times in the export with identical id and content, and the other N−1 real notes silently absent, with no error, warning, or count mismatch (`totalNotes` just counts loop iterations, which was still internally consistent). The fix threads the ids already produced by the bulk listing straight through the loop and re-fetches by id (`getNoteById` / `getNoteContentById`) instead of by title — the same identity-safe pattern `search-notes` and `deleteNoteById` already use, since ids are unique application-wide and titles are not. (#115)

## [2.6.11] - 2026-07-31

### Removed

- **`.hermes-plugin/` packaging docs** (`README.md`, `config.yaml`). Hermes Agent has no plugin/marketplace drop-in, so a directory of manifest-looking files was easy to misread as an installable package. The setup it documented is not lost — the `hermes mcp add` command, the `~/.hermes/config.yaml` `mcp_servers:` snippet, and the restart note now live inline in the README's "Other Hosts" section. Matches apple-mail-mcp#116, keeping multi-host packaging parity across the four Apple MCP servers. No effect on the published package: `.hermes-plugin/` was never in `package.json` `files[]`.

### Fixed

- **`search-notes` now says it searched titles only when a title search returns nothing.** `searchContent` defaults to `false`, and the two modes are exclusive: `searchNotes` builds the AppleScript `whose` clause as either `name contains` or `body contains`, never both. So the natural first call, `search-notes({query: "<term>"})`, returned a bare `{"notes":[],"count":0}` for a term appearing in dozens of note _bodies_, with nothing in the response saying bodies were never read. That is a silent false negative, the worst failure mode for a search tool: it does not error, it confidently reports absence, and a caller reasonably concludes the note does not exist. The empty result now carries a hint that only titles were searched and that `searchContent: true` searches bodies instead. Scoped to the empty result, so a successful search is byte-identical and no extra AppleScript work is done; the default stays `false` and no search semantics change. The tool description already mentioned `searchContent`, but a description is not in front of the caller at the moment it is interpreting an empty result, and that is where the wrong conclusion gets drawn. `CLAUDE.md`'s `search-notes` guidance is corrected in the same change: it read "search note body, not just titles", which describes an additive search and so stated the opposite of the exclusive behaviour, in the file agents read before they call the tool. `README.md`'s parameter table was already accurate.
- **`version-guard` no longer demands a version bump for byte-neutral `src/` changes.** The shipped-bytes detector treated every non-test file under `src/` as shipped, but TypeScript there reaches users only after esbuild inlines it into `build/index.js` — so a comment-, formatting- or type-only edit that leaves the committed bundle byte-identical was hard-blocked, leaving only two bad options: publish a release of literally nothing, or do not write the comment. `src/**/*.ts` is now a first-cause detector that implies a bump only when `build/**` changed too. The exemption is sound rather than merely convenient: ci.yml's "Verify committed build/ matches source" step rebuilds and requires `git diff --quiet build/`, and it runs in the `test` job whose `test (22)`/`test (24)` contexts are required by branch protection — so at merge time an unchanged `build/` provably matches `src/`. Everything else under `src/` (the verbatim-shipped `*_reader.py` sidecars), `requirements.txt` and `build/**` stay unconditional detectors, and the rule is written fail-safe: only `.ts` counts as bundle-only, so any new file type under `src/` still requires a bump.
- **Dependabot auto-bump silently stopped staging its own changes.** `dependabot-rebuild.yml`'s bump step writes the patch version, syncs the plugin manifests and prepends a CHANGELOG entry, then staged them with `git add package.json CHANGELOG.md build .claude-plugin .agents codex .hermes-plugin .antigravity-plugin`. Once `.hermes-plugin/` was removed that pathspec matched nothing, and `git add` is all-or-nothing — it exited 128 and staged **none** of the others, with `2>/dev/null || true` hiding the failure. The following step re-adds only `build/`, so a Dependabot PR would have committed a rebuilt bundle with no version bump and no changelog entry, failing `require-version-bump` and blocking the automation that is meant to run without a human. Dropped the stale path, and dropped the error suppression so a future missing path fails loudly instead of silently skipping the bump.
- **`pnpm version` no longer breaks with the `.hermes-plugin/` removal.** The `version` lifecycle script listed `.hermes-plugin` in its `git add`; `git add` exits 128 on a pathspec that matches nothing, which would have broken the documented release step (`pnpm version <patch|minor|major> --no-git-tag-version`) for every subsequent release. The stale path is dropped from the `git add` list.

### Security

- **Floored all three dev-only `brace-expansion` majors on their complete fixes for GHSA-mh99-v99m-4gvg / CVE-2026-14257 (high)** — `1.1.16` → `1.1.18`, `2.1.3` → `2.1.4`, and both `5.0.7` and `5.0.8` → `5.0.9`. Three separate majors are reachable through the dev toolchain (`eslint` → `minimatch@3` on v1, `minimatch@9` on v2, `minimatch@10` on v5), and they are not API-compatible — minimatch 3 requires the v1 CommonJS API, so a single floor spanning them fails with `expand is not a function`. Each major therefore carries its own **two-sided** floor; the bounds must be two-sided because a bare `<5.0.9` also matches `1.1.18` and `2.1.4` under semver and would drag the CommonJS path onto the v5 ESM API. The advisory's own first-patched versions (`1.1.17` / `2.1.3` / `5.0.8`) are **not sufficient**: they bound the accumulator in `combine` but never thread `maxLength` into `expandSequence`, so the sequence path (`{1..N}`, `{a..z..k}`) stays capped only by item count and a padded sequence still materialises ~100,000 intermediate strings before the outer bound truncates (measured 4,606 ms / 176 MB RSS on `1.1.17` vs 9 ms / 61 MB on `1.1.18`, identical final output). Two of the four paths resolved here (`1.1.16`, `5.0.7`) were below even the advisory's floor. Adopted only after every release cleared this repo's 24-hour `minimumReleaseAge` gate, with no `minimumReleaseAgeExclude` carve-out and no audit suppression — `pnpm audit` will keep reporting the advisory until GitHub's metadata (which still lists `5.0.8` as first-patched, and so marks the entire v1 line vulnerable under semver) catches up. Dev toolchain only: `brace-expansion` is not in the shipped bundle, so the published package is unaffected, the committed bundle is byte-identical, and no version bump is owed. Matches apple-mail-mcp#123 — thanks to @jjoanna2-debug for the original finding.

## [2.6.10] - 2026-07-22

### Security

- Override the MCP SDK's transitive `@hono/node-server` and `fast-uri` dependencies to patched releases. This clears the path-traversal advisory in Hono's static file serving and the host-confusion advisories in `fast-uri` while the SDK's own dependency ranges still resolve vulnerable versions.

## [2.6.9] - 2026-07-22

### Changed

- **`search-notes` now defaults `limit` to 50 instead of returning everything.** A broad query reads several properties per match via AppleScript (~200ms/note on an iCloud library), so an unbounded search over hundreds of matches — e.g. `"a"` matching 256 titles on a 340-note library — exceeded Notes' 30s timeout and returned an _error_ rather than any results (#100). The tool now caps at 50 by default; the summary line discloses the applied limit (`(limit: 50, default)`) and, when the result hits the cap, appends a hint that there may be more and how to widen it (higher `limit`, or `folder`/`modifiedSince`). Callers that pass an explicit `limit` are unaffected. This is a public contract change: an unqualified `search-notes` now returns at most 50 matches instead of all of them.

## [2.6.8] - 2026-07-21

### Fixed

- **`search-notes` now reports the note's actual folder instead of falling back to `Notes`.** Notes.app does not resolve `name of container of n` as one chained AppleScript expression, so the lookup threw and every result used the fallback even when the note was in a nested folder or Recently Deleted. The script now captures the container first, then reads its name.

## [2.6.7] - 2026-07-21

### Fixed

- **`show-attachment` and `save-attachment` now address the attachment directly instead of scanning the note.** Both built an AppleScript loop over every attachment comparing `id of a as text`, so resolving a single attachment cost up to one Apple Event per attachment — the same per-attachment storm removed from `list-attachments` in 2.6.6, and worst on exactly the image-heavy notes that motivated it. Notes supports `attachment id "…" of theNote`, which is one event and, as before, resolves only within that note: an id belonging to a different note yields `missing value` and still reports "attachment not found".
- **Attachment names no longer surface the literal string `missing value`.** Notes leaves `name` unset on some attachments, and the AppleScript sentinel was passed through verbatim, so `list-attachments` reported entries such as `- missing value (cid:…)` and callers saw it as a filename. The name now falls back to the content identifier, matching how the `url` field already handled the sentinel. `save-attachment` and `fetch-attachment` resolve the name through a separate script and leaked it the same way (`Saved "missing value" to …`); they now leave it unset so their existing `"attachment"` fallback applies.

### Documentation

- Corrected the `Attachment.contentType` doc comment, which described a UTI (`"public.jpeg"`). Notes' AppleScript dictionary exposes no MIME type or UTI for attachments, so the field has always carried the content identifier and mirrors `contentId`; it is documented as such and kept for backwards compatibility.

## [2.6.6] - 2026-07-20

### Fixed

- **`list-attachments` now fetches attachment properties in bulk instead of sending seven Apple Events per attachment.** The per-attachment loop made image-heavy notes exceed the operation's AppleScript timeout and surface as an empty attachment list, defeating the safety check callers use before replacing a note body. The property lists are now fetched as whole-list Apple Events and zipped locally, with guards that retry on a concurrent Notes mutation. A live 60-attachment note that previously timed out now returns all 60 attachments within the default timeout; a 7-attachment note measured 3.9s to 1.75s end-to-end.
- **A failed attachment lookup no longer masquerades as a note with no attachments.** `listAttachmentsById`/`listAttachments` returned `[]` on a hard AppleScript failure, which the tool layer rendered as `Note "X" has no attachments` — a successful-looking response that is exactly the false-empty this tool exists to prevent, since callers gate destructive full-body updates on it. Exhausted retries now surface as an error; only a successful call with no output reports an empty note.
- **The bulk zip is guarded by attachment identity, not just list lengths.** The per-attachment loop re-resolved each attachment by its stable ID, so a record's fields could never come from different attachments. Zipping seven independently-fetched lists lost that guarantee: a same-length reorder (or a delete plus an add) between Apple Events would pass every count check and yield a record carrying one attachment's ID with another's name and dates — and `save-attachment`/`fetch-attachment` resolve bytes from that ID, so the wrong file could be written under the wrong name. The script now re-reads the IDs after the other six fetches and compares them element-wise.

## [2.6.5] - 2026-07-20

### Fixed

- **AppleScript retry attempts now share one timeout budget.** The configured 30-second timeout was applied independently to each attempt, so the default retry path could run for about 61 seconds and outlive a client's 60-second tool call. Retries now use only the time remaining in the original operation budget.
- **Mutating AppleScripts no longer retry after ambiguous timeouts.** Notes.app can apply a create, update, delete, move, folder, attachment-save, or UI-show action before `osascript` loses the response. Replaying the action could create duplicate notes or misreport a completed mutation, so those operations now run once while read-only calls retain transient retries.
- A retry is no longer started when too little of the budget remains for a meaningful attempt. `wrapWithTimeout` floors the in-script `with timeout` at one second, so a retry beginning with under a second left inverted the intended ordering — the in-script guard is supposed to abort _inside_ Notes.app's dispatch before Node SIGKILLs `osascript`, since killing `osascript` alone does not stop work already handed to Notes.app. Measured before the fix: `timeoutMs: 1100, retryDelayMs: 1000` gave attempt 2 a 90 ms process timeout wrapped in `with timeout of 1 seconds`. The retry gate now also requires one second of headroom, matching that floor.

## [2.6.4] - 2026-07-20

### Fixed

- **`update-note` no longer reports an ignored `newTitle` as the note's title for HTML updates.** In `format: "html"` mode, Apple Notes derives the visible title from the first line of `newContent` and the manager intentionally ignores `newTitle`, but the tool response still echoed `newTitle` as though it had been applied. The response now reports the first visible HTML line (falling back to the known current title when the body has no text), and the live tool schema explicitly tells callers to put the visible title first in `newContent`.
- Stripping `<script>`/`<style>` blocks while deriving that title is now linear rather than quadratic in document size. The pattern had no end-of-input alternative, so every _unclosed_ `<script`/`<style>` scanned to EOF, failed, and backtracked — and the fixpoint loop repeated that. Measured on inputs of many unclosed blocks: 211 KB 63 ms, 422 KB 247 ms, 844 KB 1039 ms (quadratic), against a 5 MiB accepted-content ceiling. Now 0–2 ms across the same inputs. Unclosed blocks are also now consumed to end-of-input, which is what browsers do and prevents a truncated leading `<style>` from contributing its CSS to the reported title.

## [2.6.3] - 2026-07-20

### Fixed

- **`search-notes` now returns each result's real creation and modification timestamps.** Search results previously filled both fields with the current time, making unrelated notes appear to have been created and modified when the search ran. The search AppleScript now emits locale-independent date components for each match and the manager parses those values into the structured response.
- Each date read in the search loop is individually guarded with an `on error` fallback, matching the adjacent folder-name read. Without it a note whose `creation date`/`modification date` property throws would be dropped from the results entirely — and, because its ID was already recorded for deduplication, any later reference to that note would be suppressed too. The fallback degrades to the previous behaviour (current time) for that one field instead.

## [2.6.2] - 2026-07-20

### Changed

- CI/release hardening: `version-guard` now treats the committed `build/` bundle as shipped bytes (closing the lockfile-only and devDep silent-never-publish vectors) with an npm version-collision check; `publish.yml` gained a daily self-healing watchdog, manual dispatch, exact-version skip, CI-validated-commit checkout, and GitHub-Release self-heal; Dependabot bundle rebuilds now auto-bump a patch version; CI boots the committed bundle standalone on Node 20 every run; the bundle is now built with `--target=node20`, making the `engines.node >= 20` claim enforced at build time.

## [2.6.1] - 2026-07-20

### Changed

- **`list-notes` fetches note properties in bulk instead of two Apple Events per note (#86).** Full-library listings scaled at roughly 8 notes/second, so a 524-note library took 63 seconds and blew past the 60-second tool timeout MCP clients enforce; `health-check` runs an unbounded listing internally, so large libraries looked broken to clients. Names, ids, and (when `modifiedSince` is set) modification dates now come back as whole-list Apple Events, with the date comparison done locally in AppleScript rather than a `whose` clause, which Notes evaluates per-note. Measured on the same 524-note library: filtered listing 63s → 6.7s, `health-check` 60s+ → ~10s. Dedup and `limit` are applied in JS after the bulk fetch. Thanks @oliverames.
- **Bounded `list-notes` calls stay O(limit), not O(library) (#86).** When `limit` is set without `modifiedSince`, the AppleScript fetch is sliced to the first `limit` notes (`notes 1 thru N`) instead of bulk-fetching the whole library and discarding the rest, so small limits on large libraries can't creep up on the osascript timeout. The script returns the library's total count alongside the slice; if id-dedup leaves the slice short while more notes exist, the listing transparently falls back to a full fetch so `limit` semantics are identical to the unsliced path.

### Fixed

- **Mid-listing library mutation is now detected instead of silently mispairing note names and ids (#86).** The bulk name/id/date lists are separate snapshots of a live, syncing collection; if a note was created or deleted between those Apple Events (iCloud sync landing, a concurrent client writing), zipping the lists by index could silently attach the wrong id — and the wrong modification date — to a note, or read past the end of a list and abort. Every bulk listing now guards that the lists are the same length and raises a retryable "Notes changed during listing" error on mismatch, which `executeAppleScript` retries on a fresh snapshot automatically. (A length check can't see an exactly-offsetting delete+create landing in the milliseconds between two fetches; that residual window is accepted rather than paying an extra whole-list fetch on every listing.) In the sliced path, only the out-of-range error numbers (-1719/-1728) are remapped to the mutation error — timeouts, lost-connection, and permission errors keep their own messages and remedies.
- **`modifiedSince` thresholds no longer shift a month on rollover days.** The AppleScript threshold date was built by assigning year → month → day onto `current date`; run on the 31st with a shorter target month, AppleScript rolls the intermediate date forward (June 31 → July 1), landing the threshold a month late and silently dropping matching notes. The day is now pinned to 1 before the month is assigned. Affects `list-notes`, `search-notes`, and `get-notes-stats` date filtering.

## [2.6.0] - 2026-07-16

### Added

- **`append-to-note`**: Appends or prepends content to an existing note by id or title, preserving all existing rich HTML formatting (bold, italic, etc.). Always reads and writes as HTML, splitting the title `<div>` from body to prevent title duplication. Supports `position` (`"after"` / `"before"`), `separator`, and `format` (`"plaintext"` / `"html"`) parameters.
- **`get-note-link`**: Returns the `notes://showNote?identifier=<uuid>` deep-link URL for a note by id or title. Primary path queries the Notes SQLite database for `ZIDENTIFIER` (works on all macOS versions including macOS 26+); falls back to the AppleScript `note link` property on macOS 12–15. Skips password-protected notes.

## [2.5.12] - 2026-07-13

### Fixed

- **`get-sync-status` no longer reports orphaned Core Data rows as pending uploads.** The detector counted every `ZICCLOUDSTATE` version gap, including historical rows whose Notes syncing object no longer exists. It now requires a matching live `ZICCLOUDSYNCINGOBJECT` reference before treating a row as pending, preventing a permanent false active-sync warning while preserving detection for live unsynced objects.

## [2.5.11] - 2026-07-09

### Changed

- **Setup errors are now actionable for end users** (end-user docs audit). Every Full Disk Access failure message (`get-checklist-state`, `get-note-metadata`, `health-check`, `doctor`) now says exactly what to do — grant Full Disk Access to the app that launches the server (Claude Desktop / Terminal / iTerm2), then fully quit and relaunch it — and links the absolute [Full Disk Access Setup Guide](https://github.com/sweetrb/apple-notes-mcp/blob/main/docs/FULL-DISK-ACCESS.md) URL instead of a repo-relative path that no-clone (npm / marketplace) installs can't resolve. The `doctor` ad-hoc-Node warning likewise links the absolute [Node runtime / TCC guide](https://github.com/sweetrb/apple-notes-mcp/blob/main/docs/NODE-RUNTIME-AND-TCC-PERMISSIONS.md). The shared URLs live in a new `src/utils/docsUrls.ts`. Automation-permission errors now point at **System Settings** > Privacy & Security > Automation (macOS renamed System Preferences in Ventura).
- **The npm tarball is now docs-self-contained**: `docs/` ships in the package (added to `files` in `package.json`), and every cross-file link in the README is an absolute GitHub URL, so nothing 404s when the README is read on npmjs.com or from an installed package. This also fixes the `get-note-content` section's broken `../docs/APPLESCRIPT-LIMITATIONS.md` link, which 404'd even on GitHub.

### Fixed

- **README install commands now install the published npm package** (`npm install -g apple-notes-mcp`) instead of the `github:sweetrb/apple-notes-mcp` git form, which builds from source and requires pnpm; the git form is still documented under **From Source** with that caveat. The Claude Desktop config example gained the `-y` flag (`npx -y apple-notes-mcp`) to match every shipped manifest, Claude Desktop got its own named Quick Start section instead of hiding under "Manual Installation", the Claude Code Quick Start gained a deterministic one-liner (`claude mcp add apple-notes -s user -- npx -y apple-notes-mcp`), and the plugin-marketplace Quick Start now covers the first-run macOS Automation prompt and the optional Full Disk Access grant. From-source/development instructions use `pnpm install` (the repo's package manager), not `npm install`.
- **Stale docs corrected**: `create-note`'s `tags` parameter is documented as returned-only metadata that is never written to Notes.app (use inline `#hashtags` in `content` instead — matching the tool schema), and the first example no longer implies stored tags; the `move-note` section dropped a stale copy-then-delete warning that contradicted the documented native-move behavior (README and CLAUDE.md); and the README Troubleshooting section and the skill both document the "notes accumulate blank lines after repeated updates" artifact with the delete-and-recreate fix. The README's "Recurring macOS permission prompts" section now explains the ad-hoc-signature/cdhash cause inline instead of being a bare pointer.

## [2.5.10] - 2026-07-08

### Fixed

- **Timeouts were never actually detected in production.** `isTimeoutError` in both executors checked `killed === true || signal === "SIGTERM"`, which is the error shape of the _async_ `exec` API. A timed-out `execSync`/`execFileSync` call throws the underlying spawnSync error instead: `code: "ETIMEDOUT"` with `signal` set to the configured kill signal (`SIGKILL`, per #17). So a real timeout fell through to generic error parsing (surfacing as the raw `spawnSync /bin/sh ETIMEDOUT`) and, because the retry gate keys off timeout detection and `ETIMEDOUT` does not match the `/timed? out/i` transient pattern, **timeouts were never retried** despite the retry-on-timeout behavior shipped in #70. The mocked unit tests passed because their fake errors used the async shape; the detection now checks `ETIMEDOUT`/`SIGKILL` first (keeping the old checks as a fallback), the tests use the real error shape, and the fix was verified against a live forced timeout.

### Security

- **AppleScript and JXA no longer pass through `/bin/sh`.** Both executors composed `osascript -e '<script>'` as a shell string for `execSync`, making single-quote escaping the only barrier between note content and arbitrary shell execution, and capping script size at the kernel's argv limit (a sufficiently large generated script — big note bodies — would fail with E2BIG). They now call `execFileSync("osascript", ["-"], ...)` with the script delivered over stdin: no shell is involved at all, so the shell-injection class of bug is structurally impossible, script size is unbounded, and each call saves a `/bin/sh` fork. The retry sleep also no longer forks a `sleep` subprocess per attempt; it blocks in-process via `Atomics.wait`.

## [2.5.9] - 2026-07-08

### Fixed

- **`list-attachments` always returned an empty list.** Both `listAttachmentsById` and `listAttachments` built their output with `repeat with item in attachmentList`; `item` is an AppleScript class name, so the generated script failed to compile ("Expected variable name or property but found class name", -2741) and every call surfaced as zero attachments. The silent empty array defeated the attachment-safety check callers are told to run before `update-note`, which replaces the whole body and drops attachments. The loop variable is renamed, and a regression test now inspects the generated script for reserved loop variables, which the mocked unit tests cannot catch on their own.
- **Attachment URLs no longer leak the literal string `"missing value"`.** `URL of a as text` renders as `missing value` for attachments without a URL (most images); the parsed `url` field is now absent in that case.
- **`save-attachment` no longer misreports successful saves as "attachment not found".** The OK/ERR sentinel interpolated the field separator inside the AppleScript string literal (`return "OK${AS_FIELD_SEP}" & ...`), so the script returned the literal text `OK(ASCII character 31)...` instead of a control character and the TypeScript split never matched, even though the file landed on disk. Separators are now concatenated as expressions, matching the list methods; `show-attachment` had the same quirk in its ERR return and is fixed for consistency. A regression test inspects the generated script for separators inside string literals.
- **`save-attachment` now handles common filesystem and link-preview cases.** `/private/tmp` destinations are allowed, since it is the real directory behind macOS's `/tmp` symlink; missing parent directories are created before asking Notes to save; and link-preview attachments now return a clear error that explains there is no file payload and includes the preview URL.
- **Image-heavy notes no longer kill the MCP connection on `get-note-content`.** Notes returns pasted images as base64 `data:` URIs in the note body; a few photos can produce a response large enough to exceed the client's message limit and drop the stdio transport. Each inline image whose base64 payload exceeds a per-image cap (256 KB default, `APPLE_NOTES_MCP_MAX_INLINE_IMAGE_BYTES` to override) is now replaced with a placeholder naming the media type and decoded size, and a warning points at `list-attachments` / `save-attachment` / `fetch-attachment` for exporting the real files. Small pasted images stay inline, and note text is not touched.

## [2.5.8] - 2026-07-06

### Added

- **Process-wide reliability knobs for AppleScript execution** (thanks [@oliverames](https://github.com/oliverames), #70). Three env vars now tune the AppleScript layer without a per-call override: `APPLE_NOTES_MCP_TIMEOUT_MS` (default `30000`) raises the per-call timeout for full-library operations on very large Notes libraries; `APPLE_NOTES_MCP_MAX_RETRIES` (default `2`, i.e. one retry) sets the total attempt count for transient failures, with `1` restoring the old fail-fast behavior; `APPLE_NOTES_MCP_RETRY_DELAY_MS` (default `1000`) sets the base retry delay before exponential back-off. Precedence is per-call options → env knob → built-in default; invalid values fall through to the default. A shared `envPositiveNumber()` helper validates all of them (and the existing `APPLE_NOTES_MCP_MAX_BUFFER`) the same way. Documented in the README.
- **`doctor` now checks the Node runtime's code signature** (thanks [@oliverames](https://github.com/oliverames), #70). A new `checkNodeRuntimeSignature()` check inspects `process.execPath` via `codesign` and **warns** when the running Node is ad-hoc signed (no Team ID) — an ad-hoc Node gets a fresh cdhash on every update (e.g. every `brew upgrade`), so macOS TCC silently drops its Automation / Full Disk Access grants, the most common cause of "this worked last week" permission flakiness. The warning points at `docs/NODE-RUNTIME-AND-TCC-PERMISSIONS.md`; a Developer-ID-signed Node reports `ok` with its Team ID.

### Changed

- **Transient AppleScript failures now retry once by default** (thanks [@oliverames](https://github.com/oliverames), #70). `DEFAULT_MAX_RETRIES` went from `1` (no retries) to `2` (one retry after a 1s delay, backing off exponentially). Retries apply **only** to transient errors (Notes.app busy / not responding / lost connection / timeout); non-transient errors such as "note not found" still fail immediately. Set `APPLE_NOTES_MCP_MAX_RETRIES=1` to restore the previous fail-fast behavior.

### Fixed

- **A bare git clone now runs the server with nothing but Node present (fixes #68).** Committing `build/` (#65) gave a fresh clone the entrypoint, but the compiled output still imported its runtime dependencies from `node_modules/`, which a git clone never has. Claude Code's marketplace auto-update re-clones the plugin from scratch, so every refresh left the server dying at session start on `ERR_MODULE_NOT_FOUND: Cannot find package '@modelcontextprotocol/sdk'`, with no install step anywhere between "marketplace refresh" and "server process starts". `npm run build` now typechecks (`tsc --noEmit`) and bundles `src/index.ts` with esbuild into a single self-contained `build/index.js` (shebang preserved, `@/` path aliases resolved from tsconfig). The only runtime file the bundle reads is `../package.json` (for the version string), which every distribution layout ships. `tsc-alias` is no longer needed and was dropped; the per-module compiled files under `build/` are gone, and only the bundled entrypoint is tracked in git.

## [2.5.7] - 2026-07-03

### Fixed

- **`create-note` now returns a usable note id.** `create-note` returned the raw AppleScript object specifier (`note id x-coredata://<uuid>/ICNote/pN`) — including a literal `note id ` prefix — as the note's `id`. Downstream tools rejected it: `get-note-content id=<that>` failed with `Invalid note ID format: … Expected CoreData URL (x-coredata://...) or temp ID.` The returned specifier is now run through `extractCoreDataId`, so `create-note` returns the bare `x-coredata://` URL that the id validator and all consumers (`get-note-content`, `update-note`, etc.) accept and can round-trip.
- **CI `format:check` restored to green.** `src/index.ts` and `src/utils/attachmentFs.test.ts` had drifted from Prettier style (unformatted code merged via dependabot PR #63), failing the `format:check` CI gate. Reformatted with `prettier --write`.

## [2.5.6] - 2026-06-30

### Fixed

- **`move-note` no longer drops attachments or resets note identity (data-loss fix).** The single-note `move-note` was implemented as copy-then-delete: it rebuilt the note from its body HTML in the destination folder and deleted the original, silently discarding every embedded attachment (files, images, PDFs, scans, audio) and resetting the note's creation date and id. It now uses Notes.app's native `move` command — the same one `batch-move-notes` already used — which relocates the note in place, preserving its id, creation date, and all attachments. The destination-folder-must-exist behavior is unchanged. Tests updated to assert the native `move` path (no `make new note`).

### Added

- **Configurable cap on inline attachment fetch size.** `fetch-attachment` exports an attachment to a temp file and base64-encodes it into the response via `readFileSync`, which previously had no upper bound (`APPLE_NOTES_MCP_MAX_BUFFER` does not apply to `readFileSync`), so a multi-GB attachment could exhaust memory. A size check now runs **before** the read and rejects oversized attachments with a clear error pointing at `save-attachment`. Default 25 MB, overridable via the new `APPLE_NOTES_MCP_MAX_ATTACHMENT_BYTES` env var (documented in the README). Temp-dir cleanup is preserved.

### Changed

- **All MCP string/array inputs now have upper bounds.** Every Zod input field previously used only `.min(1)`; sane `.max(...)` caps were added to string fields (query, id, title, content, folder, account, savePath, attachmentId, tags entries, etc.) and array caps (`.max(500)`) to the unbounded `ids` arrays in `batch-delete-notes` / `batch-move-notes`. Limits mirror the bounds the manager already enforced internally. Oversized input is now rejected at the schema boundary with a clear message.
- **`syncDetection` SQLite access converted to `execFileSync`** (argv array, no shell), matching the sibling `checklistParser` / `noteMetadata` callers. The interpolated values were not user-controlled, so this is consistency hardening, not a fix for an exploitable bug.
- **Graceful shutdown on SIGINT/SIGTERM and stdin EOF.** Added signal and stdin `end`/`close` handlers that exit cleanly, alongside the existing `uncaughtException`/`unhandledRejection` net. This server holds no persistent resources, so the impact is low; it brings shutdown behavior in line with the sibling apple-mail server.

### Docs

- **`create-note` `tags`: documented as returned-only.** The `tags` parameter was accepted but never written to Notes.app (Apple Notes tags can't be set via AppleScript). Its description now states that values are echoed back in the response but not applied to the note, and points to in-body `#hashtags` as the way to create real tags. The parameter is still accepted (not dropped) to avoid breaking existing callers.
- **`move-note` tool description** no longer claims a copy-then-delete implementation or warns about attachment loss; it now states the note is relocated in place via the native move.

## [2.5.5] - 2026-06-26

### Changed

- **Release tooling: publish now uses `pnpm publish` over OIDC trusted publishing** (Phase 2 of the npm→pnpm migration), replacing `npm publish`. Still tokenless (no `NPM_TOKEN`) with provenance attestation; the npm trusted-publisher config is keyed to the repo + workflow file, not the CLI, so it is unaffected. **No runtime or library changes** — the published package is byte-for-byte equivalent to 2.5.4; this release exists to validate the pnpm publish pipeline.

## [2.5.4] - 2026-06-25

### Security

- **Hardened `htmlToPlaintext` tag stripping (note export).** The HTML-tag strip now loops until the string stabilizes instead of running a single regex pass, so overlapping angle brackets (e.g. `<<i>>`) can no longer leave residue. Clears the open CodeQL `js/incomplete-multi-character-sanitization` (high) on the export helper. It is export-only formatting (not an injection sink), but this keeps the security scan clean.

## [2.5.3] - 2026-06-25

### Fixed

- Added a process-level uncaughtException/unhandledRejection safety net so a stray error or a broken stdout pipe (EPIPE) on client disconnect can no longer crash the long-lived server; EPIPE now exits cleanly.

## [2.5.2] - 2026-06-24

### Fixed

- **`htmlToPlaintext` (note export) no longer double-unescapes HTML entities.** It decoded `&amp;` before the other entities, so an encoded sequence like `&amp;lt;` (the literal text `&lt;`) was wrongly collapsed to `<`. `&amp;` is now decoded last, so entities round-trip correctly in the exported `plaintext` field. Added unit tests covering each entity and the round-trip case. (Surfaced by CodeQL `js/double-escaping`.)

## [2.5.1] - 2026-06-24

### Security

- **Fixed an AppleScript injection in `list-attachments` (title path).** The `account` parameter was interpolated into the AppleScript `tell account "…"` block without escaping — every other method escapes it — so a crafted `account` value could terminate the string literal and inject AppleScript (e.g. `do shell script`). It is now escaped via `escapePlainStringForAppleScript`, matching the rest of the codebase, with a regression test added. Found by an internal security audit. No other tool was affected (ids/titles/folders were already escaped or schema-constrained).

### Changed

- **Hardened `checklistParser` SQLite access** to use `execFileSync` with an argument array instead of an `execSync` shell string (matching `noteMetadata`). Defense-in-depth — the query was already constrained to a digit-only primary key, so this is consistency hardening, not a fix for an exploitable bug.

## [2.5.0] - 2026-06-24

### Added

- **`get-note-metadata` tool (BETA).** Reads note metadata AppleScript cannot expose — pinned state (`ZISPINNED`), checklist flags, trash/recovery state, preview snippet, and password hint — by querying plain scalar columns on `ZICCLOUDSYNCINGOBJECT` in the NoteStore database. No protobuf decoding (these are not the body blob), opened read-only via `execFileSync` (no shell), with Full Disk Access required. The reader feature-detects columns with `PRAGMA table_info`, so it degrades gracefully as the schema changes across macOS versions, and it resolves trashed notes AppleScript can no longer find. Marked BETA because the private schema is version-dependent. This makes pinned state **readable** for the first time (it remains unsettable); see the updated "Known limitations" note in the README.

### Documentation

- **Apple Notes skill: four added techniques.** Ported field-tested guidance into `skills/apple-notes/SKILL.md` (and the Codex mirror): (1) use `get-note-plaintext` as the quickest way to verify rendered text when stored HTML looks off; (2) do not use decorative separators (horizontal rules, repeated dashes, box-drawing) between sections, since they render inconsistently; (3) treat a `stdout maxBuffer length exceeded` error as an attachment-risk signal alongside the existing ones; (4) an optional technique for taking full control of the title HTML without a duplicate sidebar line (create with a styled `<h1>` then `update-note` with `newTitle: " "`), documented with its CoreData-id-resolution caveat and flagged as advanced, not the default.

## [2.4.0] - 2026-06-23

### Added

- **Regression fixtures for Notes-normalized HTML to Markdown.** `src/services/__fixtures__/notesNormalizedHtml.ts` captures representative Apple Notes-normalized bodies (div-wrapped paragraphs, `<div><br></div>` spacer rows, headings, native lists, inline emphasis, `<tt>` code spans) alongside the Markdown `getNoteMarkdown` currently produces, and `notesHtmlMarkdown.test.ts` locks it in. These characterization tests pin two existing quirks so future changes are deliberate: a `<div><br></div>` spacer leaves a stray two-space line (the Markdown-side fingerprint of the whitespace-accumulation behavior), and `<tt>` is dropped so code styling does not round-trip.
- **Reveal folders, accounts, and attachments in Notes.app.** Three new tools extend the existing `show-note` to the rest of the objects the Notes scripting dictionary's `show` command accepts: `show-folder` (by folder id), `show-account` (by account id), and `show-attachment` (by note id + attachment id, since attachments are note-scoped). Each takes an optional `separately` flag, mirroring `show-note`. This closes the "show or reveal a note, folder, account, or attachment" surface gap from the roadmap; everything is additive AppleScript, and no existing tool changed.
- **`get-note-plaintext` tool.** Reads a note's body as plain text by id or title via the scripting dictionary's read-only `note.plaintext` property, which Notes derives from the body with markup removed. This is more faithful than reading the HTML body and stripping it, and it skips the conversion entirely. `get-note-content` (HTML) and `get-note-markdown` (Markdown with checklist state) are unchanged; this adds a third read shape. Additive — no existing tool changed.

### Changed

- **`update-note` now warns about attachments in its tool description.** A full-body replace can drop embedded files, images, scans, PDFs, or audio, so the description (and the README `update-note` section) now tells callers to run `list-attachments` first when a note may hold them. The skill already carried this guidance; this brings the MCP-visible tool description in line. Description and docs only — no behavior change.

## [2.3.0] - 2026-06-23

### Added

- **All tools now declare an MCP `outputSchema`.** Every tool migrated from `server.tool(...)` to `server.registerTool(...)` so its structured-output shape is advertised in the tool metadata and validated by the SDK. Schemas are intentionally permissive (all fields optional, no `.strict()`, loose element types for arrays) so they describe the output contract without ever rejecting a valid result. No tool names, inputs, descriptions, or handler behavior changed.

## [2.2.0] - 2026-06-23

### Added

- **Full `structuredContent` coverage across all tools.** Filled the last nine gaps so every data-returning and mutation tool now emits a typed `structuredContent` payload alongside its human-readable text: `health-check` (`{ healthy, checks[], fullDiskAccess }`) and the eight mutation tools — `create-note` (`{ ok, id, title, folder?, account? }`), `update-note` (`{ ok, id?, title, shared }`), `delete-note` (`{ ok, id?, title, wasShared }`), `move-note` (`{ ok, id?, title, folder }`), `batch-delete-notes` and `batch-move-notes` (`{ ok, succeeded, failed, results[] }`, the latter also `folder`), and `create-folder` / `delete-folder` (`{ ok, folder }`). Text output is unchanged; agents can now consume results without parsing prose.

### Changed

- **Rewrote the Hermes Agent packaging to match NousResearch's real spec.** `.hermes-plugin/` previously shipped Claude-format JSON (`plugin.json` / `marketplace.json` / `mcp.json`) that Hermes never reads; it now provides a `config.yaml` (a `~/.hermes/config.yaml` `mcp_servers:` snippet) plus a README with the `hermes mcp add` command. The README "Other Hosts" section is corrected to match (Hermes has no plugin/marketplace drop-in; Antigravity uses its native `mcp_config.json`). Claude Code, Codex, and Antigravity packaging are unchanged.

## [2.1.4] - 2026-06-23

### Changed

- Bumped `@modelcontextprotocol/sdk` to ^1.29.0, clearing the remaining `npm audit` advisory (transitive, from the SDK's unused HTTP transport) — `npm audit --omit=dev` is now clean, and the SDK version is in line with the other Apple MCP servers.
- `publish.yml`'s `npm install -g npm@latest` step now retries, so a transient registry `ECONNRESET` no longer aborts a release.

## [2.1.3] - 2026-06-23

### Documentation

- README: added npm-downloads, supported-Node, platform-macOS, and MCP badges next to the existing version/CI/License badges.
- Synced the Codex marketplace skill (`codex/skills/apple-notes/SKILL.md`) with the canonical `skills/apple-notes/SKILL.md`, which had drifted ~100 lines behind (missing several documented tools and the formatting/safety guidance added in #42).

## [2.1.2] - 2026-06-22

### Added

- **Additional AppleScript Notes surfaces (#41).** Three new read-only/UI tools — `show-note` (reveal a note in Notes.app by ID), `get-selected-notes` (the current Notes.app selection), and `get-default-location` (the default account/folder for new notes) — plus richer metadata: folder/account `shared` flags, account `upgraded` state and default folder, and attachment `url`/`created`/`modified`/`shared` fields. Output stays backward-compatible with the prior tab/newline AppleScript format. Thanks @oliverames.

### Tests

- Added branch-coverage tests for the new surfaces (AppleScript failure paths, legacy tab/newline + plain-name fallbacks, and empty-field parsing), keeping `src/services/**` branch coverage above the 80% gate.

## [2.1.1] - 2026-06-22

### Added

- **Hermes and Antigravity plugin packaging (#40).** Adds `.hermes-plugin/` and `.antigravity-plugin/` marketplace manifests plus the Apple Notes skill, so the server installs as a plugin on those hosts alongside the Claude Code and Codex packaging; each launches the published `apple-notes-mcp` via `npx`. Wired into `scripts/sync-plugin-version.mjs` so their versions track `package.json`, and documented in the README. Thanks @oliverames.
- **MCP-visible structured tool descriptions on all 26 tools (#37).** Every tool now registers a description in the `Use when: / Returns: / Do not use when:` shape so agents can pick the right tool without trial and error. The eight write/destructive tools (`create-note`, `update-note`, `delete-note`, `move-note`, `batch-delete-notes`, `batch-move-notes`, `delete-folder`, `save-attachment`) additionally carry explicit `Safety:` wording calling out the confirmation expectation. No tool behavior or parameters changed — descriptions only.

### Documentation

- Added `docs/NODE-RUNTIME-AND-TCC-PERMISSIONS.md`: why macOS re-prompts for Full Disk Access / Automation when the server runs under an ad-hoc-signed (e.g. Homebrew) Node, and the fix — run it under the official Developer-ID-signed Node so the grant survives Node updates. README and CLAUDE.md now point at it.
- Synced the `package.json` `description` with the canonical GitHub repo one-liner ("…via Claude and other AI assistants").

## [2.1.0] - 2026-06-20

Closes the remaining maturity-parity backlog (#16–#32). Eleven of the seventeen
items were already implemented in the 2.0 line and are now verified/closed; this
release adds the six that remained: partial-coverage diagnostics, batch-op
collapse, inline-hashtag surfacing, an integration suite, and documentation of
the pinned-notes and note-link AppleScript limitations.

### Added

- **Integration test suite against real Notes.app (#31).** New `test/integration.test.ts` + `vitest.integration.config.ts` exercise the full `AppleNotesManager → AppleScript → Notes.app` stack (create → read → hashtags → search → delete, plus stats coverage), run via `npm run test:integration` / `npm run test:all`. The live tests self-skip when no writable Notes account is available, so the suite is safe on CI; a new `integration` CI job runs it on macOS. Default `npm test` (unit) is unchanged.

### Changed

- **Batch delete/move collapsed from N+1 to a single osascript spawn (#26).** `batch-delete-notes` and `batch-move-notes` previously spawned 3–5 `osascript` processes _per note_ (existence check + duplicate password check + the mutation, plus copy-then-delete for moves). Each now runs as one app-level script that loops over every id with per-id `try` isolation, so a batch of N notes costs one spawn instead of 3N–5N. Moves use the native `move` command, which preserves note identity and metadata instead of copy-then-delete. Per-item results, ordering, and error messages are unchanged; an invalid id is isolated to its own failed entry without a spawn. Verified end-to-end against real Notes.app.
- **`get-notes-stats` now reports partial-coverage diagnostics (#19).** A single unreachable or locked account (or a failed recent-activity scan) no longer throws away the whole stats result — the healthy scopes are returned and the failures are surfaced as a `coverage` object (`complete`, `scanned`, `covered`, `warnings[]`) in `structuredContent`, with a "⚠️ Partial results" note in the text. Only a total wipeout (no account readable) still throws, so callers can always tell a genuinely empty library apart from a partial failure.

### Added

- **`get-note-content` now surfaces inline hashtags (#29).** The body is parsed for `#hashtag` tokens and they are returned as `hashtags` in `structuredContent`. Parsing matches Notes' own rule (a tag needs at least one letter, so `#123` is ignored) and de-duplicates case-insensitively (`src/utils/hashtags.ts`). Documented that Apple Notes tags are inline hashtags (not a scriptable property), that the `create-note` `tags` param is an app-level pass-through, and that Smart Folders are not scriptable.

### Documented

- **Pinned notes are not supported (#28).** Investigated and confirmed Apple Notes exposes no scriptable `pinned` property (raises AppleScript error `-1700`); pin state lives only in the private Core Data store. Documented in `docs/APPLESCRIPT-LIMITATIONS.md`.
- **Note-to-note links are not exposed (#30).** Investigated and confirmed a note has no `URL`/`link` property (error `-2753`) and no readable/constructable `applenotes://` deep link; the `x-coredata://` `id` is the only stable handle. The `show` command can reveal a note in the UI by id but is intentionally not wrapped as a tool. Documented in `docs/APPLESCRIPT-LIMITATIONS.md`.

## [2.0.1] - 2026-06-19

### Fixed

- **By-title / by-name lookups failed on `&` (and other HTML-significant characters).** `get-note-content`, `get-note-details`, `delete-note`, `update-note`, `search-notes`, `list-attachments` (by title), folder creation, and the new attachment tools were escaping the lookup string with the HTML body-escaper (turning `&` into `&amp;`), so a note titled e.g. "Tom & Jerry" could never be found by title. These now use the literal AppleScript-string escaper. Found during live testing of 2.0.0. (Note bodies, which Notes stores as HTML, still use the HTML escaper — unchanged.)

## [2.0.0] - 2026-06-19

Maturity release bringing apple-notes-mcp to feature/stability parity with apple-mail-mcp.

### Added

- **`doctor` tool** — a richer diagnostic than `health-check`: checks Notes.app reachability, the Automation permission, configured accounts, and Full Disk Access, each reported as ok / warn / fail with actionable advice (`structuredContent` carries the raw `{healthy, checks[]}`). (#22)
- **`save-attachment` tool** — saves a note attachment to disk (`noteId`, `attachmentId`, `savePath`; destination must be under home, a temp dir, or `/Volumes`).
- **`fetch-attachment` tool** — returns a note attachment's bytes as base64 in `structuredContent` (no disk write).
- **Structured tool output** — all read/list/get tools (`search-notes`, `get-note-content`, `get-note-by-id`, `get-note-details`, `list-notes`, `list-folders`, `list-accounts`, `list-shared-notes`, `get-sync-status`, `get-notes-stats`, `list-attachments`, `export-notes-json`, `get-note-markdown`, `get-checklist-state`) now return typed JSON (`structuredContent`) alongside the human-readable text so agents can consume results without parsing prose.
- **MCP resources** — `notes://accounts`, `notes://folders`, `notes://stats`, and a `notes://note/{id}` template (returns the note as Markdown).
- **MCP prompts** — `find-note`, `weekly-review`, `new-meeting-note`.
- **File-based config loader** — reads `~/Library/Application Support/apple-notes-mcp/config.json` (override path via `APPLE_NOTES_MCP_CONFIG_FILE`) and merges `APPLE_NOTES_MCP_*` keys into the environment **without** overriding anything already set. This is the recommended way to configure the server under hosts (e.g. Claude Desktop) that spawn it with a scrubbed environment and ignore the MCP `env` block.
- **`APPLE_NOTES_MCP_MAX_BUFFER` env var** — configures the AppleScript output buffer cap (default 64 MB).
- **Full Disk Access guide** — new `docs/FULL-DISK-ACCESS.md` explaining why checklist-state features need Full Disk Access and how to grant it, linked from the README. (#32)

### Changed

- **Hardened AppleScript execution** — `execSync` now uses a 64 MB `maxBuffer` (configurable via `APPLE_NOTES_MCP_MAX_BUFFER`), `killSignal: SIGKILL`, and every script is wrapped in `with timeout` so a hung Apple Event can no longer wedge the process.
- **Bounded full-library scans** — `get-notes-stats` and recent-activity counts are now counted server-side in AppleScript instead of streaming every note to JS.
- **Locale-independent dates** — dates returned by the server are now parsed independently of the Mac's locale (previously could be wrong on non-US-locale Macs).

### Fixed

- **Data corruption from delimiter collisions** — result parsing now uses ASCII control-character delimiters (US `\x1f` / RS `\x1e`) internally instead of `|||` / commas, fixing corruption when note titles or folder names contained those tokens (e.g. a note titled "Groceries, etc.").
- **Silent empty results** — `read`/`list`/`search`/`stats` tools now surface backend failures as MCP errors instead of returning an empty result that looked like "no data".

### Known limitations / deferred

- **Batch operations run per-note** — `batch-delete-notes` / `batch-move-notes` apply each note individually (AppleScript has no bulk equivalent to IMAP's `UID STORE`/`MOVE`); this preserves per-note success/failure reporting. (#26)
- Pinned-note support (#28), tags/hashtags (#29), note links (#30), and a local integration-test suite (#31) are planned for a future release.

## [1.4.4] - 2026-06-18

### Fixed

- **Folder and account names containing `&` (and other HTML-significant characters) silently matched nothing** — `buildFolderReference()` and `sanitizeAccountName()` escaped names with `escapeForAppleScript()`, which HTML-encodes `&` → `&amp;`. Apple Notes stores folder/account names as plain text, so `notes of folder "R&amp;D"` never matched the real folder "R&D" and the tool returned 0 notes for that folder. Added `escapePlainStringForAppleScript()` (escapes only `\` and `"`, no HTML encoding) and use it for folder and account names; note **body** content still uses the HTML-aware escaper. ([#14](https://github.com/sweetrb/apple-notes-mcp/issues/14) / [#15](https://github.com/sweetrb/apple-notes-mcp/pull/15))

### Changed

- **CI: serialize npm publish runs** to stop the release-race 403 failures (a release lands two pushes → two publish runs; a `concurrency` group makes the second skip cleanly). Matches the guard added to apple-mail-mcp.

## [1.4.3] - 2026-06-01

### Fixed

- **`.mcp.json` now serves both plugin installs and clones** — the marketplace plugin install was broken (no `mcpServers` declared in `plugin.json`), and the clone/contributor workflow ran the _published_ `apple-notes-mcp` package via `npx` instead of the local build. These two contexts can't share one entrypoint string because plugin installs need `${CLAUDE_PLUGIN_ROOT}` while clones need `${CLAUDE_PROJECT_DIR:-.}`, and Claude Code does not support nested defaults like `${CLAUDE_PLUGIN_ROOT:-${CLAUDE_PROJECT_DIR:-.}}`. The two paths are now decoupled: the root `.mcp.json` uses `${CLAUDE_PROJECT_DIR:-.}/build/index.js` (clone workflow), and `.claude-plugin/plugin.json` declares its own `mcpServers` using `${CLAUDE_PLUGIN_ROOT}/build/index.js` (plugin install). Because `plugin.json` declares `mcpServers`, the plugin no longer auto-loads the root `.mcp.json`, so there is no double-registration. Matches the fix shipped in apple-mail-mcp.

## [1.4.2] - 2026-05-27

### Added

- **Runtime warning for unsupported checklist content** — `create-note` and `update-note` now detect checklist-like input (`<input type="checkbox">`, `class="checklist"|"todo"`, markdown `- [ ]` / `* [ ]` lines) and append a warning to the success response explaining that AppleScript cannot produce real Apple Notes checklists, so the failure mode is no longer silent
- **`detectChecklistAttempt()` utility** in `src/utils/contentWarnings.ts` with 14 unit tests

### Documentation

- **New "Creating Checklists" section in README** — explains why checklist creation is impossible via AppleScript (Apple Notes stores checklists as protobuf paragraph style `103`, which the scripting interface doesn't expose) and documents the ⇧⌘L manual-conversion workaround
- **New "Checklist Creation Is Not Supported" section in CLAUDE.md** — explicit guidance so AI agents stop trying alternative HTML class names, data attributes, or Unicode characters
- **Tool schema descriptions** — `create-note.content` and `update-note.newContent` now mention the checklist limitation so it surfaces in MCP tool listings
- **Known Limitations table** — added a row for checklist creation alongside the existing checklist-state read row

### Fixes Issues

- Closes #11 — "Can't create notes with Checklists (possibly a documentation issue)"

## [1.4.1] - 2026-04-06

### Fixed

- **Nested folder creation** — `create-folder` now supports hierarchical paths (e.g., `"Retro Tech/PC/CPUs"`) by creating intermediate folders and checking existence first to prevent duplicate ghost folders in CoreData
- **Note creation in deeply nested folders** — Fixed AppleScript `-1728` error when creating notes in nested folder contexts by switching to implicit return pattern
- **Updated `create-folder` tool description** — Schema now documents nested path support

### Contributors

- @robschmitt — nested folder creation fix and deep folder note creation fix (PR #9)

## [1.4.0] - 2026-04-06

### Added

- **Hierarchical folder paths** — `list-folders` now returns full paths (e.g., `Work/Clients/Omnia`) using folder IDs to disambiguate duplicates
- **Nested folder support** — `create-note`, `search-notes`, `list-notes`, `move-note`, and `delete-folder` all accept nested paths like `"Work/Clients"`
- **`folder` and `account` parameters on `create-note`** — Create notes directly in a specific folder and account
- **Literal slash escaping** — Folder names containing `/` are escaped as `\/` in paths (e.g., `Spain\/Portugal 2023`)
- **Folder IDs** — `list-folders` now includes the CoreData ID for each folder
- **Input length validation** — Titles (2K), content (5MB), folder paths (1K), account names (200 chars), and folder nesting depth (20 levels) are all validated
- **Security tests** — Injection payloads, malformed IDs, boundary conditions for folder paths

### Security

- **CoreData ID validation** — New `sanitizeId()` validates ID format with regex before embedding in AppleScript, preventing injection via crafted IDs
- **Account name sanitization** — Account names are now escaped in `buildAccountScopedScript()` to prevent AppleScript injection
- **Defense-in-depth** — All ID-based methods (`getNoteById`, `getNoteContentById`, `deleteNoteById`, `updateNoteById`, `moveNoteById`, `listAttachmentsById`) now validate and escape IDs

### Changed

- **Rewrote `listSharedNotes()` output parsing** — Switched from fragile regex/comma-based parsing to delimited `|||` output, fixing potential breakage when note titles contain commas or braces

### Contributors

- Rob Schmitt ([@robschmitt](https://github.com/robschmitt)) — Hierarchical folder paths and nested folder support (PR #8)

## [1.3.1] - 2026-03-27

### Changed

- **createNote uses body-only approach** — Title is now set exclusively via `<h1>` prefix in the note body instead of setting both the `name` property and body. This eliminates title duplication.

### Fixed

- **Title duplication in createNote** — Previously, setting both `name` and `body` caused the title to appear twice in the note. Now only `body` (with `<h1>` title prefix) is used.

### Added

- **Proper backslash and tab handling** in plaintext content encoding — Backslashes are encoded as `&#92;` and tabs are converted to `<br>` to prevent AppleScript escaping issues.

## [1.2.17] - 2025-01-01

### Security

- **Fixed command injection vulnerability** in `moveNote()` - HTML content from notes was not properly escaped before embedding in AppleScript commands

### Changed

- **Improved sleep implementation** - Replaced CPU-spinning busy-wait with efficient system sleep command
- **Added sync status caching** - Sync detection now caches results for 2 seconds to reduce database queries
- **Extracted shared parsing logic** - Consolidated duplicated note property parsing into `parseNotePropertiesOutput()` helper

### Added

- **New helper functions** for cleaner code:
  - `escapeHtmlForAppleScript()` - Safely escape already-HTML content for AppleScript
  - `generateFallbackId()` - Consistent unique ID generation when AppleScript doesn't return one
  - `parseNotePropertiesOutput()` - Shared parsing for AppleScript note property output
  - `clearSyncStatusCache()` - Clear cached sync status for testing/forced refresh
- **Export type definitions** - Added proper TypeScript interfaces for export operations (`NotesExport`, `ExportedNote`, etc.)
- **Additional retry tests** - Coverage for all retryable error patterns (timed out, lost connection, busy)

### Developer Experience

- **ESLint flat config** - Migrated from deprecated `.eslintrc.cjs` to modern `eslint.config.js`
- **Pre-commit hooks** - Added husky + lint-staged for automatic linting on commit
- **Test coverage thresholds** - Enforced minimum coverage (services ≥80%, utils ≥90%)
- **Dynamic version** - Server version now read from package.json instead of hardcoded

## [1.2.16] - 2025-01-01

### Added

- **Collaboration Awareness**
  - `list-shared-notes` tool to find all notes shared with collaborators
  - Warnings on `update-note` when modifying shared notes
  - Warnings on `delete-note` when removing shared notes
  - `listSharedNotes()` method in AppleNotesManager

## [1.2.15] - 2025-01-01

### Added

- **iCloud Sync Awareness**
  - `get-sync-status` tool to check if iCloud sync is active
  - Sync warnings integrated into `search-notes`, `list-notes`, `list-folders`
  - Detection of pending uploads and recent database activity
  - Follow-up verification to detect sync interference

- **JXA Research** (utilities only, not primary executor)
  - `src/utils/jxa.ts` - JavaScript for Automation execution utilities
  - Research documented in `docs/JXA_RESEARCH.md`
  - Finding: JXA is 7.6x slower than AppleScript, not recommended for primary use

## [1.2.14] - 2024-12-31

### Added

- **Markdown Export**
  - `get-note-markdown` tool to retrieve note content as Markdown
  - Uses Turndown library for HTML to Markdown conversion

## [1.2.13] - 2024-12-31

### Added

- **Database Export**
  - `export-notes-json` tool for complete notes backup as JSON

## [1.2.12] - 2024-12-31

### Added

- **Batch Operations**
  - `batch-delete-notes` tool to delete multiple notes by ID
  - `batch-move-notes` tool to move multiple notes to a folder

## [1.2.11] - 2024-12-31

### Added

- **Attachment Listing**
  - `list-attachments` tool to see attachments in a note

## [1.2.10] - 2024-12-31

### Added

- **Verbose Logging**
  - DEBUG environment variable support for troubleshooting

## [1.2.9] - 2024-12-31

### Added

- **Statistics**
  - `get-notes-stats` tool for comprehensive notes statistics

## [1.2.8] - 2024-12-31

### Changed

- Validate note existence before destructive operations
- Better error messages for missing notes

## [1.2.7] - 2024-12-31

### Added

- Retry logic for transient failures (Notes.app not responding)
- Improved error message mapping

## [1.2.6] - 2024-12-31

### Added

- `health-check` tool to verify Notes.app connectivity and permissions

## [1.2.5] - 2024-12-31

### Added

- `folder` parameter to `search-notes` for filtering by folder

## [1.2.4] - 2024-12-31

### Added

- Timeout handling for AppleScript operations (30 second default)
- Password-protected note detection with clear error messages

## [1.1.2] - 2024-12-31

### Fixed

- Search functionality crash when notes have inaccessible containers (orphaned/corrupted notes)
  - Added error handling in AppleScript loop to skip problematic notes instead of failing entirely
  - Search now returns all accessible matching notes even if some cannot be processed

## [1.1.0] - 2025-12-27

### Added

- **Folder Operations**
  - `list-folders` - List all folders in an account
  - `create-folder` - Create a new folder
  - `delete-folder` - Delete a folder

- **Multiple Account Support**
  - `list-accounts` - List all available accounts
  - All tools now accept optional `account` parameter

- **Enhanced Search**
  - `searchContent` option to search note bodies instead of just titles

- **Note Management**
  - `get-note-by-id` - Retrieve note by unique ID
  - `get-note-details` - Get full note metadata (dates, shared status)
  - `update-note` - Update existing note title and content
  - `delete-note` - Delete notes by title
  - `move-note` - Move notes between folders (copy-then-delete)

- **Developer Experience**
  - Comprehensive JSDoc documentation
  - Unit tests with Vitest (121 tests)
  - Integration tests for all MCP tool handlers
  - ESLint and Prettier configuration
  - TypeScript strict mode

### Fixed

- AppleScript escaping for apostrophes (shell quoting issue)
- Newline handling in note content (now converts to HTML breaks)
- Date parsing in getNoteById (handles commas in AppleScript date format)

### Changed

- Complete rewrite of all source code with new architecture
- Updated to Node.js 20+ requirement
- Improved error messages throughout

## [1.0.0] - 2025-01-01

Initial release.

### Features

- Create notes with title and content
- Search notes by title
- Retrieve note content by title
- iCloud account support
