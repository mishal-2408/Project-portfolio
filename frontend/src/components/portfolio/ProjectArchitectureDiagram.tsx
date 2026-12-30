import { ArrowDown, ArrowRight } from "lucide-react";
import type { ProjectArchitectureNode } from "@/types/portfolio";

interface ProjectArchitectureDiagramProps {
  nodes: ProjectArchitectureNode[];
}

export function ProjectArchitectureDiagram({
  nodes,
}: ProjectArchitectureDiagramProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-silver/75">
        High-level component flow derived from the confirmed prototype stack.
      </p>
      <ol className="grid gap-3 md:grid-cols-4 md:items-stretch">
        {nodes.map((node, index) => (
          <li key={node.layer} className="relative flex flex-col md:flex-row md:items-center">
            <div className="flex h-full w-full flex-col rounded-xl border border-soft-white/12 bg-navy/70 p-4">
              <span className="font-mono text-[10px] tracking-wider text-sky-accent uppercase">
                0{index + 1} &middot; {node.layer}
              </span>
              <span className="mt-1.5 text-sm font-medium text-soft-white">
                {node.label}
              </span>
              <span className="mt-1.5 text-xs leading-relaxed text-silver/80">
                {node.detail}
              </span>
            </div>

            {index < nodes.length - 1 && (
              <div className="flex shrink-0 items-center justify-center py-1 text-sky-accent/55 md:px-1.5 md:py-0">
                <ArrowDown className="h-4 w-4 md:hidden" aria-hidden="true" />
                <ArrowRight className="hidden h-4 w-4 md:block" aria-hidden="true" />
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
