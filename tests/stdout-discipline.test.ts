import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

function listTs(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return name === 'agent' ? [] : listTs(full);
    return full.endsWith('.ts') ? [full] : [];
  });
}

describe('stdio transport discipline', () => {
  it('never writes to stdout in server code', () => {
    const offenders = listTs('src').filter((f) =>
      /console\.(log|info|debug)\(|process\.stdout\.write/.test(readFileSync(f, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});