import { guardServerRoute } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function MsmeLayout({ children }: { children: React.ReactNode }) {
  await guardServerRoute(["msme"], "/msme");
  return <>{children}</>;
}
