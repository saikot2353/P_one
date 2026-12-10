import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SimpleMasterEntityPage } from "@/components/inventory/SimpleMasterEntityPage";
import {
  SimpleMasterRecord,
  getStoredLocationTypes,
  setStoredLocationTypes,
} from "@/lib/inventory-master-types";

export const Route = createFileRoute("/inv-location-type")({
  component: LocationTypePage,
});

export function LocationTypePage() {
  const [records, setRecords] = useState<SimpleMasterRecord[]>(() =>
    getStoredLocationTypes()
  );

  const handleSave = (next: SimpleMasterRecord[]) => {
    setStoredLocationTypes(next);
    setRecords(next);
  };

  return (
    <SimpleMasterEntityPage
      entityTitle="Location Type"
      nameLabel="Location Type Name"
      createButtonLabel="Create Location Type"
      subtitle="Manage warehouse storage location types and classification standards."
      records={records}
      onSaveRecords={handleSave}
    />
  );
}
