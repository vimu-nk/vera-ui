export const passwordInputWords = {
  capsLock: "Caps Lock is on.",
  show: "Show Password",
  hide: "Hide Password",

  // How hard a new password is to guess.
  weak: "Weak",
  fair: "Fair",
  good: "Good",
  strong: "Strong",
  /** Read out after a pause in typing. */
  strength: (strength: string) => `Password strength: ${strength}.`,

  // The ready-made rules.
  requirements: "Password Requirements",
  minLength: (characters: number) => `At least ${characters} characters`,
  upperAndLower: "Upper and lower case letters",
  number: "At least one number",
  symbol: "At least one symbol, such as ! or #",
  /** Read out after a rule. */
  met: ", done",
  notMet: ", not yet",
  /** Under the field when a rule is not met. Gets the words of that rule. */
  needs: (rule: string) => `Your password needs: ${rule.charAt(0).toLowerCase()}${rule.slice(1)}.`,
};
