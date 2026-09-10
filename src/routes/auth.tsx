import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "व्यवस्थापक लॉगिन — SAHI DAAM Admin Portal Sign In" },
      {
        name: "description",
        content:
          "Secure sign in for SAHI DAAM procurement centre operators and administrators managing the unified booking queue.",
      },
      { property: "og:title", content: "व्यवस्थापक लॉगिन — SAHI DAAM" },
      {
        property: "og:description",
        content: "Staff sign in for the unified SAHI DAAM admin portal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/portal" });
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/portal` },
        });
        if (error) throw error;
        toast.success("खाते तयार झाले. आता लॉगिन करा.");
        setMode("in");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "लॉगिन होऊ शकले नाही");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="field-grain min-h-screen bg-background">
      <div className="mx-auto w-full max-w-md px-5 pb-16 pt-6">
        <div className="flex items-center justify-between">
          <Brand size="sm" />
          <Button asChild variant="ghost" size="sm" className="rounded-2xl">
            <Link to="/">
              <ArrowLeft className="size-4" /> मागे
            </Link>
          </Button>
        </div>

        <div className="mt-8 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-4xl bg-primary text-primary-foreground shadow-lift">
            <LockKeyhole className="size-10" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold">व्यवस्थापक पोर्टल</h1>
          <p className="text-sm font-semibold text-primary">Admin / Operator Sign In</p>
        </div>

        <form onSubmit={submit} className="surface-card mt-6 space-y-4 p-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-bold">
              ईमेल / Email
            </Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-14 rounded-2xl text-base"
              placeholder="operator@centre.gov.in"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-bold">
              पासवर्ड / Password
            </Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-14 rounded-2xl text-base"
              placeholder="••••••••"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={busy}
            className="h-14 w-full rounded-2xl text-base font-bold"
          >
            {mode === "in" ? "लॉगिन करा" : "खाते तयार करा"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full rounded-2xl font-semibold"
            onClick={() => setMode(mode === "in" ? "up" : "in")}
          >
            {mode === "in" ? "नवीन कर्मचारी खाते तयार करा" : "आधीच खाते आहे? लॉगिन करा"}
          </Button>
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            पहिले खाते प्रशासक (admin) होते, नंतरची खाती ऑपरेटर होतात.
          </p>
        </form>
      </div>
    </div>
  );
}
