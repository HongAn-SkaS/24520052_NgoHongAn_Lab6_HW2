import { describe, expect, it } from 'vitest';
import { auditAriaSnapshot } from '../src/lib/a11y.js';

const BAD = `- banner:
  - heading "Shop" [level=1]
  - button
  - button "Save"
  - link "Home":
    - /url: /
  - img
  - heading "Deals" [level=3]`;

describe('auditAriaSnapshot', () => {
  const rules = auditAriaSnapshot(BAD).map((v) => v.rule);

  it('flags the unnamed button but not the named one', () => {
    expect(rules.filter((r) => r === 'unnamed-button')).toHaveLength(1);
  });
  it('flags an image without alt', () => expect(rules).toContain('image-missing-alt'));
  it('flags a skipped heading level', () => expect(rules).toContain('heading-level-skip'));
  it('returns nothing for a clean tree', () => {
    expect(auditAriaSnapshot('- heading "A" [level=1]\n- button "OK"')).toEqual([]);
  });
});