import { getImagesBucket } from "@/lib/env";
import { isExpired, isSafeImageKey } from "@/lib/images";
import { getSession } from "@/lib/session";

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> },
) {
  const { key: parts } = await context.params;
  const key = parts.join("/");
  if (!isSafeImageKey(key)) {
    return new Response("Not found", { status: 404 });
  }

  const object = await getImagesBucket().get(key);
  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  if (isExpired(object.customMetadata?.expiresAt)) {
    await getImagesBucket().delete(key);
    return new Response("This image has expired", { status: 410 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=60");
  return new Response(object.body, { headers });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ key: string[] }> },
) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { key: parts } = await context.params;
  const key = parts.join("/");
  if (!isSafeImageKey(key)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  await getImagesBucket().delete(key);
  console.log(JSON.stringify({ message: "image deleted", key, email: session.email }));
  return Response.json({ ok: true });
}
