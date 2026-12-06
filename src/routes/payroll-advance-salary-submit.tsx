import { createFileRoute } from "@tanstack/react-router";
import { AdvanceSalaryPage } from "@/components/payroll/AdvanceSalaryPages";

export const Route = createFileRoute("/payroll-advance-salary-submit")({
  component: PayrollAdvanceSalarySubmitPage,
});

function PayrollAdvanceSalarySubmitPage() {
  return <AdvanceSalaryPage mode="submit" />;
}
