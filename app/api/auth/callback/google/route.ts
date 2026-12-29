import { isAllowedEmail } from "@/lib/access";
import { getAuthGoogleId, getAuthGoogleSecret } from "@/lib/env";
import {
  OAUTH_STATE_COOKIE,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  clearCookieHeader,
  cookieHeader,
  createSessionToken,
  isSecureRequest,
} from "@/lib/session";

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
};

type GoogleProfile = {
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
};

function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") ?? "";
  const parts = header.split(";").map((part) => part.trim());
  for (const part of parts) {
    const [key, ...rest] = part.split("=");
    if (key === name) {
      return rest.join("=");
    }
  }
  return undefined;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const storedState = readCookie(request, OAUTH_STATE_COOKIE);
  const secure = isSecureRequest(request);

  if (!code || !state || !storedState || state !== storedState) {
    return Response.redirect(`${origin}/login?error=auth`, 302);
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: getAuthGoogleId(),
      client_secret: getAuthGoogleSecret(),
      redirect_uri: `${origin}/api/auth/callback/google`,
      grant_type: "authorization_code",
    }),
  });

  const tokens = (await tokenResponse.json()) as GoogleTokenResponse;
  if (!tokenResponse.ok || !tokens.access_token) {
    console.error(JSON.stringify({ message: "google token exchange failed", error: tokens.error }));
    return Response.redirect(`${origin}/login?error=auth`, 302);
  }

  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  const profile = (await profileResponse.json()) as GoogleProfile;

  if (!profileResponse.ok || !profile.email || profile.email_verified === false) {
    console.error(JSON.stringify({ message: "google profile lookup failed" }));
    return Response.redirect(`${origin}/login?error=auth`, 302);
  }

  if (!isAllowedEmail(profile.email)) {
    console.error(JSON.stringify({ message: "google account is not allowed", email: profile.email }));
    return Response.redirect(`${origin}/login?error=unauthorized`, 302);
  }

  const sessionToken = await createSessionToken({
    email: profile.email,
    name: profile.name || profile.email,
    picture: profile.picture,
  });

  const headers = new Headers({ Location: `${origin}/` });
  headers.append("Set-Cookie", cookieHeader(SESSION_COOKIE, sessionToken, SESSION_TTL_SECONDS, secure));
  headers.append("Set-Cookie", clearCookieHeader(OAUTH_STATE_COOKIE, secure));

  return new Response(null, { status: 302, headers });
}
