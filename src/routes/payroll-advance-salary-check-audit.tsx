import { createFileRoute } from "@tanstack/react-router";
import { AdvanceSalaryPage } from "@/components/payroll/AdvanceSalaryPages";

export const Route = createFileRoute("/payroll-advance-salary-check-audit")({
  component: PayrollAdvanceSalaryCheckAuditPage,
});

function PayrollAdvanceSalaryCheckAuditPage() {
  return <AdvanceSalaryPage mode="check" title="Advance Salary Check Audit" />;
}
