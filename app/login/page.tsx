import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (session) {
    redirect("/");
  }

  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B0B0B] px-6 py-12 text-[#F4F4F4]">
      <section className="flex w-full max-w-sm flex-col items-center text-center">
        <h1 className="text-3xl font-semibold">Image portal</h1>
        {params.error === "auth" ? (
          <p className="mt-4 rounded-xl bg-[#2A1212] px-4 py-3 text-sm text-[#FCA5A5]">
            Google sign-in did not complete. Try again.
          </p>
        ) : null}
        {params.error === "unauthorized" ? (
          <p className="mt-4 rounded-xl bg-[#2A1212] px-4 py-3 text-sm text-[#FCA5A5]">
            That Google account is not authorized for this portal.
          </p>
        ) : null}
        <a
          href="/api/auth/google"
          className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-[#F4F4F4] px-5 py-3 text-sm font-medium text-[#0B0B0B]"
        >
          Continue with Google
        </a>
      </section>
    </main>
  );
}
