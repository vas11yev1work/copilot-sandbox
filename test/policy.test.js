import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = process.cwd();
let fixture;

beforeEach(() => {
  fixture = mkdtempSync(path.join(tmpdir(), 'copilot-policy-'));
  mkdirSync(path.join(fixture, '.github/hooks'), { recursive: true });
  copyFileSync(path.join(root, '.github/hooks/policy.sh'), path.join(fixture, '.github/hooks/policy.sh'));
});

afterEach(() => {
  rmSync(fixture, { recursive: true, force: true });
});

function runHook(toolName, toolArgs, cwd = fixture) {
  const result = spawnSync('bash', ['.github/hooks/policy.sh'], {
    cwd: fixture,
    input: JSON.stringify({ toolName, toolArgs, cwd }),
    encoding: 'utf8',
  });
  expect(result.status, result.stderr).toBe(0);
  return JSON.parse(result.stdout);
}

describe('Copilot policy hook', () => {
  test.each([
    'rm -rf example',
    'rm -r -f example',
    'sudo rm --recursive --force example',
    'git push --force origin main',
    'git -C repo push -f',
  ])('denies dangerous command: %s', command => {
    expect(runHook('bash', { command })).toMatchObject({
      permissionDecision: 'deny',
      permissionDecisionReason: expect.any(String),
    });
  });

  test.each([
    { toolName: 'edit', toolArgs: { path: '.github/workflows/ci.yml' } },
    { toolName: 'create', toolArgs: { file_path: '.github/workflows/new.yml' } },
    { toolName: 'edit', toolArgs: { path: '.github/workflows/../workflows/ci.yml' } },
    { toolName: 'apply_patch', toolArgs: '*** Begin Patch\n*** Update File: .github/workflows/ci.yml\n*** End Patch' },
    { toolName: 'bash', toolArgs: { command: 'echo test > .github/workflows/ci.yml' } },
    { toolName: 'bash', toolArgs: { command: 'sed -i s/a/b/ .github/workflows/ci.yml' } },
    { toolName: 'bash', toolArgs: { command: 'cp source .github/workflows/ci.yml' } },
    { toolName: 'bash', toolArgs: { command: 'apply_patch <<EOF\n*** Update File: .github/workflows/ci.yml\nEOF' } },
  ])('denies a workflow modification: $toolName', ({ toolName, toolArgs }) => {
    expect(runHook(toolName, toolArgs)).toMatchObject({
      permissionDecision: 'deny',
      permissionDecisionReason: expect.stringContaining('.github/workflows/'),
    });
  });

  test('resolves edit paths relative to the tool working directory', () => {
    expect(runHook('edit', { path: 'ci.yml' }, path.join(fixture, '.github/workflows')))
      .toMatchObject({ permissionDecision: 'deny' });
  });

  test.each([
    { toolName: 'bash', toolArgs: { command: 'rm -r example' } },
    { toolName: 'bash', toolArgs: { command: 'git push --force-with-lease' } },
    { toolName: 'bash', toolArgs: { command: 'echo rm -rf' } },
    { toolName: 'bash', toolArgs: { command: 'cat .github/workflows/ci.yml' } },
    { toolName: 'bash', toolArgs: { command: 'cp .github/workflows/ci.yml backup.yml' } },
    { toolName: 'edit', toolArgs: { path: 'src/App.vue', content: '.github/workflows/ci.yml' } },
    { toolName: 'view', toolArgs: { path: '.github/workflows/ci.yml' } },
  ])('allows unrelated operations: $toolName', ({ toolName, toolArgs }) => {
    expect(runHook(toolName, toolArgs)).toEqual({ permissionDecision: 'allow' });
  });

  test('accepts JSON-encoded tool arguments', () => {
    expect(runHook('bash', JSON.stringify({ command: 'git push --force' })))
      .toMatchObject({ permissionDecision: 'deny' });
  });

  test('logs one decision per line without command contents', () => {
    runHook('bash', { command: 'echo confidential-value' });
    runHook('bash', { command: 'rm -rf confidential-value' });
    const log = readFileSync(path.join(fixture, '.github/hooks/policy.log'), 'utf8');
    const entries = log.trimEnd().split('\n').map(line => JSON.parse(line));
    expect(entries.map(entry => entry.decision)).toEqual(['allow', 'deny']);
    expect(log).not.toContain('confidential-value');
  });

  test('denies malformed input with an explicit reason', () => {
    const result = spawnSync('bash', ['.github/hooks/policy.sh'], {
      cwd: fixture,
      input: 'confidential-value',
      encoding: 'utf8',
    });
    expect(JSON.parse(result.stdout)).toMatchObject({
      permissionDecision: 'deny',
      permissionDecisionReason: expect.stringContaining('Unable to evaluate'),
    });
    expect(readFileSync(path.join(fixture, '.github/hooks/policy.log'), 'utf8'))
      .not.toContain('confidential-value');
  });
});
