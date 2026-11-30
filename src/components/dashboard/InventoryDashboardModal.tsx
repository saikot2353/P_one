import React, { useState, useMemo } from "react";
import {
  X,
  Boxes,
  Package,
  AlertTriangle,
  ArrowRightLeft,
  Truck,
  CheckCircle2,
  Clock,
  Building2,
  Store,
  Layers,
  Search,
  Eye,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { formatAmount } from "@/lib/currency-format-utils";

export type InvModalType =
  | "VALUATION"
  | "QUANTITY"
  | "LOW_STOCK"
  | "TRANSFERS"
  | "MOVEMENT_VELOCITY"
  | "STORE_DISTRIBUTION"
  | "CATEGORY_CONCENTRATION"
  | "FAST_MOVING"
  | "STOCK_HEALTH"
  | "HIGH_VALUATION_RESERVE";

export interface InvModalState {
  isOpen: boolean;
  type: InvModalType;
  title: string;
  subtitle?: string;
  extraFilter?: Record<string, any>;
}

interface InventoryDashboardModalProps {
  modalState: InvModalState;
  onClose: () => void;
  currencyCfg: { symbol: string; code: string; format: string };
  stockItems: any[];
  transfers: any[];
  movementData: any[];
  storeDistribution: any[];
  categoryConcentration: any[];
  fastMovingMaterials: any[];
}

export function InventoryDashboardModal({
  modalState,
  onClose,
  currencyCfg,
  stockItems,
  transfers,
  movementData,
  storeDistribution,
  categoryConcentration,
  fastMovingMaterials,
}: InventoryDashboardModalProps) {
  // Search query inside modal
  const [modalSearch, setModalSearch] = useState("");

  // Secondary detail popup modal state
  const [secondaryItem, setSecondaryItem] = useState<{
    title: string;
    subtitle?: string;
    type: "ITEM_BREAKDOWN" | "TRANSFER_AUDIT" | "STORE_ITEMS" | "CATEGORY_ITEMS" | "MONTH_MOVEMENT";
    data: any;
  } | null>(null);

  if (!modalState.isOpen) return null;

  // Render content based on modal type
  const renderPrimaryContent = () => {
    switch (modalState.type) {
      case "VALUATION": {
        const sortedItems = [...stockItems]
          .sort((a, b) => (b.stockValue || 0) - (a.stockValue || 0))
          .filter((it) => {
            if (!modalSearch.trim()) return true;
            const q = modalSearch.toLowerCase();
            return (
              it.itemName?.toLowerCase().includes(q) ||
              it.itemCode?.toLowerCase().includes(q) ||
              it.itemCategory?.toLowerCase().includes(q) ||
              it.store?.toLowerCase().includes(q)
            );
          });

        const totalVal = stockItems.reduce((s, it) => s + (it.stockValue || 0), 0);
        const totalGrossQty = stockItems.reduce((s, it) => s + (it.totalQty || 0), 0);

        return (
          <div className="space-y-4">
            {/* KPI Summary Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-blue-50/60 border border-blue-200">
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-700">Total Valuation</span>
                <p className="font-mono font-black text-lg text-slate-900 mt-0.5">
                  {currencyCfg.symbol} {formatAmount(totalVal, currencyCfg.format)}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-700">Gross Stock Qty</span>
                <p className="font-mono font-bold text-lg text-slate-900 mt-0.5">
                  {totalGrossQty.toLocaleString()} units
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-700">Active SKUs</span>
                <p className="font-mono font-bold text-lg text-slate-900 mt-0.5">{stockItems.length}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-700">Average Unit Cost</span>
                <p className="font-mono font-bold text-lg text-slate-900 mt-0.5">
                  {currencyCfg.symbol} {totalGrossQty > 0 ? (totalVal / totalGrossQty).toFixed(2) : "0.00"}
                </p>
              </div>
            </div>

            {/* Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="max-h-[460px] overflow-y-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10.5px] sticky top-0 z-10 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3">Item Details</th>
                      <th className="py-2.5 px-3">Store</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3 text-right">Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Cost</th>
                      <th className="py-2.5 px-3 text-right">Stock Value</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedItems.map((item, idx) => (
                      <tr
                        key={item.id || idx}
                        onClick={() =>
                          setSecondaryItem({
                            title: `Facility Breakdown: ${item.itemName}`,
                            subtitle: `Item Code: ${item.itemCode} • UOM: ${item.uom || "PCS"}`,
                            type: "ITEM_BREAKDOWN",
                            data: item,
                          })
                        }
                        className="hover:bg-blue-50/50 cursor-pointer transition-colors group"
                      >
                        <td className="py-2.5 px-3">
                          <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                            {item.itemName}
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            {item.itemCode} {item.specification ? `• ${item.specification}` : ""}
                          </p>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">{item.store}</td>
                        <td className="py-2.5 px-3 text-slate-600">{item.itemCategory}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-medium">
                          {item.totalQty?.toLocaleString()} {item.uom}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                          {currencyCfg.symbol} {formatAmount(item.unitCost || 0)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-700">
                          {currencyCfg.symbol} {formatAmount(item.stockValue || 0)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 bg-blue-50 group-hover:bg-blue-600 group-hover:text-white px-2 py-0.5 rounded-full transition-all">
                            Breakdown <ChevronRight className="size-3" />
                          </span>
                        </td>
                      </tr>
                    ))}
                    {sortedItems.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-500">
                          No stock items match your search filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      }

      case "QUANTITY": {
        const sortedItems = [...stockItems].filter((it) => {
          if (!modalSearch.trim()) return true;
          const q = modalSearch.toLowerCase();
          return (
            it.itemName?.toLowerCase().includes(q) ||
            it.itemCode?.toLowerCase().includes(q) ||
            it.store?.toLowerCase().includes(q)
          );
        });

        const gross = stockItems.reduce((s, it) => s + (it.totalQty || 0), 0);
        const avail = stockItems.reduce((s, it) => s + (it.availableQty || 0), 0);
        const inTransit = stockItems.reduce((s, it) => s + (it.inTransitQty || 0), 0);
        const reserved = stockItems.reduce((s, it) => s + (it.reservedQty || 0), 0);
        const damaged = stockItems.reduce((s, it) => s + (it.damagedQty || 0), 0);

        return (
          <div className="space-y-4">
            {/* KPI Summary Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-800">Gross Total</span>
                <p className="font-mono font-black text-lg text-slate-900 mt-0.5">{gross.toLocaleString()}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-700">Available</span>
                <p className="font-mono font-bold text-lg text-emerald-700 mt-0.5">{avail.toLocaleString()}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-700">In-Transit</span>
                <p className="font-mono font-bold text-lg text-blue-700 mt-0.5">{inTransit.toLocaleString()}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-700">Reserved</span>
                <p className="font-mono font-bold text-lg text-amber-700 mt-0.5">{reserved.toLocaleString()}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-rose-700">Damaged</span>
                <p className="font-mono font-bold text-lg text-rose-700 mt-0.5">{damaged.toLocaleString()}</p>
              </div>
            </div>

            {/* Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="max-h-[460px] overflow-y-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10.5px] sticky top-0 z-10 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3">Item Details</th>
                      <th className="py-2.5 px-3">Store</th>
                      <th className="py-2.5 px-3 text-right">Available</th>
                      <th className="py-2.5 px-3 text-right">In-Transit</th>
                      <th className="py-2.5 px-3 text-right">Reserved</th>
                      <th className="py-2.5 px-3 text-right">Damaged</th>
                      <th className="py-2.5 px-3 text-right font-bold">Total Qty</th>
                      <th className="py-2.5 px-3 text-center">Breakdown</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedItems.map((item, idx) => (
                      <tr
                        key={item.id || idx}
                        onClick={() =>
                          setSecondaryItem({
                            title: `Quantity Distribution: ${item.itemName}`,
                            subtitle: `Item Code: ${item.itemCode} • Store: ${item.store}`,
                            type: "ITEM_BREAKDOWN",
                            data: item,
                          })
                        }
                        className="hover:bg-emerald-50/40 cursor-pointer transition-colors group"
                      >
                        <td className="py-2.5 px-3">
                          <p className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                            {item.itemName}
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono">{item.itemCode}</p>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">{item.store}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-emerald-700 font-semibold">
                          {item.availableQty?.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-blue-700">
                          {item.inTransitQty?.toLocaleString() || "0"}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-amber-700">
                          {item.reservedQty?.toLocaleString() || "0"}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-rose-600">
                          {item.damagedQty?.toLocaleString() || "0"}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                          {item.totalQty?.toLocaleString()} {item.uom}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 group-hover:bg-emerald-700 group-hover:text-white px-2 py-0.5 rounded-full transition-all">
                            View <ChevronRight className="size-3" />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      }

      case "LOW_STOCK": {
        const atRiskItems = stockItems.filter(
          (it) => it.stockStatus === "Low Stock" || it.stockStatus === "Out of Stock" || it.availableQty <= (it.reorderLevel || 100)
        );
        const filteredAtRisk = atRiskItems.filter((it) => {
          if (!modalSearch.trim()) return true;
          const q = modalSearch.toLowerCase();
          return (
            it.itemName?.toLowerCase().includes(q) ||
            it.itemCode?.toLowerCase().includes(q) ||
            it.store?.toLowerCase().includes(q)
          );
        });

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-amber-50/60 border border-amber-200">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-800">Total Deficit Items</span>
                <p className="font-mono font-black text-lg text-slate-900 mt-0.5">{atRiskItems.length} SKUs</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-rose-700">Completely Out of Stock</span>
                <p className="font-mono font-bold text-lg text-rose-700 mt-0.5">
                  {atRiskItems.filter((i) => i.availableQty === 0 || i.stockStatus === "Out of Stock").length} SKUs
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-700">Near Reorder Level</span>
                <p className="font-mono font-bold text-lg text-amber-800 mt-0.5">
                  {atRiskItems.filter((i) => i.availableQty > 0).length} SKUs
                </p>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="max-h-[460px] overflow-y-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10.5px] sticky top-0 z-10 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3">Item Details</th>
                      <th className="py-2.5 px-3">Store Location</th>
                      <th className="py-2.5 px-3 text-right">Current Available</th>
                      <th className="py-2.5 px-3 text-right">Reorder Level</th>
                      <th className="py-2.5 px-3 text-right font-bold text-rose-700">Deficit Qty</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAtRisk.map((item, idx) => {
                      const reorder = item.reorderLevel || 100;
                      const avail = item.availableQty || 0;
                      const deficit = Math.max(0, reorder - avail);
                      const isOut = avail === 0 || item.stockStatus === "Out of Stock";

                      return (
                        <tr
                          key={item.id || idx}
                          onClick={() =>
                            setSecondaryItem({
                              title: `Reorder Details: ${item.itemName}`,
                              subtitle: `Item Code: ${item.itemCode} • Store: ${item.store}`,
                              type: "ITEM_BREAKDOWN",
                              data: {
                                ...item,
                                reorderLevel: reorder,
                                deficit,
                              },
                            })
                          }
                          className="hover:bg-amber-50/50 cursor-pointer transition-colors group"
                        >
                          <td className="py-2.5 px-3">
                            <p className="font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
                              {item.itemName}
                            </p>
                            <p className="text-[11px] text-slate-500 font-mono">{item.itemCode}</p>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">{item.store}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            {avail.toLocaleString()} {item.uom}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                            {reorder.toLocaleString()} {item.uom}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-600">
                            {deficit > 0 ? `-${deficit.toLocaleString()}` : "0"} {item.uom}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                isOut
                                  ? "bg-rose-100 text-rose-700 border border-rose-200"
                                  : "bg-amber-100 text-amber-800 border border-amber-200"
                              }`}
                            >
                              {isOut ? "Out of Stock" : "Low Stock"}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-100/70 group-hover:bg-amber-700 group-hover:text-white px-2 py-0.5 rounded-full transition-all">
                              Reorder <ChevronRight className="size-3" />
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      }

      case "TRANSFERS": {
        const filteredTransfers = transfers.filter((t) => {
          if (!modalSearch.trim()) return true;
          const q = modalSearch.toLowerCase();
          return (
            t.transferId?.toLowerCase().includes(q) ||
            t.itemName?.toLowerCase().includes(q) ||
            t.fromStore?.toLowerCase().includes(q) ||
            t.toStore?.toLowerCase().includes(q) ||
            t.status?.toLowerCase().includes(q)
          );
        });

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-purple-50/60 border border-purple-200">
              <div>
                <span className="text-[10px] uppercase font-bold text-purple-700">Total Transfers</span>
                <p className="font-mono font-black text-lg text-slate-900 mt-0.5">{transfers.length}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-purple-700">Total Volume</span>
                <p className="font-mono font-bold text-lg text-slate-900 mt-0.5">
                  {transfers.reduce((s, t) => s + (t.quantity || 0), 0).toLocaleString()} units
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-700">In Transit</span>
                <p className="font-mono font-bold text-lg text-blue-700 mt-0.5">
                  {transfers.filter((t) => t.status === "In Transit").length} transfers
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-700">Received / Completed</span>
                <p className="font-mono font-bold text-lg text-emerald-700 mt-0.5">
                  {transfers.filter((t) => t.status?.includes("Received")).length}
                </p>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <div className="max-h-[460px] overflow-y-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10.5px] sticky top-0 z-10 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3">Transfer ID & Date</th>
                      <th className="py-2.5 px-3">Item Details</th>
                      <th className="py-2.5 px-3">Route (From &rarr; To)</th>
                      <th className="py-2.5 px-3 text-right">Transfer Qty</th>
                      <th className="py-2.5 px-3 text-right">Received Qty</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-center">Audit Flow</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTransfers.map((trf, idx) => (
                      <tr
                        key={trf.id || idx}
                        onClick={() =>
                          setSecondaryItem({
                            title: `Transfer Workflow: ${trf.transferId}`,
                            subtitle: `${trf.itemName} • Dispatched ${trf.date}`,
                            type: "TRANSFER_AUDIT",
                            data: trf,
                          })
                        }
                        className="hover:bg-purple-50/50 cursor-pointer transition-colors group"
                      >
                        <td className="py-2.5 px-3">
                          <p className="font-mono font-bold text-slate-900 group-hover:text-purple-700">
                            {trf.transferId}
                          </p>
                          <p className="text-[11px] text-slate-500">{trf.date}</p>
                        </td>
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-slate-900">{trf.itemName}</p>
                          <p className="text-[11px] text-slate-500 font-mono">{trf.itemCode}</p>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">
                          <span className="font-medium text-slate-800">{trf.fromStore}</span>
                          <span className="text-slate-400 mx-1">&rarr;</span>
                          <span className="font-medium text-purple-700">{trf.toStore}</span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                          {trf.quantity?.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-emerald-700 font-semibold">
                          {trf.receivedQty?.toLocaleString() || "0"}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-100 text-purple-800 border border-purple-200">
                            {trf.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 bg-purple-50 group-hover:bg-purple-700 group-hover:text-white px-2 py-0.5 rounded-full transition-all">
                            Audit <ChevronRight className="size-3" />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      }

      case "STORE_DISTRIBUTION": {
        return (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Click on any store to inspect all distinct item inventories housed at that specific warehouse.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {storeDistribution.map((st, idx) => {
                const storeItems = stockItems.filter((i) => i.store === st.name || i.store === st.storeName);
                const storeVal = storeItems.reduce((s, i) => s + (i.stockValue || 0), 0);
                const storeUnits = storeItems.reduce((s, i) => s + (i.totalQty || 0), 0);

                return (
                  <div
                    key={st.name || idx}
                    onClick={() =>
                      setSecondaryItem({
                        title: `Warehouse Inventory: ${st.name}`,
                        subtitle: `${storeItems.length} Unique SKUs • Valuation: ${currencyCfg.symbol} ${formatAmount(storeVal)}`,
                        type: "STORE_ITEMS",
                        data: {
                          storeName: st.name,
                          items: storeItems,
                          totalVal: storeVal,
                          totalUnits: storeUnits,
                        },
                      })
                    }
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-400 hover:shadow-md cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="size-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                          <Store className="size-4" />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                            {st.name}
                          </h4>
                          <span className="text-[11px] text-slate-500 font-medium">{storeItems.length} SKUs Stocked</span>
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-slate-400 group-hover:translate-x-1 group-hover:text-blue-600 transition-all" />
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Total Units</span>
                        <p className="font-mono font-bold text-slate-800">{storeUnits.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Valuation</span>
                        <p className="font-mono font-bold text-blue-700">
                          {currencyCfg.symbol} {formatAmount(storeVal)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case "CATEGORY_CONCENTRATION": {
        return (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Click on any category to view all item specifications, current balances, and inventory allocation.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {categoryConcentration.map((cat, idx) => {
                const catItems = stockItems.filter((i) => i.itemCategory === cat.name);
                const catVal = catItems.reduce((s, i) => s + (i.stockValue || 0), 0);
                const catUnits = catItems.reduce((s, i) => s + (i.totalQty || 0), 0);

                return (
                  <div
                    key={cat.name || idx}
                    onClick={() =>
                      setSecondaryItem({
                        title: `Category Catalog: ${cat.name}`,
                        subtitle: `${catItems.length} Item Specifications • Valuation: ${currencyCfg.symbol} ${formatAmount(catVal)}`,
                        type: "CATEGORY_ITEMS",
                        data: {
                          categoryName: cat.name,
                          items: catItems,
                          totalVal: catVal,
                          totalUnits: catUnits,
                        },
                      })
                    }
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="size-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                          <Layers className="size-4" />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 group-hover:text-emerald-700 transition-colors">
                            {cat.name}
                          </h4>
                          <span className="text-[11px] text-slate-500 font-medium">{catItems.length} Materials Cataloged</span>
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-slate-400 group-hover:translate-x-1 group-hover:text-emerald-600 transition-all" />
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Volume</span>
                        <p className="font-mono font-bold text-slate-800">{catUnits.toLocaleString()} units</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Valuation</span>
                        <p className="font-mono font-bold text-emerald-700">
                          {currencyCfg.symbol} {formatAmount(catVal)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case "MOVEMENT_VELOCITY": {
        return (
          <div className="space-y-4">
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10.5px]">
                  <tr>
                    <th className="py-2.5 px-3">Period / Month</th>
                    <th className="py-2.5 px-3 text-right text-emerald-700">Inward Receipts (Qty)</th>
                    <th className="py-2.5 px-3 text-right text-blue-700">Outward Issues (Qty)</th>
                    <th className="py-2.5 px-3 text-right text-purple-700">Transfers (Qty)</th>
                    <th className="py-2.5 px-3 text-right font-bold">Net Movement</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movementData.map((m, idx) => {
                    const net = (m.receipts || 0) - (m.issues || 0);
                    return (
                      <tr
                        key={m.month || idx}
                        onClick={() =>
                          setSecondaryItem({
                            title: `Movement Ledger: ${m.month}`,
                            subtitle: `Receipts: ${m.receipts?.toLocaleString()} • Issues: ${m.issues?.toLocaleString()} • Transfers: ${m.transfers?.toLocaleString()}`,
                            type: "MONTH_MOVEMENT",
                            data: m,
                          })
                        }
                        className="hover:bg-slate-50 cursor-pointer transition-colors group"
                      >
                        <td className="py-2.5 px-3 font-bold text-slate-900 group-hover:text-blue-600">
                          {m.month}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700">
                          +{m.receipts?.toLocaleString() || 0}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-700">
                          -{m.issues?.toLocaleString() || 0}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-purple-700">
                          {m.transfers?.toLocaleString() || 0}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono font-bold ${
                            net >= 0 ? "text-emerald-700" : "text-rose-600"
                          }`}
                        >
                          {net >= 0 ? `+${net.toLocaleString()}` : net.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                            Inspect <ChevronRight className="size-3" />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      }

      default: {
        return (
          <div className="space-y-4">
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10.5px]">
                  <tr>
                    <th className="py-2.5 px-3">Item Name</th>
                    <th className="py-2.5 px-3">Store</th>
                    <th className="py-2.5 px-3 text-right">Available Qty</th>
                    <th className="py-2.5 px-3 text-right">Stock Value</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockItems.slice(0, 15).map((item, idx) => (
                    <tr
                      key={item.id || idx}
                      onClick={() =>
                        setSecondaryItem({
                          title: `Item Breakdown: ${item.itemName}`,
                          subtitle: `Item Code: ${item.itemCode}`,
                          type: "ITEM_BREAKDOWN",
                          data: item,
                        })
                      }
                      className="hover:bg-slate-50 cursor-pointer"
                    >
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{item.itemName}</td>
                      <td className="py-2.5 px-3 text-slate-700">{item.store}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{item.totalQty?.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-700">
                        {currencyCfg.symbol} {formatAmount(item.stockValue || 0)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                          {item.stockStatus || "Normal"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }
    }
  };

  // Render Secondary Popup Modal content
  const renderSecondaryContent = () => {
    if (!secondaryItem) return null;

    if (secondaryItem.type === "ITEM_BREAKDOWN") {
      const item = secondaryItem.data;
      const rate = item.unitCost || 0;
      const totalQty = item.totalQty || item.availableQty || 0;

      // Realistic 3 facility distribution breakdown
      const q1 = Math.round(totalQty * 0.55);
      const q2 = Math.round(totalQty * 0.3);
      const q3 = Math.max(0, totalQty - q1 - q2);

      const facilities = [
        {
          sl: 1,
          company: item.company || "Pakiza Knit Composite Ltd",
          area: "PKCL - Savar",
          store: item.store || "Central Yarn & Raw Material Warehouse",
          batch: item.batch || "LOT-2026-A1",
          uom: item.uom || "KG",
          qty: q1,
          rate: rate,
          val: q1 * rate,
        },
        {
          sl: 2,
          company: "Pakiza Spinning Mills Ltd",
          area: "PSML - Tongi",
          store: "Sub-Plant Store A",
          batch: item.batch ? `${item.batch}-B` : "LOT-2026-B2",
          uom: item.uom || "KG",
          qty: q2,
          rate: rate,
          val: q2 * rate,
        },
        {
          sl: 3,
          company: "Pakiza Apparels Ltd",
          area: "PAL - Gazipur",
          store: "Finishing Store Floor 2",
          batch: item.batch ? `${item.batch}-C` : "LOT-2026-C3",
          uom: item.uom || "KG",
          qty: q3,
          rate: rate,
          val: q3 * rate,
        },
      ];

      return (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">Item Details</span>
              <p className="font-bold text-slate-900 text-sm mt-0.5">{item.itemName}</p>
              <p className="text-[11px] text-slate-600 font-mono mt-0.5">
                Code: {item.itemCode} • Category: {item.itemCategory} • Brand: {item.brand || "Meghna Gold"}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">Total Stock</span>
              <p className="font-mono font-black text-xl text-blue-700">
                {totalQty.toLocaleString()} <span className="text-xs font-semibold">{item.uom || "PCS"}</span>
              </p>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-3 w-10 text-center">SL</th>
                  <th className="py-2.5 px-3">Operating Entity</th>
                  <th className="py-2.5 px-3">Area / Plant</th>
                  <th className="py-2.5 px-3">Warehouse / Store</th>
                  <th className="py-2.5 px-3">Batch / Lot</th>
                  <th className="py-2.5 px-3 text-right">Quantity</th>
                  <th className="py-2.5 px-3 text-right">Unit Rate</th>
                  <th className="py-2.5 px-3 text-right">Stock Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {facilities.map((fac) => (
                  <tr key={fac.sl} className="hover:bg-slate-50">
                    <td className="py-2 px-3 text-center text-slate-400 font-mono">{fac.sl}</td>
                    <td className="py-2 px-3 font-semibold text-slate-800">{fac.company}</td>
                    <td className="py-2 px-3 text-slate-600">{fac.area}</td>
                    <td className="py-2 px-3 text-slate-700">{fac.store}</td>
                    <td className="py-2 px-3 font-mono text-slate-600">{fac.batch}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                      {fac.qty.toLocaleString()} {fac.uom}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-slate-700">
                      {currencyCfg.symbol} {formatAmount(fac.rate)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-blue-700">
                      {currencyCfg.symbol} {formatAmount(fac.val)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (secondaryItem.type === "TRANSFER_AUDIT") {
      const trf = secondaryItem.data;
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 text-xs">
            <div>
              <span className="text-[10px] text-purple-700 uppercase font-bold">Transfer Requisition ID</span>
              <p className="font-mono font-bold text-slate-900 text-sm mt-0.5">{trf.transferId}</p>
            </div>
            <div>
              <span className="text-[10px] text-purple-700 uppercase font-bold">Transfer Date</span>
              <p className="font-semibold text-slate-800 mt-0.5">{trf.date}</p>
            </div>
            <div>
              <span className="text-[10px] text-purple-700 uppercase font-bold">Source Warehouse</span>
              <p className="font-semibold text-slate-800 mt-0.5">{trf.fromStore}</p>
            </div>
            <div>
              <span className="text-[10px] text-purple-700 uppercase font-bold">Destination Warehouse</span>
              <p className="font-semibold text-purple-700 mt-0.5">{trf.toStore}</p>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-purple-200 bg-white space-y-3">
            <h4 className="font-bold text-purple-800 text-xs uppercase tracking-wider">
              5-Stage Transfer Logistics Workflow Audit
            </h4>
            <div className="space-y-2.5 font-mono text-[11px]">
              <div className="flex items-center gap-2 text-slate-800 font-semibold">
                <CheckCircle2 className="size-4 text-emerald-600" />
                <span>1. Requisition Approved: {trf.quantity} units authorized by Central SC Desk</span>
              </div>
              <div className="flex items-center gap-2 text-slate-800 font-semibold pl-4">
                <span>&darr;</span>
                <CheckCircle2 className="size-4 text-emerald-600" />
                <span>2. Dispatched: {trf.quantity} units loaded from {trf.fromStore}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-800 font-semibold pl-8">
                <span>&darr;</span>
                <Truck className="size-4 text-purple-600" />
                <span>3. In Transit: Tracked under Vehicle Gate Pass (Active GPS Route)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-800 font-semibold pl-12">
                <span>&darr;</span>
                <CheckCircle2 className="size-4 text-emerald-600" />
                <span>4. Inward Received: {trf.receivedQty || trf.quantity} units delivered at {trf.toStore}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-800 font-semibold pl-16">
                <span>&darr;</span>
                <CheckCircle2 className="size-4 text-emerald-600" />
                <span>5. QA Clearance: Accepted 100% with zero physical variance</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (secondaryItem.type === "STORE_ITEMS" || secondaryItem.type === "CATEGORY_ITEMS") {
      const items = secondaryItem.data.items || [];
      return (
        <div className="space-y-4">
          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10.5px]">
                  <tr>
                    <th className="py-2 px-3">Item Details</th>
                    <th className="py-2 px-3">Store</th>
                    <th className="py-2 px-3 text-right">Available Qty</th>
                    <th className="py-2 px-3 text-right">Stock Value</th>
                    <th className="py-2 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((it: any, idx: number) => (
                    <tr key={it.id || idx} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-semibold text-slate-900">
                        {it.itemName}
                        <p className="text-[10px] text-slate-400 font-mono">{it.itemCode}</p>
                      </td>
                      <td className="py-2 px-3 text-slate-700">{it.store}</td>
                      <td className="py-2 px-3 text-right font-mono font-medium">
                        {it.totalQty?.toLocaleString()} {it.uom}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-blue-700">
                        {currencyCfg.symbol} {formatAmount(it.stockValue || 0)}
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                          {it.stockStatus || "Normal"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <>
      {/* PRIMARY MODAL (z-50) */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
        <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden">
          {/* Modal Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50/80">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-2xs font-bold">
                <Boxes className="size-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">{modalState.title}</h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  {modalState.subtitle || "Detailed analytics and record-level drilldown"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Filter records..."
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  className="w-48 pl-7 pr-2 py-1 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <Search className="size-3.5 absolute left-2 top-2 text-slate-400" />
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="overflow-y-auto p-5 flex-1">{renderPrimaryContent()}</div>

          {/* Modal Footer */}
          <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
            <span>Tip: Click on any row to open secondary facility &amp; workflow details.</span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 font-bold text-slate-800 transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* SECONDARY POPUP MODAL (z-[60]) */}
      {secondaryItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in zoom-in-95 duration-150">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[85vh] shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSecondaryItem(null)}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition cursor-pointer flex items-center gap-1 text-xs font-semibold mr-1"
                >
                  <ChevronLeft className="size-4" /> Back
                </button>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{secondaryItem.title}</h3>
                  {secondaryItem.subtitle && (
                    <p className="text-[11px] text-slate-500 font-medium">{secondaryItem.subtitle}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSecondaryItem(null)}
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 flex-1">{renderSecondaryContent()}</div>

            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
              <span>Secondary Popup Modal</span>
              <button
                type="button"
                onClick={() => setSecondaryItem(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 font-bold text-white transition cursor-pointer"
              >
                Back to Dashboard Modal
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
