import { createFileRoute } from "@tanstack/react-router";
import { AdvanceSalaryPage } from "@/components/payroll/AdvanceSalaryPages";

export const Route = createFileRoute("/payroll-advance-salary-check-accounts")({
  component: PayrollAdvanceSalaryCheckAccountsPage,
});

function PayrollAdvanceSalaryCheckAccountsPage() {
  return <AdvanceSalaryPage mode="check" title="Advance Salary Check Accounts" />;
}
