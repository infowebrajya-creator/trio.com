"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  Building2,
  FileText,
  CreditCard,
  Menu,
} from "lucide-react";

interface MobileBottomBarProps {
  onOpenMenu?: () => void;
}

export function MobileBottomBar({ onOpenMenu }: MobileBottomBarProps) {
  const pathname = usePathname();

  const items = [
    { label: "Overview", href: "/", icon: LayoutDashboard },
    { label: "Leads", href: "/leads", icon: Inbox },
    { label: "Clients", href: "/clients", icon: Building2 },
    { label: "Invoices", href: "/invoices", icon: FileText },
    { label: "Payments", href: "/payments", icon: CreditCard },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#1A1D23]/95 backdrop-blur-md border-t border-[#2C323D] px-2 py-1.5 safe-area-pb"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                isActive
                  ? "text-white font-bold"
                  : "text-[#8C9BAE] hover:text-white"
              }`}
            >
              <div
                className={`p-1 rounded-lg transition-colors ${
                  isActive ? "bg-[#2147FF] text-white shadow-xs" : "text-[#8C9BAE]"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                {item.label}
              </span>
            </Link>
          );
        })}

        {onOpenMenu && (
          <button
            type="button"
            onClick={onOpenMenu}
            className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[#8C9BAE] hover:text-white transition-all"
          >
            <div className="p-1 rounded-lg text-[#8C9BAE]">
              <Menu className="w-4 h-4" />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-medium">
              More
            </span>
          </button>
        )}
      </div>
    </nav>
  );
}
