import {
  getStoredMonthlyBudgetRequisitions,
  getStoredPurchaseRequisitions,
  MonthlyBudgetRequisition,
} from "@/lib/procurement-requisition-data";
import {
  getStoredMaterialReceipts,
  getStoredPurchaseOrders,
} from "@/lib/procurement-order-inventory-data";

interface ValidationItemInput {
  itemCode?: string;
  itemName?: string;
  qty: number;
}

function matchItem(
  aCode?: string,
  aName?: string,
  bCode?: string,
  bName?: string
): boolean {
  if (aCode && bCode && aCode.toLowerCase() === bCode.toLowerCase()) return true;
  if (aName && bName && aName.toLowerCase() === bName.toLowerCase()) return true;
  return false;
}

function getBudgetItemQty(bItem: any): number {
  return Number(
    bItem.estimatedQuantity ??
      bItem.estimatedQty ??
      bItem.budgetedQty ??
      bItem.quantity ??
      bItem.requiredQty ??
      0
  );
}

function findLinkedBudgetsForPrs(prIds: string[]): MonthlyBudgetRequisition[] {
  if (!prIds || prIds.length === 0) return [];
  const allPrs = getStoredPurchaseRequisitions();
  const allBudgets = getStoredMonthlyBudgetRequisitions();
  const matchedPrs = allPrs.filter(
    (p) => prIds.includes(p.id) || prIds.includes(p.prNumber)
  );
  const budgetRefIds = new Set<string>();
  matchedPrs.forEach((pr) => {
    (pr.budgetRequisitions || []).forEach((ref) => {
      if (ref.id) budgetRefIds.add(ref.id);
      if (ref.requisitionNumber) budgetRefIds.add(ref.requisitionNumber);
    });
  });
  return allBudgets.filter((b) => {
    const num = b.requisitionNumber || b.requisitionId || b.id;
    return budgetRefIds.has(b.id) || budgetRefIds.has(num);
  });
}

export function validatePrAgainstBudget(params: {
  budgetRefs: Array<{ id?: string; requisitionNumber?: string }>;
  items: ValidationItemInput[];
  currentPrId?: string;
}): string | null {
  const { budgetRefs, items, currentPrId } = params;
  if (!budgetRefs || budgetRefs.length === 0) return null;

  const allBudgets = getStoredMonthlyBudgetRequisitions();
  const allPrs = getStoredPurchaseRequisitions();
  const refSet = new Set<string>();
  budgetRefs.forEach((r) => {
    if (r.id) refSet.add(r.id);
    if (r.requisitionNumber) refSet.add(r.requisitionNumber);
  });

  const linkedBudgets = allBudgets.filter((b) => {
    const num = b.requisitionNumber || b.requisitionId || b.id;
    return refSet.has(b.id) || refSet.has(num);
  });
  if (linkedBudgets.length === 0) return null;

  for (const item of items) {
    if (!item.qty || item.qty <= 0) continue;

    for (const budget of linkedBudgets) {
      const budgetNo = budget.requisitionNumber || budget.requisitionId || budget.id;
      const bItem = (budget.items || []).find((bi: any) =>
        matchItem(bi.itemCode, bi.itemName, item.itemCode, item.itemName)
      );
      if (!bItem) continue;

      const budgetQty = getBudgetItemQty(bItem);
      if (budgetQty <= 0) continue;

      const existingPrQty = allPrs
        .filter((pr) => {
          if (currentPrId && (pr.id === currentPrId || pr.prNumber === currentPrId)) {
            return false;
          }
          if (pr.status === "Rejected" || pr.status === "Cancelled") return false;
          return (pr.budgetRequisitions || []).some(
            (ref) => ref.id === budget.id || ref.requisitionNumber === budgetNo
          );
        })
        .reduce((sum, pr) => {
          const matching = (pr.items || []).filter((pi: any) =>
            matchItem(pi.itemCode, pi.itemName, item.itemCode, item.itemName)
          );
          return (
            sum +
            matching.reduce(
              (s: number, pi: any) =>
                s + Number(pi.quantity ?? pi.requestedQty ?? pi.requiredQuantity ?? 0),
              0
            )
          );
        }, 0);

      const cumulative = existingPrQty + item.qty;
      if (cumulative > budgetQty) {
        return `Total PR Qty (${cumulative.toLocaleString()}) for "${item.itemName || item.itemCode}" exceeds Budget Qty (${budgetQty.toLocaleString()}) under ${budgetNo}.`;
      }
    }
  }

  return null;
}

export function validatePoAgainstBudget(params: {
  prIds: string[];
  items: ValidationItemInput[];
  currentPoId?: string;
}): string | null {
  const { prIds, items, currentPoId } = params;
  const linkedBudgets = findLinkedBudgetsForPrs(prIds);
  if (linkedBudgets.length === 0) return null;

  const allPrs = getStoredPurchaseRequisitions();
  const allPos = getStoredPurchaseOrders();

  for (const item of items) {
    if (!item.qty || item.qty <= 0) continue;

    for (const budget of linkedBudgets) {
      const budgetNo = budget.requisitionNumber || budget.requisitionId || budget.id;
      const bItem = (budget.items || []).find((bi: any) =>
        matchItem(bi.itemCode, bi.itemName, item.itemCode, item.itemName)
      );
      if (!bItem) continue;

      const budgetQty = getBudgetItemQty(bItem);
      if (budgetQty <= 0) continue;

      const budgetPrIds = new Set<string>(
        allPrs
          .filter((pr) =>
            (pr.budgetRequisitions || []).some(
              (ref) => ref.id === budget.id || ref.requisitionNumber === budgetNo
            )
          )
          .flatMap((pr) => [pr.id, pr.prNumber])
      );

      const existingPoQty = allPos
        .filter((po) => {
          if (currentPoId && (po.id === currentPoId || po.orderNumber === currentPoId)) {
            return false;
          }
          if (po.orderStatus === "Rejected" || (po as any).status === "Cancelled") {
            return false;
          }
          return (po.prIds || []).some((id) => budgetPrIds.has(id));
        })
        .reduce((sum, po) => {
          const matching = (po.items || []).filter((poi: any) =>
            matchItem(poi.itemCode, poi.itemName, item.itemCode, item.itemName)
          );
          return (
            sum +
            matching.reduce(
              (s: number, poi: any) => s + Number(poi.orderQty ?? poi.quantity ?? 0),
              0
            )
          );
        }, 0);

      const cumulative = existingPoQty + item.qty;
      if (cumulative > budgetQty) {
        return `Total PO Qty (${cumulative.toLocaleString()}) for "${item.itemName || item.itemCode}" exceeds Budget Qty (${budgetQty.toLocaleString()}) under ${budgetNo}.`;
      }
    }
  }

  return null;
}

export function validateMrrAgainstBudget(params: {
  poNumber: string;
  items: ValidationItemInput[];
  currentMrrId?: string;
}): string | null {
  const { poNumber, items, currentMrrId } = params;
  if (!poNumber) return null;

  const allPos = getStoredPurchaseOrders();
  const po = allPos.find((p) => p.orderNumber === poNumber || p.id === poNumber);
  if (!po || !po.prIds || po.prIds.length === 0) return null;

  const linkedBudgets = findLinkedBudgetsForPrs(po.prIds);
  if (linkedBudgets.length === 0) return null;

  const allPrs = getStoredPurchaseRequisitions();
  const allMrrs = getStoredMaterialReceipts();

  for (const item of items) {
    if (!item.qty || item.qty <= 0) continue;

    for (const budget of linkedBudgets) {
      const budgetNo = budget.requisitionNumber || budget.requisitionId || budget.id;
      const bItem = (budget.items || []).find((bi: any) =>
        matchItem(bi.itemCode, bi.itemName, item.itemCode, item.itemName)
      );
      if (!bItem) continue;

      const budgetQty = getBudgetItemQty(bItem);
      if (budgetQty <= 0) continue;

      const budgetPrIds = new Set<string>(
        allPrs
          .filter((pr) =>
            (pr.budgetRequisitions || []).some(
              (ref) => ref.id === budget.id || ref.requisitionNumber === budgetNo
            )
          )
          .flatMap((pr) => [pr.id, pr.prNumber])
      );

      const budgetPoNumbers = new Set<string>(
        allPos
          .filter((p) => (p.prIds || []).some((id) => budgetPrIds.has(id)))
          .map((p) => p.orderNumber)
      );

      const existingMrrQty = allMrrs
        .filter((m) => {
          if (currentMrrId && (m.id === currentMrrId || m.receiveNumber === currentMrrId)) {
            return false;
          }
          return budgetPoNumbers.has(m.poNumber);
        })
        .reduce((sum, m) => {
          const matching = (m.items || []).filter((mi: any) =>
            matchItem(mi.itemCode, mi.itemName, item.itemCode, item.itemName)
          );
          return (
            sum +
            matching.reduce(
              (s: number, mi: any) =>
                s + Number(mi.acceptedQty ?? mi.receivedQty ?? 0),
              0
            )
          );
        }, 0);

      const cumulative = existingMrrQty + item.qty;
      if (cumulative > budgetQty) {
        return `Total MRR Qty (${cumulative.toLocaleString()}) for "${item.itemName || item.itemCode}" exceeds Budget Qty (${budgetQty.toLocaleString()}) under ${budgetNo}.`;
      }
    }
  }

  return null;
}
