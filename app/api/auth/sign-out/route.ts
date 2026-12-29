import { SESSION_COOKIE, clearCookieHeader, isSecureRequest } from "@/lib/session";

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  return new Response(null, {
    status: 303,
    headers: {
      Location: `${origin}/login`,
      "Set-Cookie": clearCookieHeader(SESSION_COOKIE, isSecureRequest(request)),
    },
  });
}
