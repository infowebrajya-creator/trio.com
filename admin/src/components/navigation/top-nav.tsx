"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import {
  LayoutDashboard,
  Inbox,
  Building2,
  FileText,
  CreditCard,
  Clock,
  BarChart3,
  ShieldCheck,
  Settings,
  Search,
  Bell,
  CheckCircle2,
  TrendingUp,
  X,
  Menu,
  LogOut,
  Shield,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Leads", href: "/leads", icon: Inbox },
  { name: "Clients", href: "/clients", icon: Building2 },
  { name: "Invoices", href: "/invoices", icon: FileText },
  { name: "Payments", href: "/payments", icon: CreditCard },
  { name: "Aging", href: "/aging", icon: Clock },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Team", href: "/team", icon: ShieldCheck },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
    } catch {
      router.push("/login");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleFocusSearch = () => {
    const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
    if (searchInput) {
      searchInput.focus();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#1A1D23] border-b border-[#2B313C] text-white shadow-xs select-none">
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-6 shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-hidden"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2147FF] via-[#1A3CD6] to-[#10248A] flex items-center justify-center font-bold text-xs text-white shadow-sm border border-[#2147FF]/40 group-hover:scale-105 transition-transform">
              TT
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight text-white group-hover:text-[#F8F7F3] transition-colors">
                Trust Trio
              </span>
              <span className="hidden sm:inline-block text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#C9A45C]/15 text-[#E0C07E] font-semibold border border-[#C9A45C]/30">
                PRO
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    isActive
                      ? "text-white bg-white/[0.08] font-semibold"
                      : "text-[#9AA2B1] hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? "text-[#C9A45C]" : "text-[#788293]"
                    }`}
                  />
                  <span>{item.name}</span>

                  {/* Active Bottom Indicator Accent */}
                  {isActive && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#C9A45C] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Utilities */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Search */}
          <button
            type="button"
            onClick={handleFocusSearch}
            className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#252A33] border border-[#343B48] text-xs text-[#9AA2B1] hover:text-white hover:border-[#4B5565] transition-all"
          >
            <Search className="w-3 h-3" />
            <span className="text-[11px]">Quick Find</span>
            <kbd className="text-[9px] font-mono px-1 rounded bg-[#181B20] text-[#788293] border border-[#343B48]">
              ⌘K
            </kbd>
          </button>

          {/* Dual Currency Pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#252A33] border border-[#343B48] text-[10px] font-mono">
            <span className="font-bold text-[#6D8BFF]">$ USD</span>
            <span className="text-[#4B5565]">·</span>
            <span className="font-bold text-[#E0C07E]">₹ INR</span>
          </div>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={`relative p-2 rounded-lg text-[#9AA2B1] hover:text-white hover:bg-white/[0.05] transition-colors ${
                isNotificationsOpen ? "bg-white/[0.08] text-white" : ""
              }`}
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#2147FF] ring-2 ring-[#1A1D23]" />
            </button>

            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white border border-[#E8E5DD] shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-[#20242C]">
                <div className="px-4 py-2.5 bg-[#20242C] text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />
                    <span className="text-xs font-bold">Activity Feed</span>
                  </div>
                  <button
                    onClick={() => setIsNotificationsOpen(false)}
                    className="text-white/60 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-[#E8E5DD] text-xs max-h-72 overflow-y-auto">
                  <div className="p-3 hover:bg-[#F8F7F3] transition-colors space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#20242C] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Wire Settled
                      </span>
                      <span className="text-[10px] text-[#697386] font-mono">1h ago</span>
                    </div>
                    <p className="text-[11px] text-[#697386]">
                      Apex Global allocated $12,500.00 to INV-USD-2026-001.
                    </p>
                  </div>

                  <div className="p-3 hover:bg-[#F8F7F3] transition-colors space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#20242C] flex items-center gap-1.5">
                        <TrendingUp className="w-3 h-3 text-[#2147FF]" />
                        New Lead
                      </span>
                      <span className="text-[10px] text-[#697386] font-mono">3h ago</span>
                    </div>
                    <p className="text-[11px] text-[#697386]">
                      Vikram Singhal submitted an enquiry for Estate Planning.
                    </p>
                  </div>

                  <div className="p-3 hover:bg-[#F8F7F3] transition-colors space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#20242C] flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-[#C9A45C]" />
                        Invoice Dispatched
                      </span>
                      <span className="text-[10px] text-[#697386] font-mono">1d ago</span>
                    </div>
                    <p className="text-[11px] text-[#697386]">
                      INV-INR-2026-002 sent to Singhania Family Trust for ₹4,42,500.
                    </p>
                  </div>
                </div>

                <div className="p-2 bg-[#F8F7F3] border-t border-[#E8E5DD] text-center">
                  <span className="text-[10px] text-[#697386] font-mono">
                    Statutory Ledger Active
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="h-4 w-px bg-[#343B48] mx-0.5 hidden sm:block" />

          {/* User Profile Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-white/[0.05] transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-[#2C323D] text-[#C9A45C] flex items-center justify-center font-bold text-xs border border-[#C9A45C]/40">
                RM
              </div>
              <span className="text-xs font-semibold text-white hidden md:inline">
                Rajiv Malhotra
              </span>
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-[#E8E5DD] shadow-2xl p-1 z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-[#20242C]">
                <div className="px-3 py-2 border-b border-[#E8E5DD] mb-1">
                  <p className="text-xs font-bold text-[#20242C]">Rajiv Malhotra</p>
                  <p className="text-[11px] text-[#697386] truncate">
                    rajiv.malhotra@trusttrio.com
                  </p>
                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#2147FF] font-bold bg-[#2147FF]/10 px-1.5 py-0.2 rounded">
                    <Shield className="w-2.5 h-2.5" />
                    <span>Super Admin</span>
                  </div>
                </div>

                <Link
                  href="/settings"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#20242C] hover:bg-[#F8F7F3] rounded-lg transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-[#697386]" />
                  <span>Firm Settings</span>
                </Link>

                <Link
                  href="/team"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#20242C] hover:bg-[#F8F7F3] rounded-lg transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#697386]" />
                  <span>Team & Roles</span>
                </Link>

                <div className="my-1 border-t border-[#E8E5DD]" />

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 rounded-lg text-[#9AA2B1] hover:text-white hover:bg-white/[0.05] lg:hidden"
            aria-label="Toggle navigation"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5 text-white" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown Sheet */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#181B20] border-b border-[#2B313C] px-4 py-3 space-y-3 animate-in slide-in-from-top-2 duration-150">
          {/* Mobile User Profile Summary */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#222731] border border-[#2F3643]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#2C323D] text-[#C9A45C] flex items-center justify-center font-bold text-xs border border-[#C9A45C]/40">
                RM
              </div>
              <div>
                <p className="text-xs font-bold text-white">Rajiv Malhotra</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] text-[#2147FF] font-bold bg-[#2147FF]/15 px-1.5 py-0.2 rounded border border-[#2147FF]/30">
                    Super Admin
                  </span>
                  <span className="text-[10px] text-[#8C9BAE] font-mono">
                    AMFI ARN-278052
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#1A1D23] border border-[#2F3643] text-[10px] font-mono">
              <span className="font-bold text-[#6D8BFF]">$ USD</span>
              <span className="text-[#4B5565]">·</span>
              <span className="font-bold text-[#E0C07E]">₹ INR</span>
            </div>
          </div>

          {/* Navigation Links Grid */}
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-[#2147FF] text-white font-semibold shadow-xs"
                      : "text-[#D5D1C7] hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Mobile Footer with Sign Out */}
          <div className="pt-2 border-t border-[#2B313C] flex items-center justify-between">
            <span className="text-[10px] text-[#697386] font-mono">
              Trust Trio & Associates LLP
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
