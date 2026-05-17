"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

// Wrap pages that require authentication.
export default function RequireAuth({ children }) {
  const { auth, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !auth) router.replace("/login");
  }, [ready, auth, router]);

  if (!ready || !auth) {
    return <p className="text-slate-500">Checking session...</p>;
  }
  return children;
}
