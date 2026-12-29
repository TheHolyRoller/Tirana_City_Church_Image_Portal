import { getAuthGoogleId } from "@/lib/env";
import {
  OAUTH_STATE_COOKIE,
  cookieHeader,
  isSecureRequest,
} from "@/lib/session";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const state = crypto.randomUUID();
  const redirectUri = `${origin}/api/auth/callback/google`;
  const authorizeUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizeUrl.searchParams.set("client_id", getAuthGoogleId());
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", "openid email profile");
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("prompt", "select_account");

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorizeUrl.toString(),
      "Set-Cookie": cookieHeader(OAUTH_STATE_COOKIE, state, 600, isSecureRequest(request)),
    },
  });
}
