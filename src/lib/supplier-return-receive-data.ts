// Independent data store for Supplier Return Receive
// Mirrors Material Receive structure using separate localStorage keys

import {
  MaterialReceive,
  MaterialReceiveListItem,
  getStoredPurchaseOrders,
  getStoredPoItems,
  getStoredWoItems,
} from "@/lib/procurement-order-inventory-data";
import { getStoredData, setStoredData } from "@/lib/procurement-master-data";

const SRR_STORAGE_KEYS = {
  RECEIPTS: "cripton_supplier_return_receipts_v1",
  RECEIVE_LIST: "cripton_supplier_return_receive_list_v1",
};

const DEFAULT_SUPPLIER_RETURN_RECEIPTS: MaterialReceive[] = [];
const DEFAULT_SUPPLIER_RETURN_RECEIVE_LIST: MaterialReceiveListItem[] = [];

export function getStoredSupplierReturnReceipts(): MaterialReceive[] {
  return getStoredData<MaterialReceive[]>(
    SRR_STORAGE_KEYS.RECEIPTS,
    DEFAULT_SUPPLIER_RETURN_RECEIPTS
  );
}

export function setStoredSupplierReturnReceipts(receipts: MaterialReceive[]): void {
  setStoredData(SRR_STORAGE_KEYS.RECEIPTS, receipts);
}

export function deleteSupplierReturnReceipt(receiveNumberOrId: string): MaterialReceive[] {
  const current = getStoredSupplierReturnReceipts();
  const filtered = current.filter(
    (r) => r.id !== receiveNumberOrId && r.receiveNumber !== receiveNumberOrId
  );
  setStoredSupplierReturnReceipts(filtered);
  syncSupplierReturnReceiveListWithOrders();
  return filtered;
}

export function getStoredSupplierReturnReceiveList(): MaterialReceiveListItem[] {
  return getStoredData<MaterialReceiveListItem[]>(
    SRR_STORAGE_KEYS.RECEIVE_LIST,
    DEFAULT_SUPPLIER_RETURN_RECEIVE_LIST
  );
}

export function setStoredSupplierReturnReceiveList(list: MaterialReceiveListItem[]): void {
  setStoredData(SRR_STORAGE_KEYS.RECEIVE_LIST, list);
}

export function syncSupplierReturnReceiveListWithOrders(): MaterialReceiveListItem[] {
  const existingList = getStoredSupplierReturnReceiveList();
  const allOrders = getStoredPurchaseOrders();
  const allReceipts = getStoredSupplierReturnReceipts();
  const poItemsMap = getStoredPoItems();
  const woItemsMap = getStoredWoItems();

  const approvedOrders = allOrders.filter(
    (o) => o.orderStatus === "Approved" || o.orderStatus === "Closed"
  );

  let updatedList = [...existingList];

  approvedOrders.forEach((ord) => {
    let totalOrderedQty = 0;
    if (ord.documentType === "Purchase Order") {
      const items = poItemsMap[ord.orderNumber] || ord.items || [];
      totalOrderedQty = items.reduce((sum, it) => {
        const factor =
          it.conversionFactor && it.conversionFactor > 0 ? it.conversionFactor : 1;
        return sum + Math.round((it.orderedQuantity || 0) * factor);
      }, 0);
    } else {
      const woItems = woItemsMap[ord.orderNumber] || ord.woItems || [];
      totalOrderedQty = woItems.reduce((sum, it) => {
        return sum + (it.workOrderQuantity || it.estimatedQuantity || 0);
      }, 0);
    }

    if (totalOrderedQty === 0) {
      totalOrderedQty = 1;
    }

    const matchingReceipts = allReceipts.filter((r) => r.poNumber === ord.orderNumber);
    const previouslyReceivedQty = matchingReceipts.reduce((sum, r) => {
      if (typeof r.totalReceivedQty === "number") return sum + r.totalReceivedQty;
      if (r.items && Array.isArray(r.items)) {
        return sum + r.items.reduce((iSum, i) => iSum + (Number(i.currentReceiveQty) || 0), 0);
      }
      return sum;
    }, 0);

    const pendingQty = Math.max(0, totalOrderedQty - previouslyReceivedQty);
    const receiveStatus: "Pending" | "Partial" | "Complete" =
      pendingQty === 0 && previouslyReceivedQty > 0
        ? "Complete"
        : previouslyReceivedQty > 0
        ? "Partial"
        : "Pending";

    const existingIdx = updatedList.findIndex((r) => r.poNumber === ord.orderNumber);
    const deliveryStore =
      ord.deliveryWarehouse || ord.workLocation || "PKCL Central Raw Material Warehouse";
    const workLocation =
      ord.workLocation ||
      (ord.documentType === "Work Order" ? "Pakiza Knit Composite Ltd" : undefined);
    const area =
      ord.area || (ord.documentType === "Work Order" ? "PAL-Fabric Dyeing" : undefined);

    if (existingIdx >= 0) {
      const targetOrdered = updatedList[existingIdx].totalOrderedQty || totalOrderedQty;
      const targetPending = Math.max(0, targetOrdered - previouslyReceivedQty);
      const targetStatus: "Pending" | "Partial" | "Complete" =
        targetPending === 0 && previouslyReceivedQty > 0
          ? "Complete"
          : previouslyReceivedQty > 0
          ? "Partial"
          : "Pending";

      updatedList[existingIdx] = {
        ...updatedList[existingIdx],
        documentType: ord.documentType,
        orderDate: ord.orderDate,
        supplierName: ord.supplierName,
        deliveryStore: updatedList[existingIdx].deliveryStore || deliveryStore,
        workLocation: updatedList[existingIdx].workLocation || workLocation,
        area: updatedList[existingIdx].area || area,
        expectedDeliveryDate: ord.deliveryDate || updatedList[existingIdx].expectedDeliveryDate,
        totalOrderedQty: targetOrdered,
        previouslyReceivedQty,
        pendingQty: targetPending,
        receiveStatus: targetStatus,
      };
    } else {
      updatedList.push({
        id: `srr-${ord.orderNumber.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
        sl: updatedList.length + 1,
        poNumber: ord.orderNumber,
        documentType: ord.documentType,
        orderDate: ord.orderDate,
        supplierName: ord.supplierName,
        deliveryStore,
        workLocation,
        area,
        expectedDeliveryDate: ord.deliveryDate || ord.orderDate,
        totalOrderedQty,
        previouslyReceivedQty,
        pendingQty,
        receiveStatus,
      });
    }
  });

  setStoredSupplierReturnReceiveList(updatedList);
  return updatedList;
}
