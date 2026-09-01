import { createFileRoute, Outlet } from "@tanstack/react-router";

import { FarmerShell } from "@/components/farmer/FarmerShell";

export const Route = createFileRoute("/app")({
  component: FarmerLayout,
});

function FarmerLayout() {
  return (
    <FarmerShell>
      <Outlet />
    </FarmerShell>
  );
}
