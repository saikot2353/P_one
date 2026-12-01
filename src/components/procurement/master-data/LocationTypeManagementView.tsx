import { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Layers,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  LocationTypeMaster,
  getStoredLocationTypes,
  setStoredLocationTypes,
} from "@/lib/procurement-master-data";
import { LocationTypeModal } from "./LocationTypeModal";
import { toast } from "sonner";

export function LocationTypeManagementView() {
  const [locationTypes, setLocationTypes] = useState<LocationTypeMaster[]>(() =>
    getStoredLocationTypes()
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedLocationType, setSelectedLocationType] = useState<LocationTypeMaster | null>(null);

  const filteredTypes = useMemo(() => {
    return locationTypes.filter((lt) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        lt.locationTypeName.toLowerCase().includes(q) ||
        lt.locationTypeCode.toLowerCase().includes(q) ||
        (lt.description && lt.description.toLowerCase().includes(q));

      const matchesStatus = statusFilter === "All" || lt.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [locationTypes, searchQuery, statusFilter]);

  const handleCreateNew = () => {
    setSelectedLocationType(null);
    setModalMode("create");
    setIsModalOpen(true);
  };

  const handleEdit = (lt: LocationTypeMaster) => {
    setSelectedLocationType(lt);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleToggleStatus = (lt: LocationTypeMaster) => {
    const newStatus = lt.status === "Active" ? "Inactive" : "Active";
    const updated = locationTypes.map((item) =>
      item.id === lt.id ? { ...item, status: newStatus as "Active" | "Inactive" } : item
    );
    setLocationTypes(updated);
    setStoredLocationTypes(updated);
    toast.success(`Location Type "${lt.locationTypeName}" marked as ${newStatus}`);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete Location Type "${name}"?`)) {
      const updated = locationTypes.filter((item) => item.id !== id);
      setLocationTypes(updated);
      setStoredLocationTypes(updated);
      toast.success(`Location Type "${name}" deleted.`);
    }
  };

  const handleSave = (saved: LocationTypeMaster) => {
    let updated: LocationTypeMaster[];
    if (modalMode === "create") {
      updated = [saved, ...locationTypes];
      toast.success(`Location Type "${saved.locationTypeName}" created successfully.`);
    } else {
      updated = locationTypes.map((item) => (item.id === saved.id ? saved : item));
      toast.success(`Location Type "${saved.locationTypeName}" updated successfully.`);
    }
    setLocationTypes(updated);
    setStoredLocationTypes(updated);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Console */}
      <div className="bg-card rounded-2xl border border-border/80 shadow-xs p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-72">
            <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search location type name, code..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-border bg-background text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-9 px-3 rounded-lg border border-border bg-background text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Inactive">Inactive Only</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleCreateNew}
          className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 shadow-xs flex items-center justify-center gap-2 transition cursor-pointer self-end md:self-auto"
        >
          <Plus className="size-3.5" />
          Create Location Type
        </button>
      </div>

      {/* Location Type Table */}
      <div className="bg-card rounded-2xl border border-border/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-muted-foreground font-semibold">
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4 w-32">Type Code</th>
                <th className="py-3 px-4">Location Name</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 w-28 text-center">Status</th>
                <th className="py-3 px-4 w-28 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredTypes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <Layers className="size-8 mx-auto mb-2 opacity-30" />
                    <p className="font-semibold">No location type records found</p>
                    <p className="text-[11px] mt-0.5">
                      {searchQuery
                        ? "Try clearing your search query"
                        : "Click 'Create Location Type' above to add your first type"}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredTypes.map((lt, idx) => (
                  <tr key={lt.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4 text-center text-muted-foreground font-medium">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-foreground">
                      {lt.locationTypeCode}
                    </td>
                    <td className="py-3 px-4 font-semibold text-foreground">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400">
                          <Layers className="size-3.5" />
                        </div>
                        {lt.locationTypeName}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground max-w-md truncate">
                      {lt.description || "—"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(lt)}
                        title="Click to toggle status"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                          lt.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/20 hover:bg-amber-500/20"
                        }`}
                      >
                        {lt.status === "Active" ? (
                          <CheckCircle2 className="size-3" />
                        ) : (
                          <XCircle className="size-3" />
                        )}
                        {lt.status}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(lt)}
                          title="Edit Location Type"
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                        >
                          <Edit2 className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(lt.id, lt.locationTypeName)}
                          title="Delete Location Type"
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Location Type Modal */}
      <LocationTypeModal
        isOpen={isModalOpen}
        mode={modalMode}
        initialData={selectedLocationType}
        onSave={handleSave}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
