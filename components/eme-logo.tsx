import { cn } from "@/lib/utils"

export function EmeLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline font-sans font-extrabold tracking-tight", className)}>
      <span className="text-foreground">EME</span>
      <span className="ml-1 text-[0.6em] font-semibold uppercase tracking-[0.35em] text-primary">
        Fix
      </span>
    </span>
  )
}
