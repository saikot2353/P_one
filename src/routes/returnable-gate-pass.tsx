import { useState, useMemo, useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GatePassSidebar } from "@/components/dashboard/GatePassSidebar";
import { GatePassTopbar } from "@/components/dashboard/GatePassTopbar";
import { ReturnableGatePassPrintModal } from "@/components/gate-pass/ReturnableGatePassPrintModal";
import { employeesData } from "@/routes/personnel-list";
import { toast } from "sonner";
import {
  RotateCcw,
  Search,
  Eye,
  Edit,
  X,
  CheckCircle2,
  Clock,
  Send,
  Save,
  ArrowLeft,
  Layers,
  ChevronDown,
  Check,
  Paperclip,
  Download,
  PackageCheck,
  Printer,
  Upload,
  Trash2,
  AlertCircle,
} from "lucide-react";
import {
  MasterGatePassRequisition,
  ReturnableAttachment,
  ReturnableGatePassReceive,
  ReturnableReceiveItem,
  MASTER_GP_STORAGE_KEY,
  RETURNABLE_GP_STORAGE_KEY,
  idbGetGatePassKey,
  getStoredMasterGatePassRequisitions,
  getStoredReturnableReceives,
  setStoredReturnableReceives,
  generateNextReturnableReceiveNo,
} from "@/lib/gate-pass-data";

export const Route = createFileRoute("/returnable-gate-pass")({
  head: () => ({
    meta: [
      { title: "Returnable Gate Pass — Gate Pass Management | CRIPTON" },
      {
        name: "description",
        content: "Track, receive, and manage returnable items against approved Master Gate Passes.",
      },
    ],
  }),
  component: ReturnableGatePassPage,
});

function diffDays(fromDateStr?: string, toDateStr?: string): number {
  if (!fromDateStr) return 0;
  const from = new Date(fromDateStr);
  const to = toDateStr ? new Date(toDateStr) : new Date();
  if (isNaN(from.getTime()) || isNaN(to.getTime())) return 0;
  const diff = Math.floor((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function ReturnableGatePassPage() {
  const [masterGatePasses, setMasterGatePasses] = useState<MasterGatePassRequisition[]>(() =>
    getStoredMasterGatePassRequisitions()
  );
  const [receives, setReceives] = useState<ReturnableGatePassReceive[]>(() =>
    getStoredReturnableReceives()
  );

  useEffect(() => {
    const syncMaster = () => setMasterGatePasses(getStoredMasterGatePassRequisitions());
    const syncReceives = () => setReceives(getStoredReturnableReceives());
    syncMaster();
    syncReceives();
    void idbGetGatePassKey<MasterGatePassRequisition[]>(MASTER_GP_STORAGE_KEY).then((idbData) => {
      if (idbData && idbData.length > 0) {
        setMasterGatePasses(idbData);
      }
    });
    void idbGetGatePassKey<ReturnableGatePassReceive[]>(RETURNABLE_GP_STORAGE_KEY).then(
      (idbData) => {
        if (idbData && idbData.length > 0) {
          setReceives(idbData);
        }
      }
    );
    window.addEventListener("master_gate_pass_requisitions_updated", syncMaster);
    window.addEventListener("returnable_gp_receives_updated", syncReceives);
    window.addEventListener("storage", () => {
      syncMaster();
      syncReceives();
    });
    return () => {
      window.removeEventListener("master_gate_pass_requisitions_updated", syncMaster);
      window.removeEventListener("returnable_gp_receives_updated", syncReceives);
    };
  }, []);

  // Only Approved Master Gate Passes with Gate Pass Type = Returnable
  const returnableMasterGPs = useMemo(() => {
    return masterGatePasses.filter(
      (mgp) => mgp.status === "Approved" && mgp.gatePassType === "Returnable"
    );
  }, [masterGatePasses]);

  // Compute enriched rows
  const enrichedRows = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    return returnableMasterGPs.map((mgp) => {
      const totalQty = (mgp.items || []).reduce((s, it) => s + (Number(it.qty) || 0), 0);
      const allTxns = receives
        .filter(
          (r) => r.masterGatePassId === mgp.id || r.mainGatePassNo === mgp.masterGatePassNo
        )
        .sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));

      // Only non-Draft transactions count toward received quantities
      const submittedTxns = allTxns.filter((t) => (t.appStatus || "Pending") !== "Draft");
      const prevRecvQty = submittedTxns.reduce(
        (s, t) => s + (Number(t.totalReceiveQty) || 0),
        0
      );
      const latestSubmittedTxn =
        submittedTxns.length > 0 ? submittedTxns[submittedTxns.length - 1] : null;
      const pendingQty = Math.max(0, totalQty - prevRecvQty);

      const receiveStatus: "Pending" | "Partial" | "Completed" =
        prevRecvQty === 0
          ? "Pending"
          : pendingQty > 0
            ? "Partial"
            : "Completed";

      const latestAnyTxn = allTxns.length > 0 ? allTxns[allTxns.length - 1] : null;
      const appStatus: "Draft" | "Pending" | "Approved" | "Returned" | "Rejected" =
        latestAnyTxn?.appStatus || "Pending";

      const creatorName = (mgp.createdBy || "").trim().toLowerCase();
      const matchedEmp = employeesData.find((e) => e.name.toLowerCase() === creatorName);
      const regionCompany = matchedEmp?.company || "Pakiza Software Limited";
      const regionArea = matchedEmp?.area || "Dhanmondi";

      const pendingDay = receiveStatus === "Completed" ? 0 : diffDays(mgp.gatePassDate, todayStr);
      const overdueDay =
        pendingQty > 0 && mgp.returnDate && todayStr > mgp.returnDate
          ? diffDays(mgp.returnDate, todayStr)
          : 0;

      // Rcv Return Date: final receive transaction date when all items are fully received
      const finalRcvReturnDate =
        receiveStatus === "Completed" && latestSubmittedTxn
          ? latestSubmittedTxn.rcvReturnDate
          : "—";

      return {
        mgp,
        txns: allTxns,
        totalQty,
        prevRecvQty,
        totalReceivedSoFar: prevRecvQty,
        pendingQty,
        receiveStatus,
        appStatus,
        regionCompany,
        regionArea,
        pendingDay,
        overdueDay,
        finalRcvReturnDate,
      };
    });
  }, [returnableMasterGPs, receives]);

  const [pageMode, setPageMode] = useState<"list" | "receive" | "view-txn" | "edit-txn">("list");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Receive Entry Form State
  const [selectedMgpId, setSelectedMgpId] = useState<string>("");
  const [mgpDropdownOpen, setMgpDropdownOpen] = useState(false);
  const [mgpSearchQuery, setMgpSearchQuery] = useState("");
  const mgpDropdownRef = useRef<HTMLDivElement>(null);

  const [editingTxnId, setEditingTxnId] = useState<string | null>(null);
  const [returnReceiveId, setReturnReceiveId] = useState("");
  const [returnableGatePassNo, setReturnableGatePassNo] = useState("");
  const [rcvReturnDate, setRcvReturnDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [approxReturnDate, setApproxReturnDate] = useState("");
  const [note, setNote] = useState("");
  const [receiveItems, setReceiveItems] = useState<ReturnableReceiveItem[]>([]);

  // MRR-style Attachment Modal State
  const [attachments, setAttachments] = useState<ReturnableAttachment[]>([]);
  const [attachmentModalOpen, setAttachmentModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadNote, setUploadNote] = useState("");
  const [uploadError, setUploadError] = useState("");

  // Detail Modal & Print Modal
  const [detailModalMgpId, setDetailModalMgpId] = useState<string | null>(null);
  const [printModalTxn, setPrintModalTxn] = useState<ReturnableGatePassReceive | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (mgpDropdownRef.current && !mgpDropdownRef.current.contains(e.target as Node)) {
        setMgpDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const populateReceiveFormForMgp = (mgp: MasterGatePassRequisition, excludeTxnId?: string) => {
    setSelectedMgpId(mgp.id);
    setApproxReturnDate(mgp.returnDate || "");

    const existingTxns = receives.filter(
      (r) =>
        (r.masterGatePassId === mgp.id || r.mainGatePassNo === mgp.masterGatePassNo) &&
        r.id !== excludeTxnId &&
        (r.appStatus || "Pending") !== "Draft"
    );

    const items: ReturnableReceiveItem[] = (mgp.items || [])
      .map((item) => {
        const prevRecv = existingTxns.reduce((sum, txn) => {
          const match = (txn.items || []).find((ti) => ti.itemId === item.id);
          return sum + (match ? Number(match.receivingNow) || 0 : 0);
        }, 0);
        const sentQty = Number(item.qty) || 0;
        return {
          itemId: item.id,
          product: item.productDescription,
          serialNo: item.serialNo || "—",
          unit: item.uom,
          sentQty,
          prevReceivedQty: prevRecv,
          receivingNow: 0,
          remarks: item.remarks || "",
        };
      })
      // Hide items whose quantities have already been fully received when creating a new receive
      .filter((it) => it.sentQty - it.prevReceivedQty > 0);

    setReceiveItems(items);
  };

  const handleOpenReceive = (mgp: MasterGatePassRequisition) => {
    setEditingTxnId(null);
    setReturnReceiveId(generateNextReturnableReceiveNo(receives));
    setReturnableGatePassNo(""); // Manual entry required
    setRcvReturnDate(new Date().toISOString().split("T")[0]);
    setAttachments([]);
    setNote("");
    populateReceiveFormForMgp(mgp);
    setPageMode("receive");
  };

  const handleOpenTxn = (txn: ReturnableGatePassReceive, mode: "view-txn" | "edit-txn") => {
    setDetailModalMgpId(null);
    setEditingTxnId(txn.id);
    setSelectedMgpId(txn.masterGatePassId);
    setReturnReceiveId(txn.returnReceiveNo);
    setReturnableGatePassNo(txn.returnableGatePassNo || "");
    setRcvReturnDate(txn.rcvReturnDate);
    setApproxReturnDate(txn.approxReturnDate);
    setAttachments(txn.attachments ? [...txn.attachments] : []);
    setNote(txn.note || "");
    setReceiveItems(txn.items ? txn.items.map((it) => ({ ...it })) : []);
    setPageMode(mode);
  };

  // MRR-style Attachment handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFile(file);
    if (!uploadTitle.trim()) {
      setUploadTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
    setUploadError("");
  };

  const handleUploadAttachment = () => {
    if (!uploadFile) {
      setUploadError("Please select a file to upload.");
      return;
    }
    if (!uploadTitle.trim()) {
      setUploadError("Please enter an Attachment Title.");
      return;
    }

    const sizeStr =
      uploadFile.size < 1024 * 1024
        ? `${Math.max(1, Math.round(uploadFile.size / 1024))} KB`
        : `${(uploadFile.size / (1024 * 1024)).toFixed(2)} MB`;

    const reader = new FileReader();
    reader.onload = () => {
      const newAtt: ReturnableAttachment = {
        id: `att-${Date.now()}`,
        fileName: uploadFile.name,
        title: uploadTitle.trim(),
        note: uploadNote.trim() || undefined,
        fileSize: sizeStr,
        uploadedBy: "Ruhul Amin Saikot",
        uploadTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        dataUrl: typeof reader.result === "string" ? reader.result : undefined,
      };
      setAttachments((prev) => [...prev, newAtt]);
      setUploadFile(null);
      setUploadTitle("");
      setUploadNote("");
      setUploadError("");
      toast.success(`Attached "${newAtt.title}".`);
    };
    reader.readAsDataURL(uploadFile);
  };

  const handleDeleteAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleDownloadAttachment = (att: ReturnableAttachment) => {
    const link = document.createElement("a");
    if (att.dataUrl && (att.dataUrl.startsWith("data:") || att.dataUrl.startsWith("blob:"))) {
      link.href = att.dataUrl;
    } else {
      const blob = new Blob([`Returnable Gate Pass Attachment: ${att.title}`], {
        type: "text/plain;charset=utf-8",
      });
      link.href = URL.createObjectURL(blob);
    }
    link.download = att.fileName || `${att.title}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReceivingNowChange = (index: number, valStr: string) => {
    const val = valStr === "" ? 0 : Math.max(0, Number(valStr));
    setReceiveItems((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, receivingNow: val } : row))
    );
  };

  const handleSaveReceive = (isSubmit: boolean) => {
    const mgp = returnableMasterGPs.find((m) => m.id === selectedMgpId);
    if (!mgp) {
      toast.error("Please select a Gate Pass No (Returnable).");
      return;
    }
    if (isSubmit && !returnableGatePassNo.trim()) {
      toast.error("Please enter Returnable Gate Pass No.");
      return;
    }
    if (!rcvReturnDate) {
      toast.error("Rcv. Return date is required.");
      return;
    }

    for (const item of receiveItems) {
      const remaining = Math.max(0, item.sentQty - item.prevReceivedQty);
      if (item.receivingNow > remaining) {
        toast.error(
          `"${item.product}" Receiving Now (${item.receivingNow}) cannot exceed Remaining Qty (${remaining}).`
        );
        return;
      }
    }

    const totalReceiveQty = receiveItems.reduce((s, it) => s + (Number(it.receivingNow) || 0), 0);
    if (isSubmit && totalReceiveQty <= 0) {
      toast.error("Please enter Receiving Now quantity (> 0) for at least one item.");
      return;
    }

    const totalReturnQty = receiveItems.reduce((s, it) => s + (Number(it.sentQty) || 0), 0);
    const totalPrevQty = receiveItems.reduce((s, it) => s + (Number(it.prevReceivedQty) || 0), 0);
    const remainingQty = Math.max(0, totalReturnQty - totalPrevQty - totalReceiveQty);
    const nextAppStatus: ReturnableGatePassReceive["appStatus"] = isSubmit ? "Pending" : "Draft";

    const latest = getStoredReturnableReceives();

    if (pageMode === "edit-txn" && editingTxnId) {
      const updated = latest.map((txn) =>
        txn.id === editingTxnId
          ? {
              ...txn,
              returnableGatePassNo: returnableGatePassNo.trim(),
              rcvReturnDate,
              approxReturnDate,
              note: note.trim(),
              attachments,
              items: receiveItems,
              totalReturnQty,
              totalReceiveQty,
              remainingQty,
              appStatus: nextAppStatus,
              updatedAt: new Date().toISOString(),
            }
          : txn
      );
      setStoredReturnableReceives(updated);
      setReceives(updated);
      toast.success(
        isSubmit
          ? `Return Receive "${returnReceiveId}" submitted successfully!`
          : `Return Receive "${returnReceiveId}" draft updated.`
      );
      setPageMode("list");
      return;
    }

    const uniqueReceiveNo = generateNextReturnableReceiveNo(latest);
    const newTxn: ReturnableGatePassReceive = {
      id: `rgp-txn-${Date.now()}`,
      returnReceiveNo: uniqueReceiveNo,
      masterGatePassId: mgp.id,
      mainGatePassNo: mgp.masterGatePassNo,
      returnableGatePassNo: returnableGatePassNo.trim(),
      rcvReturnDate,
      approxReturnDate,
      note: note.trim(),
      attachments,
      items: receiveItems,
      totalReturnQty,
      totalReceiveQty,
      remainingQty,
      appStatus: nextAppStatus,
      createdBy: "Ruhul Amin Saikot",
      createdAt: new Date().toISOString(),
    };

    const updated = [...latest, newTxn];
    setStoredReturnableReceives(updated);
    setReceives(updated);
    toast.success(
      isSubmit
        ? `Return Receive "${newTxn.returnReceiveNo}" submitted successfully!`
        : `Return Receive "${newTxn.returnReceiveNo}" saved as Draft.`
    );
    setPageMode("list");
  };

  const metrics = useMemo(() => {
    return {
      total: enrichedRows.length,
      pending: enrichedRows.filter((r) => r.receiveStatus === "Pending").length,
      partial: enrichedRows.filter((r) => r.receiveStatus === "Partial").length,
      completed: enrichedRows.filter((r) => r.receiveStatus === "Completed").length,
    };
  }, [enrichedRows]);

  const filteredRows = useMemo(() => {
    return enrichedRows.filter((row) => {
      if (statusFilter !== "All" && row.receiveStatus !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        row.mgp.masterGatePassNo.toLowerCase().includes(q) ||
        row.mgp.department.toLowerCase().includes(q) ||
        row.mgp.sendTo.toLowerCase().includes(q)
      );
    });
  }, [enrichedRows, statusFilter, searchQuery]);

  const detailRow = useMemo(() => {
    if (!detailModalMgpId) return null;
    return enrichedRows.find((r) => r.mgp.id === detailModalMgpId) || null;
  }, [enrichedRows, detailModalMgpId]);

  const selectedMgpObj = useMemo(() => {
    return returnableMasterGPs.find((m) => m.id === selectedMgpId) || null;
  }, [returnableMasterGPs, selectedMgpId]);

  const printModalMgp = useMemo(() => {
    if (!printModalTxn) return null;
    return (
      masterGatePasses.find(
        (m) =>
          m.id === printModalTxn.masterGatePassId ||
          m.masterGatePassNo === printModalTxn.mainGatePassNo
      ) || null
    );
  }, [printModalTxn, masterGatePasses]);

  return (
    <div className="flex h-screen bg-background font-sans antialiased text-foreground overflow-hidden">
      <GatePassSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <GatePassTopbar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card p-4 rounded-2xl border border-border/80 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <RotateCcw className="size-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase text-amber-600 dark:text-amber-400 tracking-wider">
                    Returnable Gate Pass
                  </span>
                  <span className="text-muted-foreground/40">•</span>
                  <span className="text-xs text-muted-foreground font-semibold">
                    {pageMode === "list" ? "Returnable Register" : "Return Receive Entry"}
                  </span>
                </div>
                <h1 className="text-xl font-black text-foreground tracking-tight">
                  {pageMode === "list"
                    ? "Returnable Gate Pass List"
                    : pageMode === "view-txn"
                      ? `View Receive: ${returnReceiveId}`
                      : pageMode === "edit-txn"
                        ? `Edit Receive: ${returnReceiveId}`
                        : "Returnable Gate Pass Receive Entry"}
                </h1>
              </div>
            </div>
          </div>

          {/* LIST VIEW */}
          {pageMode === "list" && (
            <div className="space-y-6">
              {/* Summary Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Total Returnable
                    </div>
                    <div className="text-xl font-black text-foreground mt-0.5">{metrics.total}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                    <RotateCcw className="size-4" />
                  </div>
                </div>

                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Pending
                    </div>
                    <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
                      {metrics.pending}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                    <Clock className="size-4" />
                  </div>
                </div>

                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Partial
                    </div>
                    <div className="text-xl font-black text-blue-600 dark:text-blue-400 mt-0.5">
                      {metrics.partial}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                    <PackageCheck className="size-4" />
                  </div>
                </div>

                <div className="bg-card p-4 rounded-xl border border-border/80 shadow-2xs flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-muted-foreground uppercase">
                      Completed
                    </div>
                    <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {metrics.completed}
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                    <CheckCircle2 className="size-4" />
                  </div>
                </div>
              </div>

              {/* Filters & Table */}
              <div className="bg-card rounded-2xl border border-border/80 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-border/70 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                    <div className="relative w-full sm:w-64">
                      <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search Master GP, Dept..."
                        className="w-full pl-8.5 pr-8 h-8.5 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <X className="size-3" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg border border-border/60">
                      {["All", "Pending", "Partial", "Completed"].map((st) => (
                        <button
                          type="button"
                          key={st}
                          onClick={() => setStatusFilter(st)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                            statusFilter === st
                              ? "bg-card text-amber-500 shadow-2xs font-extrabold"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground font-medium">
                    Showing <span className="font-bold text-foreground">{filteredRows.length}</span>{" "}
                    returnable Gate Passes
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[1320px]">
                    <thead className="bg-muted/50 border-b border-border/70 text-[10.5px] font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="py-3 px-2.5">Action</th>
                        <th className="py-3 px-2.5 text-center">Detail</th>
                        <th className="py-3 px-2.5">Receive Status</th>
                        <th className="py-3 px-2.5">App Status</th>
                        <th className="py-3 px-2.5">Region</th>
                        <th className="py-3 px-2.5">Department</th>
                        <th className="py-3 px-2.5">Master Gate Pass No.</th>
                        <th className="py-3 px-2.5">Date</th>
                        <th className="py-3 px-2.5 text-right">Total Return QTY</th>
                        <th className="py-3 px-2.5 text-right">Prev Recv Qty</th>
                        <th className="py-3 px-2.5 text-right">Pending Qty</th>
                        <th className="py-3 px-2.5">Approx Return Date</th>
                        <th className="py-3 px-2.5">Rcv Return Date</th>
                        <th className="py-3 px-2.5 text-center">Pending Day</th>
                        <th className="py-3 px-2.5 text-center">Overdue Day</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {filteredRows.length === 0 ? (
                        <tr>
                          <td colSpan={15} className="py-12 text-center text-muted-foreground">
                            No Approved Returnable Master Gate Passes found.
                          </td>
                        </tr>
                      ) : (
                        filteredRows.map((row) => (
                          <tr key={row.mgp.id} className="hover:bg-muted/30 transition-colors">
                            <td className="py-2.5 px-2.5 whitespace-nowrap">
                              {row.receiveStatus === "Completed" ? (
                                <span className="text-[10px] font-bold text-emerald-600">
                                  Received
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleOpenReceive(row.mgp)}
                                  className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold transition shadow-2xs cursor-pointer"
                                >
                                  Receive
                                </button>
                              )}
                            </td>
                            <td className="py-2.5 px-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => setDetailModalMgpId(row.mgp.id)}
                                title="View Return Receive Transactions"
                                className="size-6 rounded-md bg-amber-500/15 hover:bg-amber-500 text-amber-700 hover:text-white font-extrabold text-[11px] transition cursor-pointer inline-flex items-center justify-center"
                              >
                                D
                              </button>
                            </td>
                            <td className="py-2.5 px-2.5 whitespace-nowrap">
                              <span
                                className={`text-[9.5px] font-extrabold px-2 py-0.5 rounded-full border ${
                                  row.receiveStatus === "Completed"
                                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                    : row.receiveStatus === "Partial"
                                      ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                                      : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                }`}
                              >
                                {row.receiveStatus}
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5 whitespace-nowrap">
                              <span
                                className={`text-[9.5px] font-extrabold px-2 py-0.5 rounded-full border ${
                                  row.appStatus === "Approved"
                                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                    : row.appStatus === "Pending"
                                      ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                                      : row.appStatus === "Returned"
                                        ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                                        : row.appStatus === "Rejected"
                                          ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
                                          : "bg-slate-500/10 text-slate-600 border-slate-500/20"
                                }`}
                              >
                                {row.appStatus}
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5 whitespace-nowrap">
                              <div className="font-semibold text-foreground">{row.regionCompany}</div>
                              <div className="text-[10px] text-muted-foreground">{row.regionArea}</div>
                            </td>
                            <td className="py-2.5 px-2.5 whitespace-nowrap">
                              {row.mgp.department}
                            </td>
                            <td className="py-2.5 px-2.5 font-mono font-bold text-foreground whitespace-nowrap">
                              {row.mgp.masterGatePassNo}
                            </td>
                            <td className="py-2.5 px-2.5 font-mono whitespace-nowrap">
                              {row.mgp.gatePassDate}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-mono font-bold">
                              {row.totalQty}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-blue-600">
                              {row.prevRecvQty}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-mono font-bold text-amber-600">
                              {row.pendingQty}
                            </td>
                            <td className="py-2.5 px-2.5 font-mono whitespace-nowrap">
                              {row.mgp.returnDate || "—"}
                            </td>
                            <td className="py-2.5 px-2.5 font-mono whitespace-nowrap">
                              {row.finalRcvReturnDate}
                            </td>
                            <td className="py-2.5 px-2.5 text-center font-mono">
                              {row.pendingDay}
                            </td>
                            <td className="py-2.5 px-2.5 text-center font-mono">
                              <span
                                className={
                                  row.overdueDay > 0 ? "text-rose-600 font-bold" : "text-muted-foreground"
                                }
                              >
                                {row.overdueDay}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* RECEIVE ENTRY FORM */}
          {pageMode !== "list" && (
            <div className="bg-card rounded-2xl border border-border/80 p-5 lg:p-7 shadow-xs space-y-7">
              <div className="flex items-center justify-between pb-4 border-b border-border/70">
                <button
                  type="button"
                  onClick={() => setPageMode("list")}
                  className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition cursor-pointer"
                >
                  <ArrowLeft className="size-4" />
                  <span>Back to Returnable Gate Pass List</span>
                </button>
              </div>

              {/* Section A: Returnable Gate Pass Info */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                  <RotateCcw className="size-4 text-amber-500" />
                  <h2 className="text-sm font-bold text-foreground">
                    Returnable Gate Pass Info
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                  {/* Gate Pass No (Returnable)* Searchable Dropdown */}
                  <div className="relative" ref={mgpDropdownRef}>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Gate Pass No (Returnable) <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      disabled={pageMode !== "receive"}
                      onClick={() => setMgpDropdownOpen((prev) => !prev)}
                      className="w-full h-8.5 px-2.5 rounded-lg border border-border/80 bg-background text-xs font-mono font-bold flex items-center justify-between gap-1.5 outline-none disabled:opacity-70 cursor-pointer"
                    >
                      <span className="truncate">
                        {selectedMgpObj ? selectedMgpObj.masterGatePassNo : "Select Gate Pass..."}
                      </span>
                      <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
                    </button>

                    {mgpDropdownOpen && pageMode === "receive" && (
                      <div className="absolute left-0 right-0 z-50 mt-1 min-w-[240px] bg-card border border-border rounded-xl shadow-xl overflow-hidden">
                        <div className="p-1.5 border-b border-border/70 bg-muted/30">
                          <div className="relative">
                            <Search className="size-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input
                              type="text"
                              autoFocus
                              value={mgpSearchQuery}
                              onChange={(e) => setMgpSearchQuery(e.target.value)}
                              placeholder="Search MGP No..."
                              className="w-full pl-7 pr-2 py-1 text-xs bg-background border border-border rounded-md outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>
                        <div className="max-h-48 overflow-y-auto p-1 space-y-0.5">
                          {returnableMasterGPs
                            .filter(
                              (m) =>
                                !mgpSearchQuery.trim() ||
                                m.masterGatePassNo
                                  .toLowerCase()
                                  .includes(mgpSearchQuery.toLowerCase()) ||
                                m.sendTo.toLowerCase().includes(mgpSearchQuery.toLowerCase())
                            )
                            .map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  populateReceiveFormForMgp(m);
                                  setMgpDropdownOpen(false);
                                  setMgpSearchQuery("");
                                }}
                                className={`w-full px-2.5 py-1.5 rounded-md text-xs text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                                  m.id === selectedMgpId
                                    ? "bg-amber-500/12 text-amber-600 font-bold"
                                    : "hover:bg-muted text-foreground"
                                }`}
                              >
                                <div className="truncate">
                                  <div className="font-mono font-bold">{m.masterGatePassNo}</div>
                                  <div className="text-[10px] text-muted-foreground truncate">
                                    {m.sendTo}
                                  </div>
                                </div>
                                {m.id === selectedMgpId && <Check className="size-3 shrink-0" />}
                              </button>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Receive ID (Auto)
                    </label>
                    <input
                      type="text"
                      disabled
                      value={returnReceiveId}
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-muted/50 text-xs font-mono font-bold text-muted-foreground outline-none cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Returnable Gate Pass No <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={pageMode === "view-txn"}
                      value={returnableGatePassNo}
                      onChange={(e) => setReturnableGatePassNo(e.target.value)}
                      placeholder="Enter Gate Pass No."
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-mono font-bold focus:border-amber-500 outline-none disabled:opacity-70"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Rcv. Return <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      disabled={pageMode === "view-txn"}
                      value={rcvReturnDate}
                      onChange={(e) => setRcvReturnDate(e.target.value)}
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-background text-xs font-medium focus:border-amber-500 outline-none disabled:opacity-70"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Approximate Return Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      disabled
                      value={approxReturnDate}
                      className="w-full h-8.5 px-3 rounded-lg border border-border/80 bg-muted/50 text-xs font-medium text-muted-foreground outline-none cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-foreground">
                      Attachment
                    </label>
                    <button
                      type="button"
                      onClick={() => setAttachmentModalOpen(true)}
                      className="w-full h-8.5 px-3 rounded-lg border border-teal-500/40 bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Paperclip className="size-3.5" />
                      <span>Attachments ({attachments.length})</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Section B: Item Return Details */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-border/50">
                  <Layers className="size-4 text-amber-500" />
                  <h2 className="text-sm font-bold text-foreground">Item Return Details</h2>
                </div>

                <div className="rounded-xl border border-border/70 overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[940px]">
                    <thead className="bg-muted/50 border-b border-border/70 text-[11px] font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="py-2.5 px-3 w-12">SL</th>
                        <th className="py-2.5 px-3">Product</th>
                        <th className="py-2.5 px-3 w-36">Product Serial No.</th>
                        <th className="py-2.5 px-3 w-20 text-center">Unit</th>
                        <th className="py-2.5 px-3 w-24 text-right">Sent Qty</th>
                        <th className="py-2.5 px-3 w-32 text-right">Prev Received Qty</th>
                        <th className="py-2.5 px-3 w-28 text-right">Remaining Qty</th>
                        <th className="py-2.5 px-3 w-32 text-right">Receiving Now *</th>
                        <th className="py-2.5 px-3">Remarks</th>
                        {pageMode !== "view-txn" && (
                          <th className="py-2.5 px-3 w-16 text-right">Action</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {receiveItems.length === 0 ? (
                        <tr>
                          <td
                            colSpan={pageMode !== "view-txn" ? 10 : 9}
                            className="py-8 text-center text-muted-foreground"
                          >
                            All items for this Gate Pass have already been fully received.
                          </td>
                        </tr>
                      ) : (
                        receiveItems.map((item, idx) => {
                          const remainingQty = Math.max(0, item.sentQty - item.prevReceivedQty);
                          return (
                            <tr key={item.itemId || idx} className="hover:bg-muted/25">
                              <td className="py-2.5 px-3 font-bold text-muted-foreground">
                                {idx + 1}
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-foreground">
                                {item.product}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-muted-foreground">
                                {item.serialNo}
                              </td>
                              <td className="py-2.5 px-3 text-center font-semibold">{item.unit}</td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold">
                                {item.sentQty}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono">
                                {item.prevReceivedQty}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-600">
                                {remainingQty}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                {pageMode === "view-txn" ? (
                                  <span className="font-mono font-bold text-blue-600">
                                    {item.receivingNow}
                                  </span>
                                ) : (
                                  <input
                                    type="number"
                                    min={0}
                                    max={remainingQty}
                                    step="any"
                                    disabled={remainingQty === 0}
                                    value={item.receivingNow === 0 ? "" : item.receivingNow}
                                    onChange={(e) => handleReceivingNowChange(idx, e.target.value)}
                                    placeholder={`Max ${remainingQty}`}
                                    className="w-full h-8 px-2.5 rounded-md border border-border/80 bg-background text-xs font-mono font-bold text-right focus:border-amber-500 outline-none disabled:opacity-50"
                                  />
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-muted-foreground">
                                {item.remarks || "—"}
                              </td>
                              {pageMode !== "view-txn" && (
                                <td className="py-2.5 px-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setReceiveItems((prev) =>
                                        prev.filter((_, rIdx) => rIdx !== idx)
                                      )
                                    }
                                    title="Delete item row"
                                    className="p-1 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition cursor-pointer"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1 text-foreground">Note</label>
                  <textarea
                    rows={2}
                    disabled={pageMode === "view-txn"}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Enter receive remarks or condition notes..."
                    className="w-full p-2.5 rounded-lg border border-border/80 bg-background text-xs resize-none focus:border-amber-500 outline-none disabled:opacity-70"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/70">
                <button
                  type="button"
                  onClick={() => setPageMode("list")}
                  className="px-4 py-2 rounded-xl border border-border/80 bg-card hover:bg-muted text-foreground text-xs font-bold transition cursor-pointer"
                >
                  {pageMode === "view-txn" ? "Close" : "Cancel"}
                </button>
                {pageMode !== "view-txn" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSaveReceive(false)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-bold transition cursor-pointer"
                    >
                      <Save className="size-4" />
                      <span>Save as Draft</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveReceive(true)}
                      className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                    >
                      <Send className="size-4" />
                      <span>{pageMode === "edit-txn" ? "Update" : "Submit"}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* DETAIL MODAL ("D" Button) */}
      {detailRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/30">
              <div>
                <h3 className="text-base font-extrabold text-foreground">
                  Return Receive Transactions — {detailRow.mgp.masterGatePassNo}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Total Sent: {detailRow.totalQty} • Total Received: {detailRow.totalReceivedSoFar} •
                  Pending: {detailRow.pendingQty}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalMgpId(null)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-muted/50 border-b border-border text-[11px] font-bold text-muted-foreground uppercase">
                    <th className="py-2.5 px-3">Return Gate Pass No.</th>
                    <th className="py-2.5 px-3">Return Receive No.</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3 text-right">Return Qty</th>
                    <th className="py-2.5 px-3 text-right">Receive Qty</th>
                    <th className="py-2.5 px-3 text-right">Remaining Qty</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {detailRow.txns.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-muted-foreground">
                        No return receive transactions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    detailRow.txns.map((txn) => (
                      <tr key={txn.id} className="hover:bg-muted/30">
                        <td className="py-2.5 px-3 font-mono font-bold text-foreground">
                          {txn.returnableGatePassNo || "—"}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-sky-600 dark:text-sky-400">
                          {txn.returnReceiveNo}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-muted-foreground">
                          {txn.rcvReturnDate}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono">{txn.totalReturnQty}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-600">
                          {txn.totalReceiveQty}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-600">
                          {txn.remainingQty}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted border border-border">
                            {txn.appStatus || "Pending"}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setDetailModalMgpId(null);
                                setPrintModalTxn(txn);
                              }}
                              title="Print Return Receive Report"
                              className="p-1.5 rounded-lg hover:bg-primary/10 text-primary cursor-pointer"
                            >
                              <Printer className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenTxn(txn, "view-txn")}
                              title="View Receive"
                              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              <Eye className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenTxn(txn, "edit-txn")}
                              title="Edit Receive"
                              className="p-1.5 rounded-lg hover:bg-muted text-amber-500 hover:text-amber-600 cursor-pointer"
                            >
                              <Edit className="size-3.5" />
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
        </div>
      )}

      {/* DOCUMENT STORAGE — MRR-STYLE ATTACHMENTS MODAL */}
      {attachmentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-card border border-border rounded-2xl w-full max-w-4xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 border border-teal-500/20">
                  <Paperclip className="size-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    Document Storage — Returnable Gate Pass Attachments
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Receive ID: <span className="font-mono font-bold">{returnReceiveId}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAttachmentModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {pageMode !== "view-txn" && (
              <div className="p-4 rounded-xl bg-muted/30 border border-border space-y-3">
                {uploadError && (
                  <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">
                      Select File *
                    </label>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="w-full text-xs text-muted-foreground file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">
                      Attachment Title *
                    </label>
                    <input
                      type="text"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      placeholder="e.g. Signed Return Challan"
                      className="w-full px-2.5 py-1.5 bg-background border border-border rounded-lg outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">
                      Note / Remarks
                    </label>
                    <input
                      type="text"
                      value={uploadNote}
                      onChange={(e) => setUploadNote(e.target.value)}
                      placeholder="Optional remarks"
                      className="w-full px-2.5 py-1.5 bg-background border border-border rounded-lg outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleUploadAttachment}
                    className="px-4 py-1.5 rounded-lg text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Upload className="size-3.5" /> Upload File
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <span className="text-[11px] font-bold text-foreground uppercase tracking-wider block">
                Attached Documents ({attachments.length})
              </span>
              <div className="rounded-xl border border-border overflow-hidden max-h-64 overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-muted/70 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border">
                      <th className="py-2.5 px-3 w-10 text-center font-bold">SL</th>
                      {pageMode !== "view-txn" && (
                        <th className="py-2.5 px-2 w-12 text-center font-bold">Remove</th>
                      )}
                      <th className="py-2.5 px-3 font-bold">Document Title</th>
                      <th className="py-2.5 px-3 font-bold">Note</th>
                      <th className="py-2.5 px-3 font-bold">Uploaded By</th>
                      <th className="py-2.5 px-3 font-bold text-center w-24">Upload Time</th>
                      <th className="py-2.5 px-3 font-bold text-right w-20">Size</th>
                      <th className="py-2.5 px-3 font-bold text-center w-24">Download</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {attachments.length > 0 ? (
                      attachments.map((att, idx) => (
                        <tr key={att.id || idx} className="hover:bg-muted/30">
                          <td className="py-2 px-3 text-center text-muted-foreground font-bold">
                            {idx + 1}
                          </td>
                          {pageMode !== "view-txn" && (
                            <td className="py-2 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleDeleteAttachment(att.id)}
                                className="p-1 text-muted-foreground hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </td>
                          )}
                          <td className="py-2 px-3">
                            <div className="font-semibold text-foreground">{att.title}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">
                              {att.fileName}
                            </div>
                          </td>
                          <td className="py-2 px-3 text-muted-foreground">{att.note || "—"}</td>
                          <td className="py-2 px-3">{att.uploadedBy}</td>
                          <td className="py-2 px-3 text-center font-mono text-[11px]">
                            {att.uploadTime}
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-[11px]">
                            {att.fileSize}
                          </td>
                          <td className="py-2 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDownloadAttachment(att)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-500/10 text-teal-700 border border-teal-500/30 hover:bg-teal-500/20 cursor-pointer"
                            >
                              <Download className="size-3" />
                              Download
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={pageMode !== "view-txn" ? 8 : 7}
                          className="py-6 text-center text-muted-foreground italic"
                        >
                          No documents attached yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setAttachmentModalOpen(false)}
                className="px-4 py-2 bg-muted text-foreground hover:bg-muted/80 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RETURNABLE GATE PASS PRINT REPORT MODAL */}
      <ReturnableGatePassPrintModal
        isOpen={Boolean(printModalTxn)}
        onClose={() => setPrintModalTxn(null)}
        txn={printModalTxn}
        mgp={printModalMgp}
      />
    </div>
  );
}
