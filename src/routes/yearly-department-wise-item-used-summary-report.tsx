import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { YearlyDepartmentItemSummaryReportPage } from "./inv-report-department-yearly-item-summary";

export const Route = createFileRoute(
  "/yearly-department-wise-item-used-summary-report"
)({
  head: () => ({
    meta: [
      { title: "Yearly Department Wise Item Used Summary Report — CRIPTON" },
      {
        name: "description",
        content:
          "Yearly Department Wise Item Used Summary Report showing monthly usage quantities, department groupings, subtotals, and usage percentages.",
      },
    ],
  }),
  component: YearlyDepartmentItemSummaryReportPage,
});
