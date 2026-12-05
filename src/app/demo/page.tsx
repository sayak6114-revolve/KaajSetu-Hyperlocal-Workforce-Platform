import { DemoClient } from "@/components/DemoClient";
import { CLUSTERS, listWorkers } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function DemoPage() {
  const workers = listWorkers();
  return <DemoClient workers={workers} clusters={CLUSTERS} />;
}
