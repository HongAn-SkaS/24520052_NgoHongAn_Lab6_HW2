import { describe, expect, it } from 'vitest';
import { buildUnifiedDiff } from '../src/lib/patch.js';

const SRC = '<main>\n  <button></button>\n  <img src="a.png">\n</main>\n';

describe('buildUnifiedDiff', () => {
  it('produces a unified diff for a valid edit', () => {
    const diff = buildUnifiedDiff('page.html', SRC, [
      { oldText: '<button></button>', newText: '<button aria-label="Close"></button>' },
    ]);
    expect(diff).toContain('--- a/page.html');
    expect(diff).toContain('+  <button aria-label="Close"></button>');
  });

  it('rejects text that is not found', () => {
    expect(() => buildUnifiedDiff('page.html', SRC, [{ oldText: '<nav>', newText: 'x' }])).toThrow(/not found/);
  });

  it('rejects ambiguous matches', () => {
    expect(() => buildUnifiedDiff('p.html', '<i></i><i></i>', [{ oldText: '<i>', newText: '<b>' }])).toThrow(/ambiguous/);
  });

  it('rejects no-op edits', () => {
    expect(() => buildUnifiedDiff('page.html', SRC, [{ oldText: '<main>', newText: '<main>' }])).toThrow(/no change/);
  });
});