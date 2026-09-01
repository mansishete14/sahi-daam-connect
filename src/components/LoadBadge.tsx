import type { Load } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

const styles: Record<Load, string> = {
  LOW: "bg-success/12 text-success border-success/25",
  MEDIUM: "bg-warning/18 text-warning-foreground border-warning/35",
  HIGH: "bg-destructive/10 text-destructive border-destructive/25",
};

export function LoadBadge({ load, className }: { load: Load; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold",
        styles[load],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {load}
    </span>
  );
}
