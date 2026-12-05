import type { Metadata } from "next";
import DashboardGate from "@/components/DashboardGate";

export const metadata: Metadata = {
  title: "Team dashboard · Mini Help Desk",
};

// Shows the sign-in page, or the dashboard once a team member is logged in.
export default function DashboardPage() {
  return <DashboardGate />;
}
