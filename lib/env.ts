import { env } from "cloudflare:workers";

export function getAuthGoogleId() {
  return env.AUTH_GOOGLE_ID;
}

export function getAuthGoogleSecret() {
  return env.AUTH_GOOGLE_SECRET;
}

export function getAuthSecret() {
  return env.AUTH_SECRET;
}

export function getImagesBucket() {
  return env.IMAGES_BUCKET;
}
