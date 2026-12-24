import { useState, useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ProcurementSidebar } from "@/components/dashboard/ProcurementSidebar";
import { ProcurementTopbar } from "@/components/dashboard/ProcurementTopbar";
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Printer,
  ChevronRight,
  Landmark,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  ImportLC,
  ImportDocStatus,
  IMPORT_CURRENCIES,
  IMPORT_BANK_OPTIONS,
  getStoredImportLCs,
  setStoredImportLCs,
} from "@/lib/procurement-import-data";

export const Route = createFileRoute("/procurement-import-lc-list")({
  head: () => ({
    meta: [
      { title: "Import LC List — Import Management | CRIPTON Procurement" },
      {
        name: "description",
        content: "Import Letter of Credit registry with bank, type, status filtering, and lifecycle actions.",
      },
    ],
  }),
  component: ImportLCListPage,
});

function ImportLCListPage() {
  const navigate = useNavigate();
  const [lcList, setLcList] = useState<ImportLC[]>(() => getStoredImportLCs());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [lcTypeFilter, setLcTypeFilter] = useState<string>("All");
  const [bankFilter, setBankFilter] = useState<string>("All");

  const filteredList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return lcList.filter((lc) => {
      if (statusFilter !== "All" && lc.status !== statusFilter) return false;
      if (lcTypeFilter !== "All" && lc.lcType !== lcTypeFilter) return false;
      if (bankFilter !== "All" && lc.lcOpeningBank !== bankFilter) return false;
      if (!q) return true;
      return (
        lc.lcNumber.toLowerCase().includes(q) ||
        lc.primaryPiNumber.toLowerCase().includes(q) ||
        lc.beneficiarySupplierName.toLowerCase().includes(q) ||
        lc.company.toLowerCase().includes(q) ||
        lc.lcOpeningBank.toLowerCase().includes(q) ||
        lc.deliveryWarehouseName.toLowerCase().includes(q)
      );
    });
  }, [lcList, searchQuery, statusFilter, lcTypeFilter, bankFilter]);

  const handleStatusChange = (id: string, nextStatus: ImportDocStatus) => {
    const updated = lcList.map((l) =>
      l.id === id ? { ...l, status: nextStatus, updatedAt: new Date().toISOString() } : l
    );
    setLcList(updated);
    setStoredImportLCs(updated);
    toast.success(`Import LC marked as ${nextStatus}.`);
  };

  const handleDelete = (lc: ImportLC) => {
    if (!window.confirm(`Delete Import LC ${lc.lcNumber}?`)) return;
    const updated = lcList.filter((l) => l.id !== lc.id);
    setLcList(updated);
    setStoredImportLCs(updated);
    toast.success(`Deleted ${lc.lcNumber}.`);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setLcTypeFilter("All");
    setBankFilter("All");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <ProcurementSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ProcurementTopbar />

        <main className="flex-1 p-4 md:p-6 max-w-[1600px] w-full mx-auto space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <span>Procurement</span>
                <ChevronRight className="size-3.5" />
                <span>Import Management</span>
                <ChevronRight className="size-3.5" />
                <span className="text-foreground font-semibold">Import LC List</span>
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
                <Landmark className="size-6 text-primary" />
                Import Letter of Credit (LC) List
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate({ to: "/procurement-import-lc-new", search: { mode: "create" } })}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="size-4" /> Create Import LC
            </button>
          </div>

          {/* Search & Filters */}
          <div className="bg-card border border-border rounded-2xl p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <div className="lg:col-span-2 relative">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by LC No., PI No., Supplier, Bank, Company..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-background border border-border font-semibold outline-none focus:border-primary"
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={lcTypeFilter}
              onChange={(e) => setLcTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-background border border-border font-semibold outline-none focus:border-primary"
            >
              <option value="All">All LC Types</option>
              <option value="Sight">Sight</option>
              <option value="Usance">Usance</option>
            </select>

            <div className="flex items-center gap-2">
              <select
                value={bankFilter}
                onChange={(e) => setBankFilter(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-background border border-border font-semibold outline-none focus:border-primary"
              >
                <option value="All">All Opening Banks</option>
                {IMPORT_BANK_OPTIONS.map((b) => (
                  <option key={b.bank} value={b.bank}>
                    {b.bank}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset filters"
                className="p-2 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="size-4" />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-card border border-border rounded-2xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[1400px]">
                <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                  <tr>
                    <th className="py-3 px-3 font-bold">Action</th>
                    <th className="py-3 px-3 font-bold">LC Number</th>
                    <th className="py-3 px-3 font-bold">LC Date</th>
                    <th className="py-3 px-3 font-bold">PI Number</th>
                    <th className="py-3 px-3 font-bold">Supplier</th>
                    <th className="py-3 px-3 font-bold">Company</th>
                    <th className="py-3 px-3 font-bold">Area</th>
                    <th className="py-3 px-3 font-bold text-center">LC Type</th>
                    <th className="py-3 px-3 font-bold">Opening Bank</th>
                    <th className="py-3 px-3 font-bold text-center">Currency</th>
                    <th className="py-3 px-3 font-bold text-right">LC Value</th>
                    <th className="py-3 px-3 font-bold">Delivery Warehouse</th>
                    <th className="py-3 px-3 font-bold">Shipment Date</th>
                    <th className="py-3 px-3 font-bold">Expiry Date</th>
                    <th className="py-3 px-3 font-bold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredList.map((lc) => {
                    const sym =
                      IMPORT_CURRENCIES.find((c) => c.code === lc.currency)?.symbol || "$";
                    const canEdit =
                      lc.status === "Draft" || lc.status === "Pending" || lc.status === "Rejected";
                    const canDelete = lc.status === "Draft" || lc.status === "Rejected";
                    return (
                      <tr key={lc.id} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                navigate({
                                  to: "/procurement-import-lc-new",
                                  search: { mode: "view", id: lc.id },
                                })
                              }
                              title="View"
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-500/10 cursor-pointer"
                            >
                              <Eye className="size-3.5" />
                            </button>
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() =>
                                  navigate({
                                    to: "/procurement-import-lc-new",
                                    search: { mode: "edit", id: lc.id },
                                  })
                                }
                                title="Edit"
                                className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-500/10 cursor-pointer"
                              >
                                <Edit className="size-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                navigate({
                                  to: "/procurement-import-lc-new",
                                  search: { mode: "view", id: lc.id, preview: "1" },
                                })
                              }
                              title="Print / Preview"
                              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-500/10 cursor-pointer"
                            >
                              <Printer className="size-3.5" />
                            </button>
                            {lc.status === "Pending" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(lc.id, "Approved")}
                                  title="Approve LC"
                                  className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-500/10 cursor-pointer"
                                >
                                  <CheckCircle2 className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(lc.id, "Rejected")}
                                  title="Reject LC"
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                                >
                                  <XCircle className="size-3.5" />
                                </button>
                              </>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDelete(lc)}
                                title="Delete"
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-primary">
                          {lc.lcNumber}
                        </td>
                        <td className="py-3 px-3 font-mono text-muted-foreground">{lc.lcDate}</td>
                        <td className="py-3 px-3 font-mono text-blue-600 dark:text-blue-400">
                          {lc.primaryPiNumber}
                        </td>
                        <td className="py-3 px-3 font-semibold">{lc.beneficiarySupplierName}</td>
                        <td className="py-3 px-3">{lc.company}</td>
                        <td className="py-3 px-3 text-muted-foreground">{lc.area}</td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2 py-0.5 rounded-md bg-muted font-semibold">
                            {lc.lcType}
                          </span>
                        </td>
                        <td className="py-3 px-3">{lc.lcOpeningBank}</td>
                        <td className="py-3 px-3 text-center font-mono font-bold">
                          {lc.currency}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {sym}
                          {lc.totalLcValue.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="py-3 px-3">{lc.deliveryWarehouseName}</td>
                        <td className="py-3 px-3 font-mono text-muted-foreground">
                          {lc.shipmentDate}
                        </td>
                        <td className="py-3 px-3 font-mono text-muted-foreground">
                          {lc.expiryDate}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              lc.status === "Approved"
                                ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                                : lc.status === "Pending"
                                ? "bg-amber-500/10 text-amber-700 border-amber-500/30"
                                : lc.status === "Rejected"
                                ? "bg-rose-500/10 text-rose-700 border-rose-500/30"
                                : "bg-slate-500/10 text-slate-600 border-slate-500/30"
                            }`}
                          >
                            {lc.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredList.length === 0 && (
                    <tr>
                      <td colSpan={15} className="py-10 text-center text-muted-foreground">
                        No Import LCs found matching your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
