import React, { useState, useEffect } from "react";
import { X, Layers, Save } from "lucide-react";
import { LocationTypeMaster } from "@/lib/procurement-master-data";

interface LocationTypeModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialData?: Partial<LocationTypeMaster> | null;
  onSave: (locationType: LocationTypeMaster) => void;
  onClose: () => void;
}

export function LocationTypeModal({
  isOpen,
  mode,
  initialData,
  onSave,
  onClose,
}: LocationTypeModalProps) {
  const [locationTypeName, setLocationTypeName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setLocationTypeName(initialData.locationTypeName || "");
        setDescription(initialData.description || "");
        setStatus(initialData.status || "Active");
      } else {
        setLocationTypeName("");
        setDescription("");
        setStatus("Active");
      }
      setErrors({});
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!locationTypeName.trim()) {
      newErrors.locationTypeName = "Location Name is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload: LocationTypeMaster = {
      id: initialData?.id || `lt-${Date.now()}`,
      locationTypeCode:
        initialData?.locationTypeCode ||
        `LT-${locationTypeName
          .replace(/[^a-zA-Z0-9]/g, "")
          .substring(0, 4)
          .toUpperCase() || Math.floor(100 + Math.random() * 900)}`,
      locationTypeName: locationTypeName.trim(),
      description: description.trim(),
      status,
      createdAt: initialData?.createdAt || new Date().toISOString().split("T")[0],
      updatedAt: new Date().toISOString().split("T")[0],
    };

    onSave(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-card w-full max-w-lg rounded-2xl border border-border shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-border/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Layers className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-foreground">
                {mode === "create" ? "Create Location Type" : "Edit Location Type"}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {mode === "create"
                  ? "Define a new warehouse storage tier or location type"
                  : "Update location classification details"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {/* Location Name */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Location Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={locationTypeName}
              onChange={(e) => {
                setLocationTypeName(e.target.value);
                if (errors.locationTypeName) {
                  setErrors((prev) => {
                    const copy = { ...prev };
                    delete copy.locationTypeName;
                    return copy;
                  });
                }
              }}
              placeholder="e.g. Rack, Shelf, Bin, Staging Floor, Cold Zone"
              className={`w-full h-10 px-3 rounded-lg border text-xs bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition ${
                errors.locationTypeName
                  ? "border-destructive ring-1 ring-destructive/20"
                  : "border-border"
              }`}
            />
            {errors.locationTypeName && (
              <p className="text-[11px] text-destructive mt-1 font-medium">
                {errors.locationTypeName}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter characteristics or usage instructions for this location type..."
              className="w-full p-3 rounded-lg border border-border text-xs bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition resize-none"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Status <span className="text-destructive">*</span>
            </label>
            <div className="flex items-center gap-3">
              <label
                className={`flex-1 flex items-center justify-center gap-2 p-2.5 rounded-lg border cursor-pointer text-xs font-medium transition ${
                  status === "Active"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold shadow-xs"
                    : "border-border bg-background hover:bg-muted text-muted-foreground"
                }`}
              >
                <input
                  type="radio"
                  name="locationTypeStatus"
                  value="Active"
                  checked={status === "Active"}
                  onChange={() => setStatus("Active")}
                  className="sr-only"
                />
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Active
              </label>
              <label
                className={`flex-1 flex items-center justify-center gap-2 p-2.5 rounded-lg border cursor-pointer text-xs font-medium transition ${
                  status === "Inactive"
                    ? "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400 font-semibold shadow-xs"
                    : "border-border bg-background hover:bg-muted text-muted-foreground"
                }`}
              >
                <input
                  type="radio"
                  name="locationTypeStatus"
                  value="Inactive"
                  checked={status === "Inactive"}
                  onChange={() => setStatus("Inactive")}
                  className="sr-only"
                />
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Inactive
              </label>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-border flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 shadow-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Save className="size-3.5" />
              {mode === "create" ? "Save Location Type" : "Update Location Type"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
