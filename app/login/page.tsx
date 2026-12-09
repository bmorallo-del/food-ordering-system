"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { setTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface TokenPayload {
  accessToken?: string;
  access_token?: string;
  refreshToken?: string;
  refresh_token?: string;
}

interface LoginResponse extends TokenPayload {
  data?: TokenPayload;
}

export default function LoginPage() {
  const router = useRouter();

  const { isChecking } = useAuthGuard({
    requireAuth: false,
  });

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isChecking) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await apiClient<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const accessToken =
        data.accessToken ??
        data.access_token ??
        data.data?.accessToken ??
        data.data?.access_token;

      const refreshToken =
        data.refreshToken ??
        data.refresh_token ??
        data.data?.refreshToken ??
        data.data?.refresh_token;

      if (!accessToken) {
        throw new Error("Login succeeded, but no access token was returned.");
      }

      setTokens(accessToken, refreshToken);
      router.replace(CONFIG.ROUTES.DASHBOARD);
    } catch (err: any) {
      setError(err?.message || "Unable to sign in.");
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#EBF1ED] px-4 py-10 text-[#14291F] antialiased">
      {/* Soft Botanical Background Accents */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#245942]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-[#143628]/15 blur-3xl" />

      {/* Login Card */}
      <Card className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[#B2CFC0] bg-[#F7FAF8] shadow-xl">
        {/* Top Green Accent Strip */}
        <div className="h-2.5 w-full bg-[#143628]" />

        <CardHeader className="space-y-4 px-8 pt-8 text-center">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-[#A5C5B5] bg-[#E6F1EB] px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#194230]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1E4D39]" />
            Food Supply Chain &amp; Ordering
          </div>

          {/* FS Emblem */}
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#498467] bg-[#143628] text-2xl font-bold tracking-wide text-[#CBE8D9] shadow-md">
            FS
          </div>

          <div className="space-y-1.5">
            <CardTitle className="text-2xl font-bold tracking-tight text-[#12291E]">
              Welcome Back
            </CardTitle>

            <CardDescription className="text-sm text-[#4A6F5D]">
              Sign in to access your operations workspace.
            </CardDescription>
          </div>
        </CardHeader>

        <form onSubmit={handleLogin}>
          <CardContent className="space-y-5 px-8 pt-5">
            {/* Error Message */}
            {error && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800">
                {error}
              </div>
            )}

            {/* Username */}
            <div className="space-y-2">
              <Label
                htmlFor="username"
                className="font-semibold text-[#183A2B]"
              >
                Username
              </Label>

              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-12 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] px-4 text-[#14291F] placeholder:text-[#688B7A] focus-visible:border-[#245942] focus-visible:ring-2 focus-visible:ring-[#245942]/30"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="font-semibold text-[#183A2B]"
              >
                Password
              </Label>

              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] px-4 text-[#14291F] placeholder:text-[#688B7A] focus-visible:border-[#245942] focus-visible:ring-2 focus-visible:ring-[#245942]/30"
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-5 px-8 pb-8 pt-5">
            {/* Login Button */}
            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-lg border border-[#2C664C] bg-[#143628] text-base font-semibold text-[#F1F7F4] shadow-sm transition-all hover:bg-[#1E4D39] hover:text-white disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>

            {/* Register Link */}
            <p className="text-center text-sm text-[#4A6F5D]">
              Don&apos;t have an account?{" "}
              <Link
                href={CONFIG.ROUTES.REGISTER}
                className="font-semibold text-[#184632] underline-offset-4 hover:text-[#0F2C1F] hover:underline"
              >
                Create Account
              </Link>
            </p>

            <div className="w-full border-t border-[#DCE9E2] pt-4 text-center">
              <p className="text-xs text-[#5A7E6D]">
                © 2026 Food Supply Chain &amp; Ordering System. All rights reserved.
              </p>
            </div>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}