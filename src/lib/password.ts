/*
  Password rules for new athlete / club accounts, shared by the strength meter in the browser and the check on the server.
*/
export const PW_RULES = {
  length: (s: string) => s.length >= 8,
  upper: (s: string) => /\p{Lu}/u.test(s),
  digit: (s: string) => /\p{Nd}/u.test(s),
  special: (s: string) => /[^\p{L}\p{N}\s]/u.test(s),
} as const;
export type PwRule = keyof typeof PW_RULES;
export const PW_RULE_KEYS = Object.keys(PW_RULES) as PwRule[];

export const pwMissing = (s: string) => PW_RULE_KEYS.filter((k) => !PW_RULES[k](s));

/** 0 (empty) … 4 (strong). Every rule met is "good"; length and variety above that make it "strong". */
export function pwScore(s: string): 0 | 1 | 2 | 3 | 4 {
  if (!s) return 0;
  const met = PW_RULE_KEYS.length - pwMissing(s).length; // 0..4
  if (met < 2) return 1;
  if (met < 4) return 2;
  const lower = /\p{Ll}/u.test(s);
  return s.length >= 12 && lower ? 4 : 3;
}

/** How full the strength bar is (0…1): every rule met moves it on, and a long password with mixed case fills it. */
export function pwFill(s: string): number {
  if (!s) return 0;
  const met = PW_RULE_KEYS.length - pwMissing(s).length;
  const base = [0.08, 0.24, 0.44, 0.64, 0.84][met];
  return pwScore(s) === 4 ? 1 : Math.min(0.84, base + Math.min(s.length, 12) * 0.004);
}
