import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <PageShell>
      <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
        <p className="font-mono text-xs tracking-wider text-sky-accent uppercase">
          404 &middot; Not Found
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-soft-white">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-silver">
          The route you requested does not exist in this portfolio.
        </p>
        <Link href="/" className={buttonClasses({ variant: "primary", className: "mt-6" })}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    </PageShell>
  );
}
