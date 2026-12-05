import { guardServerRoute } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function DicLayout({ children }: { children: React.ReactNode }) {
  await guardServerRoute(["dic_kiosk"], "/dic");
  return <>{children}</>;
}
