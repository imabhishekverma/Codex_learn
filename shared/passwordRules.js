export const PASSWORD_RULES = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (password) => password.length >= 8
  },
  {
    id: 'lowercase',
    label: 'One lowercase letter',
    test: (password) => /[a-z]/.test(password)
  },
  {
    id: 'uppercase',
    label: 'One uppercase letter',
    test: (password) => /[A-Z]/.test(password)
  },
  {
    id: 'number',
    label: 'One number',
    test: (password) => /\d/.test(password)
  },
  {
    id: 'special',
    label: 'One special character',
    test: (password) => /[^A-Za-z0-9\s]/.test(password)
  },
  {
    id: 'spaces',
    label: 'No spaces',
    test: (password) => !/\s/.test(password)
  }
];

export function getPasswordStatus(password) {
  const checks = PASSWORD_RULES.map((rule) => ({
    id: rule.id,
    label: rule.label,
    valid: rule.test(password)
  }));

  const passed = checks.filter((check) => check.valid).length;
  return {
    checks,
    passed,
    total: checks.length,
    valid: passed === checks.length,
    label: getStrengthLabel(passed, checks.length)
  };
}

function getStrengthLabel(passed, total) {
  if (passed === total) return 'Strong';
  if (passed >= 4) return 'Good';
  if (passed >= 2) return 'Weak';
  return 'Very weak';
}
