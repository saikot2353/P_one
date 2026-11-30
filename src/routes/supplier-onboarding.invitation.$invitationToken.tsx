// src/routes/supplier-onboarding.invitation.$invitationToken.tsx
// Route for external supplier onboarding compliance assessment portal

import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SupplierOnboardingPortalContainer } from "@/components/procurement/onboarding/SupplierOnboardingPortalContainer";

export const Route = createFileRoute(
  "/supplier-onboarding/invitation/$invitationToken"
)({
  head: () => ({
    meta: [
      { title: "Supplier Onboarding & Compliance Assessment — Pakiza Group" },
      {
        name: "description",
        content:
          "Official Supplier Onboarding, Quality Audit Checklist & Commercial Terms submission portal.",
      },
    ],
  }),
  component: SupplierOnboardingInvitationRoutePage,
});

function SupplierOnboardingInvitationRoutePage() {
  const { invitationToken } = Route.useParams();
  return <SupplierOnboardingPortalContainer initialToken={invitationToken} />;
}
