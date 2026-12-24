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
  Globe,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  ProformaInvoice,
  ImportDocStatus,
  IMPORT_CURRENCIES,
  getStoredProformaInvoices,
  setStoredProformaInvoices,
} from "@/lib/procurement-import-data";

export const Route = createFileRoute("/procurement-import-pi-list")({
  head: () => ({
    meta: [
      { title: "PI List — Import Management | CRIPTON Procurement" },
      {
        name: "description",
        content: "Proforma Invoice registry with search, status filtering, and lifecycle actions.",
      },
    ],
  }),
  component: PIListPage,
});

function PIListPage() {
  const navigate = useNavigate();
  const [piList, setPiList] = useState<ProformaInvoice[]>(() => getStoredProformaInvoices());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [sourceTypeFilter, setSourceTypeFilter] = useState<string>("All");
  const [currencyFilter, setCurrencyFilter] = useState<string>("All");

  const filteredList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return piList.filter((pi) => {
      if (statusFilter !== "All" && pi.status !== statusFilter) return false;
      if (sourceTypeFilter !== "All" && pi.sourceType !== sourceTypeFilter) return false;
      if (currencyFilter !== "All" && pi.currency !== currencyFilter) return false;
      if (!q) return true;
      return (
        pi.piNumber.toLowerCase().includes(q) ||
        pi.supplierName.toLowerCase().includes(q) ||
        pi.company.toLowerCase().includes(q) ||
        pi.deliveryWarehouseName.toLowerCase().includes(q) ||
        pi.sourceRefs.some((r) => r.docNo.toLowerCase().includes(q))
      );
    });
  }, [piList, searchQuery, statusFilter, sourceTypeFilter, currencyFilter]);

  const handleStatusChange = (id: string, nextStatus: ImportDocStatus) => {
    const updated = piList.map((p) =>
      p.id === id ? { ...p, status: nextStatus, updatedAt: new Date().toISOString() } : p
    );
    setPiList(updated);
    setStoredProformaInvoices(updated);
    toast.success(`Proforma Invoice marked as ${nextStatus}.`);
  };

  const handleDelete = (pi: ProformaInvoice) => {
    if (!window.confirm(`Delete Proforma Invoice ${pi.piNumber}?`)) return;
    const updated = piList.filter((p) => p.id !== pi.id);
    setPiList(updated);
    setStoredProformaInvoices(updated);
    toast.success(`Deleted ${pi.piNumber}.`);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setSourceTypeFilter("All");
    setCurrencyFilter("All");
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
                <span className="text-foreground font-semibold">PI List</span>
              </div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
                <Globe className="size-6 text-primary" />
                Proforma Invoice (PI) List
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate({ to: "/procurement-import-pi-new", search: { mode: "create" } })}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="size-4" /> Create New PI
            </button>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-card border border-border rounded-2xl p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <div className="lg:col-span-2 relative">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by PI No., Supplier, Company, Warehouse, Source Ref..."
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
              <option value="Returned">Returned</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={sourceTypeFilter}
              onChange={(e) => setSourceTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-background border border-border font-semibold outline-none focus:border-primary"
            >
              <option value="All">All Source Types</option>
              <option value="Purchase Order">Purchase Order</option>
              <option value="Purchase Requisition">Purchase Requisition</option>
            </select>

            <div className="flex items-center gap-2">
              <select
                value={currencyFilter}
                onChange={(e) => setCurrencyFilter(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-background border border-border font-semibold outline-none focus:border-primary"
              >
                <option value="All">All Currencies</option>
                {IMPORT_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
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
              <table className="w-full text-left text-xs border-collapse min-w-[1200px]">
                <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                  <tr>
                    <th className="py-3 px-3 font-bold">Action</th>
                    <th className="py-3 px-3 font-bold">PI Number</th>
                    <th className="py-3 px-3 font-bold">PI Date</th>
                    <th className="py-3 px-3 font-bold">Supplier</th>
                    <th className="py-3 px-3 font-bold">Company</th>
                    <th className="py-3 px-3 font-bold">Area</th>
                    <th className="py-3 px-3 font-bold">LC Source</th>
                    <th className="py-3 px-3 font-bold text-center">Currency</th>
                    <th className="py-3 px-3 font-bold text-right">PI Value</th>
                    <th className="py-3 px-3 font-bold">Delivery Warehouse</th>
                    <th className="py-3 px-3 font-bold">Source Type</th>
                    <th className="py-3 px-3 font-bold">Source Reference</th>
                    <th className="py-3 px-3 font-bold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredList.map((pi) => {
                    const sym =
                      IMPORT_CURRENCIES.find((c) => c.code === pi.currency)?.symbol || "$";
                    const canEdit =
                      pi.status === "Draft" ||
                      pi.status === "Pending" ||
                      pi.status === "Returned" ||
                      pi.status === "Rejected";
                    const canDelete = pi.status === "Draft" || pi.status === "Rejected";
                    return (
                      <tr key={pi.id} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                navigate({
                                  to: "/procurement-import-pi-new",
                                  search: { mode: "view", id: pi.id },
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
                                    to: "/procurement-import-pi-new",
                                    search: { mode: "edit", id: pi.id },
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
                                  to: "/procurement-import-pi-new",
                                  search: { mode: "view", id: pi.id, preview: "1" },
                                })
                              }
                              title="Print / Preview"
                              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-500/10 cursor-pointer"
                            >
                              <Printer className="size-3.5" />
                            </button>
                            {pi.status === "Pending" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(pi.id, "Approved")}
                                  title="Approve PI"
                                  className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-500/10 cursor-pointer"
                                >
                                  <CheckCircle2 className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(pi.id, "Rejected")}
                                  title="Reject PI"
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                                >
                                  <XCircle className="size-3.5" />
                                </button>
                              </>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDelete(pi)}
                                title="Delete"
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-primary">
                          {pi.piNumber}
                        </td>
                        <td className="py-3 px-3 font-mono text-muted-foreground">{pi.piDate}</td>
                        <td className="py-3 px-3 font-semibold">
                          <div>{pi.supplierName}</div>
                          <div className="text-[10.5px] text-muted-foreground">
                            {pi.supplierCountry}
                          </div>
                        </td>
                        <td className="py-3 px-3">{pi.company}</td>
                        <td className="py-3 px-3 text-muted-foreground">{pi.area}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-md bg-muted text-[11px] font-semibold">
                            {pi.lcSource || "Import Foreign"}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-bold">
                          {pi.currency}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                          {sym}
                          {pi.totalPiValue.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="py-3 px-3">{pi.deliveryWarehouseName}</td>
                        <td className="py-3 px-3">{pi.sourceType}</td>
                        <td className="py-3 px-3 font-mono text-[11px] text-blue-600 dark:text-blue-400">
                          {pi.sourceRefs.map((r) => r.docNo).join(", ")}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              pi.status === "Approved"
                                ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                                : pi.status === "Pending"
                                ? "bg-amber-500/10 text-amber-700 border-amber-500/30"
                                : pi.status === "Rejected"
                                ? "bg-rose-500/10 text-rose-700 border-rose-500/30"
                                : pi.status === "Returned"
                                ? "bg-orange-500/10 text-orange-700 border-orange-500/30"
                                : "bg-slate-500/10 text-slate-600 border-slate-500/30"
                            }`}
                          >
                            {pi.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredList.length === 0 && (
                    <tr>
                      <td colSpan={12} className="py-10 text-center text-muted-foreground">
                        No Proforma Invoices found matching your filters.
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
