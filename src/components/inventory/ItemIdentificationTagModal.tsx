import React, { useMemo } from "react";
import { Download, Printer, Tag, X } from "lucide-react";

export interface ItemIdentificationTagData {
  id: string;
  itemCode: string;
  itemDescription: string;
  purpose: string;
  supplier: string;
  importOrLocal: "Import" | "Local";
  receiptDate: string;
  quantity: string;
  lotQuantity: string;
}

interface ItemIdentificationTagModalProps {
  open: boolean;
  onClose: () => void;
  mrrNumber: string;
  tags: ItemIdentificationTagData[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function TagCard({ tag }: { tag: ItemIdentificationTagData }) {
  const isImport = tag.importOrLocal === "Import";
  return (
    <div
      className="relative flex flex-col justify-between select-none"
      style={{
        backgroundColor: "#eaec1e",
        color: "#22230d",
        padding: "10px 12px 12px 12px",
        border: "1px solid #c9cb18",
        boxSizing: "border-box",
        minHeight: "82mm",
        breakInside: "avoid",
        pageBreakInside: "avoid",
      }}
    >
      {/* Top Eyelet */}
      <div className="flex justify-center mb-1">
        <div
          style={{
            width: "16px",
            height: "16px",
            borderRadius: "9999px",
            backgroundColor: "#ffffff",
            border: "3px solid #9ca3af",
            boxShadow: "inset 0 0 0 1px #4b5563, 0 1px 2px rgba(0,0,0,0.25)",
          }}
        />
      </div>

      {/* Title */}
      <div
        className="text-center font-bold tracking-tight mb-1.5"
        style={{ fontSize: "14px", color: "#2b2c10", lineHeight: 1.2 }}
      >
        Item Identification Tag
      </div>

      {/* Main Bordered Table */}
      <div
        className="flex flex-1"
        style={{
          border: "1px solid #2b2c10",
          fontSize: "10.5px",
          lineHeight: 1.25,
        }}
      >
        {/* Left Vertical Company Name */}
        <div
          className="flex items-center justify-center shrink-0 font-bold uppercase"
          style={{
            width: "28px",
            borderRight: "1px solid #2b2c10",
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
            fontSize: "11px",
            letterSpacing: "0.06em",
            color: "#2b2c10",
            padding: "4px 2px",
          }}
        >
          PAKIZA INDUSTRIAL PARK
        </div>

        {/* Right 6 Rows */}
        <div className="flex-1 flex flex-col divide-y divide-[#2b2c10]">
          {/* Row 1: Item Code */}
          <div className="px-2 py-1.5 flex items-center gap-1.5 min-h-[26px]">
            <span className="font-medium shrink-0">Item Code :</span>
            <span className="font-mono font-bold truncate">{tag.itemCode || "—"}</span>
          </div>

          {/* Row 2: Item Description */}
          <div className="px-2 py-1.5 flex items-center gap-1.5 min-h-[26px]">
            <span className="font-medium shrink-0">Item Description :</span>
            <span className="font-semibold truncate">{tag.itemDescription || "—"}</span>
          </div>

          {/* Row 3: Purpose */}
          <div className="px-2 py-1.5 flex items-center gap-1.5 min-h-[26px]">
            <span className="font-medium shrink-0">Purpose :</span>
            <span className="font-medium truncate">{tag.purpose || "—"}</span>
          </div>

          {/* Row 4: Supplier | Import - Local */}
          <div className="grid grid-cols-2 min-h-[26px]">
            <div
              className="px-2 py-1.5 flex items-center gap-1 min-w-0"
              style={{ borderRight: "1px solid #2b2c10" }}
            >
              <span className="font-medium shrink-0">Supplier :</span>
              <span className="font-semibold truncate">{tag.supplier || "—"}</span>
            </div>
            <div className="px-2 py-1.5 flex items-center justify-center gap-2">
              <span
                className={
                  isImport
                    ? "font-bold underline decoration-2 underline-offset-2 px-1.5 py-0.5 rounded-full border border-[#2b2c10]"
                    : "opacity-65"
                }
              >
                Import
              </span>
              <span>-</span>
              <span
                className={
                  !isImport
                    ? "font-bold underline decoration-2 underline-offset-2 px-1.5 py-0.5 rounded-full border border-[#2b2c10]"
                    : "opacity-65"
                }
              >
                Local
              </span>
            </div>
          </div>

          {/* Row 5: Receipt Date | Quantity */}
          <div className="grid grid-cols-2 min-h-[26px]">
            <div
              className="px-2 py-1.5 flex items-center gap-1 min-w-0"
              style={{ borderRight: "1px solid #2b2c10" }}
            >
              <span className="font-medium shrink-0">Receipt Date :</span>
              <span className="font-mono font-semibold truncate">{tag.receiptDate || "—"}</span>
            </div>
            <div className="px-2 py-1.5 flex items-center gap-1 min-w-0">
              <span className="font-medium shrink-0">Quantity :</span>
              <span className="font-mono font-bold truncate">{tag.quantity || "—"}</span>
            </div>
          </div>

          {/* Row 6: Lot Quantity | Signature */}
          <div className="grid grid-cols-2 min-h-[28px]">
            <div
              className="px-2 py-1.5 flex items-center gap-1 min-w-0"
              style={{ borderRight: "1px solid #2b2c10" }}
            >
              <span className="font-medium shrink-0">Lot Quantity :</span>
              <span className="font-mono font-bold truncate">{tag.lotQuantity || "—"}</span>
            </div>
            <div className="px-2 py-1.5 flex items-center gap-1 min-w-0">
              <span className="font-medium shrink-0">Signature :</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ItemIdentificationTagModal({
  open,
  onClose,
  mrrNumber,
  tags,
}: ItemIdentificationTagModalProps) {
  const pages = useMemo(() => {
    const chunked: ItemIdentificationTagData[][] = [];
    for (let i = 0; i < tags.length; i += 6) {
      chunked.push(tags.slice(i, i + 6));
    }
    return chunked;
  }, [tags]);

  if (!open) return null;

  const openPrintDocument = (mode: "print" | "pdf") => {
    const win = window.open("", "_blank", "width=950,height=1150");
    if (!win) return;

    const pagesHtml = pages
      .map((pageTags, pageIdx) => {
        const isLast = pageIdx === pages.length - 1;
        const cardsHtml = pageTags
          .map((tag) => {
            const isImport = tag.importOrLocal === "Import";
            return `
              <div class="tag-card">
                <div class="eyelet-wrap"><div class="eyelet"></div></div>
                <div class="tag-title">Item Identification Tag</div>
                <div class="tag-table">
                  <div class="company-col">PAKIZA INDUSTRIAL PARK</div>
                  <div class="rows-col">
                    <div class="row full"><span class="lbl">Item Code :</span> <span class="val mono bold">${escapeHtml(tag.itemCode || "—")}</span></div>
                    <div class="row full"><span class="lbl">Item Description :</span> <span class="val semibold">${escapeHtml(tag.itemDescription || "—")}</span></div>
                    <div class="row full"><span class="lbl">Purpose :</span> <span class="val">${escapeHtml(tag.purpose || "—")}</span></div>
                    <div class="row split">
                      <div class="cell left"><span class="lbl">Supplier :</span> <span class="val semibold">${escapeHtml(tag.supplier || "—")}</span></div>
                      <div class="cell center-split">
                        <span class="${isImport ? "active-opt" : "dim-opt"}">Import</span>
                        <span>-</span>
                        <span class="${!isImport ? "active-opt" : "dim-opt"}">Local</span>
                      </div>
                    </div>
                    <div class="row split">
                      <div class="cell left"><span class="lbl">Receipt Date :</span> <span class="val mono semibold">${escapeHtml(tag.receiptDate || "—")}</span></div>
                      <div class="cell"><span class="lbl">Quantity :</span> <span class="val mono bold">${escapeHtml(tag.quantity || "—")}</span></div>
                    </div>
                    <div class="row split last-row">
                      <div class="cell left"><span class="lbl">Lot Quantity :</span> <span class="val mono bold">${escapeHtml(tag.lotQuantity || "—")}</span></div>
                      <div class="cell"><span class="lbl">Signature :</span></div>
                    </div>
                  </div>
                </div>
              </div>
            `;
          })
          .join("");

        return `<div class="a4-page${isLast ? " last-page" : ""}">${cardsHtml}</div>`;
      })
      .join("");

    const docTitle =
      mode === "pdf"
        ? `Item_Identification_Tag_${mrrNumber}`
        : `Item Identification Tag - ${mrrNumber}`;

    win.document.open();
    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(docTitle)}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 8mm;
            }
            * {
              box-sizing: border-box;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              margin: 0;
              padding: 0;
              font-family: Arial, Helvetica, sans-serif;
              background: #ffffff;
              color: #22230d;
            }
            .a4-page {
              width: 194mm;
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              grid-template-rows: repeat(3, 86mm);
              gap: 6mm;
              page-break-after: always;
              break-after: page;
            }
            .a4-page.last-page {
              page-break-after: auto;
              break-after: auto;
            }
            .tag-card {
              background-color: #eaec1e;
              border: 1px solid #c9cb18;
              padding: 8px 10px 10px 10px;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              height: 86mm;
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .eyelet-wrap {
              display: flex;
              justify-content: center;
              margin-bottom: 3px;
            }
            .eyelet {
              width: 14px;
              height: 14px;
              border-radius: 50%;
              background: #ffffff;
              border: 2.5px solid #9ca3af;
              box-shadow: inset 0 0 0 1px #4b5563;
            }
            .tag-title {
              text-align: center;
              font-weight: 700;
              font-size: 13px;
              color: #2b2c10;
              margin-bottom: 5px;
            }
            .tag-table {
              flex: 1;
              display: flex;
              border: 1px solid #2b2c10;
              font-size: 10px;
              line-height: 1.2;
            }
            .company-col {
              width: 26px;
              border-right: 1px solid #2b2c10;
              writing-mode: vertical-rl;
              transform: rotate(180deg);
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: 700;
              font-size: 10.5px;
              letter-spacing: 0.05em;
              padding: 4px 2px;
            }
            .rows-col {
              flex: 1;
              display: flex;
              flex-direction: column;
            }
            .row {
              flex: 1;
              border-bottom: 1px solid #2b2c10;
              display: flex;
              align-items: center;
            }
            .row.last-row {
              border-bottom: none;
            }
            .row.full {
              padding: 0 7px;
              gap: 5px;
              overflow: hidden;
            }
            .row.split {
              display: grid;
              grid-template-columns: 1fr 1fr;
            }
            .cell {
              padding: 0 7px;
              height: 100%;
              display: flex;
              align-items: center;
              gap: 4px;
              overflow: hidden;
            }
            .cell.left {
              border-right: 1px solid #2b2c10;
            }
            .cell.center-split {
              justify-content: center;
              gap: 6px;
            }
            .lbl {
              font-weight: 500;
              white-space: nowrap;
            }
            .val {
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
            .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
            .bold { font-weight: 700; }
            .semibold { font-weight: 600; }
            .active-opt {
              font-weight: 700;
              border: 1px solid #2b2c10;
              border-radius: 9999px;
              padding: 1px 6px;
              text-decoration: underline;
            }
            .dim-opt {
              opacity: 0.65;
            }
          </style>
        </head>
        <body>
          ${pagesHtml}
          <script>
            window.onload = function () {
              setTimeout(function () {
                window.focus();
                window.print();
              }, 250);
            };
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800 border border-amber-300">
              <Tag className="size-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Item Identification Tag Report — {mrrNumber}
              </h2>
              <p className="text-xs text-slate-500">
                {tags.length} tag(s) • {pages.length} A4 page(s) (6 tags per page: 2 columns × 3 rows)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openPrintDocument("pdf")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Download className="size-3.5" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={() => openPrintDocument("print")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Printer className="size-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* A4 Preview Canvas */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-200/70 space-y-6">
          {tags.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center text-xs text-slate-500">
              No received items available to generate Item Identification Tags.
            </div>
          ) : (
            pages.map((pageTags, pageIdx) => (
              <div
                key={pageIdx}
                className="mx-auto bg-white shadow-lg border border-slate-300 p-5"
                style={{ maxWidth: "210mm" }}
              >
                <div className="text-[10px] font-mono text-slate-400 mb-2 flex justify-between">
                  <span>A4 Page {pageIdx + 1} of {pages.length}</span>
                  <span>MRR: {mrrNumber}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pageTags.map((tag) => (
                    <TagCard key={tag.id} tag={tag} />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
