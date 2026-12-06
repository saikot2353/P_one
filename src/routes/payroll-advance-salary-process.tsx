import { createFileRoute } from "@tanstack/react-router";
import { AdvanceSalaryPage } from "@/components/payroll/AdvanceSalaryPages";

export const Route = createFileRoute("/payroll-advance-salary-process")({
  component: PayrollAdvanceSalaryProcessPage,
});

function PayrollAdvanceSalaryProcessPage() {
  return <AdvanceSalaryPage mode="process" />;
}
