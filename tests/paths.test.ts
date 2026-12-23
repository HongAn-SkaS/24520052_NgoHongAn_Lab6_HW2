import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveInsideRoot } from '../src/lib/paths.js';

describe('resolveInsideRoot', () => {
  const root = path.resolve('/tmp/project');

  it('accepts paths inside the root', () => {
    expect(resolveInsideRoot('src/a.ts', root)).toBe(path.join(root, 'src', 'a.ts'));
  });

  it('rejects directory traversal', () => {
    expect(() => resolveInsideRoot('../secret.txt', root)).toThrow(/outside/);
  });

  it('rejects absolute paths elsewhere', () => {
    expect(() => resolveInsideRoot(path.resolve('/etc/passwd'), root)).toThrow(/outside/);
  });
});