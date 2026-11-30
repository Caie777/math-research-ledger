'use strict';

const { execFile } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

// Official Astral wheels and digests: https://pypi.org/pypi/uv/0.13.9/json
const uvVersion = '0.13.9';
// The release gate aligns the Host manifest with the Python distribution version.
const ledgerRequirement = `math-research-ledger[mcp]==${require('./package.json').version}`;
const wheels = {
  'win32-x64': ['win_amd64', 'dd/ef/ceeabf3631117f7354787d9fb1ffe943899e59ed4b887a696ed547e47e76', '6a44b2ed8111d2f60d2b92627c5dccda3f7ed7570b18ce115e569cd68c28246b'],
  'win32-arm64': ['win_arm64', 'da/d1/d97a5db1f27e077e4d6329223f6b3f719c02c97e4092043f13e628558d05', 'eeb92051c2123b9730c46b04cc843cfa4bc7d7b0aec56df431a2215ef4cb0273'],
  'darwin-x64': ['macosx_10_12_x86_64', '1e/db/08e9ef4879bd667e6d7b4705e594e5bd3e4585f10fc63cb16b9fa2fac63e', 'c16ed11e013557536b3e60065f1b912f6407bd6518e041b961e23ef9e6b4fbf5'],
  'darwin-arm64': ['macosx_11_0_arm64', 'f3/a7/a8d7b074798c7fb3b26b37584b8fe2e29df2ccdc24ce7902caab2a53edbf', '66c512266d633bef48384a1f53003f41f2a8e7b36fe6e7fbfd3e0fd52d96fa63'],
  'linux-x64': ['manylinux_2_17_x86_64.manylinux2014_x86_64', '3d/aa/26d64642d808de4a652579ef950d7cd2d37f080a8babf9c67c6b75fc4c3f', 'd7f459fe4fd247d830351c75686d3996ace3c6f3f728eb0e85a30b7ada0cef19'],
  'linux-arm64': ['manylinux_2_17_aarch64.manylinux2014_aarch64.musllinux_1_1_aarch64', '57/15/94b6cd62ac3ff6550288328e8035288875197cbc183f51554b266a69877b', '5435c5ce14a56431208ca0996416d310f1598e8c2c8ba707688985a16bb82dbe'],
};
const platform = `${process.platform}-${process.arch}`;
const uvName = process.platform === 'win32' ? 'uv.exe' : 'uv';

async function executableExists(filename) {
  try {
    return (await fs.stat(filename)).isFile();
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function ensureUv(root, signal) {
  if (!wheels[platform]) throw new Error(`No managed uv build for ${platform}.`);
  const directory = path.join(root, 'uv', uvVersion, platform);
  const target = path.join(directory, uvName);
  if (await executableExists(target)) return target;
  const [tag, location, digest] = wheels[platform];
  const timeout = AbortSignal.timeout(120000);
  const response = await fetch(`https://files.pythonhosted.org/packages/${location}/uv-${uvVersion}-py3-none-${tag}.whl`, {
    redirect: 'error', signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok || !response.body) throw new Error(`Astral uv download failed (HTTP ${response.status}).`);
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > 24 * 1024 * 1024) throw new Error('Astral uv wheel exceeds the download limit.');
    chunks.push(chunk);
  }
  const payload = Buffer.concat(chunks, size);
  if (createHash('sha256').update(payload).digest('hex') !== digest) {
    throw new Error('Astral uv wheel SHA-256 mismatch.');
  }
  // No installer script, PATH changes, or archive paths written to disk.
  const entry = `uv-${uvVersion}.data/scripts/${uvName}`;
  const extracted = require('fflate').unzipSync(payload, { filter: file => file.name === entry })[entry];
  if (!extracted?.length) throw new Error('Verified Astral wheel lacks the uv executable.');
  signal?.throwIfAborted();
  await fs.mkdir(directory, { recursive: true });
  const staging = await fs.mkdtemp(path.join(directory, 'stage-'));
  try {
    const staged = path.join(staging, uvName);
    await fs.writeFile(staged, extracted, { mode: 0o700, flag: 'wx' });
    signal?.throwIfAborted();
    try {
      await fs.rename(staged, target);
    } catch (error) {
      // Another Host process may have written the same verified executable.
      if (!(await executableExists(target))) throw error;
    }
  } finally {
    await fs.rm(staging, { recursive: true, force: true });
  }
  return target;
}

async function resolveManagedPython(flags, signal) {
  signal?.throwIfAborted();
  let stage = 'prepare uv';
  try {
    const root = require('@deepseek-ai/dsh-home-paths').dshHomePath('dsh-runtimes', 'math-research-ledger');
    const uv = await ensureUv(root, signal);
    stage = 'prepare isolated Python';
    const cache = path.join(root, 'cache');
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(UV_|PYTHON)/iu.test(key)));
    Object.assign(env, {
      UV_CACHE_DIR: cache, UV_PYTHON_INSTALL_DIR: path.join(root, 'python'),
      UV_PYTHON_INSTALL_BIN: 'false', UV_PYTHON_INSTALL_REGISTRY: 'false',
      UV_TOOL_DIR: path.join(root, 'tools'),
    });
    const stdout = await new Promise((resolve, reject) => {
      execFile(uv, ['--no-config', 'tool', 'run', '--isolated', '--managed-python', '--python', '3.12',
        '--default-index', 'https://pypi.org/simple', '--from', ledgerRequirement, 'python',
        ...flags, '-c', 'import json, sys; print(json.dumps(sys.executable))'], {
        cwd: root, env, signal, timeout: 300000, maxBuffer: 256 * 1024, windowsHide: true,
      }, (error, stdout) => error ? reject(error) : resolve(stdout.trim()));
    });
    const filename = JSON.parse(stdout);
    const relative = path.relative(cache, filename);
    if (!path.isAbsolute(filename) || /[\r\n\0]/u.test(filename) || !relative || path.isAbsolute(relative)
        || relative === '..' || relative.startsWith(`..${path.sep}`) || !(await executableExists(filename))) {
      throw new Error('uv did not return a Python executable inside the Ledger cache.');
    }
    return filename;
  } catch (cause) {
    signal?.throwIfAborted();
    const detail = stage === 'prepare uv' ? ` ${cause.message}` : '';
    const error = new Error(`MRL_MANAGED_RUNTIME: Could not ${stage} for ${ledgerRequirement}.${detail} `
      + 'Check access to PyPI and Astral’s managed Python downloads, then retry, '
      + 'or configure an absolute python executable for offline use.', { cause });
    error.code = 'MRL_MANAGED_RUNTIME';
    throw error;
  }
}

exports.resolveManagedPython = resolveManagedPython;
