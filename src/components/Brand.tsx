import { Wheat } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-soft",
        className,
      )}
    >
      <Wheat className="size-5" />
    </div>
  );
}

export function Brand({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <BrandMark className={size === "lg" ? "size-14 rounded-3xl" : undefined} />
      <div className="min-w-0">
        <p
          className={cn(
            "truncate font-display font-extrabold tracking-tight text-foreground",
            size === "sm" && "text-base",
            size === "md" && "text-lg",
            size === "lg" && "text-3xl",
          )}
        >
          SAHI DAAM
        </p>
        <p
          className={cn(
            "truncate text-muted-foreground",
            size === "lg" ? "text-sm" : "text-[11px]",
          )}
        >
          Har Fasal, Sahi Daam
        </p>
      </div>
    </div>
  );
}
