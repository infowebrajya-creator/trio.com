"use client";

import { TopNav } from "@/components/navigation/top-nav";
import { MobileBottomBar } from "@/components/navigation/mobile-bottom-bar";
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

        {/* Main Full-Width Content Container with mobile bottom bar offset */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 pb-24 lg:pb-8">
          <div className="max-w-[1536px] mx-auto space-y-6">
            {children}
          </div>
        </main>

        {/* Mobile Quick Thumb Navigation Bar */}
        <MobileBottomBar />
      </div>
    </AppProvider>
  );
}

