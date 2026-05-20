/** Same rules as frontend signup UX */
function hasUppercase(pw) {
  return /[A-Z]/.test(pw);
}

function hasNumber(pw) {
  return /\d/.test(pw);
}

/** Non-letter, non-digit; disallow whitespace-only gimmicks via separate length */
function hasSpecialSymbol(pw) {
  return /[^A-Za-z0-9\s]/.test(pw);
}

/**
 * @returns {{ ok: true } | { ok: false, message: string }}
 */
function validateSignupPassword(pw) {
  if (!pw || typeof pw !== "string") {
    return { ok: false, message: "Password is required" };
  }
  if (pw.length < 6) {
    return { ok: false, message: "Password must be at least 6 characters" };
  }
  if (!hasUppercase(pw)) {
    return { ok: false, message: "Password must include an uppercase letter" };
  }
  if (!hasNumber(pw)) {
    return { ok: false, message: "Password must include a number" };
  }
  if (!hasSpecialSymbol(pw)) {
    return { ok: false, message: "Password must include a special symbol" };
  }
  return { ok: true };
}

module.exports = {
  validateSignupPassword,
};
