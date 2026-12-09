"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { CONFIG } from "@/lib/config";

interface AuthGuardOptions {
  requireAuth?: boolean;
}

export function useAuthGuard({ requireAuth = true }: AuthGuardOptions = {}) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let active = true;
    const userIsAuth = isAuthenticated();

    if (requireAuth && !userIsAuth) {
      router.replace(CONFIG.ROUTES.LOGIN);
      if (active) setIsChecking(false);
    } else if (!requireAuth && userIsAuth) {
      router.replace(CONFIG.ROUTES.DASHBOARD);
      if (active) setIsChecking(false);
    } else {
      if (active) setIsChecking(false);
    }

    return () => {
      active = false;
    };
  }, [requireAuth, router]);

  return { isChecking };
}