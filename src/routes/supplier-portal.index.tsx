import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SupplierPortalMainContainer } from "@/components/supplier-portal/SupplierPortalMainContainer";

export const Route = createFileRoute("/supplier-portal/")({
  head: () => ({
    meta: [
      { title: "Supplier Quotation Portal — Pakiza Group" },
      {
        name: "description",
        content:
          "Official enterprise gateway for invited suppliers to review CS specifications and submit commercial quotations.",
      },
    ],
  }),
  component: SupplierPortalIndexPage,
});

function SupplierPortalIndexPage() {
  return <SupplierPortalMainContainer />;
}
