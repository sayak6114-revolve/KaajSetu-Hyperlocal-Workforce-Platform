import { HomeClient } from "@/components/HomeClient";
import { CLUSTERS, getDistrictAnalytics } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const analytics = getDistrictAnalytics();
  return <HomeClient clusters={CLUSTERS} analytics={analytics} />;
}
