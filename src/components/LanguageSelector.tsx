import { Languages } from "lucide-react";

import { LANGS, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSelector({ className }: { className?: string }) {
  const { lang, setLang } = useI18n();

  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-1 rounded-full border border-border bg-card p-1",
        className,
      )}
    >
      <Languages className="ml-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => setLang(l.code)}
          aria-pressed={lang === l.code}
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
            lang === l.code
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-primary-soft",
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
