import { createFileRoute } from "@tanstack/react-router";
import { AdvanceSalaryPage } from "@/components/payroll/AdvanceSalaryPages";

export const Route = createFileRoute("/payroll-advance-salary-check-planthead")({
  component: PayrollAdvanceSalaryCheckPlantHeadPage,
});

function PayrollAdvanceSalaryCheckPlantHeadPage() {
  return <AdvanceSalaryPage mode="check" title="Advance Salary Check Plant Head" />;
}
