import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scanDirectory } from '../src/lib/secretScanner.js';

let dir: string;
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'scan-'));
});
afterEach(async () => {
  await fs.rm(dir, { recursive: true, force: true });
});

describe('scanDirectory', () => {
  it('detects a planted key and redacts it', async () => {
    const fakeKey = 'AKIA' + 'ABCDEFGHIJKLMNOP'; // built at runtime on purpose
    await fs.writeFile(path.join(dir, 'config.ts'), `const k = "${fakeKey}";\n`);
    const report = await scanDirectory(dir);
    expect(report.findings.some((f) => f.rule === 'aws-access-key')).toBe(true);
    expect(JSON.stringify(report)).not.toContain(fakeKey);
  });

  it('flags a .env that is not git-ignored', async () => {
    await fs.writeFile(path.join(dir, '.env'), 'API_KEY=' + 'abcd1234' + 'efgh5678\n');
    const report = await scanDirectory(dir);
    expect(report.envFilesNotIgnored).toContain('.env');
    expect(report.findings.some((f) => f.rule === 'env-secret-value')).toBe(true);
  });

  it('reports a clean project', async () => {
    await fs.writeFile(path.join(dir, '.gitignore'), '.env\n');
    await fs.writeFile(path.join(dir, 'a.ts'), 'export const a = 1;\n');
    const report = await scanDirectory(dir);
    expect(report.findings).toHaveLength(0);
    expect(report.envFilesNotIgnored).toHaveLength(0);
  });
});