import Link from "next/link";
import { ArrowLeft, BookOpenCheck, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto py-10">
      <div className="card p-6 sm:p-10 text-center">
        <p className="text-5xl font-extrabold text-accent">404</p>
        <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-text">We can’t find that page</h1>
        <p className="mt-3 text-lg text-muted">
          The link may be old or mistyped. Nothing has been lost — use one of the buttons below to carry on.
        </p>
        <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
          <Link href="/" className="btn btn-primary btn-xl">
            <Home className="h-5 w-5" aria-hidden="true" />
            Go to Home
          </Link>
          <Link href="/learn" className="btn btn-secondary btn-xl">
            <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            Beginner Course
          </Link>
        </div>
        <Link href="/projects" className="mt-5 inline-flex items-center gap-2 font-bold text-accent hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Open My Projects
        </Link>
      </div>
    </div>
  );
}
