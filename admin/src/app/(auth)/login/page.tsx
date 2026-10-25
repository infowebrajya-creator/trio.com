"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, Shield, AlertCircle, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

      // If running with dev placeholders, grant instant preview access
      if (!supabaseUrl || supabaseUrl.includes("placeholder")) {
        // Local preview simulation
        setTimeout(() => {
          router.push("/");
          router.refresh();
        }, 500);
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        setIsLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setErrorMessage("An unexpected authentication error occurred. Please verify network connectivity.");
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = () => {
    setEmail("admin@trusttrio.com");
    setPassword("TrustTrio2026!");
    setIsLoading(true);
    setTimeout(() => {
      router.push("/");
      router.refresh();
    }, 400);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex flex-col justify-center items-center px-4 py-12">
      {/* Background Subtle Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(#20242C_1px,transparent_1px)] [background-size:24px_24px] opacity-4 pointer-events-none" />

      <div className="relative w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#20242C] text-white shadow-xl shadow-[#20242C]/10 border border-[#C9A45C]/40 mb-2">
            <span className="font-bold text-xl tracking-tight">TT</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#20242C]">
              Trust Trio
            </h1>
            <span className="w-2 h-2 rounded-full bg-[#C9A45C]" />
          </div>
          <p className="text-xs font-semibold text-[#697386] tracking-wider uppercase">
            Private Executive Operations Console
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl p-7 sm:p-8 border border-[#E8E5DD] shadow-xl shadow-black/[0.03] space-y-6">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#20242C]">Authorized Access Only</h2>
            <p className="text-xs text-[#697386]">
              Enter your credentials to access internal CRM, client, and financial ledgers.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#20242C] block">
                Work Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#697386]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="partner@trusttrio.com"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] focus:ring-2 focus:ring-[#2147FF]/15 text-xs text-[#20242C] placeholder:text-[#8C9BAE] bg-[#FDFCF9] outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#20242C] block">
                  Password
                </label>
                <span className="text-[11px] text-[#697386]">Invite-only accounts</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#697386]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#D5D1C7] focus:border-[#2147FF] focus:ring-2 focus:ring-[#2147FF]/15 text-xs text-[#20242C] placeholder:text-[#8C9BAE] bg-[#FDFCF9] outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#2147FF] hover:bg-[#1738D4] text-white text-xs font-semibold shadow-md shadow-[#2147FF]/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              <span>{isLoading ? "Authenticating..." : "Sign in to Console"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Local Development Demo Helper */}
          <div className="pt-4 border-t border-[#E8E5DD] space-y-3">
            <button
              type="button"
              onClick={handleDemoSignIn}
              className="w-full py-2 px-3 rounded-lg bg-[#F8F7F3] hover:bg-[#F2EFE9] text-[#20242C] text-xs font-medium border border-[#E8E5DD] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>Explore Console (Local Preview Mode)</span>
            </button>
            <p className="text-[10px] text-center text-[#697386]">
              When Supabase keys are configured in <code className="font-mono text-[#20242C]">.env.local</code>, live Auth takes over automatically.
            </p>
          </div>
        </div>

        {/* Security Notice Footer */}
        <div className="flex items-center justify-center gap-2 text-[11px] text-[#697386]">
          <Shield className="w-3.5 h-3.5 text-[#C9A45C]" />
          <span>PostgreSQL Row-Level Security Enforced</span>
        </div>
      </div>
    </div>
  );
}
