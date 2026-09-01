import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, Info, PackageSearch } from "lucide-react";
import { useState } from "react";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { STORE_CATEGORIES, STORE_PRODUCTS } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/store")({
  head: () => ({
    meta: [
      { title: "Government Agricultural Store — SAHI DAAM" },
      {
        name: "description",
        content:
          "Browse government-approved seeds, fertilizers, crop protection products and farm equipment with verified references.",
      },
      { property: "og:title", content: "Government Agricultural Store — SAHI DAAM" },
      {
        property: "og:description",
        content: "A catalogue of government-approved agricultural inputs for farmers.",
      },
    ],
  }),
  component: StorePage,
});

function StorePage() {
  const [cat, setCat] = useState("All");
  const cats = ["All", ...STORE_CATEGORIES];
  const items = STORE_PRODUCTS.filter((p) => cat === "All" || p.category === cat);

  return (
    <div className="space-y-5">
      <SectionTitle title="Government Agricultural Store" subtitle="Approved inputs catalogue" />

      <div className="flex items-start gap-2 rounded-2xl border border-accent bg-accent/50 p-3 text-xs text-accent-foreground">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>
          Product information only. For dosage, mixing or spraying advice, always consult your Krishi
          Vigyan Kendra officer and follow the official product label.
        </p>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors",
              cat === c
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {items.map((p) => (
          <article key={p.name} className="surface-card p-4">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                <PackageSearch className="size-6" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-base font-bold leading-snug">{p.name}</p>
                <p className="text-xs font-semibold text-muted-foreground">{p.category}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{p.info}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {p.crops.map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-secondary-foreground"
                >
                  {c}
                </span>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <span className="min-w-0 truncate text-xs font-bold text-success">{p.availability}</span>
              <span className="flex shrink-0 items-center gap-1 rounded-full border border-primary/25 bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary">
                <BadgeCheck className="size-3.5" /> {p.verified}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
