import { promises as fs } from 'node:fs';
import path from 'node:path';

export interface SecretFinding {
  file: string;
  line: number;
  rule: string;
  preview: string;
}

export interface ScanReport {
  scannedFiles: number;
  findings: SecretFinding[];
  envFilesNotIgnored: string[];
}

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'coverage', 'playwright-report', 'test-results']);
const MAX_BYTES = 1_000_000;
const MAX_FILES = 5_000;

const RULES: ReadonlyArray<{ id: string; pattern: RegExp }> = [
  { id: 'aws-access-key', pattern: /AKIA[0-9A-Z]{16}/ },
  { id: 'api-secret-key', pattern: /sk-[A-Za-z0-9_-]{20,}/ },
  { id: 'private-key-block', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  {
    id: 'hardcoded-credential',
    pattern: /(?:api[_-]?key|secret|token|passwd|password)\s*[:=]\s*['"][^'"\s]{8,}['"]/i,
  },
  { id: 'heroku-url', pattern: /[a-z0-9-]+\.herokuapp\.com/i },
];

const ENV_LINE = /^\s*[A-Z0-9_]*(?:KEY|SECRET|TOKEN|PASSWORD)[A-Z0-9_]*\s*=\s*(\S{8,})/;

function isEnvFile(name: string): boolean {
  return (name === '.env' || name.startsWith('.env.')) && name !== '.env.example';
}

function redact(line: string, secret: string): string {
  const masked = `${secret.slice(0, 4)}***REDACTED`;
  return line.replace(secret, masked).trim().slice(0, 120);
}

async function* walk(dir: string, state: { count: number }): AsyncGenerator<string> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(path.join(dir, entry.name), state);
    } else if (entry.isFile()) {
      if (state.count >= MAX_FILES) return;
      state.count += 1;
      yield path.join(dir, entry.name);
    }
  }
}

export async function scanDirectory(root: string): Promise<ScanReport> {
  const findings: SecretFinding[] = [];
  const envFiles: string[] = [];
  const state = { count: 0 };

  for await (const file of walk(root, state)) {
    const name = path.basename(file);
    const rel = path.relative(root, file).replaceAll('\\', '/');
    if (isEnvFile(name)) envFiles.push(rel);

    const stat = await fs.stat(file);
    if (stat.size > MAX_BYTES) continue;
    const buf = await fs.readFile(file);
    if (buf.includes(0)) continue; // binary file

    const lines = buf.toString('utf8').split(/\r?\n/);
    lines.forEach((text, i) => {
      for (const rule of RULES) {
        const m = rule.pattern.exec(text);
        if (m) findings.push({ file: rel, line: i + 1, rule: rule.id, preview: redact(text, m[0]) });
      }
      if (isEnvFile(name)) {
        const m = ENV_LINE.exec(text);
        if (m?.[1]) findings.push({ file: rel, line: i + 1, rule: 'env-secret-value', preview: redact(text, m[1]) });
      }
    });
  }

  let ignoresEnv = false;
  try {
    const gi = await fs.readFile(path.join(root, '.gitignore'), 'utf8');
    ignoresEnv = /^\s*\.env(\.\*)?\s*$/m.test(gi);
  } catch {
    ignoresEnv = false;
  }

  return {
    scannedFiles: state.count,
    findings,
    envFilesNotIgnored: ignoresEnv ? [] : envFiles,
  };
}