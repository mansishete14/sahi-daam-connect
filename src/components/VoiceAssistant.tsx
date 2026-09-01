import { Bot, Mic, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useStore } from "@/lib/app-store";
import { VOICE_QA } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Msg = { role: "farmer" | "assistant"; text: string };

/** Floating mic button — present on every farmer screen. */
export function VoiceFab() {
  const { setVoiceOpen } = useStore();
  const { t } = useI18n();

  return (
    <button
      type="button"
      onClick={() => setVoiceOpen(true)}
      className="fixed bottom-24 right-4 z-40 flex flex-col items-center gap-1"
      aria-label={t("voice.ask")}
    >
      <span className="pulse-ring grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-lift transition-transform active:scale-95">
        <Mic className="size-7" />
      </span>
      <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-bold text-foreground shadow-soft">
        {t("voice.ask")}
      </span>
    </button>
  );
}

export function VoiceAssistantPanel() {
  const { voiceOpen, setVoiceOpen } = useStore();
  const { t } = useI18n();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [listening, setListening] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const ask = (q: string, a: string) => {
    setMessages((m) => [...m, { role: "farmer", text: q }]);
    setListening(true);
    timers.current.push(
      setTimeout(() => {
        setListening(false);
        setMessages((m) => [...m, { role: "assistant", text: a }]);
      }, 1100),
    );
  };

  return (
    <Sheet open={voiceOpen} onOpenChange={setVoiceOpen}>
      <SheetContent side="bottom" className="max-h-[88vh] rounded-t-3xl border-border p-0">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                <Bot className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-base font-bold">
                  {t("voice.title")}
                </span>
                <span className="block text-xs font-normal text-muted-foreground">
                  मराठी · हिंदी · English
                </span>
              </span>
            </span>
            <button
              type="button"
              onClick={() => setVoiceOpen(false)}
              className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </SheetTitle>
        </SheetHeader>

        <div className="max-h-[46vh] space-y-3 overflow-y-auto px-5 py-4">
          {messages.length === 0 && (
            <div className="rounded-2xl bg-primary-soft/60 p-4 text-sm text-foreground">
              <p className="flex items-center gap-2 font-semibold">
                <Sparkles className="size-4 text-primary" /> {t("voice.try")}
              </p>
              <p className="mt-1 text-muted-foreground">
                टोकन, स्लॉट, वेटिंग टाइम, बाजार भाव किंवा पेमेंट विषयी विचारा.
              </p>
            </div>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                m.role === "farmer"
                  ? "ml-auto bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground",
              )}
            >
              {m.text}
            </div>
          ))}
          {listening && (
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Mic className="size-4 animate-pulse" /> {t("voice.listening")}
            </div>
          )}
        </div>

        <div className="space-y-2 border-t border-border bg-cream/60 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
            {t("voice.try")}
          </p>
          <div className="grid gap-2">
            {VOICE_QA.map((qa) => (
              <button
                key={qa.q}
                type="button"
                onClick={() => ask(qa.q, qa.a)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-primary-soft"
              >
                <span className="min-w-0 truncate">{qa.q}</span>
                <span className="shrink-0 text-[10px] font-bold text-muted-foreground">{qa.lang}</span>
              </button>
            ))}
          </div>
          <Button
            variant="secondary"
            size="lg"
            className="w-full rounded-2xl"
            onClick={() => setMessages([])}
          >
            Clear conversation
          </Button>
          <p className="text-center text-[11px] text-muted-foreground">
            Prototype: speech is simulated with predefined queries.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
