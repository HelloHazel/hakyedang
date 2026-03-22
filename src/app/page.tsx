import { DashboardClient } from "@/components/dashboard-client";
import { MOCK_META_ADS_CSV } from "@/lib/mock-data";

export default function Home() {
  return <DashboardClient initialCsv={MOCK_META_ADS_CSV} />;
}
