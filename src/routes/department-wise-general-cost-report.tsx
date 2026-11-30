import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DepartmentGeneralCostReportPage } from "./inv-report-department-general-cost";

export const Route = createFileRoute("/department-wise-general-cost-report")({
  head: () => ({
    meta: [
      { title: "Department Wise General Cost Analysis Report — CRIPTON" },
      {
        name: "description",
        content:
          "Department Wise General Cost Analysis Report with multi-department selection, date range filtering, and consolidated summary.",
      },
    ],
  }),
  component: DepartmentGeneralCostReportPage,
});
