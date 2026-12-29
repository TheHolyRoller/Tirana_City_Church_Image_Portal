import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Image portal",
  description: "Sign in with Google to manage church images stored in Cloudflare R2.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-[#0B0B0B] text-[#F4F4F4]">{children}</body>
    </html>
  );
}
