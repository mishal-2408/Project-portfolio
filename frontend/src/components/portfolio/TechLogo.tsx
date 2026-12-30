import Image from "next/image";
import {
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { SkillItem } from "@/types/portfolio";
import { cn } from "@/lib/utils";

interface TechLogoIconProps {
  iconSlug?: string;
  fallbackIcon?: SkillItem["fallbackIcon"];
  size?: number;
  className?: string;
}

export function TechLogoIcon({
  iconSlug,
  fallbackIcon = "code",
  size = 16,
  className,
}: TechLogoIconProps) {
  if (iconSlug) {
    return (
      <Image
        src={`/icons/${iconSlug}.svg`}
        alt=""
        width={size}
        height={size}
        unoptimized
        aria-hidden="true"
        className={cn("shrink-0 object-contain opacity-90", className)}
      />
    );
  }

  const iconProps = {
    className: cn("shrink-0 text-sky-accent/85", className),
    style: { width: size, height: size },
    "aria-hidden": true as const,
  };

  switch (fallbackIcon) {
    case "database":
      return <Database {...iconProps} />;
    case "sparkles":
      return <Sparkles {...iconProps} />;
    case "layers":
      return <Layers {...iconProps} />;
    case "wrench":
      return <Wrench {...iconProps} />;
    case "cpu":
      return <Cpu {...iconProps} />;
    case "globe":
      return <Globe {...iconProps} />;
    default:
      return <Code2 {...iconProps} />;
  }
}

interface TechBadgeProps {
  skill: SkillItem;
  size?: "sm" | "md";
}

export function TechBadge({ skill, size = "md" }: TechBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border border-soft-white/10 bg-navy/65 text-silver transition-colors hover:border-sky-accent/35 hover:text-soft-white",
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
      )}
    >
      <TechLogoIcon
        iconSlug={skill.iconSlug}
        fallbackIcon={skill.fallbackIcon}
        size={size === "sm" ? 14 : 16}
      />
      <span>{skill.name}</span>
      {skill.labelNote && (
        <span className="rounded-md border border-amber-highlight/30 bg-amber-highlight/10 px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-amber-highlight uppercase">
          {skill.labelNote}
        </span>
      )}
    </span>
  );
}
