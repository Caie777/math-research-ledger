# Changelog

## [Unreleased]

## [1.5.5] - 2026-12-21

- Support DSH 0.3.0-rc.4 while retaining DSH 0.2.x compatibility. The isolated
  Host smoke test follows DSH's SessionData and native tool-registry APIs on 0.3.
- Keep the same npm update channel and pin managed Python to
  `math-research-ledger[mcp]==1.5.5`. See the [release notes](docs/releases/v1.5.5.md).

## [1.5.4] - 2026-12-01

- Document how to record dated academic background and public research findings in
  the existing Problem `summary` and `source_refs`, and how to use them when
  creating, resuming, or shortlisting Problems.
- Clarify that original citations, open-status findings and overlap assessments
  are advisory metadata, not changes to mathematical versions, dependency
  freshness, lifecycle, verification, or acceptance.
- Align the DSH managed Python runtime with `math-research-ledger[mcp]==1.5.4`.
  No schema, tool contract, or research-data migration is required.

See the [release notes](docs/releases/v1.5.4.md).

## [1.5.3] - 2026-11-30

- Prepare the DSH Host's isolated Python environment on first Ledger activation.
  Pin verified Astral uv 0.13.9, CPython 3.12, and the matching Ledger Core/MCP
  release; no system Python, uv, or manual pip step is required on the managed path.
- Keep runtime data under DSH home, preserve the manual Python override, and allow
  retry after interrupted downloads or failed preparation without changing the
  workspace's activation metadata. Unactivated workspaces do not prepare a runtime.
- Add registry discovery metadata and verify the managed runtime module in the
  GitHub release workflow. See the [release notes](docs/releases/v1.5.3.md).

## [1.5.2] - 2026-11-27

### Changed

- Prepare the DSH Host for npm package-name installation and native registry
  updates. Add public npm metadata and bounded peer compatibility declarations.
- The Host accepts stable Ledger 1.5.x runtimes on Python 3.11+ and reports a
  version mismatch with an explicit pip repair command. Compatible runtimes do
  not have to match the Host patch version.
- Add a manual OIDC registry publication workflow that reuses verified GitHub
  Release assets and checks that matching Python distributions are public before
  npm publication. v1.5.2 is released on GitHub first; registry publication is a
  separate maintainer operation. Core/MCP behavior and research data are unchanged.

See [the 1.5.2 release notes](docs/releases/v1.5.2.md).

## [1.5.1] - 2026-11-27

### Fixed

- Install the public DSH Agent Host tarball directly, without rendering a local
  Python path into the package. On an activated workspace, the Host discovers
  Python on its PATH or uses an optional, authoritative Profile override.
- Diagnose a missing, stale, or incomplete Python runtime before activation writes.
  Rebuild moved Python environments at their destination instead of copying a venv.
- Retire the old Host package preparation script. The manual single-workspace
  fallback remains separate. No Core/MCP behavior or research-data migration changed.

See [the 1.5.1 release notes](docs/releases/v1.5.1.md) for migration and verification.

## [1.5.0] - 2026-11-03

### Changed

- Align Python runtime, Host plugin, fallback Bundle and compatibility manifests at 1.5.0.
- Additive MCP schema changes on the existing eleven tools: input arguments
  `research_search.kind` and `research_update_problem.primary_claim_id`; output
  fields `research_review_packet.problem_context` and
  `research_stale_report.scope` / `counts_are_scoped`.
- Pin all eleven public MCP input schemas. Search kind filters use the audited finite
  public search enum and reject unknown kinds. Exact identities excluded by
  a valid kind return no hits without lexical fallback; prefer `problem_id + kind`.
- Expose text-only versus Claim-bound primary targets explicitly in status.
  Lifecycle is authoritative for project management, independent of verification
  and acceptance; legacy status remains disk/hash compatibility-only.
- Include Problem mathematical context in advisory review packet versions while
  excluding editable project metadata. Newly submitted reports must pin the new
  packet version; historical reports remain unchanged.

### Fixed

- `ledger update-problem PROBLEM CLAIM` binds a primary Claim without a revision
  flag. MCP/service designation still requires explicit `revision_kind="semantic"`.
- Binding-only semantic revisions retain statement authority while preserving the
  existing version/snapshot/dependency-freshness mechanism. Only actual statement
  or primary-target text changes reset statement authority to provisional.

Code-level verification only. DSH live acceptance NOT performed; left for DSH.
See [the design-convergence notes](docs/releases/v1.5.0.md).

## [1.4.0] - 2026-11-03

### Changed

- DSH Host activation is workspace-gated. The Host entry may stay globally ON, but
  it now mounts the Ledger MCP client only for a new Agent whose exact session root
  contains a `.math-research-ledger-link` pointer naming one in-root Ledger state
  directory. No pointer means zero Ledger tools, no Python MCP process and no
  automatic state creation. There is no ancestor search or workspace scan.
- Add the native human command `/math-research-ledger enable [directory]` for
  explicit initialization. It uses the normal `math_research` CLI once and rejects
  `..`, absolute paths outside the exact session root, and symlink/junction escapes.
  No resident model-facing bootstrap tool is added.
- Existing workspaces get a pointer only; `D:\Math Research` keeps its current
  Ledger files unchanged.
- DSH Host package is 1.4.0 and contains one additional file, `activation.cjs`.
  Core, MCP tool semantics, Research Episode semantics and workspace binding are
  unchanged. The Python runtime remains 1.3.0-compatible.

### Fixed

- An unknown Problem reports the **existing Problems** by name and states that a new
  Problem must be created explicitly, instead of listing a numeric range that looked
  like an ID allowlist. The check is still an existence check over the real dossiers.
- `research_update_problem` no longer rejects a non-canonical Problem ID shape before
  the existence check; storage keeps its path-safety validation. Problem numbers carry
  no meaning beyond identity.

## [1.3.1] - 2026-11-01

### Fixed

- Host packaging only: relax `engines.dsh`, `@deepseek-ai/dsh-agent` and
  `@deepseek-ai/dsh-mcp-client` to `0.2.x`. DSH checks ranges with
  `includePrerelease: true`, accepting all 0.2-series RCs and patches while excluding
  0.3-series prereleases and releases. No per-RC allowlist or adapter is needed;
  revisit compatibility only for an observed loading failure or regression.
- The Host artifact is 1.3.1; the unchanged Python Ledger runtime remains 1.3.0.
  No Core, MCP tools, workspace binding or Host lifecycle changes.

## [1.3.0] - 2026-10-31

**Protocol-neutral, DSH-first, other Harnesses on demand.** This release consolidates
the support-policy work recorded on 2026-10-30; those test results remain historical.
The 2026-10-31 release verification passed: full suite 657 passed / 1 skipped;
required Core/MCP/DSH gate 655 passed / 1 skipped / 2 deselected, plus two passing
Codex packaging compatibility cases and 17 passing actual DSH Host scenarios.
See the [release notes](docs/releases/v1.3.0.md) for checks and unverified boundaries;
commit-specific hosted CI and publication results belong to the GitHub Release.

### Changed

- Clarify the protocol-neutral, DSH-first product: Tier 1 official DeepSeek Harness
  is actively developed, documented, regression-tested and release-blocking; Tier 2
  Codex is retained best-effort compatibility; Tier 3 adapters are added on demand
  only after a real use case. Shared Core/MCP semantics remain Harness-independent.
- Make the official DSH Agent Host plugin, displayed as **MathResearch Ledger for
  DSH**, the default installation path. Add English/Chinese Host locales: the public
  npm package intentionally grows from the historical five-file layout to seven
  files. Stable package IDs, MCP server name and runtime behavior are retained.
- Keep the config-only Bundle as manual / single-workspace fallback only and mutually
  exclusive with Host. Installation guidance is not a claim that a user's Profile
  has been activated.
- Retain the standard eleven-tool MCP server and existing research data semantics.
  No Core/MCP breaking change or research-schema migration is introduced.
- Define the release gate as Core + MCP + actual DSH Host acceptance. Dedicated
  Codex regression is optional; Codex-only issues normally do not block a release
  unless they reveal a shared Core/MCP semantic failure.
- Add development/release-runner instructions and separate historical acceptance
  from current deployment observations. The 2026-10-30 audit found both DSH packages
  registered as dependencies but neither selected in bundles. No historical test
  count or GUI acceptance is claimed as a new result by this documentation update.

## [1.2.2] - 2026-10-26

### Added

- Problem lifecycle MCP tools: `research_create_problem` and `research_update_problem`,
  with preview and explicit metadata/lifecycle versus semantic revision boundaries.
- Codex session-workspace bundled MCP and DSH per-Agent Host plugin integration.
- Shared adapter contract and measured Harness capability matrix.

### Changed

- Codex's normal deployment bundles Skill and MCP; project-level direct MCP is fallback.
- DSH Host plugin is recommended; config-only Bundle is manual / single-workspace fallback.
- Explicit MCP workspace binding enforces the supplied exact root.

### Fixed

- Explicit state-directory compatibility aliases can no longer bind a parent Ledger
  through MCP. Shared human path-helper compatibility remains available.
- Runtime/deployment documentation clarifies installation, refresh and restart requirements.

## 1.2.1 — 2026-10-23

### Added / Changed

- Pure MCP reads no longer need a writable state-directory lock. Optimistic checkpoint
  consistency uses generation/content fencing and bounded replay; interrupted journals fail closed.
- MCP sessions pin one workspace at startup. Tool-level `workspace` asserts that pin,
  rather than selecting another workspace.
- DSH uses a configuration-only Bundle with its native MCP client and an external
  persistent Python runtime. Python 3.12 is the recommended deployment path.

### Compatibility

- Deployments relying on arbitrary tool-provided workspace paths must use startup
  `--workspace` / `MRL_WORKSPACE`; MCP roots do not grant scope.
- All concurrent Ledger writers should run the 1.2.1+ generation protocol.

### Validation

- Windows Codex and DSH real Host read-only acceptance passed; DSH synthetic write passed.

## 1.2.0

### Research state safety

- Resolve Episode-local, candidate and qualified identities through one scoped contract.
  Preserve authored dependency versions; missing historical pins remain UNKNOWN.
- Separate UNKNOWN from STALE and expose conditional or blocked premise eligibility
  consistently. Current or canonical state does not imply verified truth.
- Bound Windows lock contention and transient access retries, surface permission failures,
  and run synchronous MCP services off the event loop.

### Episode integrity

- Preview structured increments with `research_ingest_episode(dry_run=true)` before
  publication; retain explicit archive-only capture and provisional authority gates.
- Validate archived source digests and authoritative JSONL reads. Damaged content fails
  closed instead of silently becoming a positive premise.

### Continuation and context

- Restore an explicitly chosen Problem, its primary target, risks and latest meaningful
  checkpoint; navigate checkpoint outputs through persisted publication mappings.
- Resolve exact identifiers before lexical search and provide bounded pagination guidance.
- Select continuation context from the target's recorded checkpoint relationships.
  Optional proofs provide navigation before full-text reading; spare budget need not be filled.
- Document free research with event-triggered memory. Plugin availability does not require
  retrieval every turn. Synthetic continuity and precision benchmarks are reproducible;
  they do not establish long-term mathematical research reliability.

### Harness integration

- Document Codex project-scoped enablement and installer behavior, preserving all nine MCP
  tools, existing CLI aliases and the `math_research` import namespace.
- Include a native DeepSeek Harness Bundle and explicit Python installer. Historical
  isolated Host checks passed; real Windows workspace acceptance remains incomplete at
  the reported integrity boundary. Windows DSH troubleshooting is paused. The plugin
  does not change ACLs, integrity labels, authentication or Full Access settings.

### Distribution and documentation

- Test Python 3.11 and 3.12 on Linux and Windows CI; align the build backend minimum
  with PEP 639 license metadata and the package author with the plugin identity.
- Include the build backend in development dependencies for non-isolated packaging
  tests, and retain subprocess diagnostics when a Bundle build fails.
- Add a user-first quickstart, clarify the MCP acceptance workflow boundary and input
  limits, and move historical engineering reports into a dated archive.
- Keep DSH experimental and record deferred compatibility work separately from this release.

Checked is not accepted; canonical is not verified. Historical verification and acceptance
receipts remain historical evidence. No automatic acceptance or canonicalization is added.

## 1.1.0 — repository baseline

Established the MathResearch Ledger identity, separate research workspaces, typed Research
Episodes, nine direct MCP tools and local Codex integration. This entry describes the
repository baseline and does not assert a package-registry release or a Git tag.
