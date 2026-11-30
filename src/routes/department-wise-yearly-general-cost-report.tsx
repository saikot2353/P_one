import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DepartmentYearlyGeneralCostReportPage } from "./inv-report-department-yearly-general-cost";

export const Route = createFileRoute("/department-wise-yearly-general-cost-report")({
  head: () => ({
    meta: [
      { title: "Department Wise Yearly General Cost Report – 2026 — CRIPTON" },
      {
        name: "description",
        content:
          "Department Wise Yearly General Cost Report for 2026 with monthly cost analysis, grand totals, and average percentage calculations.",
      },
    ],
  }),
  component: DepartmentYearlyGeneralCostReportPage,
});
