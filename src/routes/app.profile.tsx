import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Building2, LogOut, MapPin, Phone, Ruler, Sprout, Truck, WifiOff } from "lucide-react";

import { SectionTitle } from "@/components/farmer/FarmerShell";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useStore } from "@/lib/app-store";
import { CENTRES, CROPS } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/app/profile")({
  head: () => ({
    meta: [
      { title: "My Profile & Crops — SAHI DAAM" },
      {
        name: "description",
        content:
          "Farmer profile with village, district, land area, registered crops, vehicle and preferred procurement centre.",
      },
      { property: "og:title", content: "My Profile & Crops — SAHI DAAM" },
      {
        property: "og:description",
        content: "Manage your crops, centre preference and app language.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { t, lang } = useI18n();
  const { profile, logout, online, toggleOnline } = useStore();
  const navigate = useNavigate();
  const centre = CENTRES.find((c) => c.id === profile.centreId) ?? CENTRES[0]!;

  return (
    <div className="space-y-5">
      <SectionTitle title={t("nav.profile")} subtitle={profile.village + ", " + profile.district} />

      <section className="surface-card field-grain p-5">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-3xl bg-primary font-display text-2xl font-extrabold text-primary-foreground">
            {profile.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-2xl font-extrabold">{profile.name}</p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Phone className="size-4" /> {profile.mobile}
            </p>
          </div>
        </div>
      </section>

      <section className="surface-card divide-y divide-border">
        <Row icon={<MapPin className="size-4" />} label="Village / District / State" value={`${profile.village}, ${profile.district}, ${profile.state}`} />
        <Row icon={<Ruler className="size-4" />} label="Land Area" value={profile.landArea} />
        <Row icon={<Truck className="size-4" />} label="Vehicle" value={profile.vehicle} />
        <Row icon={<Building2 className="size-4" />} label="Preferred Centre" value={centre.name} />
      </section>

      <section className="surface-card p-5">
        <h2 className="flex items-center gap-2 pb-3 font-display text-lg font-bold">
          <Sprout className="size-5 text-primary" /> {t("action.myCrops")}
        </h2>
        <div className="flex flex-wrap gap-2">
          {profile.crops.map((id) => {
            const c = CROPS.find((x) => x.id === id);
            return (
              <span
                key={id}
                className="flex items-center gap-1.5 rounded-2xl border border-primary/25 bg-primary-soft px-3 py-2 text-sm font-bold text-primary"
              >
                <span aria-hidden>{c?.emoji}</span> {c ? c[lang] : id}
              </span>
            );
          })}
        </div>
      </section>

      <section className="surface-card space-y-4 p-5">
        <div>
          <p className="pb-2 text-sm font-bold">Language / भाषा</p>
          <LanguageSelector className="w-full justify-between" />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border p-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-bold">
              <WifiOff className="size-4 text-muted-foreground" /> Low-data / offline mode
            </p>
            <p className="text-xs text-muted-foreground">{t("offline.body")}</p>
          </div>
          <Switch checked={!online} onCheckedChange={toggleOnline} />
        </div>
      </section>

      <Button
        variant="outline"
        size="lg"
        className="h-13 w-full rounded-2xl font-bold"
        onClick={() => {
          logout();
          navigate({ to: "/" });
        }}
      >
        <LogOut className="size-4" /> Logout
      </Button>
    </div>
  );
}

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="px-5 py-4">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        <span className="text-primary">{icon}</span> {label}
      </p>
      <p className="mt-0.5 font-semibold leading-snug">{value}</p>
    </div>
  );
}
