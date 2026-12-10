export interface POItemExchangeRecord {
  id: string;
  orderNumber: string;
  prNumbers: string[];
  originalItemCode: string;
  originalItemName: string;
  exchangedItemCode: string;
  exchangedItemName: string;
  updatedAt: string;
}

const EXCHANGE_STORAGE_KEY = "cripton_po_item_exchanges_v1";

export function getStoredPOItemExchanges(): POItemExchangeRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(EXCHANGE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function upsertPOItemExchange(record: Omit<POItemExchangeRecord, "id" | "updatedAt">): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getStoredPOItemExchanges();
    const matchIdx = existing.findIndex(
      (r) =>
        r.orderNumber === record.orderNumber &&
        r.originalItemCode === record.originalItemCode
    );
    const nextRecord: POItemExchangeRecord = {
      ...record,
      id: matchIdx >= 0 ? existing[matchIdx].id : `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString(),
    };
    const nextList =
      matchIdx >= 0
        ? existing.map((r, i) => (i === matchIdx ? nextRecord : r))
        : [nextRecord, ...existing];
    localStorage.setItem(EXCHANGE_STORAGE_KEY, JSON.stringify(nextList));
  } catch {
    // ignore storage errors
  }
}

const norm = (v?: string) => (v || "").trim().toLowerCase();

function matchesItem(
  rec: POItemExchangeRecord,
  itemCode?: string,
  itemName?: string
): boolean {
  const c = norm(itemCode);
  const n = norm(itemName);
  if (c && norm(rec.originalItemCode) === c) return true;
  if (n && norm(rec.originalItemName) === n) return true;
  return false;
}

/**
 * Resolve the exchanged (replacement) item name for a requisition item.
 * Checks PR-linked exchanges first, then traverses Budget/MR -> PR links,
 * and finally falls back to itemCode/itemName match.
 */
export function resolveExchangedItemName(params: {
  itemCode?: string;
  itemName?: string;
  prNumbers?: string[];
  budgetReqId?: string;
  materialReqNo?: string;
}): string | null {
  const exchanges = getStoredPOItemExchanges();
  if (exchanges.length === 0) return null;

  const candidatePRs = new Set<string>(
    (params.prNumbers || []).map((p) => norm(p)).filter(Boolean)
  );

  if (typeof window !== "undefined") {
    // Traverse Budget -> PR and Material Req -> Budget/PR links if provided
    if (params.materialReqNo) {
      const mrNorm = norm(params.materialReqNo);
      try {
        const rawBudgets = localStorage.getItem("cripton_monthly_budget_requisitions_v1");
        if (rawBudgets) {
          const budgets = JSON.parse(rawBudgets);
          if (Array.isArray(budgets)) {
            budgets.forEach((b: any) => {
              const linkedToMr =
                norm(b.internalRequisitionId) === mrNorm ||
                (Array.isArray(b.sourceInternalIds) &&
                  b.sourceInternalIds.some((id: string) => norm(id) === mrNorm));
              if (linkedToMr && Array.isArray(b.items)) {
                b.items.forEach((it: any) => {
                  if (it.prId) candidatePRs.add(norm(it.prId));
                });
              }
            });
          }
        }
      } catch {
        // ignore
      }
      try {
        const rawPRs = localStorage.getItem("cripton_purchase_requisitions_v1");
        if (rawPRs) {
          const prs = JSON.parse(rawPRs);
          if (Array.isArray(prs)) {
            prs.forEach((pr: any) => {
              const linkedToMr =
                norm(pr.internalRequisitionId) === mrNorm ||
                (Array.isArray(pr.sourceInternalIds) &&
                  pr.sourceInternalIds.some((id: string) => norm(id) === mrNorm));
              if (linkedToMr && pr.prNumber) candidatePRs.add(norm(pr.prNumber));
            });
          }
        }
      } catch {
        // ignore
      }
    }

    if (params.budgetReqId) {
      const bNorm = norm(params.budgetReqId);
      try {
        const rawPRs = localStorage.getItem("cripton_purchase_requisitions_v1");
        if (rawPRs) {
          const prs = JSON.parse(rawPRs);
          if (Array.isArray(prs)) {
            prs.forEach((pr: any) => {
              if (norm(pr.budgetRequisitionId) === bNorm && pr.prNumber) {
                candidatePRs.add(norm(pr.prNumber));
              }
            });
          }
        }
      } catch {
        // ignore
      }
    }
  }

  // 1. Exact PR-linked match
  if (candidatePRs.size > 0) {
    const prMatch = exchanges.find(
      (ex) =>
        ex.prNumbers.some((p) => candidatePRs.has(norm(p))) &&
        matchesItem(ex, params.itemCode, params.itemName)
    );
    if (prMatch) return prMatch.exchangedItemName;
  }

  // 2. Fallback match by itemCode / itemName
  const itemMatch = exchanges.find((ex) =>
    matchesItem(ex, params.itemCode, params.itemName)
  );
  return itemMatch ? itemMatch.exchangedItemName : null;
}
