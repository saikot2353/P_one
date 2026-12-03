import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/gate-pass-requisition-list")({
  beforeLoad: () => {
    throw redirect({
      to: "/gate-pass-requisition",
    });
  },
  component: GatePassRequisitionListRedirect,
});

function GatePassRequisitionListRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate({ to: "/gate-pass-requisition" });
  }, [navigate]);

  return null;
}
