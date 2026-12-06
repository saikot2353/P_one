import { createFileRoute } from "@tanstack/react-router";
import { DynamicDashboardPermissionMatrix } from "@/components/dynamic-dashboard/DynamicDashboardPermissionMatrix";

export const Route = createFileRoute("/dynamic-dashboard-role-permission")({
  component: DynamicDashboardRolePermissionPage,
});

function DynamicDashboardRolePermissionPage() {
  return <DynamicDashboardPermissionMatrix mode="role" />;
}
