const ALLOWED_EMAILS = new Set([
  "danielwakeley7@gmail.com",
  "tiranacitychurch@gmail.com",
]);

export function isAllowedEmail(email: string) {
  return ALLOWED_EMAILS.has(email.trim().toLowerCase());
}
