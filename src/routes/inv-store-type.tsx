import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SimpleMasterEntityPage } from "@/components/inventory/SimpleMasterEntityPage";
import {
  SimpleMasterRecord,
  getStoredStoreTypes,
  setStoredStoreTypes,
} from "@/lib/inventory-master-types";

export const Route = createFileRoute("/inv-store-type")({
  component: StoreTypePage,
});

export function StoreTypePage() {
  const [records, setRecords] = useState<SimpleMasterRecord[]>(() =>
    getStoredStoreTypes()
  );

  const handleSave = (next: SimpleMasterRecord[]) => {
    setStoredStoreTypes(next);
    setRecords(next);
  };

  return (
    <SimpleMasterEntityPage
      entityTitle="Store Type"
      nameLabel="Store Type Name"
      createButtonLabel="Create Store Type"
      subtitle="Configure store type classifications for warehouse and store setups."
      records={records}
      onSaveRecords={handleSave}
    />
  );
}
