import { describe, expect, it } from 'vitest';
import { MAX_STEPS, TOOL_APPROVAL } from '../src/agent/policy.js';

describe('agent safety policy', () => {
  it('caps the loop at 15 steps', () => expect(MAX_STEPS).toBe(15));
  it('requires human approval for the mutating tool', () => {
    expect(TOOL_APPROVAL.propose_a11y_patch).toBe('user-approval');
  });
});