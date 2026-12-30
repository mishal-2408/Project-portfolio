import { DatabaseZap } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface ApiUnavailableProps {
  message?: string;
}

export function ApiUnavailable({ message }: ApiUnavailableProps) {
  return (
    <Card accent="amber" className="space-y-2.5">
      <div className="flex items-center gap-2 text-sm font-semibold text-amber-highlight">
        <DatabaseZap className="h-4 w-4 shrink-0" aria-hidden="true" />
        Portfolio data temporarily unavailable
      </div>
      <p className="text-sm leading-relaxed text-silver">
        {message ??
          "Ensure the Express API (port 4000) and local MongoDB Community Server are running, and that you have run `npm run seed`."}
      </p>
    </Card>
  );
}
