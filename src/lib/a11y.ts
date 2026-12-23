export interface A11yViolation {
  rule: string;
  wcag: string;
  role: string;
  line: number;
  snippet: string;
}

const NAME_REQUIRED: Record<string, { rule: string; wcag: string }> = {
  button: { rule: 'unnamed-button', wcag: '4.1.2 Name, Role, Value' },
  link: { rule: 'unnamed-link', wcag: '2.4.4 Link Purpose' },
  textbox: { rule: 'unlabeled-input', wcag: '3.3.2 Labels or Instructions' },
  searchbox: { rule: 'unlabeled-input', wcag: '3.3.2 Labels or Instructions' },
  checkbox: { rule: 'unlabeled-input', wcag: '3.3.2 Labels or Instructions' },
  radio: { rule: 'unlabeled-input', wcag: '3.3.2 Labels or Instructions' },
  combobox: { rule: 'unlabeled-input', wcag: '3.3.2 Labels or Instructions' },
  switch: { rule: 'unlabeled-input', wcag: '4.1.2 Name, Role, Value' },
  slider: { rule: 'unlabeled-input', wcag: '4.1.2 Name, Role, Value' },
  spinbutton: { rule: 'unlabeled-input', wcag: '3.3.2 Labels or Instructions' },
  img: { rule: 'image-missing-alt', wcag: '1.1.1 Non-text Content' },
};

// Matches "- button", "- link:", "- textbox [disabled]" (a role with NO quoted accessible name).
const UNNAMED = new RegExp(`^\\s*- (${Object.keys(NAME_REQUIRED).join('|')})(?:\\s+\\[[^\\]]*\\])*\\s*:?\\s*$`);
const HEADING = /^\s*- heading\b.*\[level=(\d)\]/;

export function auditAriaSnapshot(yaml: string): A11yViolation[] {
  const violations: A11yViolation[] = [];
  const lines = yaml.split(/\r?\n/);
  let previousLevel = 0;
  let sawH1 = false;

  lines.forEach((text, i) => {
    const line = i + 1;
    const unnamed = UNNAMED.exec(text);
    const meta = unnamed?.[1] ? NAME_REQUIRED[unnamed[1]] : undefined;
    if (unnamed?.[1] && meta) {
      violations.push({ rule: meta.rule, wcag: meta.wcag, role: unnamed[1], line, snippet: text.trim() });
    }

    const h = HEADING.exec(text);
    if (h?.[1]) {
      const level = Number(h[1]);
      if (level === 1) sawH1 = true;
      if (previousLevel > 0 && level - previousLevel > 1) {
        violations.push({
          rule: 'heading-level-skip',
          wcag: '1.3.1 Info and Relationships',
          role: 'heading',
          line,
          snippet: `${text.trim()} (jumped from h${previousLevel} to h${level})`,
        });
      }
      previousLevel = level;
    }
  });

  if (lines.some((l) => HEADING.test(l)) && !sawH1) {
    violations.push({
      rule: 'missing-h1',
      wcag: '1.3.1 Info and Relationships',
      role: 'heading',
      line: 0,
      snippet: 'No level-1 heading found',
    });
  }
  return violations;
}