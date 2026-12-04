"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-2xl mx-auto py-10">
      <div className="card p-6 sm:p-8 border-2 border-amber/50">
        <AlertTriangle className="h-12 w-12 text-amber mb-4" aria-hidden="true" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text">Something didn’t load properly</h1>
        <p className="mt-3 text-lg text-muted">
          Your saved projects and lesson progress are stored safely in this browser. Try reloading this view first.
        </p>
        {error?.message && (
          <p className="mt-4 rounded-xl bg-elevated p-3 text-sm font-mono text-muted break-words">
            {error.message}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn btn-primary btn-xl">
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            Try again
          </button>
          <Link href="/" className="btn btn-secondary btn-xl">
            <Home className="h-5 w-5" aria-hidden="true" />
            Go to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
