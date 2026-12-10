export interface SimpleMasterRecord {
  id: string;
  name: string;
  description: string;
  status: "Active" | "Inactive";
  createdAt: string;
}

export const LOCATION_TYPES_KEY = "inv_location_types_v1";
export const GODOWNS_KEY = "inv_godowns_v1";
export const STORE_TYPES_KEY = "inv_store_types_v1";

export const DEFAULT_LOCATION_TYPES: SimpleMasterRecord[] = [
  {
    id: "lt-1",
    name: "Rack / Shelf",
    description: "Standard vertical pallet rack and bin shelving zone",
    status: "Active",
    createdAt: "2026-01-10",
  },
  {
    id: "lt-2",
    name: "Floor Stack",
    description: "Open floor bulk staging and palletized stacking area",
    status: "Active",
    createdAt: "2026-01-12",
  },
  {
    id: "lt-3",
    name: "Cold Storage Bay",
    description: "Temperature-controlled chemical and sensitive material bay",
    status: "Active",
    createdAt: "2026-01-15",
  },
];

export const DEFAULT_GODOWNS: SimpleMasterRecord[] = [
  {
    id: "gd-1",
    name: "Central Godown A",
    description: "Primary raw material and yarn storage godown at Savar",
    status: "Active",
    createdAt: "2026-01-10",
  },
  {
    id: "gd-2",
    name: "Chemical & Dyes Godown",
    description: "Dedicated ventilated godown for dyeing chemicals & auxiliaries",
    status: "Active",
    createdAt: "2026-01-14",
  },
  {
    id: "gd-3",
    name: "Engineering Spare Godown",
    description: "Mechanical, electrical, and machinery spare parts godown",
    status: "Active",
    createdAt: "2026-01-18",
  },
];

export const DEFAULT_STORE_TYPES: SimpleMasterRecord[] = [
  {
    id: "st-1",
    name: "Central Raw Material Store",
    description: "Main warehouse for yarn, fabric, and production raw materials",
    status: "Active",
    createdAt: "2026-01-10",
  },
  {
    id: "st-2",
    name: "General & Stationery Store",
    description: "Store for general consumables, office supplies, and packaging",
    status: "Active",
    createdAt: "2026-01-11",
  },
  {
    id: "st-3",
    name: "Engineering & Maintenance Store",
    description: "Store for spare parts, tools, electrical, and utility items",
    status: "Active",
    createdAt: "2026-01-13",
  },
  {
    id: "st-4",
    name: "Chemical & Dyes Store",
    description: "Specialized store for dyes, chemicals, and lab reagents",
    status: "Active",
    createdAt: "2026-01-16",
  },
];

function getStoredList(key: string, fallback: SimpleMasterRecord[]): SimpleMasterRecord[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function setStoredList(key: string, records: SimpleMasterRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(records));
  } catch {
    // ignore
  }
}

export const getStoredLocationTypes = () =>
  getStoredList(LOCATION_TYPES_KEY, DEFAULT_LOCATION_TYPES);
export const setStoredLocationTypes = (records: SimpleMasterRecord[]) =>
  setStoredList(LOCATION_TYPES_KEY, records);

export const getStoredGodowns = () => getStoredList(GODOWNS_KEY, DEFAULT_GODOWNS);
export const setStoredGodowns = (records: SimpleMasterRecord[]) =>
  setStoredList(GODOWNS_KEY, records);

export const getStoredStoreTypes = () =>
  getStoredList(STORE_TYPES_KEY, DEFAULT_STORE_TYPES);
export const setStoredStoreTypes = (records: SimpleMasterRecord[]) =>
  setStoredList(STORE_TYPES_KEY, records);
