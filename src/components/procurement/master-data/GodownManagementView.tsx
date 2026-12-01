import { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Warehouse,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  GodownMaster,
  getStoredGodowns,
  setStoredGodowns,
} from "@/lib/procurement-master-data";
import { GodownModal } from "./GodownModal";
import { toast } from "sonner";

export function GodownManagementView() {
  const [godowns, setGodowns] = useState<GodownMaster[]>(() => getStoredGodowns());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedGodown, setSelectedGodown] = useState<GodownMaster | null>(null);

  const filteredGodowns = useMemo(() => {
    return godowns.filter((g) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        g.godownName.toLowerCase().includes(q) ||
        g.godownCode.toLowerCase().includes(q) ||
        (g.description && g.description.toLowerCase().includes(q));

      const matchesStatus = statusFilter === "All" || g.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [godowns, searchQuery, statusFilter]);

  const handleCreateNew = () => {
    setSelectedGodown(null);
    setModalMode("create");
    setIsModalOpen(true);
  };

  const handleEdit = (g: GodownMaster) => {
    setSelectedGodown(g);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleToggleStatus = (g: GodownMaster) => {
    const newStatus = g.status === "Active" ? "Inactive" : "Active";
    const updated = godowns.map((item) =>
      item.id === g.id ? { ...item, status: newStatus as "Active" | "Inactive" } : item
    );
    setGodowns(updated);
    setStoredGodowns(updated);
    toast.success(`Godown "${g.godownName}" marked as ${newStatus}`);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete Godown "${name}"?`)) {
      const updated = godowns.filter((item) => item.id !== id);
      setGodowns(updated);
      setStoredGodowns(updated);
      toast.success(`Godown "${name}" deleted.`);
    }
  };

  const handleSave = (saved: GodownMaster) => {
    let updated: GodownMaster[];
    if (modalMode === "create") {
      updated = [saved, ...godowns];
      toast.success(`Godown "${saved.godownName}" created successfully.`);
    } else {
      updated = godowns.map((item) => (item.id === saved.id ? saved : item));
      toast.success(`Godown "${saved.godownName}" updated successfully.`);
    }
    setGodowns(updated);
    setStoredGodowns(updated);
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
              placeholder="Search godown name, code..."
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
          Create Godown
        </button>
      </div>

      {/* Godown Table */}
      <div className="bg-card rounded-2xl border border-border/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-muted-foreground font-semibold">
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4 w-32">Godown Code</th>
                <th className="py-3 px-4">Godown Name</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 w-28 text-center">Status</th>
                <th className="py-3 px-4 w-28 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredGodowns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    <Warehouse className="size-8 mx-auto mb-2 opacity-30" />
                    <p className="font-semibold">No godown records found</p>
                    <p className="text-[11px] mt-0.5">
                      {searchQuery
                        ? "Try clearing your search query"
                        : "Click 'Create Godown' above to add your first godown"}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredGodowns.map((g, idx) => (
                  <tr key={g.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4 text-center text-muted-foreground font-medium">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-foreground">
                      {g.godownCode}
                    </td>
                    <td className="py-3 px-4 font-semibold text-foreground">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
                          <Warehouse className="size-3.5" />
                        </div>
                        {g.godownName}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground max-w-md truncate">
                      {g.description || "—"}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(g)}
                        title="Click to toggle status"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                          g.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/20 hover:bg-amber-500/20"
                        }`}
                      >
                        {g.status === "Active" ? (
                          <CheckCircle2 className="size-3" />
                        ) : (
                          <XCircle className="size-3" />
                        )}
                        {g.status}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEdit(g)}
                          title="Edit Godown"
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
                        >
                          <Edit2 className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(g.id, g.godownName)}
                          title="Delete Godown"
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

      {/* Godown Modal */}
      <GodownModal
        isOpen={isModalOpen}
        mode={modalMode}
        initialData={selectedGodown}
        onSave={handleSave}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
