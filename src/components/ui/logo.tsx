import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

/** Circled-7 logo — matches 7og.co identity */
function CircledSeven({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer ring */}
      <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2.2" fill="none" />
      {/* The "7" */}
      <text
        x="20"
        y="27"
        textAnchor="middle"
        fontSize="18"
        fontWeight="700"
        fill="currentColor"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        7
      </text>
    </svg>
  );
}

export function SevenOceansLogo({
  variant = "dark",
  size = "md",
  showTagline = false,
  className,
}: LogoProps) {
  const iconSizes = { sm: "w-7 h-7", md: "w-9 h-9", lg: "w-12 h-12" };
  const titleSizes = { sm: "text-sm", md: "text-sm", lg: "text-base" };
  const subSizes   = { sm: "text-[9px]", md: "text-[10px]", lg: "text-xs" };

  const isLight = variant === "light";

  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      {/* Circled-7 icon */}
      <CircledSeven
        className={cn(
          iconSizes[size],
          isLight ? "text-white" : "text-brand-900"
        )}
      />

      {/* Wordmark */}
      <div className="leading-tight">
        <div className="flex items-baseline gap-0.5">
          <span
            className={cn(
              "font-light tracking-tight",
              titleSizes[size],
              isLight ? "text-white" : "text-brand-900"
            )}
          >
            oceans
          </span>
        </div>
        <p
          className={cn(
            "font-semibold tracking-[0.15em] uppercase",
            subSizes[size],
            isLight ? "text-white/70" : "text-brand-700"
          )}
        >
          GROUP
        </p>
        {showTagline && (
          <p
            className={cn(
              "mt-0.5",
              subSizes[size],
              isLight ? "text-white/45" : "text-gray-400"
            )}
          >
            B2B Portal
          </p>
        )}
      </div>
    </div>
  );
}
