import React, { useState } from "react";
import {
  Paperclip,
  X,
  Upload,
  AlertCircle,
  Trash2,
  FileText,
  Download,
} from "lucide-react";
import { toast } from "sonner";

export interface DocumentStorageAttachment {
  id: string;
  title?: string;
  documentName?: string;
  fileName: string;
  note?: string;
  description?: string;
  uploadedBy?: string;
  uploadTime?: string;
  fileSize?: string;
  dataUrl?: string;
}

interface DocumentStorageAttachmentControlProps {
  attachments: DocumentStorageAttachment[];
  onChange?: (next: DocumentStorageAttachment[]) => void;
  modalTitle?: string;
  referenceText?: string;
  readOnly?: boolean;
  uploadedByDefault?: string;
  buttonLabel?: string;
  buttonClassName?: string;
}

export function DocumentStorageAttachmentControl({
  attachments,
  onChange,
  modalTitle = "Document Storage — Material Receive Attachments",
  referenceText,
  readOnly = false,
  uploadedByDefault = "Current User",
  buttonLabel = "Attachment",
  buttonClassName,
}: DocumentStorageAttachmentControlProps) {
  const [open, setOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadNote, setUploadNote] = useState("");
  const [uploadError, setUploadError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError("");
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadError("File exceeds 3 MB limit. Please choose a smaller file.");
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!uploadTitle.trim()) {
      setUploadTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleUploadAttachment = () => {
    if (readOnly || !onChange) return;
    setUploadError("");
    if (!selectedFile) {
      setUploadError("Please select a file to upload.");
      return;
    }
    if (!uploadTitle.trim()) {
      setUploadError("Please enter an Attachment Title.");
      return;
    }

    const sizeFormatted =
      selectedFile.size > 1024 * 1024
        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`;
    const nowTime = new Date().toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const reader = new FileReader();
    reader.onload = () => {
      const nextAtt: DocumentStorageAttachment = {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: uploadTitle.trim(),
        documentName: uploadTitle.trim(),
        fileName: selectedFile.name,
        note: uploadNote.trim(),
        description: uploadNote.trim(),
        uploadedBy: uploadedByDefault,
        uploadTime: nowTime,
        fileSize: sizeFormatted,
        dataUrl: typeof reader.result === "string" ? reader.result : undefined,
      };
      onChange([...attachments, nextAtt]);
      setSelectedFile(null);
      setUploadTitle("");
      setUploadNote("");
      toast.success(`Attached "${nextAtt.title}"`);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDeleteAttachment = (id: string) => {
    if (readOnly || !onChange) return;
    onChange(attachments.filter((a) => a.id !== id));
    toast.info("Attachment removed.");
  };

  const handleDownloadAttachment = (att: DocumentStorageAttachment) => {
    try {
      const link = document.createElement("a");
      if (att.dataUrl && (att.dataUrl.startsWith("data:") || att.dataUrl.startsWith("blob:"))) {
        link.href = att.dataUrl;
      } else {
        const textContent = `${modalTitle}\nReference: ${referenceText || "N/A"}\nFilename: ${att.fileName || ""}\nTitle: ${att.title || att.documentName || ""}\nUploaded By: ${att.uploadedBy || ""}\nUpload Time: ${att.uploadTime || ""}\nNote: ${att.note || att.description || "N/A"}`;
        const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
        link.href = URL.createObjectURL(blob);
      }
      link.download = att.fileName || `${att.title || "attachment"}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      toast.error("Failed to download attachment.");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className={
          buttonClassName ||
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-teal-500/30 bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 transition cursor-pointer"
        }
      >
        <Paperclip className="size-3.5" />
        <span>
          {buttonLabel} ({attachments.length})
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-card w-full max-w-4xl rounded-2xl border border-border shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border bg-muted/40 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                  <Paperclip className="size-4 text-teal-600" />
                  <span>{modalTitle}</span>
                </h3>
                {referenceText && (
                  <p className="text-xs text-muted-foreground mt-0.5">{referenceText}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto">
              {!readOnly && (
                <div className="p-4 rounded-xl border border-dashed border-border bg-muted/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Upload className="size-3.5 text-teal-600" /> Upload Supporting Document
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      Max file size: 3 MB (PDF, Images, Excel, Scanned Copy)
                    </span>
                  </div>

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
                        placeholder="e.g. Supporting Document"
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

              {/* Attachments Table */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-foreground uppercase tracking-wider block">
                  Attached Documents ({attachments.length})
                </span>

                <div className="rounded-xl border border-border overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-muted/70 text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border">
                        <th className="py-2.5 px-3 w-10 text-center font-bold">SL</th>
                        {!readOnly && (
                          <th className="py-2.5 px-2 w-12 text-center font-bold">Remove</th>
                        )}
                        <th className="py-2.5 px-3 font-bold">Document Title</th>
                        <th className="py-2.5 px-3 font-bold">Note</th>
                        <th className="py-2.5 px-3 font-bold">Uploaded By</th>
                        <th className="py-2.5 px-3 font-bold text-center w-28">Upload Time</th>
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
                            {!readOnly && (
                              <td className="py-2 px-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAttachment(att.id)}
                                  className="p-1 text-muted-foreground hover:text-rose-600 transition-colors cursor-pointer"
                                  title="Delete attachment"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </td>
                            )}
                            <td className="py-2 px-3">
                              <div className="font-bold text-foreground flex items-center gap-1.5">
                                <FileText className="size-3.5 text-teal-600 shrink-0" />
                                <span>{att.title || att.documentName || att.fileName}</span>
                              </div>
                              <div className="text-[10px] text-muted-foreground font-mono">
                                {att.fileName}
                              </div>
                            </td>
                            <td className="py-2 px-3 text-muted-foreground text-xs">
                              {att.note || att.description || "—"}
                            </td>
                            <td className="py-2 px-3 text-muted-foreground">
                              {att.uploadedBy || uploadedByDefault}
                            </td>
                            <td className="py-2 px-3 text-center text-[11px] font-mono text-muted-foreground">
                              {att.uploadTime || "—"}
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-muted-foreground">
                              {att.fileSize || "—"}
                            </td>
                            <td className="py-2 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleDownloadAttachment(att)}
                                className="px-2.5 py-1 rounded-md text-[11px] font-bold border border-border bg-card hover:bg-muted transition-colors cursor-pointer inline-flex items-center gap-1 text-primary"
                              >
                                <Download className="size-3" /> Download
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={readOnly ? 7 : 8}
                            className="py-8 text-center text-muted-foreground text-xs"
                          >
                            No documents attached yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-border bg-muted/20 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-4 py-2 bg-muted text-foreground hover:bg-muted/80 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
