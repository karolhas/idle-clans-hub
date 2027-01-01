const USERNAME_KEY = "idleclans_calculator_username";
const USERNAME_MAX_AGE = 5 * 60 * 1000;

/** The name last used in a calculator, so that the other ones show it too. */
export function readTypedUsername(): string | null {
  try {
    const saved = JSON.parse(localStorage.getItem(USERNAME_KEY) ?? "null");
    if (
      typeof saved?.value === "string" &&
      Date.now() - saved.timestamp < USERNAME_MAX_AGE
    ) {
      return saved.value;
    }
  } catch {
    // broken data is removed below
  }
  forgetTypedUsername();
  return null;
}

export const saveTypedUsername = (username: string) =>
  localStorage.setItem(
    USERNAME_KEY,
    JSON.stringify({ value: username, timestamp: Date.now() })
  );

export function forgetTypedUsername() {
  try {
    localStorage.removeItem(USERNAME_KEY);
  } catch {
    // storage is blocked, so nothing was saved
  }
}
