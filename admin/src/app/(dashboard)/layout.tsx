"use client";

import { TopNav } from "@/components/navigation/top-nav";
import { AppProvider } from "@/lib/store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-[#F8F7F3]">
        {/* Minimal Top Navigation Bar */}
        <TopNav />

        {/* Main Full-Width Content Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1536px] mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </AppProvider>
  );
}

