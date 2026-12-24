import { useState, useMemo, useEffect } from "react";
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { ProcurementSidebar } from "@/components/dashboard/ProcurementSidebar";
import { ProcurementTopbar } from "@/components/dashboard/ProcurementTopbar";
import {
  FileText,
  Landmark,
  Save,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Package,
  Search,
  Eye,
  X,
  ArrowLeft,
  Calculator,
  Printer,
  Check,
  Ship,
  Paperclip,
} from "lucide-react";
import { toast } from "sonner";
import {
  DocumentStorageAttachmentControl,
  DocumentStorageAttachment,
} from "@/components/shared/DocumentStorageAttachmentControl";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  ImportLC,
  ImportLCPIRef,
  LCType,
  LCSourceType,
  AllowedStatus,
  ImportDocStatus,
  ProformaInvoice,
  ProformaInvoiceItem,
  IMPORT_CURRENCIES,
  INCOTERMS_OPTIONS,
  IMPORT_PAYMENT_TERMS,
  LC_CATEGORY_OPTIONS,
  IMPORT_BANK_OPTIONS,
  PORT_OF_LOADING_OPTIONS,
  PORT_OF_DISCHARGE_OPTIONS,
  IMPORT_COUNTRY_OPTIONS,
  getStoredProformaInvoices,
  getStoredImportLCs,
  setStoredImportLCs,
  generateNextLcNumber,
} from "@/lib/procurement-import-data";

export const Route = createFileRoute("/procurement-import-lc-new")({
  head: () => ({
    meta: [
      { title: "Import LC Creation — Import Management | CRIPTON Procurement" },
      {
        name: "description",
        content: "Create, edit, preview, and submit Import Letters of Credit linked to approved Proforma Invoices.",
      },
    ],
  }),
  component: ImportLCCreationPage,
});

function ImportLCCreationPage() {
  const navigate = useNavigate();
  const searchParams = useSearch({ strict: false }) as {
    mode?: string;
    id?: string;
    preview?: string;
  };
  const mode = (searchParams?.mode as "create" | "edit" | "view") || "create";
  const editId = searchParams?.id || "";
  const isViewMode = mode === "view";

  const existingLCs = useMemo(() => getStoredImportLCs(), []);
  const editingRecord = useMemo(
    () => (editId ? existingLCs.find((l) => l.id === editId) : undefined),
    [editId, existingLCs]
  );

  const approvedPIs = useMemo(
    () => getStoredProformaInvoices().filter((p) => p.status === "Approved"),
    []
  );

  // LC Basic Info
  const [lcNumber, setLcNumber] = useState<string>(
    () => editingRecord?.lcNumber || generateNextLcNumber(existingLCs)
  );
  const [lcDate, setLcDate] = useState<string>(
    () => editingRecord?.lcDate || new Date().toISOString().split("T")[0]
  );
  const [lcSource, setLcSource] = useState<LCSourceType>(
    () => editingRecord?.lcSource || "Import Foreign"
  );
  const [lcType, setLcType] = useState<LCType>(() => editingRecord?.lcType || "Sight");
  const [lcCategory, setLcCategory] = useState<string>(
    () => editingRecord?.lcCategory || LC_CATEGORY_OPTIONS[0]
  );
  const [lcOpeningBank, setLcOpeningBank] = useState<string>(
    () => editingRecord?.lcOpeningBank || IMPORT_BANK_OPTIONS[0].bank
  );
  const [bankBranch, setBankBranch] = useState<string>(
    () => editingRecord?.bankBranch || IMPORT_BANK_OPTIONS[0].branch
  );
  const [beneficiarySupplierId, setBeneficiarySupplierId] = useState<string>(
    () => editingRecord?.beneficiarySupplierId || ""
  );
  const [beneficiarySupplierName, setBeneficiarySupplierName] = useState<string>(
    () => editingRecord?.beneficiarySupplierName || ""
  );
  const [applicantCompany, setApplicantCompany] = useState<string>(
    () => editingRecord?.applicantCompany || ""
  );
  const [applicantAddress, setApplicantAddress] = useState<string>(
    () =>
      editingRecord?.applicantAddress ||
      "Khan ABC Tradeplex, House#37, Road#2, Dhanmondi, Dhaka-1205"
  );
  const [company, setCompany] = useState<string>(() => editingRecord?.company || "");
  const [area, setArea] = useState<string>(() => editingRecord?.area || "");
  const [deliveryWarehouseId, setDeliveryWarehouseId] = useState<string>(
    () => editingRecord?.deliveryWarehouseId || ""
  );
  const [deliveryWarehouseName, setDeliveryWarehouseName] = useState<string>(
    () => editingRecord?.deliveryWarehouseName || ""
  );
  const [warehouseAddress, setWarehouseAddress] = useState<string>(
    () => editingRecord?.warehouseAddress || ""
  );
  const [currency, setCurrency] = useState<string>(() => editingRecord?.currency || "USD");
  const [exchangeRate, setExchangeRate] = useState<number>(
    () => editingRecord?.exchangeRate ?? 122.5
  );

  // PI Reference Selection (Supplier-Wise)
  const [selectedSupplierName, setSelectedSupplierName] = useState<string>(
    () => editingRecord?.beneficiarySupplierName || ""
  );
  const [piRefs, setPiRefs] = useState<ImportLCPIRef[]>(() => editingRecord?.piRefs || []);
  const [piDropdownOpen, setPiDropdownOpen] = useState(false);
  const [piSearchQuery, setPiSearchQuery] = useState("");

  // Commercial Info
  const [issuingBank, setIssuingBank] = useState<string>(
    () => editingRecord?.issuingBank || "Standard Chartered Bank, Dhaka"
  );
  const [advisingBank, setAdvisingBank] = useState<string>(
    () => editingRecord?.advisingBank || ""
  );
  const [negotiatingBank, setNegotiatingBank] = useState<string>(
    () => editingRecord?.negotiatingBank || "Any Bank in Beneficiary Country"
  );
  const [beneficiaryBank, setBeneficiaryBank] = useState<string>(
    () => editingRecord?.beneficiaryBank || ""
  );
  const [portOfLoading, setPortOfLoading] = useState<string>(
    () => editingRecord?.portOfLoading || ""
  );
  const [portOfDischarge, setPortOfDischarge] = useState<string>(
    () => editingRecord?.portOfDischarge || "Chattogram Sea Port, Bangladesh"
  );
  const [countryOfOrigin, setCountryOfOrigin] = useState<string>(
    () => editingRecord?.countryOfOrigin || ""
  );
  const [countryOfShipment, setCountryOfShipment] = useState<string>(
    () => editingRecord?.countryOfShipment || ""
  );
  const [incoterms, setIncoterms] = useState<string>(() => editingRecord?.incoterms || "");
  const [paymentTerms, setPaymentTerms] = useState<string>(
    () => editingRecord?.paymentTerms || ""
  );
  const [shipmentDate, setShipmentDate] = useState<string>(
    () => editingRecord?.shipmentDate || ""
  );
  const [latestShipmentDate, setLatestShipmentDate] = useState<string>(
    () => editingRecord?.latestShipmentDate || ""
  );
  const [expiryDate, setExpiryDate] = useState<string>(() => editingRecord?.expiryDate || "");
  const [expiryPlace, setExpiryPlace] = useState<string>(
    () => editingRecord?.expiryPlace || "Beneficiary Country"
  );
  const [partialShipment, setPartialShipment] = useState<AllowedStatus>(
    () => editingRecord?.partialShipment || "Not Allowed"
  );
  const [transshipment, setTransshipment] = useState<AllowedStatus>(
    () => editingRecord?.transshipment || "Allowed"
  );

  // Items & Financials
  const [items, setItems] = useState<ProformaInvoiceItem[]>(() => editingRecord?.items || []);
  const [piTotalValue, setPiTotalValue] = useState<number>(
    () => editingRecord?.piTotalValue ?? 0
  );
  const [freightCharges, setFreightCharges] = useState<number>(
    () => editingRecord?.freightCharges ?? 0
  );
  const [insurance, setInsurance] = useState<number>(() => editingRecord?.insurance ?? 0);
  const [bankCharges, setBankCharges] = useState<number>(() => editingRecord?.bankCharges ?? 0);
  const [otherCharges, setOtherCharges] = useState<number>(
    () => editingRecord?.otherCharges ?? 0
  );

  // Attachments & Additional Info
  const [piDocumentName, setPiDocumentName] = useState<string>(
    () => editingRecord?.piDocumentName || ""
  );
  const [proformaInvoiceCopyName, setProformaInvoiceCopyName] = useState<string>(
    () => editingRecord?.proformaInvoiceCopyName || ""
  );
  const [insuranceDocumentName, setInsuranceDocumentName] = useState<string>(
    () => editingRecord?.insuranceDocumentName || ""
  );
  const [attachments, setAttachments] = useState<DocumentStorageAttachment[]>(
    () => editingRecord?.attachments || []
  );
  const [termsAndConditions, setTermsAndConditions] = useState<string>(
    () =>
      editingRecord?.termsAndConditions ||
      "1. Full set of clean on-board Bills of Lading made out to the order of LC Opening Bank.\n2. Commercial Invoice and Packing List in 6 copies."
  );
  const [remarks, setRemarks] = useState<string>(() => editingRecord?.remarks || "");
  const [status, setStatus] = useState<ImportDocStatus>(() => editingRecord?.status || "Draft");
  const [previewOpen, setPreviewOpen] = useState<boolean>(
    () => searchParams?.preview === "1"
  );

  useEffect(() => {
    if (editingRecord) {
      setLcNumber(editingRecord.lcNumber);
      setLcDate(editingRecord.lcDate);
      setLcSource(editingRecord.lcSource || "Import Foreign");
      setLcType(editingRecord.lcType);
      setLcCategory(editingRecord.lcCategory);
      setLcOpeningBank(editingRecord.lcOpeningBank);
      setBankBranch(editingRecord.bankBranch);
      setBeneficiarySupplierId(editingRecord.beneficiarySupplierId);
      setBeneficiarySupplierName(editingRecord.beneficiarySupplierName);
      setSelectedSupplierName(editingRecord.beneficiarySupplierName);
      setApplicantCompany(editingRecord.applicantCompany);
      setApplicantAddress(editingRecord.applicantAddress);
      setCompany(editingRecord.company);
      setArea(editingRecord.area);
      setDeliveryWarehouseId(editingRecord.deliveryWarehouseId);
      setDeliveryWarehouseName(editingRecord.deliveryWarehouseName);
      setWarehouseAddress(editingRecord.warehouseAddress);
      setCurrency(editingRecord.currency);
      setExchangeRate(editingRecord.exchangeRate);
      setPiRefs(editingRecord.piRefs);
      setIssuingBank(editingRecord.issuingBank);
      setAdvisingBank(editingRecord.advisingBank);
      setNegotiatingBank(editingRecord.negotiatingBank);
      setBeneficiaryBank(editingRecord.beneficiaryBank);
      setPortOfLoading(editingRecord.portOfLoading);
      setPortOfDischarge(editingRecord.portOfDischarge);
      setCountryOfOrigin(editingRecord.countryOfOrigin);
      setCountryOfShipment(editingRecord.countryOfShipment);
      setIncoterms(editingRecord.incoterms);
      setPaymentTerms(editingRecord.paymentTerms);
      setShipmentDate(editingRecord.shipmentDate);
      setLatestShipmentDate(editingRecord.latestShipmentDate);
      setExpiryDate(editingRecord.expiryDate);
      setExpiryPlace(editingRecord.expiryPlace);
      setPartialShipment(editingRecord.partialShipment);
      setTransshipment(editingRecord.transshipment);
      setItems(editingRecord.items);
      setPiTotalValue(editingRecord.piTotalValue);
      setFreightCharges(editingRecord.freightCharges);
      setInsurance(editingRecord.insurance);
      setBankCharges(editingRecord.bankCharges);
      setOtherCharges(editingRecord.otherCharges);
      setPiDocumentName(editingRecord.piDocumentName);
      setProformaInvoiceCopyName(editingRecord.proformaInvoiceCopyName);
      setInsuranceDocumentName(editingRecord.insuranceDocumentName);
      setAttachments(editingRecord.attachments || []);
      setTermsAndConditions(editingRecord.termsAndConditions);
      setRemarks(editingRecord.remarks);
      setStatus(editingRecord.status);
    }
  }, [editingRecord]);

  const currencySymbol = useMemo(() => {
    return IMPORT_CURRENCIES.find((c) => c.code === currency)?.symbol || "$";
  }, [currency]);

  const handleOpeningBankChange = (bankName: string) => {
    setLcOpeningBank(bankName);
    const found = IMPORT_BANK_OPTIONS.find((b) => b.bank === bankName);
    if (found) {
      setBankBranch(found.branch);
      setIssuingBank(`${found.bank}, Dhaka`);
    }
  };

  // Recalculate all LC data from selected PIs
  const applySelectedPIs = (nextRefs: ImportLCPIRef[]) => {
    setPiRefs(nextRefs);
    if (nextRefs.length === 0) {
      setBeneficiarySupplierId("");
      setBeneficiarySupplierName("");
      setApplicantCompany("");
      setCompany("");
      setArea("");
      setDeliveryWarehouseId("");
      setDeliveryWarehouseName("");
      setWarehouseAddress("");
      setItems([]);
      setPiTotalValue(0);
      setFreightCharges(0);
      setInsurance(0);
      setOtherCharges(0);
      return;
    }

    const selectedPIObjects = nextRefs
      .map((r) => approvedPIs.find((p) => p.id === r.id))
      .filter((p): p is ProformaInvoice => Boolean(p));

    if (selectedPIObjects.length === 0) return;

    const primary = selectedPIObjects[0];
    setBeneficiarySupplierId(primary.supplierId);
    setBeneficiarySupplierName(primary.supplierName);
    setSelectedSupplierName(primary.supplierName);
    setLcSource(primary.lcSource || "Import Foreign");
    setApplicantCompany(primary.company);
    setCompany(primary.company);
    setArea(primary.area);
    setDeliveryWarehouseId(primary.deliveryWarehouseId);
    setDeliveryWarehouseName(primary.deliveryWarehouseName);
    setWarehouseAddress(primary.warehouseAddress);
    setCurrency(primary.currency);
    setExchangeRate(primary.exchangeRate);
    setPaymentTerms(primary.paymentTerms);
    setIncoterms(primary.incoterms);
    setPortOfLoading(primary.portOfLoading);
    setPortOfDischarge(primary.portOfDischarge);
    setCountryOfOrigin(primary.countryOfOrigin);
    setCountryOfShipment(primary.countryOfShipment);
    if (primary.expectedShipmentDate) setShipmentDate(primary.expectedShipmentDate);
    if (primary.attachments?.[0]?.fileName && !piDocumentName) {
      setPiDocumentName(primary.attachments[0].fileName);
    }

    // Merge items & totals across all selected PIs
    let slCounter = 1;
    const mergedItems: ProformaInvoiceItem[] = [];
    let sumPi = 0;
    let sumFreight = 0;
    let sumInsurance = 0;
    let sumOther = 0;

    selectedPIObjects.forEach((pi) => {
      sumPi += pi.totalPiValue;
      sumFreight += pi.freightCharges;
      sumInsurance += pi.insurance;
      sumOther += pi.otherCharges;
      pi.items.forEach((it) => {
        mergedItems.push({
          ...it,
          id: `lc-itm-${pi.id}-${it.id}`,
          sl: slCounter++,
          sourceDocId: pi.id,
          sourceDocNo: pi.piNumber,
        });
      });
    });

    setItems(mergedItems);
    setPiTotalValue(Number(sumPi.toFixed(2)));
    setFreightCharges(Number(sumFreight.toFixed(2)));
    setInsurance(Number(sumInsurance.toFixed(2)));
    setOtherCharges(Number(sumOther.toFixed(2)));
  };

  const handleTogglePI = (pi: ProformaInvoice) => {
    if (isViewMode) return;
    const exists = piRefs.some((r) => r.id === pi.id);
    if (exists) {
      applySelectedPIs(piRefs.filter((r) => r.id !== pi.id));
      return;
    }

    // Business rule: when adding multiple PIs, supplier & currency must match
    if (piRefs.length > 0) {
      const firstPi = approvedPIs.find((p) => p.id === piRefs[0].id);
      if (firstPi && (firstPi.supplierName !== pi.supplierName || firstPi.currency !== pi.currency)) {
        toast.error(
          `Cannot combine PIs with different Suppliers or Currencies (${firstPi.supplierName} / ${firstPi.currency} vs ${pi.supplierName} / ${pi.currency}).`
        );
        return;
      }
    }

    const nextRefs: ImportLCPIRef[] = [
      ...piRefs,
      {
        id: pi.id,
        piNumber: pi.piNumber,
        piDate: pi.piDate,
        totalPiValue: pi.totalPiValue,
      },
    ];
    applySelectedPIs(nextRefs);
    toast.success(`Populated Import LC data from ${pi.piNumber}`);
  };

  const supplierOptionsFromApprovedPIs = useMemo(
    () => Array.from(new Set(approvedPIs.map((pi) => pi.supplierName))).sort(),
    [approvedPIs]
  );

  const handleSupplierSelectChange = (nextSupplier: string) => {
    setSelectedSupplierName(nextSupplier);
    setPiDropdownOpen(false);
    setPiSearchQuery("");
    if (nextSupplier !== beneficiarySupplierName) {
      applySelectedPIs([]);
      setBeneficiarySupplierName(nextSupplier);
      const firstMatch = approvedPIs.find((p) => p.supplierName === nextSupplier);
      if (firstMatch) setBeneficiarySupplierId(firstMatch.supplierId);
    }
  };

  const filteredPIs = useMemo(() => {
    if (!selectedSupplierName) return [];
    const q = piSearchQuery.toLowerCase().trim();
    return approvedPIs.filter(
      (pi) =>
        pi.supplierName === selectedSupplierName &&
        (!q ||
          pi.piNumber.toLowerCase().includes(q) ||
          pi.company.toLowerCase().includes(q) ||
          (pi.lcSource || "").toLowerCase().includes(q))
    );
  }, [approvedPIs, selectedSupplierName, piSearchQuery]);

  // Financial Calculations
  const lcFinancials = useMemo(() => {
    const itemsNet = items.reduce((s, it) => s + it.itemTotal, 0);
    const lcValue = piTotalValue > 0 ? piTotalValue : itemsNet;
    const totalLcValue =
      itemsNet +
      (Number(freightCharges) || 0) +
      (Number(insurance) || 0) +
      (Number(bankCharges) || 0) +
      (Number(otherCharges) || 0);
    const finalTotal = Math.max(lcValue, Number(totalLcValue.toFixed(2)));
    const equivalentBdtValue = Number((finalTotal * (Number(exchangeRate) || 1)).toFixed(2));
    return {
      lcValue: Number(lcValue.toFixed(2)),
      totalLcValue: Number(totalLcValue.toFixed(2)),
      equivalentBdtValue,
    };
  }, [items, piTotalValue, freightCharges, insurance, bankCharges, otherCharges, exchangeRate]);

  const handleSave = (targetStatus: ImportDocStatus) => {
    if (!lcDate) {
      toast.error("LC Date is required.");
      return;
    }
    if (piRefs.length === 0) {
      toast.error("Please select at least one Approved Proforma Invoice (PI).");
      return;
    }
    if (!lcOpeningBank.trim()) {
      toast.error("LC Opening Bank is required.");
      return;
    }
    if (!shipmentDate || !expiryDate) {
      toast.error("Shipment Date and Expiry Date are required.");
      return;
    }
    if (expiryDate < shipmentDate) {
      toast.error("Expiry Date cannot be earlier than Shipment Date.");
      return;
    }

    const now = new Date().toISOString();
    const record: ImportLC = {
      id: editingRecord?.id || `lc-${Date.now()}`,
      lcNumber,
      lcDate,
      lcSource,
      lcType,
      lcCategory,
      lcOpeningBank,
      bankBranch,
      beneficiarySupplierId,
      beneficiarySupplierName,
      applicantCompany,
      applicantAddress,
      company,
      area,
      deliveryWarehouseId,
      deliveryWarehouseName,
      warehouseAddress,
      currency,
      lcValue: lcFinancials.lcValue,
      exchangeRate,
      piRefs,
      primaryPiNumber: piRefs.map((r) => r.piNumber).join(", "),
      issuingBank,
      advisingBank,
      negotiatingBank,
      beneficiaryBank,
      portOfLoading,
      portOfDischarge,
      countryOfOrigin,
      countryOfShipment,
      incoterms,
      paymentTerms,
      shipmentDate,
      latestShipmentDate: latestShipmentDate || shipmentDate,
      expiryDate,
      expiryPlace,
      partialShipment,
      transshipment,
      items,
      piTotalValue,
      freightCharges: Number(freightCharges) || 0,
      insurance: Number(insurance) || 0,
      bankCharges: Number(bankCharges) || 0,
      otherCharges: Number(otherCharges) || 0,
      totalLcValue: lcFinancials.totalLcValue,
      equivalentBdtValue: lcFinancials.equivalentBdtValue,
      piDocumentName,
      proformaInvoiceCopyName,
      insuranceDocumentName,
      attachments,
      termsAndConditions,
      remarks,
      status: targetStatus,
      createdAt: editingRecord?.createdAt || now,
      updatedAt: now,
    };

    const current = getStoredImportLCs();
    const idx = current.findIndex((l) => l.id === record.id);
    const updated =
      idx >= 0
        ? current.map((l) => (l.id === record.id ? record : l))
        : [record, ...current];
    setStoredImportLCs(updated);
    setStatus(targetStatus);
    toast.success(
      targetStatus === "Draft"
        ? `Import LC ${lcNumber} saved as Draft.`
        : `Import LC ${lcNumber} submitted (${targetStatus}).`
    );
    navigate({ to: "/procurement-import-lc-list" });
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
                <span className="text-foreground font-semibold">
                  {isViewMode ? "View Import LC" : editingRecord ? "Edit Import LC" : "Import LC Creation"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight flex items-center gap-2">
                  <Landmark className="size-6 text-primary" />
                  Import Letter of Credit (LC) {isViewMode ? "Details" : editingRecord ? "Edit" : "Creation"}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                    status === "Approved"
                      ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/30"
                      : status === "Pending"
                      ? "bg-amber-500/10 text-amber-700 border-amber-500/30"
                      : status === "Rejected"
                      ? "bg-rose-500/10 text-rose-700 border-rose-500/30"
                      : "bg-slate-500/10 text-slate-600 border-slate-500/30"
                  }`}
                >
                  {status}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate({ to: "/procurement-import-lc-list" })}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="size-3.5" /> Back to LC List
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-blue-400 border border-blue-600/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="size-3.5" /> Preview
              </button>
            </div>
          </div>

          {/* Section 1: Supplier-Wise PI Reference Selection (Auto-populates LC) */}
          <section className="bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-border">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-primary" />
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Supplier-Wise PI Reference Selection
                </h2>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Select Supplier first, then pick one or more Approved PIs for that supplier
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start text-xs">
              <div className="md:col-span-4">
                <label className="block font-semibold text-muted-foreground mb-1">
                  Supplier / Foreign Vendor <span className="text-rose-500">*</span>
                </label>
                <SearchableSelect
                  options={supplierOptionsFromApprovedPIs}
                  value={selectedSupplierName}
                  onChange={handleSupplierSelectChange}
                  placeholder="Select Supplier from Approved PIs..."
                  disabled={isViewMode}
                />
              </div>

              <div className="md:col-span-8 relative">
                <label className="block font-semibold text-muted-foreground mb-1">
                  Approved Proforma Invoice(s) <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  disabled={isViewMode || !selectedSupplierName}
                  onClick={() => setPiDropdownOpen((p) => !p)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border flex items-center justify-between gap-2 text-left cursor-pointer hover:border-primary/50 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <span className="truncate font-semibold">
                    {!selectedSupplierName
                      ? "Select a Supplier first to view their Approved PIs..."
                      : piRefs.length === 0
                      ? `Search and select Approved PI(s) for ${selectedSupplierName}...`
                      : `${piRefs.length} Approved PI(s) linked: ${piRefs.map((r) => r.piNumber).join(", ")}`}
                  </span>
                  <ChevronDown className="size-4 text-muted-foreground shrink-0" />
                </button>

              {piDropdownOpen && !isViewMode && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setPiDropdownOpen(false)} />
                  <div className="absolute left-0 right-0 mt-1.5 bg-card border border-border rounded-xl shadow-xl z-30 p-3 space-y-2">
                    <div className="relative">
                      <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={piSearchQuery}
                        onChange={(e) => setPiSearchQuery(e.target.value)}
                        placeholder="Search Approved PI by PI Number, Supplier, Company..."
                        autoFocus
                        className="w-full pl-8 pr-3 py-1.5 text-xs bg-background border border-border rounded-lg outline-none focus:border-primary"
                      />
                    </div>
                    <div className="max-h-60 overflow-y-auto divide-y divide-border/50">
                      {filteredPIs.map((pi) => {
                        const checked = piRefs.some((r) => r.id === pi.id);
                        const sym =
                          IMPORT_CURRENCIES.find((c) => c.code === pi.currency)?.symbol || "$";
                        return (
                          <button
                            key={pi.id}
                            type="button"
                            onClick={() => handleTogglePI(pi)}
                            className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 rounded-lg cursor-pointer transition-colors ${
                              checked ? "bg-primary/10 text-primary" : "hover:bg-muted"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-mono font-bold text-xs">
                                {pi.piNumber} • {pi.currency} {sym}
                                {pi.totalPiValue.toLocaleString()}
                              </div>
                              <div className="text-[11px] text-muted-foreground truncate">
                                {pi.piDate} • {pi.supplierName} • {pi.company} ({pi.deliveryWarehouseName})
                              </div>
                            </div>
                            <div
                              className={`size-4 rounded border flex items-center justify-center shrink-0 ${
                                checked
                                  ? "bg-primary border-primary text-primary-foreground"
                                  : "border-border"
                              }`}
                            >
                              {checked && <Check className="size-3" />}
                            </div>
                          </button>
                        );
                      })}
                      {filteredPIs.length === 0 && (
                        <div className="py-4 text-center text-muted-foreground text-xs">
                          No approved Proforma Invoices available.
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {piRefs.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mt-3">
                  {piRefs.map((ref) => (
                    <div
                      key={ref.id}
                      className="p-2.5 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-mono font-bold text-primary">{ref.piNumber}</div>
                        <div className="text-[10.5px] text-muted-foreground">
                          Date: {ref.piDate} • Value: {currencySymbol}
                          {ref.totalPiValue.toLocaleString()}
                        </div>
                      </div>
                      {!isViewMode && (
                        <button
                          type="button"
                          onClick={() => applySelectedPIs(piRefs.filter((r) => r.id !== ref.id))}
                          className="p-1 rounded-lg text-muted-foreground hover:text-rose-600 cursor-pointer"
                        >
                          <X className="size-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              </div>
            </div>
          </section>

          {/* Section 2: LC Basic Information */}
          <section className="bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2.5 border-b border-border">
              <Landmark className="size-4 text-primary" />
              <h2 className="text-sm font-bold uppercase tracking-wider">LC Basic Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  LC Number (System Generated)
                </label>
                <input
                  type="text"
                  value={lcNumber}
                  readOnly
                  className="w-full px-3 py-2 rounded-xl bg-muted/50 border border-border font-mono font-bold text-primary outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  LC Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={lcDate}
                  disabled={isViewMode}
                  onChange={(e) => setLcDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  LC Type <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["Sight", "Usance"] as LCType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      disabled={isViewMode}
                      onClick={() => setLcType(t)}
                      className={`px-3 py-2 rounded-xl border font-bold cursor-pointer disabled:opacity-60 ${
                        lcType === t
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background border-border hover:bg-muted"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">LC Category</label>
                <SearchableSelect
                  options={LC_CATEGORY_OPTIONS}
                  value={lcCategory}
                  onChange={setLcCategory}
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  LC Opening Bank <span className="text-rose-500">*</span>
                </label>
                <SearchableSelect
                  options={IMPORT_BANK_OPTIONS.map((b) => b.bank)}
                  value={lcOpeningBank}
                  onChange={handleOpeningBankChange}
                  allowCustom
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Bank Branch</label>
                <input
                  type="text"
                  value={bankBranch}
                  disabled={isViewMode}
                  onChange={(e) => setBankBranch(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Beneficiary / Foreign Supplier
                </label>
                <input
                  type="text"
                  value={beneficiarySupplierName}
                  readOnly
                  placeholder="Auto-populated from PI"
                  className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border font-semibold outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Applicant Company
                </label>
                <input
                  type="text"
                  value={applicantCompany}
                  readOnly
                  placeholder="Auto-populated from PI"
                  className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border font-semibold outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-muted-foreground mb-1">
                  Applicant Address
                </label>
                <input
                  type="text"
                  value={applicantAddress}
                  disabled={isViewMode}
                  onChange={(e) => setApplicantAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Area & Delivery Warehouse
                </label>
                <input
                  type="text"
                  value={deliveryWarehouseName ? `${area} — ${deliveryWarehouseName}` : ""}
                  readOnly
                  placeholder="Auto-populated from PI"
                  className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  LC Source
                </label>
                <input
                  type="text"
                  value={lcSource}
                  readOnly
                  className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border font-semibold outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">Currency</label>
                  <input
                    type="text"
                    value={currency}
                    readOnly
                    className="w-full px-3 py-2 rounded-xl bg-muted/40 border border-border font-mono font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">
                    Exch. Rate
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={exchangeRate}
                    disabled={isViewMode}
                    onChange={(e) => setExchangeRate(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border font-mono font-bold outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: LC Commercial Information */}
          <section className="bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2.5 border-b border-border">
              <Ship className="size-4 text-primary" />
              <h2 className="text-sm font-bold uppercase tracking-wider">
                LC Commercial Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Issuing Bank</label>
                <input
                  type="text"
                  value={issuingBank}
                  disabled={isViewMode}
                  onChange={(e) => setIssuingBank(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Advising Bank</label>
                <input
                  type="text"
                  value={advisingBank}
                  disabled={isViewMode}
                  onChange={(e) => setAdvisingBank(e.target.value)}
                  placeholder="e.g. Bank of China / Deutsche Bank"
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Negotiating Bank
                </label>
                <input
                  type="text"
                  value={negotiatingBank}
                  disabled={isViewMode}
                  onChange={(e) => setNegotiatingBank(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Beneficiary Bank
                </label>
                <input
                  type="text"
                  value={beneficiaryBank}
                  disabled={isViewMode}
                  onChange={(e) => setBeneficiaryBank(e.target.value)}
                  placeholder="Supplier's bank details"
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Port of Loading
                </label>
                <SearchableSelect
                  options={PORT_OF_LOADING_OPTIONS}
                  value={portOfLoading}
                  onChange={setPortOfLoading}
                  allowCustom
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Port of Discharge
                </label>
                <SearchableSelect
                  options={PORT_OF_DISCHARGE_OPTIONS}
                  value={portOfDischarge}
                  onChange={setPortOfDischarge}
                  allowCustom
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Country of Origin
                </label>
                <SearchableSelect
                  options={IMPORT_COUNTRY_OPTIONS}
                  value={countryOfOrigin}
                  onChange={setCountryOfOrigin}
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Country of Shipment
                </label>
                <SearchableSelect
                  options={IMPORT_COUNTRY_OPTIONS}
                  value={countryOfShipment}
                  onChange={setCountryOfShipment}
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Incoterms</label>
                <SearchableSelect
                  options={INCOTERMS_OPTIONS}
                  value={incoterms}
                  onChange={setIncoterms}
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Payment Terms
                </label>
                <SearchableSelect
                  options={IMPORT_PAYMENT_TERMS}
                  value={paymentTerms}
                  onChange={setPaymentTerms}
                  disabled={isViewMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Shipment Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={shipmentDate}
                  disabled={isViewMode}
                  onChange={(e) => setShipmentDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Latest Shipment Date
                </label>
                <input
                  type="date"
                  value={latestShipmentDate}
                  disabled={isViewMode}
                  onChange={(e) => setLatestShipmentDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Expiry Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={expiryDate}
                  disabled={isViewMode}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">Expiry Place</label>
                <input
                  type="text"
                  value={expiryPlace}
                  disabled={isViewMode}
                  onChange={(e) => setExpiryPlace(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Partial Shipment
                </label>
                <select
                  value={partialShipment}
                  disabled={isViewMode}
                  onChange={(e) => setPartialShipment(e.target.value as AllowedStatus)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border font-semibold outline-none focus:border-primary disabled:opacity-60"
                >
                  <option value="Allowed">Allowed</option>
                  <option value="Not Allowed">Not Allowed</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-muted-foreground mb-1">
                  Transshipment
                </label>
                <select
                  value={transshipment}
                  disabled={isViewMode}
                  onChange={(e) => setTransshipment(e.target.value as AllowedStatus)}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border font-semibold outline-none focus:border-primary disabled:opacity-60"
                >
                  <option value="Allowed">Allowed</option>
                  <option value="Not Allowed">Not Allowed</option>
                </select>
              </div>
            </div>
          </section>

          {/* Section 4: LC Item Details */}
          <section className="bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-2.5 border-b border-border">
              <div className="flex items-center gap-2">
                <Package className="size-4 text-primary" />
                <h2 className="text-sm font-bold uppercase tracking-wider">LC Item Details</h2>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                {items.length} Item(s) from linked PI(s)
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs border-collapse min-w-[950px]">
                <thead className="bg-muted/60 text-muted-foreground uppercase text-[10px] tracking-wider border-b border-border">
                  <tr>
                    <th className="py-2.5 px-2.5 font-bold w-10">SL</th>
                    <th className="py-2.5 px-2.5 font-bold">PI Ref</th>
                    <th className="py-2.5 px-2.5 font-bold">Item Category</th>
                    <th className="py-2.5 px-2.5 font-bold">Item Description & Code</th>
                    <th className="py-2.5 px-2.5 font-bold">Specification</th>
                    <th className="py-2.5 px-2.5 font-bold text-center">UOM</th>
                    <th className="py-2.5 px-2.5 font-bold text-center">Market Unit</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Conv.</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Order Qty</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Base Qty</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Unit Price ({currencySymbol})</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Discount ({currencySymbol})</th>
                    <th className="py-2.5 px-2.5 font-bold text-right">Item Total ({currencySymbol})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((it) => (
                    <tr key={it.id} className="hover:bg-muted/20">
                      <td className="py-2.5 px-2.5 font-mono font-bold text-muted-foreground">
                        {it.sl}
                      </td>
                      <td className="py-2.5 px-2.5 font-mono font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                        {it.sourceDocNo || "—"}
                      </td>
                      <td className="py-2.5 px-2.5 font-semibold text-foreground whitespace-nowrap">
                        {it.itemCategory || "—"}
                      </td>
                      <td className="py-2.5 px-2.5">
                        <div className="font-bold text-foreground">{it.itemName}</div>
                        <div className="text-[10.5px] text-muted-foreground font-mono">
                          {it.itemCode}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 text-[11px] text-muted-foreground">
                        {it.specification}
                      </td>
                      <td className="py-2.5 px-2.5 text-center font-semibold">{it.uom}</td>
                      <td className="py-2.5 px-2.5 text-center font-semibold">{it.marketUnit}</td>
                      <td className="py-2.5 px-2.5 text-right font-mono">{it.conversion}</td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold">{it.orderQty}</td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-blue-600">
                        {it.baseQty.toLocaleString()} {it.uom}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono">
                        {currencySymbol}
                        {it.unitPrice.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono">
                        {currencySymbol}
                        {it.discount.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {currencySymbol}
                        {it.itemTotal.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={13} className="py-8 text-center text-muted-foreground">
                        Select a Supplier and Approved PI(s) above to automatically populate LC item details.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 5 & 6: LC Financial Summary + Attachments & Additional Info */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-border">
                <div className="flex items-center gap-2">
                  <Paperclip className="size-4 text-primary" />
                  <h2 className="text-sm font-bold uppercase tracking-wider">
                    Attachments & Additional Information
                  </h2>
                </div>
                <DocumentStorageAttachmentControl
                  attachments={attachments}
                  onChange={setAttachments}
                  readOnly={isViewMode}
                  modalTitle="Document Storage — Import LC Supporting Documents"
                  referenceText={`LC: ${lcNumber}`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">
                    PI Document Ref
                  </label>
                  <input
                    type="text"
                    value={piDocumentName}
                    disabled={isViewMode}
                    onChange={(e) => setPiDocumentName(e.target.value)}
                    placeholder="e.g. PI-2026-0001_Signed.pdf"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">
                    Proforma Invoice Copy
                  </label>
                  <input
                    type="text"
                    value={proformaInvoiceCopyName}
                    disabled={isViewMode}
                    onChange={(e) => setProformaInvoiceCopyName(e.target.value)}
                    placeholder="e.g. PI_Bank_Endorsed.pdf"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">
                    Insurance Document
                  </label>
                  <input
                    type="text"
                    value={insuranceDocumentName}
                    disabled={isViewMode}
                    onChange={(e) => setInsuranceDocumentName(e.target.value)}
                    placeholder="e.g. Marine_CoverNote.pdf"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
              </div>

              {attachments.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="p-2.5 rounded-xl border border-border bg-muted/20 flex items-center gap-2 text-xs"
                    >
                      <FileText className="size-4 text-primary shrink-0" />
                      <div className="min-w-0">
                        <div className="font-bold truncate">{att.fileName}</div>
                        <div className="text-[10px] text-muted-foreground">{att.fileSize}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">
                    Terms & Conditions
                  </label>
                  <textarea
                    rows={3}
                    value={termsAndConditions}
                    disabled={isViewMode}
                    onChange={(e) => setTermsAndConditions(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-muted-foreground mb-1">Remarks</label>
                  <textarea
                    rows={2}
                    value={remarks}
                    disabled={isViewMode}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Bank margin, SWIFT or shipment instructions..."
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border outline-none focus:border-primary disabled:opacity-60"
                  />
                </div>
              </div>
            </section>

            <section className="lg:col-span-5 bg-card border border-border rounded-2xl p-5 shadow-2xs space-y-3">
              <div className="flex items-center gap-2 pb-2.5 border-b border-border">
                <Calculator className="size-4 text-primary" />
                <h2 className="text-sm font-bold uppercase tracking-wider">LC Financial Summary</h2>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">PI Total Value</span>
                  <span className="font-mono font-bold">
                    {currencySymbol}
                    {piTotalValue.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">LC Value</span>
                  <span className="font-mono font-bold">
                    {currencySymbol}
                    {lcFinancials.lcValue.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>

                {[
                  { label: "Freight Charges", val: freightCharges, set: setFreightCharges },
                  { label: "Insurance", val: insurance, set: setInsurance },
                  { label: "Bank Charges", val: bankCharges, set: setBankCharges },
                  { label: "Other Charges", val: otherCharges, set: setOtherCharges },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground font-medium">{row.label}</span>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      value={row.val}
                      disabled={isViewMode}
                      onChange={(e) => row.set(Math.max(0, Number(e.target.value) || 0))}
                      className="w-32 px-2.5 py-1 rounded-lg bg-background border border-border text-right font-mono outline-none focus:border-primary disabled:opacity-60"
                    />
                  </div>
                ))}

                <div className="pt-2.5 border-t border-border flex items-center justify-between">
                  <span className="font-bold text-foreground">Total LC Value ({currency})</span>
                  <span className="text-base font-mono font-extrabold text-primary">
                    {currencySymbol}
                    {lcFinancials.totalLcValue.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Currency & Exchange Rate</span>
                  <span className="font-mono font-semibold">
                    1 {currency} = ৳{exchangeRate.toFixed(2)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 flex items-center justify-between">
                  <span className="font-bold text-foreground">Equivalent BDT Value</span>
                  <span className="text-sm font-mono font-extrabold text-emerald-700 dark:text-emerald-400">
                    ৳
                    {lcFinancials.equivalentBdtValue.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Footer Buttons */}
          {!isViewMode && (
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 pb-6">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-muted hover:bg-muted/80 text-foreground flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="size-4" /> Preview
              </button>
              <button
                type="button"
                onClick={() => handleSave("Draft")}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="size-4" /> Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSave("Pending")}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="size-4" /> Submit Import LC
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Print / Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between print:hidden">
              <h3 className="font-bold text-sm">Import LC Preview — {lcNumber}</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="size-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              <div className="flex items-start justify-between border-b-2 border-slate-800 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{applicantCompany || company || "Pakiza Group"}</h2>
                  <p className="text-slate-600">{applicantAddress}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-blue-700">IMPORT LETTER OF CREDIT</div>
                  <div className="font-mono font-bold">{lcNumber} ({lcType})</div>
                  <div className="text-slate-500">LC Date: {lcDate} | Status: {status}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="space-y-1">
                  <div><strong>PI Reference(s):</strong> {piRefs.map((r) => r.piNumber).join(", ") || "—"}</div>
                  <div><strong>Beneficiary:</strong> {beneficiarySupplierName || "—"}</div>
                  <div><strong>Opening Bank:</strong> {lcOpeningBank} ({bankBranch})</div>
                  <div><strong>Delivery Warehouse:</strong> {deliveryWarehouseName || "—"}</div>
                </div>
                <div className="space-y-1">
                  <div><strong>Port of Loading:</strong> {portOfLoading}</div>
                  <div><strong>Port of Discharge:</strong> {portOfDischarge}</div>
                  <div><strong>Shipment / Expiry:</strong> {shipmentDate || "—"} / {expiryDate || "—"}</div>
                  <div><strong>Partial / Transshipment:</strong> {partialShipment} / {transshipment}</div>
                </div>
              </div>

              <table className="w-full border-collapse border border-slate-300 text-[11px]">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="border border-slate-300 p-2 text-left">SL</th>
                    <th className="border border-slate-300 p-2 text-left">Item & Code</th>
                    <th className="border border-slate-300 p-2 text-left">PI Ref</th>
                    <th className="border border-slate-300 p-2 text-right">Order Qty</th>
                    <th className="border border-slate-300 p-2 text-right">Base Qty</th>
                    <th className="border border-slate-300 p-2 text-right">Unit Price</th>
                    <th className="border border-slate-300 p-2 text-right">Total ({currency})</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.id}>
                      <td className="border border-slate-300 p-2">{it.sl}</td>
                      <td className="border border-slate-300 p-2">
                        <div className="font-bold">{it.itemName}</div>
                        <div className="text-slate-500">{it.itemCode}</div>
                      </td>
                      <td className="border border-slate-300 p-2 font-mono">{it.sourceDocNo}</td>
                      <td className="border border-slate-300 p-2 text-right font-mono">{it.orderQty} {it.marketUnit}</td>
                      <td className="border border-slate-300 p-2 text-right font-mono">{it.baseQty} {it.uom}</td>
                      <td className="border border-slate-300 p-2 text-right font-mono">{currencySymbol}{it.unitPrice.toFixed(2)}</td>
                      <td className="border border-slate-300 p-2 text-right font-mono font-bold">{currencySymbol}{it.itemTotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end">
                <div className="w-72 space-y-1.5 border border-slate-200 rounded-xl p-3 bg-slate-50">
                  <div className="flex justify-between"><span>PI Total Value:</span><span className="font-mono">{currencySymbol}{piTotalValue.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Freight + Insurance:</span><span className="font-mono">{currencySymbol}{(freightCharges + insurance).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Bank + Other Charges:</span><span className="font-mono">{currencySymbol}{(bankCharges + otherCharges).toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold border-t border-slate-300 pt-1.5 text-sm"><span>Total LC Value:</span><span className="font-mono">{currencySymbol}{lcFinancials.totalLcValue.toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold text-emerald-700"><span>Equivalent BDT:</span><span className="font-mono">৳{lcFinancials.equivalentBdtValue.toLocaleString()}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
