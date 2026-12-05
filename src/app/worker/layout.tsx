import { guardServerRoute } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export default async function WorkerLayout({ children }: { children: React.ReactNode }) {
  await guardServerRoute(["worker"], "/worker");
  return <>{children}</>;
}
