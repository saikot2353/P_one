import { createFileRoute } from "@tanstack/react-router";
import { DynamicDashboardPermissionMatrix } from "@/components/dynamic-dashboard/DynamicDashboardPermissionMatrix";

export const Route = createFileRoute("/dynamic-dashboard-user-permission")({
  component: DynamicDashboardUserPermissionPage,
});

function DynamicDashboardUserPermissionPage() {
  return <DynamicDashboardPermissionMatrix mode="user" />;
}
