/** Matches any non-letter, non-digit (excludes whitespace as "symbol") — consistent with signup hint copy */
export const HAS_SPECIAL_REGEX = /[^A-Za-z0-9\s]/;

export function analyzePassword(password) {
  const checks = {
    minLength: password.length >= 6,
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: HAS_SPECIAL_REGEX.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const meetsAll = Object.values(checks).every(Boolean);

  let tier = null;
  let label = "";
  if (!password.length) {
    tier = "empty";
  } else if (score <= 1) {
    tier = "weak";
    label = "Weak";
  } else if (score === 2) {
    tier = "fair";
    label = "Fair";
  } else if (score === 3) {
    tier = "good";
    label = "Good";
  } else {
    tier = meetsAll ? "strong" : "good";
    label = meetsAll ? "Strong" : "Good";
  }

  return { checks, score, tier, label, meetsAll };
}

function randomPick(str) {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return str[bytes[0] % str.length];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Guaranteed: length ≥ minLen, lowercase, uppercase, digit, symbol (no spaces).
 */
export function generateStrongPassword(minLen = 14) {
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const digits = "23456789";
  const symbols = "!@#$%&*-_=+.";
  const all = lower + upper + digits + symbols;

  const required = [
    randomPick(lower),
    randomPick(upper),
    randomPick(digits),
    randomPick(symbols),
  ];
  const target = Math.max(minLen, 12);
  const rest = [];
  while (required.length + rest.length < target) {
    rest.push(randomPick(all));
  }
  return shuffle([...required, ...rest]).join("");
}
