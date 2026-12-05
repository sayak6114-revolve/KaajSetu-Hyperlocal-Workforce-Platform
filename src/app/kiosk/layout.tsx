import { guardServerRoute } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function KioskLayout({ children }: { children: React.ReactNode }) {
  await guardServerRoute(["dic_kiosk"], "/kiosk");
  return <>{children}</>;
}
