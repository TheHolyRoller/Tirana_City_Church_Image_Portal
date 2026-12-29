function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}

export function getAuthGoogleId() {
  return requiredEnv("AUTH_GOOGLE_ID");
}

export function getAuthGoogleSecret() {
  return requiredEnv("AUTH_GOOGLE_SECRET");
}

export function getAuthSecret() {
  return requiredEnv("AUTH_SECRET");
}

export { getImagesBucket } from "@/lib/r2";
