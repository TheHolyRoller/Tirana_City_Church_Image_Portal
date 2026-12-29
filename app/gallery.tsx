"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ACCEPTED_IMAGE_ACCEPT, ACCEPTED_IMAGE_FORMATS } from "@/lib/images";

type GalleryImage = {
  key: string;
  size: number;
  uploaded: string;
  contentType: string;
  expiresAt: string | null;
  url: string;
};

export function Gallery({
  images,
  email,
}: {
  images: GalleryImage[];
  email: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function upload(formData: FormData) {
    setPending(true);
    setError(null);
    setCopied(false);
    const response = await fetch("/api/images", {
      method: "POST",
      body: formData,
    });
    const payload = (await response.json()) as { error?: string; url?: string };
    setPending(false);
    if (!response.ok || !payload.url) {
      setError(payload.error ?? "Upload failed.");
      return;
    }
    setUploadedUrl(payload.url);
    router.refresh();
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setError("Could not copy the URL. Select it and copy it manually.");
    }
  }

  async function remove(key: string) {
    setPending(true);
    setError(null);
    const response = await fetch(`/api/images/${key}`, { method: "DELETE" });
    setPending(false);
    if (!response.ok) {
      setError("Could not delete that image.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#A1A1A1]">Signed in as {email}</p>
        <form action="/api/auth/sign-out" method="post">
          <button
            type="submit"
            className="rounded-full border border-[#2C2C2C] bg-[#161616] px-4 py-2 text-sm font-medium text-[#F4F4F4]"
          >
            Sign out
          </button>
        </form>
      </div>

      <form className="rounded-3xl border border-[#2C2C2C] bg-[#161616] p-6" action={upload}>
        <label className="block text-sm font-medium" htmlFor="file">
          Upload an image
        </label>
        <p className="mt-2 text-sm leading-6 text-[#A1A1A1]">
          Accepted formats: {ACCEPTED_IMAGE_FORMATS.join(", ")}. Maximum size: 8 MB.
        </p>
        <input
          id="file"
          name="file"
          type="file"
          accept={ACCEPTED_IMAGE_ACCEPT}
          required
          className="mt-3 block w-full text-sm text-[#F4F4F4] file:mr-3 file:rounded-full file:border-0 file:bg-[#F4F4F4] file:px-4 file:py-2 file:text-sm file:font-medium file:text-[#0B0B0B]"
        />
        <label className="mt-5 block text-sm font-medium" htmlFor="expiresAt">
          Expiry date and time (optional)
        </label>
        <p className="mt-2 text-sm leading-6 text-[#A1A1A1]">
          Leave this blank and the image will be reused. If you set a date, the image URL stops working after that time.
        </p>
        <input
          id="expiresAt"
          name="expiresAt"
          type="datetime-local"
          className="mt-3 block w-full rounded-xl border border-[#2C2C2C] bg-[#0B0B0B] px-3 py-2 text-sm text-[#F4F4F4] [color-scheme:dark]"
        />
        <button
          type="submit"
          disabled={pending}
          className="mt-4 rounded-full bg-[#F4F4F4] px-5 py-2.5 text-sm font-medium text-[#0B0B0B] disabled:opacity-60"
        >
          {pending ? "Working..." : "Upload to R2"}
        </button>
        {error ? <p className="mt-3 text-sm text-[#FCA5A5]">{error}</p> : null}
        {uploadedUrl ? (
          <div className="mt-4 rounded-2xl bg-[#0B0B0B] p-4">
            <p className="text-sm font-medium">Image URL</p>
            <a href={uploadedUrl} className="mt-2 block break-all text-sm text-[#93C5FD]">
              {uploadedUrl}
            </a>
            <button
              type="button"
              onClick={() => copyUrl(uploadedUrl)}
              className="mt-3 rounded-full border border-[#2C2C2C] bg-[#161616] px-4 py-2 text-sm font-medium text-[#F4F4F4]"
            >
              {copied ? "Copied" : "Copy URL"}
            </button>
          </div>
        ) : null}
      </form>

      {images.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-[#2C2C2C] bg-[#161616] px-6 py-12 text-center text-[#A1A1A1]">
          No images yet. Upload the first one to the church R2 bucket.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => (
            <li key={image.key} className="overflow-hidden rounded-3xl border border-[#2C2C2C] bg-[#161616]">
              <img src={image.url} alt="" className="h-56 w-full object-cover" />
              <div className="flex flex-col gap-2 px-4 py-3">
                <p className="truncate text-xs text-[#A1A1A1]">{image.key.replace("uploads/", "")}</p>
                <a href={image.url} className="truncate text-xs text-[#93C5FD]">
                  {image.url}
                </a>
                <p className="text-xs text-[#A1A1A1]">
                  {image.expiresAt
                    ? `Expires ${new Date(image.expiresAt).toLocaleString()}`
                    : "No expiry date. Image will be reused."}
                </p>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => remove(image.key)}
                  className="self-start text-xs font-medium text-[#FCA5A5]"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
