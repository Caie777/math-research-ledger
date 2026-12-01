'use strict';

// Exercises the npm payload with a synthetic DSH home and managed runtime.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const Module = require('node:module');
const [first, second, realPython] = process.argv.slice(2);
const base = path.dirname(first);
const state = '.math-research-ledger';
const pointer = '.math-research-ledger-link';
const executable = process.platform === 'win32' ? 'python.exe' : 'python3';
const oldPython = path.join(base, '失效 runtime', executable);
const home = path.join(base, '新 DSH home');
const managed = path.join(home, 'dsh-runtimes', 'math-research-ledger');
const newPython = path.join(managed, 'cache', 'fixture environment', executable);
const uv = path.join(managed, 'uv', '0.13.9', `${process.platform}-${process.arch}`, process.platform === 'win32' ? 'uv.exe' : 'uv');
const uvCalls = [];
let downloads = 0;
globalThis.fetch = async url => {
  assert.match(url, /^https:\/\/files\.pythonhosted\.org\/packages\/.+\/uv-0\.13\.9-/u);
  downloads++;
  if (downloads === 1) {
    let started = false;
    return new Response(new ReadableStream({
      pull(controller) {
        if (started) controller.error(new Error('synthetic download interruption'));
        else { started = true; controller.enqueue(Uint8Array.of(1, 2)); }
      },
    }));
  }
  return new Response('corrupt synthetic wheel');
};
const load = Module._load;
const execFile = cp.execFile;
const probes = [];
const launches = [];
let probeStatus = 'MRL_RUNTIME_VERSION:1.4.0';
Module._load = function (id, ...args) {
  if (id === '@deepseek-ai/schemastery') return { object: fields => fields, string: () => 'optional' };
  if (id === '@deepseek-ai/dsh-mcp-client') return {};
  if (id === '@deepseek-ai/dsh-home-paths') return { dshHomePath: (...segments) => path.join(home, ...segments) };
  return load.call(this, id, ...args);
};
cp.execFile = function (file, args, options, callback) {
  if (file === uv) {
    uvCalls.push({ args, options });
    if (uvCalls.length === 1) return queueMicrotask(() => callback(new Error('synthetic uv install failure')));
    return queueMicrotask(() => callback(null, `${JSON.stringify(newPython)}\n`));
  }
  if (args.includes('-c')) probes.push({ file, args, options });
  if (file === newPython && args.includes('-c')) {
    return queueMicrotask(() => callback(null, `${probeStatus}\n`));
  }
  return execFile.call(this, file, args, options, callback);
};

function setup(packageDir, config = {}) {
  let created, command;
  const plugin = require(path.join(packageDir, 'index.cjs'));
  plugin.apply({
    on(name, listener) { assert.equal(name, 'agent/created'); created = listener; },
    commands: { register(definition) { command = definition.handler; } },
  }, config);
  return { created, command };
}

function agentAt(cwd) {
  fs.mkdirSync(cwd);
  return {
    session: { header: { cwd } }, status: 'idle',
    runMaintenance: work => work(new AbortController().signal),
    ctx: { plugin(_mcp, config) { launches.push(config); return Promise.resolve(); } },
  };
}

(async () => {
  const root = path.join(base, '数学 workspace');
  const agent = agentAt(root);
  const legacy = setup(first, { python: oldPython });
  const automatic = setup(first);
  process.env.UV_INDEX = 'https://not-the-package-source.invalid';
  await automatic.created({ agent });
  const run = (host, rawInput) => host.command({ agent, rawInput, signal: new AbortController().signal });
  assert.match((await run(automatic, 'enable ../escape')).text, /^INVALID_ACTIVATION_PATH:/);
  assert.equal(downloads, 0);
  assert.equal(probes.length, 0);
  assert.equal(fs.existsSync(home), false);
  assert.match((await run(legacy, 'enable missing/parent')).text, /^MRL_RUNTIME_UNAVAILABLE:/);
  assert.equal(downloads, 0, 'a stale explicit setting never uses uv');
  assert.match((await run(automatic, 'enable missing/parent')).text, /^MRL_MANAGED_RUNTIME: .*synthetic download interruption/);
  assert.equal(downloads, 1);
  assert.equal(fs.existsSync(uv), false);
  assert.deepEqual(fs.readdirSync(root), []);
  assert.equal(launches.length, 0);

  // Relocate just the installed package, leaving the old executable unavailable.
  fs.renameSync(first, second);
  const host = setup(second);
  const nested = path.join(root, '研究 notes');
  fs.mkdirSync(path.join(nested, state), { recursive: true });
  fs.writeFileSync(path.join(root, pointer), `研究 notes/${state}\n`);
  await assert.rejects(host.created({ agent }), /MRL_MANAGED_RUNTIME: .*SHA-256 mismatch/);
  fs.mkdirSync(path.dirname(uv), { recursive: true });
  fs.writeFileSync(uv, 'synthetic cached uv', { mode: 0o755 });
  fs.mkdirSync(path.dirname(newPython), { recursive: true });
  fs.writeFileSync(newPython, 'synthetic executable', { mode: 0o755 });
  await assert.rejects(setup(second, { python: oldPython }).created({ agent }), /Configured Python/);
  assert.equal(uvCalls.length, 0);
  assert.equal(launches.length, 0, 'a stale explicit setting never falls through');
  await assert.rejects(host.created({ agent }), /^Error: MRL_MANAGED_RUNTIME: Could not prepare isolated Python/);
  assert.equal(fs.readFileSync(path.join(root, pointer), 'utf8'), `研究 notes/${state}\n`);
  assert.equal(launches.length, 0);
  await assert.rejects(host.created({ agent }), { code: 'MRL_RUNTIME_INCOMPATIBLE' });
  const incompatible = agentAt(path.join(base, '旧版 runtime workspace'));
  const rejection = await host.command({ agent: incompatible, rawInput: 'enable', signal: new AbortController().signal });
  assert.equal(rejection.kind, 'error');
  assert.match(rejection.text, /^MRL_RUNTIME_INCOMPATIBLE: .* 1\.4\.0;/);
  assert.ok(rejection.text.includes('pip install --upgrade "math-research-ledger[mcp]>=1.5.0,<1.6"'));
  assert.deepEqual(fs.readdirSync(incompatible.session.header.cwd), []);
  assert.equal(launches.length, 0);
  probeStatus = 'MRL_RUNTIME_READY';
  await host.created({ agent }); // Same instance can retry after a runtime repair.
  assert.equal(launches.length, 1);
  assert.equal(launches[0].command, newPython);
  assert.equal(launches[0].cwd, nested);
  const uvCall = uvCalls.at(-1);
  assert.deepEqual(uvCall.args.slice(0, 12), ['--no-config', 'tool', 'run', '--isolated', '--managed-python', '--python', '3.12', '--default-index', 'https://pypi.org/simple', '--from', 'math-research-ledger[mcp]==1.5.4', 'python']);
  assert.equal(uvCall.options.cwd, managed);
  assert.equal(uvCall.options.env.UV_CACHE_DIR, path.join(managed, 'cache'));
  assert.equal(uvCall.options.env.UV_PYTHON_INSTALL_DIR, path.join(managed, 'python'));
  assert.equal(uvCall.options.env.UV_PYTHON_INSTALL_REGISTRY, 'false');
  assert.equal(uvCall.options.env.UV_INDEX, undefined);
  assert.equal(downloads, 2, 'a cached uv does not redownload');
  assert.deepEqual(launches[0].args, ['-I', '-B', '-m', 'math_research.mcp.server', '--workspace', '.']);
  assert.equal(probes.at(-1).options.cwd, second);
  assert.equal(fs.readFileSync(path.join(root, pointer), 'utf8'), `研究 notes/${state}\n`);

  // Real manual interpreter and CLI init do not use managed uv.
  const beforeManual = uvCalls.length;
  const freshRoot = path.join(base, '新 workspace');
  const fresh = agentAt(freshRoot);
  const explicit = setup(second, { python: realPython });
  const result = await explicit.command({ agent: fresh, rawInput: 'enable', signal: new AbortController().signal });
  assert.equal(result.kind, 'success', result.text);
  assert.equal(fs.readFileSync(path.join(freshRoot, pointer), 'utf8'), `${state}\n`);
  assert.equal(launches.at(-1).command, realPython);
  assert.equal(uvCalls.length, beforeManual);
})().catch(error => { console.error(error); process.exitCode = 1; });
