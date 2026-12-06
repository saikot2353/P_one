import { Users } from "lucide-react";
import type { NavItem } from "./types";

export const adminNav: NavItem[] = [
  {
    label: "User Management",
    icon: Users,
    subitems: [
      { label: "User List", to: "/user-management" },
      { label: "Permission Management", to: "/permission-management" },
      {
        label: "Dynamic Dashboard Setup",
        subitems: [
          { label: "User wise Permission", to: "/dynamic-dashboard-user-permission" },
          { label: "Role wise Permission", to: "/dynamic-dashboard-role-permission" },
        ],
      },
      { label: "Field & Colum Permission setup", to: "/field-column-permission-setup" },
      { label: "Dashboard Maker", to: "/dashboard-maker" },
    ],
  },
];

