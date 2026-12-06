import { createFileRoute } from "@tanstack/react-router";
import { AdvanceSalaryPage } from "@/components/payroll/AdvanceSalaryPages";

export const Route = createFileRoute("/payroll-advance-salary-check")({
  component: PayrollAdvanceSalaryCheckPage,
});

function PayrollAdvanceSalaryCheckPage() {
  return <AdvanceSalaryPage mode="check" />;
}
