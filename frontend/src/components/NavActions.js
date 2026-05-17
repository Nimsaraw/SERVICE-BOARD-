"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function NavActions() {
  const { auth, ready, logout } = useAuth();
  if (!ready) return null;

  if (!auth) {
    return (
      <div className="flex gap-3 text-sm">
        <Link href="/" className="hover:underline">Browse</Link>
        <Link href="/login" className="hover:underline">Sign in</Link>
        <Link
          href="/register"
          className="rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700"
        >
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <Link href="/" className="hover:underline">Browse</Link>
      <Link
        href="/jobs/new"
        className="rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700"
      >
        Post a job
      </Link>
      <span className="text-slate-500">{auth.user?.email}</span>
      <button onClick={logout} className="text-slate-500 hover:underline">
        Sign out
      </button>
    </div>
  );
}
