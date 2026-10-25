import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trust Trio & Associates — Executive Operations Console",
  description: "Private administrative, multi-currency financial ledger, and wealth advisory workspace for Trust Trio & Associates.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F8F7F3] text-[#20242C] selection:bg-[#2147FF]/15 selection:text-[#2147FF]">
        {children}
      </body>
    </html>
  );
}
