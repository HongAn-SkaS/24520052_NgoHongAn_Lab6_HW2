import { createTwoFilesPatch } from 'diff';

export interface Edit {
  oldText: string;
  newText: string;
}

export function buildUnifiedDiff(filePath: string, original: string, edits: Edit[]): string {
  let updated = original;
  edits.forEach((edit, i) => {
    const first = updated.indexOf(edit.oldText);
    if (first === -1) throw new Error(`Edit #${i + 1}: oldText not found in ${filePath}`);
    if (updated.indexOf(edit.oldText, first + 1) !== -1) {
      throw new Error(`Edit #${i + 1}: oldText is ambiguous (matches more than once)`);
    }
    updated = updated.replace(edit.oldText, () => edit.newText);
  });
  if (updated === original) throw new Error('Edits produce no change');
  return createTwoFilesPatch(`a/${filePath}`, `b/${filePath}`, original, updated, '', '', { context: 3 });
}