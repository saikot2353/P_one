import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SupplierPortalMainContainer } from "@/components/supplier-portal/SupplierPortalMainContainer";

export const Route = createFileRoute(
  "/supplier-portal/invitation/$invitationToken"
)({
  head: () => ({
    meta: [
      { title: "Supplier Quotation Portal — Pakiza Group" },
      {
        name: "description",
        content:
          "Official Supplier Quotation & Comparative Statement submission portal.",
      },
    ],
  }),
  component: SupplierPortalInvitationPage,
});

function SupplierPortalInvitationPage() {
  const { invitationToken } = Route.useParams();
  return <SupplierPortalMainContainer initialToken={invitationToken} />;
}
