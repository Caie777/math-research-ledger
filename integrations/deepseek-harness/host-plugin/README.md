# MathResearch Ledger for DSH

The recommended integration for DSH 0.2.x and DSH 0.3 starting at 0.3.0-rc.4.
The Host adapter binds the existing Python
MCP server to each Agent's immutable session root, with eleven scoped tools. It
contains no research logic and does not migrate any Ledger data.

## Install

In **Plugins**, choose the npm listing for `dsh-math-research-ledger-host` in a
community index, or use **Add plugin** and enter that exact package name. Enable
**MathResearch Ledger for DSH**. A file path or npm alias is not the same update
channel. A community listing depends on the index source you use; installing by
name does not require an index. These managed-runtime instructions apply to
Host v1.5.3 and later. The managed path requires the matching Core to be public
on PyPI; before that, use a compatible manual interpreter.

Open your research workspace and [enable Ledger](#use). On first activation, the
Host verifies and caches the pinned Astral uv executable, then uses `uv tool run`
to prepare isolated CPython 3.12 with the exact matching Core release
(`math-research-ledger[mcp]==1.5.5` for this Host). Existing workspaces with valid
activation pointers do this automatically when a new Agent
starts. No system Python, uv, terminal command, or install-script approval is
required on supported platforms (Windows, macOS and Linux, x64/arm64). DSH plugin
installation/updates still require their normal UI confirmation.

The initial startup may take time and needs access to PyPI and Astral's managed
Python download service. Subsequent activations reuse uv's local cache. The Host
keeps uv, the Python install and cache under `$DSH_HOME/dsh-runtimes/math-research-ledger`,
not in the workspace, and does not change PATH, the Windows Python registry, or
Desktop's own Python. A Host update can select a new explicit Core pin; it never
asks uv to run `latest`. If preparation fails (`MRL_MANAGED_RUNTIME`), retry
`/math-research-ledger enable` or open a new Agent if the workspace already has a
pointer. An interrupted download is not committed as a cached executable; uv
handles recovery of its own environment. Use the manual override for offline use.

### Offline or manual Python

From [GitHub Releases](https://github.com/Caie777/math-research-ledger/releases),
use the Host `.tgz` in **Add plugin** if not using npm. A `.tgz` install does not
get DSH registry updates. For a disconnected machine, DSH also needs the bundle's
npm dependencies already cached or available from a local registry. Bring a
compatible wheel and its Python dependency wheels, install with `[mcp]` in a dedicated Python
3.11+ environment, and explicitly select that interpreter below. The manual
runtime accepts stable Ledger 1.5.x and takes precedence over uv. For
`MRL_RUNTIME_UNAVAILABLE` or `MRL_RUNTIME_INCOMPATIBLE`, repair that interpreter
(or use its `-m pip install --upgrade 'math-research-ledger[mcp]>=1.5.0,<1.6'`
when online). Probe, initialization, and MCP use `-I -B`; do not rely on
`PYTHONPATH` or `pip install --user`.

### Optional local override

Use the selected Profile's DSH Loader override (normally its `cordis.patch.yml`
under `$DSH_HOME/profiles/<profile>/`). Add or update **one override row** in that
file, preserving unrelated rows. Do not edit the installed bundle or add a second
`insert` row. Substitute the real absolute executable path without shell quotes
inside the YAML value:

```yaml
- id: math-research-ledger-host
  name: dsh-math-research-ledger-host
  config:
    python: '<runtime-directory>/Scripts/python.exe'
```

On macOS/Linux use `bin/python`. To switch to automatic preparation, remove
this local `python` setting (or set its `config: {}`). The path lives only in the user's
Profile, never in the distributed package.

## Use

Open the intended workspace and create/resume an Agent. With no pointer at the
exact session root, the plugin does not prepare the runtime, starts no Python,
and exposes no Ledger tools.
Explicitly opt in using the human composer command:

```text
/math-research-ledger enable [workspace-relative directory]
```

This initializes only missing state, defaulting to `./.math-research-ledger`, and
writes `.math-research-ledger-link` with a relative state directory. An existing
state directory is bound without reinitialization. An invalid or escaping pointer
fails without fallback; there is no scan, ancestor search or model-selectable root.
New Agents at the same root mount the official MCP client at the bound Ledger root.
OFF affects new Agents; dispose existing Agents to close their scoped transports.

## Upgrade, move, or uninstall

- **From link/tarball to npm (once):** remove the old Host package in the target
  Profile, then add `dsh-math-research-ledger-host` by package name. If migrating
  from the single-workspace fallback, remove `dsh-math-research-ledger` too if
  installed; OFF is not removal. Keep a valid `python` override, or clear/update
  a stale one. No change to the activation pointer is needed.
- **Subsequent updates:** use **Versions** in DSH Plugins. If the newer Host
  changes the Core pin, the next activation prepares that version automatically.
  If you use an explicit Python override, DSH does not change it or its packages.
- **If DSH home moved:** the Host resolves the new DSH home on activation. If a
  copied managed Python cache fails, close DSH and remove only the Ledger runtime
  directory under `dsh-runtimes`; the next online activation rebuilds it. If an
  explicit venv moved, recreate it and update the override instead of copying it.
- **Uninstall:** remove `dsh-math-research-ledger-host` using DSH's normal package
  management. Optionally remove its runtime directory once no profile uses it.
  Do not delete the workspace or its activation pointer.

The bundle, Python environment, and research workspace are three independent
locations. Do not rewrite Ledger data, history, provenance, or valid activation
pointers during a plugin/runtime move. For the deliberately pinned fallback and
validation boundaries, see the DSH integration guide in the source archive.
