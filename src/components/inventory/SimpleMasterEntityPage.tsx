import { useState, useMemo } from "react";
import { InventorySidebar } from "@/components/dashboard/InventorySidebar";
import { InventoryTopbar } from "@/components/dashboard/InventoryTopbar";
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  Layers,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { SimpleMasterRecord } from "@/lib/inventory-master-types";

interface SimpleMasterEntityPageProps {
  entityTitle: string;
  nameLabel: string;
  createButtonLabel: string;
  subtitle: string;
  records: SimpleMasterRecord[];
  onSaveRecords: (records: SimpleMasterRecord[]) => void;
}

export function SimpleMasterEntityPage({
  entityTitle,
  nameLabel,
  createButtonLabel,
  subtitle,
  records,
  onSaveRecords,
}: SimpleMasterEntityPageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [records, searchTerm, statusFilter]);

  const openCreate = () => {
    setModalMode("create");
    setEditingId(null);
    setName("");
    setDescription("");
    setStatus("Active");
    setModalOpen(true);
  };

  const openView = (rec: SimpleMasterRecord) => {
    setModalMode("view");
    setEditingId(rec.id);
    setName(rec.name);
    setDescription(rec.description);
    setStatus(rec.status);
    setModalOpen(true);
  };

  const openEdit = (rec: SimpleMasterRecord) => {
    setModalMode("edit");
    setEditingId(rec.id);
    setName(rec.name);
    setDescription(rec.description);
    setStatus(rec.status);
    setModalOpen(true);
  };

  const handleDelete = (rec: SimpleMasterRecord) => {
    if (!confirm(`Delete ${entityTitle} "${rec.name}"?`)) return;
    const next = records.filter((r) => r.id !== rec.id);
    onSaveRecords(next);
    toast.success(`${entityTitle} "${rec.name}" deleted.`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalMode === "view") return;
    if (!name.trim()) {
      toast.error(`${nameLabel} is required.`);
      return;
    }

    if (modalMode === "create") {
      const newRec: SimpleMasterRecord = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim(),
        description: description.trim(),
        status,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onSaveRecords([newRec, ...records]);
      toast.success(`${entityTitle} "${newRec.name}" created.`);
    } else if (modalMode === "edit" && editingId) {
      const next = records.map((r) =>
        r.id === editingId
          ? { ...r, name: name.trim(), description: description.trim(), status }
          : r
      );
      onSaveRecords(next);
      toast.success(`${entityTitle} "${name.trim()}" updated.`);
    }
    setModalOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans antialiased text-slate-800">
      <InventorySidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <InventoryTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
                <span>Inventory Master Data</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>{entityTitle}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
                <Layers className="w-7 h-7 text-indigo-600" />
                {entityTitle}
              </h1>
              <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
            </div>

            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {createButtonLabel}
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-50/50">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={`Search ${entityTitle.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 w-12 text-center">SL</th>
                    <th className="py-3 px-4">{nameLabel}</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-center w-28">Status</th>
                    <th className="py-3 px-4 text-right w-36">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((rec, idx) => (
                    <tr key={rec.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 text-center text-slate-400 font-mono">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">{rec.name}</td>
                      <td className="py-3 px-4 text-slate-600">{rec.description || "—"}</td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            rec.status === "Active"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {rec.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openView(rec)}
                            title="View"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(rec)}
                            title="Edit"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(rec)}
                            title="Delete"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">
                        No records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">
                {modalMode === "create"
                  ? createButtonLabel
                  : modalMode === "edit"
                    ? `Edit ${entityTitle}`
                    : `View ${entityTitle}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {nameLabel} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  disabled={modalMode === "view"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={`Enter ${nameLabel.toLowerCase()}...`}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  disabled={modalMode === "view"}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter description..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Status</label>
                <select
                  disabled={modalMode === "view"}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  {modalMode === "view" ? "Close" : "Cancel"}
                </button>
                {modalMode !== "view" && (
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {modalMode === "create" ? "Save" : "Update"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
