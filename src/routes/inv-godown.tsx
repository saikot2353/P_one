import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SimpleMasterEntityPage } from "@/components/inventory/SimpleMasterEntityPage";
import {
  SimpleMasterRecord,
  getStoredGodowns,
  setStoredGodowns,
} from "@/lib/inventory-master-types";

export const Route = createFileRoute("/inv-godown")({
  component: GodownPage,
});

export function GodownPage() {
  const [records, setRecords] = useState<SimpleMasterRecord[]>(() =>
    getStoredGodowns()
  );

  const handleSave = (next: SimpleMasterRecord[]) => {
    setStoredGodowns(next);
    setRecords(next);
  };

  return (
    <SimpleMasterEntityPage
      entityTitle="Godown"
      nameLabel="Godown Name"
      createButtonLabel="Create Godown"
      subtitle="Manage physical godown facilities and bulk storage units."
      records={records}
      onSaveRecords={handleSave}
    />
  );
}
