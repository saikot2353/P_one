import { createFileRoute } from "@tanstack/react-router";
import { AdvanceSalaryPage } from "@/components/payroll/AdvanceSalaryPages";

export const Route = createFileRoute("/payroll-advance-salary-check-vattax")({
  component: PayrollAdvanceSalaryCheckVatTaxPage,
});

function PayrollAdvanceSalaryCheckVatTaxPage() {
  return <AdvanceSalaryPage mode="check" title="Advance Salary Check Vat & Tax" />;
}
