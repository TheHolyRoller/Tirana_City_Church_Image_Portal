import { getImagesBucket } from "@/lib/env";
import {
  imageKey,
  imageUrl,
  isAllowedImage,
  isExpired,
  parseExpiry,
} from "@/lib/images";
import { getSession } from "@/lib/session";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const origin = new URL(request.url).origin;
  const listed = await getImagesBucket().list({
    prefix: "uploads/",
    limit: 200,
    include: ["httpMetadata", "customMetadata"],
  });
  const images = listed.objects
    .filter((object) => object.httpMetadata?.contentType?.startsWith("image/"))
    .filter((object) => !isExpired(object.customMetadata?.expiresAt))
    .map((object) => ({
      key: object.key,
      size: object.size,
      uploaded: object.uploaded.toISOString(),
      contentType: object.httpMetadata?.contentType ?? "application/octet-stream",
      expiresAt: object.customMetadata?.expiresAt ?? null,
      url: imageUrl(origin, object.key),
    }));

  return Response.json({ images });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File) || !isAllowedImage(file)) {
    return Response.json(
      { error: "Upload a JPEG, PNG, WebP, or GIF image up to 8 MB." },
      { status: 400 },
    );
  }

  const expiry = parseExpiry(formData.get("expiresAt"));
  if (expiry === "invalid") {
    return Response.json({ error: "Enter a valid expiry date and time." }, { status: 400 });
  }
  if (expiry === "past") {
    return Response.json({ error: "The expiry date must be in the future." }, { status: 400 });
  }

  const key = imageKey(file.name);
  const customMetadata: Record<string, string> = { uploadedBy: session.email };
  if (expiry) {
    customMetadata.expiresAt = expiry;
  }

  await getImagesBucket().put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
    customMetadata,
  });

  const origin = new URL(request.url).origin;
  const url = imageUrl(origin, key);
  console.log(JSON.stringify({ message: "image uploaded", key, email: session.email, expiresAt: expiry }));
  return Response.json({ key, url, expiresAt: expiry }, { status: 201 });
}
