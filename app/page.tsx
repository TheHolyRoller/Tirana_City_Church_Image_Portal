import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { Gallery } from "@/app/gallery";
import { getImagesBucket } from "@/lib/env";
import { imageUrl, isExpired } from "@/lib/images";
import { getSession } from "@/lib/session";

export default async function HomePage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "localhost:3000";
  const protocol = headerStore.get("x-forwarded-proto") ?? "http";
  const origin = `${protocol}://${host}`;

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

  return (
    <main className="min-h-screen bg-[#0B0B0B] px-6 py-10 text-[#F4F4F4]">
      <section className="mx-auto flex max-w-6xl flex-col gap-8">
        <div>
          <h1 className="text-4xl font-semibold">Image portal</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[#A1A1A1]">
            Upload a JPEG, PNG, WebP, or GIF image to Cloudflare R2 and copy the URL immediately.
            The expiry date is optional. Leave it blank and the image will be reused. If you set a date, the image expires at midnight.
          </p>
        </div>
        <Gallery images={images} email={session.email} />
      </section>
    </main>
  );
}
