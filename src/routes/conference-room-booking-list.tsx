import { useState, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  DoorOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Plus,
  Eye,
  Pencil,
  FileSpreadsheet,
  Printer,
  FileText,
  X,
  Search,
  RotateCcw,
  User,
  FileCheck,
  MessageSquare,
  Check,
  History,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/conference-room-booking-list")({
  head: () => ({
    meta: [
      { title: "Conference Room Booking List — CRIPTON" },
      {
        name: "description",
        content: "View, search, edit, and track corporate conference room bookings.",
      },
    ],
  }),
  component: ConferenceRoomBookingListPage,
});

export interface ScheduleHistory {
  changed: boolean;
  changedBy?: string;
  changedAt?: string;
  original: {
    meetingRoom: string;
    date: string;
    startTime: string;
    endTime: string;
  };
  updated: {
    meetingRoom: string;
    date: string;
    startTime: string;
    endTime: string;
  };
}

interface ResponsiblePerson {
  name: string;
  designation: string;
  department: string;
  company: string;
  phone: string;
}

interface BookingItem {
  id: string;
  meetingRoom: string;
  date: string;
  startTime: string;
  endTime: string;
  agenda: string;
  totalParticipants: number;
  responsibleDepts: string;
  responsiblePersons: ResponsiblePerson[];
  status: "Pending" | "Approved" | "Rejected" | "Completed";
  scheduleHistory?: ScheduleHistory;
}

const INITIAL_BOOKINGS: BookingItem[] = [
  {
    id: "CRB-1001",
    meetingRoom: "Conference Room 1",
    date: "2026-09-14",
    startTime: "17:30:00",
    endTime: "18:30:00",
    agenda: "Monthly ERP System Architecture & UI Progress Review",
    totalParticipants: 10,
    responsibleDepts: "WEB-Team (Business Innovation)",
    status: "Pending",
    responsiblePersons: [
      {
        name: "Md. Anik Islam",
        designation: "Deputy Manager",
        department: "WEB-Team",
        company: "Pakiza Software Limited",
        phone: "01324726844",
      },
      {
        name: "Tahmid Afsar Shapno",
        designation: "Asst. Manager",
        department: "Project Resource",
        company: "Pakiza Software Limited",
        phone: "01700000000",
      },
    ],
  },
  {
    id: "CRB-1002",
    meetingRoom: "Executive Boardroom",
    date: "2026-09-14",
    startTime: "10:00:00",
    endTime: "11:30:00",
    agenda: "Q3 Strategic HR & Payroll Operations",
    totalParticipants: 15,
    responsibleDepts: "HR & Talent Management",
    status: "Approved",
    scheduleHistory: {
      changed: true,
      changedBy: "Rajebul Hasan Rajon (Facility Manager)",
      changedAt: "14 Sep 2026 · 09:30 AM",
      original: {
        meetingRoom: "Conference Room 1",
        date: "2026-09-14",
        startTime: "09:00:00",
        endTime: "10:30:00",
      },
      updated: {
        meetingRoom: "Executive Boardroom",
        date: "2026-09-14",
        startTime: "10:00:00",
        endTime: "11:30:00",
      },
    },
    responsiblePersons: [
      {
        name: "Md. Zahidul Islam",
        designation: "Chief Operating Officer",
        department: "Executive Committee",
        company: "Pakiza Software Limited",
        phone: "01811112222",
      },
    ],
  },
  {
    id: "CRB-1003",
    meetingRoom: "Innovation Lab",
    date: "2026-09-15",
    startTime: "14:00:00",
    endTime: "15:30:00",
    agenda: "Merchandising Buyer Briefing & Sample Review",
    totalParticipants: 8,
    responsibleDepts: "Merchandising",
    status: "Pending",
    responsiblePersons: [
      {
        name: "Farhana Ahmed",
        designation: "Senior Merchandiser",
        department: "Merchandising",
        company: "Pakiza Knit Group",
        phone: "01922223333",
      },
    ],
  },
  {
    id: "CRB-1004",
    meetingRoom: "Conference Room A",
    date: "2026-09-14",
    startTime: "09:30:00",
    endTime: "11:00:00",
    agenda: "Accounts & Financial Audit Settlement",
    totalParticipants: 6,
    responsibleDepts: "Accounts & Finance",
    status: "Completed",
    responsiblePersons: [
      {
        name: "Kamrul Hasan",
        designation: "Manager Accounts",
        department: "Accounts",
        company: "Pakiza Group",
        phone: "01733334444",
      },
    ],
  },
];

function ConferenceRoomBookingListPage() {
  const todayStr = new Date().toISOString().split("T")[0];
  const [bookings, setBookings] = useState<BookingItem[]>(INITIAL_BOOKINGS);
  const [fromDate, setFromDate] = useState(todayStr);
  const [toDate, setToDate] = useState(todayStr);
  const [appliedFromDate, setAppliedFromDate] = useState(todayStr);
  const [appliedToDate, setAppliedToDate] = useState(todayStr);
  const [tableSearch, setTableSearch] = useState("");

  // Modals state
  const [viewingBooking, setViewingBooking] = useState<BookingItem | null>(null);
  const [editingBooking, setEditingBooking] = useState<BookingItem | null>(null);

  // Edit Form Fields state
  const [editMeetingRoom, setEditMeetingRoom] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editStartTime, setEditStartTime] = useState("");
  const [editEndTime, setEditEndTime] = useState("");
  const [editAgenda, setEditAgenda] = useState("");
  const [editTotalParticipants, setEditTotalParticipants] = useState<number>(0);
  const [editDept, setEditDept] = useState("");
  const [editPersons, setEditPersons] = useState("");

  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 4000);
  };

  // Open Edit Modal & populate
  const handleOpenEdit = (item: BookingItem) => {
    setEditingBooking(item);
    setEditMeetingRoom(item.meetingRoom);
    setEditDate(item.date);
    setEditStartTime(item.startTime);
    setEditEndTime(item.endTime);
    setEditAgenda(item.agenda);
    setEditTotalParticipants(item.totalParticipants);
    setEditDept(item.responsibleDepts);
    setEditPersons(
      item.responsiblePersons.map((p) => `${p.name} (${p.designation}), ${p.department}`).join(", ")
    );
  };

  // Submit Edit Form
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === editingBooking.id
          ? {
              ...b,
              meetingRoom: editMeetingRoom,
              date: editDate,
              startTime: editStartTime,
              endTime: editEndTime,
              agenda: editAgenda,
              totalParticipants: Number(editTotalParticipants),
              responsibleDepts: editDept,
            }
          : b
      )
    );

    showToast(`Booking ${editingBooking.id} updated successfully!`);
    setEditingBooking(null);
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((item) => {
      const matchesFrom = !appliedFromDate || item.date >= appliedFromDate;
      const matchesTo = !appliedToDate || item.date <= appliedToDate;
      const q = tableSearch.toLowerCase();
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.meetingRoom.toLowerCase().includes(q) ||
        item.agenda.toLowerCase().includes(q) ||
        item.responsibleDepts.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q);

      return matchesFrom && matchesTo && matchesSearch;
    });
  }, [bookings, appliedFromDate, appliedToDate, tableSearch]);

  const handleSearch = () => {
    setAppliedFromDate(fromDate);
    setAppliedToDate(toDate);
  };

  const handleResetFilters = () => {
    setFromDate("");
    setToDate("");
    setAppliedFromDate("");
    setAppliedToDate("");
    setTableSearch("");
  };

  const handleExportCSV = () => {
    const headers = ["Meeting Room", "Date", "Start Time", "End Time", "Agenda", "Total Participants", "Responsible Depts", "Status"];
    const rows = filteredBookings.map((b) => [
      b.meetingRoom,
      b.date,
      b.startTime,
      b.endTime,
      b.agenda,
      b.totalParticipants,
      b.responsibleDepts,
      b.status,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.map((v) => `"${v}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Conference_Room_Bookings_${dateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const dateString = () => new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen flex bg-background text-foreground transition-colors duration-300 font-sans">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col relative overflow-y-auto">
        <Topbar />

        <div className="p-4 sm:p-6 space-y-5 w-full">
          {/* Breadcrumb & Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Link to="/" className="hover:text-foreground transition-colors">
                  Home
                </Link>
                <ChevronRight className="w-3 h-3" />
                <span>Configure</span>
                <ChevronRight className="w-3 h-3" />
                <span>Conference Room</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-foreground font-semibold">Room Booking List</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900 flex items-center justify-center shrink-0">
                  <Building2 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-foreground tracking-tight leading-tight">
                    Conference Room Booking List
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Manage, search, view details, edit, and export corporate conference room bookings.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center">
              <Link
                to="/conference-room-booking"
                className="h-9 px-4 text-[11px] font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-all flex items-center gap-1.5 shadow-xs uppercase tracking-wider"
              >
                <Plus className="w-3.5 h-3.5" />
                NEW ROOM BOOKING
              </Link>
            </div>
          </div>

          {/* Toast Notice */}
          {toastMsg && (
            <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 flex items-center gap-3 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="flex-1 text-xs font-semibold">{toastMsg}</div>
            </div>
          )}

          {/* TOP FILTER CONSOLE BOX */}
          <div className="p-4 rounded-xl border border-border bg-card shadow-2xs">
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-full sm:w-52 space-y-1">
                <label className="block text-[11px] font-semibold text-muted-foreground">
                  From Date
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-border bg-background font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="w-full sm:w-52 space-y-1">
                <label className="block text-[11px] font-semibold text-muted-foreground">
                  To Date
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-border bg-background font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <button
                type="button"
                onClick={handleSearch}
                className="h-9 px-4 text-[11px] font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider cursor-pointer shadow-2xs"
              >
                <Search className="w-3.5 h-3.5" />
                SEARCH
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset filters to view all bookings"
                className="size-9 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* MAIN TABLE CARD BOX */}
          <div className="rounded-xl border border-border bg-card shadow-2xs p-4 space-y-4">
            {/* Toolbar Row: Search Bar (left) & Export Buttons (right) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Search Bar Left */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by Room, Agenda..."
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  className="w-full h-8.5 pl-8.5 pr-3 text-xs rounded-lg border border-border bg-background font-normal focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Export Buttons (EXCEL, PRINT, PDF) Right */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="h-8 px-3 text-[11px] font-bold rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 text-emerald-700 dark:text-emerald-400 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  EXCEL
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 px-3 text-[11px] font-bold rounded-lg border border-blue-200 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100/70 text-blue-700 dark:text-blue-400 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  PRINT
                </button>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="h-8 px-3 text-[11px] font-bold rounded-lg border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100/70 text-rose-700 dark:text-rose-400 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  PDF
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-muted/50 text-muted-foreground font-bold border-y border-border/60 text-[10px] uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3 w-10 text-center">SL</th>
                    <th className="py-2.5 px-3 text-center">ACTION</th>
                    <th className="py-2.5 px-3">BOOK NUMBER</th>
                    <th className="py-2.5 px-3">MEETING ROOM</th>
                    <th className="py-2.5 px-3">DATE</th>
                    <th className="py-2.5 px-3">START TIME</th>
                    <th className="py-2.5 px-3">END TIME</th>
                    <th className="py-2.5 px-3">AGENDA</th>
                    <th className="py-2.5 px-3 text-center">TOTAL PARTICIPANTS</th>
                    <th className="py-2.5 px-3">RESPONSIBLE DEPTS.</th>
                    <th className="py-2.5 px-3 text-center">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-24 text-center text-muted-foreground">
                        <div className="space-y-1">
                          <p className="font-semibold text-xs text-muted-foreground">
                            No data found
                          </p>
                          <p className="text-[11px] text-muted-foreground/80">
                            Try adjusting filters or adding new data
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b, idx) => (
                      <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-2.5 px-3 text-center font-mono text-muted-foreground">
                          {idx + 1}
                        </td>
                        {/* Action Column: View (Eye) & Edit (Pencil) */}
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingBooking(b)}
                              className="p-1.5 rounded-md hover:bg-amber-500/10 text-amber-600 dark:text-amber-400 transition-all cursor-pointer"
                              title="View Booking Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(b)}
                              className="p-1.5 rounded-md hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 transition-all cursor-pointer"
                              title="Edit Booking Details"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-foreground whitespace-nowrap">
                          {b.id}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-foreground whitespace-nowrap">
                          {b.meetingRoom}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-muted-foreground whitespace-nowrap">
                          {b.date}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                          {b.startTime}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-muted-foreground whitespace-nowrap">
                          {b.endTime}
                        </td>
                        <td className="py-2.5 px-3 max-w-[220px]">
                          <div className="font-medium text-foreground truncate" title={b.agenda}>
                            {b.agenda}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center font-semibold text-foreground">
                          {b.totalParticipants}
                        </td>
                        <td className="py-2.5 px-3 text-foreground max-w-[180px] truncate">
                          {b.responsibleDepts}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              b.status === "Approved"
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : b.status === "Pending"
                                ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                : b.status === "Completed"
                                ? "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                                : "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer: Entries Text & Pagination */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-muted-foreground pt-2 border-t border-border/50">
              <div>
                Showing {filteredBookings.length > 0 ? 1 : 0} to {filteredBookings.length} of{" "}
                {filteredBookings.length} entries
              </div>

              {/* Pagination */}
              <div className="flex items-center gap-1.5 font-medium">
                <button
                  type="button"
                  className="h-7 px-2.5 rounded-md hover:bg-muted text-muted-foreground flex items-center gap-1 text-[11px]"
                >
                  <ChevronLeft className="w-3 h-3" />
                  Previous
                </button>
                <button
                  type="button"
                  className="size-7 rounded-md border border-border bg-card text-foreground font-bold text-[11px] shadow-3xs"
                >
                  1
                </button>
                <button
                  type="button"
                  className="h-7 px-2.5 rounded-md hover:bg-muted text-muted-foreground flex items-center gap-1 text-[11px]"
                >
                  Next
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* VIEW BOOKING MODAL (Matching Requisition View Modal Design) */}
        <Dialog open={!!viewingBooking} onOpenChange={(open) => !open && setViewingBooking(null)}>
          {viewingBooking && (
            <DialogContent className="max-w-7xl p-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-xl overflow-hidden gap-0 max-h-[92vh] flex flex-col [&>button]:hidden text-slate-700 dark:text-slate-200">
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-[#fbfcfd] dark:bg-slate-950/30 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-lg bg-rose-50 dark:bg-slate-800 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-100 dark:border-slate-700 shadow-3xs">
                    <DoorOpen className="size-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-black text-slate-800 dark:text-slate-100 leading-none">
                        Conference Room Booking Requisition
                      </h2>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider border ${
                          viewingBooking.status === "Approved"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900"
                            : viewingBooking.status === "Pending"
                            ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900"
                            : viewingBooking.status === "Completed"
                            ? "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900"
                            : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900"
                        }`}
                      >
                        • {viewingBooking.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-1">
                      # Booking ID: {viewingBooking.id}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right border-r border-slate-100 dark:border-slate-800 pr-4">
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block uppercase tracking-widest font-extrabold">
                      BOOKING DATE & TIME
                    </span>
                    <span className="text-xs font-black text-slate-700 dark:text-slate-200 block mt-0.5">
                      {viewingBooking.date}
                    </span>
                    <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 block mt-0.5 font-bold font-mono">
                      {viewingBooking.startTime} – {viewingBooking.endTime}
                    </span>
                  </div>
                  <button
                    onClick={() => setViewingBooking(null)}
                    className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all shrink-0 shadow-3xs cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#f8fafc]/40 dark:bg-slate-950/20">
                <div className="grid grid-cols-1 gap-5">
                  {/* Requester & Booking Details Card */}
                  <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
                    <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100 dark:border-slate-800/60">
                      <div className="w-6 h-6 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-100 dark:border-slate-900 shadow-3xs">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Request For & Meeting Overview
                      </span>
                    </div>

                    <div className="pl-1 text-xs flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                      {/* Employee Avatar */}
                      <div className="w-[91px] h-[91px] shrink-0 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center shadow-3xs">
                        <img
                          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80"
                          alt="Md. Anik Islam"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Details Grid */}
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-12 font-semibold text-slate-700 dark:text-slate-200 w-full max-w-3xl">
                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Requisition By:
                          </span>
                          <span className="text-slate-700 dark:text-slate-200 font-bold">
                            {viewingBooking.responsiblePersons[0]?.name || "Md. Anik Islam"}
                          </span>
                        </div>

                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Employee ID:
                          </span>
                          <span className="text-slate-700 dark:text-slate-200 font-bold font-mono">
                            2023044078
                          </span>
                        </div>

                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Designation:
                          </span>
                          <span className="text-slate-700 dark:text-slate-200 font-bold">
                            {viewingBooking.responsiblePersons[0]?.designation || "Deputy Manager"}
                          </span>
                        </div>

                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Department:
                          </span>
                          <span className="text-slate-700 dark:text-slate-200 font-bold">
                            {viewingBooking.responsiblePersons[0]?.department || "WEB-Team"}
                          </span>
                        </div>

                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Meeting Room:
                          </span>
                          <span className="text-rose-600 dark:text-rose-400 font-extrabold text-xs">
                            {viewingBooking.meetingRoom}
                          </span>
                        </div>

                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Booking Date:
                          </span>
                          <span className="text-slate-700 dark:text-slate-200 font-bold font-mono">
                            {viewingBooking.date}
                          </span>
                        </div>

                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Time Duration:
                          </span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">
                            {viewingBooking.startTime} – {viewingBooking.endTime}
                          </span>
                        </div>

                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Total Participants:
                          </span>
                          <span className="text-slate-700 dark:text-slate-200 font-bold">
                            {viewingBooking.totalParticipants} Persons
                          </span>
                        </div>

                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Responsible Depts:
                          </span>
                          <span className="text-slate-700 dark:text-slate-200 font-bold">
                            {viewingBooking.responsibleDepts}
                          </span>
                        </div>

                        <div className="flex items-start gap-1">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Business Unit:
                          </span>
                          <span className="text-slate-700 dark:text-slate-200 font-bold">
                            Pakiza Software Limited
                          </span>
                        </div>

                        <div className="flex items-start gap-1 sm:col-span-2 mt-1 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                          <span className="text-slate-400 dark:text-slate-500 font-normal w-[120px] shrink-0">
                            Agenda / Purpose:
                          </span>
                          <span className="text-slate-800 dark:text-slate-100 font-bold italic">
                            "{viewingBooking.agenda}"
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SCHEDULE & ROOM REALLOCATION HISTORY CARD */}
                {viewingBooking.scheduleHistory && viewingBooking.scheduleHistory.changed && (
                  <div className="bg-amber-50/70 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900/60 p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-amber-200/60 dark:border-amber-900/40">
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded-md bg-amber-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-3xs">
                          <History className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h3 className="text-xs font-black text-amber-900 dark:text-amber-200 uppercase tracking-wider">
                            Requisition Schedule & Room Reallocation History
                          </h3>
                          <p className="text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                            Schedule was modified by {viewingBooking.scheduleHistory.changedBy || "Approval Authority"} on {viewingBooking.scheduleHistory.changedAt || "Approval"}
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-amber-600 text-white border-none font-extrabold text-[10px] uppercase">
                        Modified Schedule Approved
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                      {/* Original Requester Schedule */}
                      <div className="bg-white/80 dark:bg-slate-900/80 p-3.5 rounded-xl border border-amber-200/80 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                            Original Requested Schedule
                          </span>
                          <span className="text-[9.5px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900">
                            Requester Draft
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs">
                          <div>
                            <span className="text-[9.5px] text-slate-400 block font-bold">MEETING ROOM</span>
                            <span className="font-extrabold text-slate-700 dark:text-slate-300 line-through decoration-rose-400">
                              {viewingBooking.scheduleHistory.original.meetingRoom}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9.5px] text-slate-400 block font-bold">BOOKING DATE</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300 font-mono line-through decoration-rose-400">
                              {viewingBooking.scheduleHistory.original.date}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9.5px] text-slate-400 block font-bold">START TIME</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300 font-mono line-through decoration-rose-400">
                              {viewingBooking.scheduleHistory.original.startTime}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9.5px] text-slate-400 block font-bold">END TIME</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300 font-mono line-through decoration-rose-400">
                              {viewingBooking.scheduleHistory.original.endTime}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Changed / Approved Schedule */}
                      <div className="bg-emerald-50/60 dark:bg-emerald-950/40 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 space-y-2">
                        <div className="flex items-center justify-between border-b border-emerald-200/50 dark:border-emerald-900/40 pb-2">
                          <span className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                            Approved Final Schedule
                          </span>
                          <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800">
                            Approver Revised
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs">
                          <div>
                            <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 block font-bold">MEETING ROOM</span>
                            <span className="font-extrabold text-emerald-800 dark:text-emerald-200">
                              {viewingBooking.scheduleHistory.updated.meetingRoom}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 block font-bold">BOOKING DATE</span>
                            <span className="font-bold text-emerald-800 dark:text-emerald-200 font-mono">
                              {viewingBooking.scheduleHistory.updated.date}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 block font-bold">START TIME</span>
                            <span className="font-bold text-emerald-800 dark:text-emerald-200 font-mono">
                              {viewingBooking.scheduleHistory.updated.startTime}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9.5px] text-emerald-600 dark:text-emerald-400 block font-bold">END TIME</span>
                            <span className="font-bold text-emerald-800 dark:text-emerald-200 font-mono">
                              {viewingBooking.scheduleHistory.updated.endTime}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Responsible Persons Table */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 overflow-hidden shadow-2xs">
                  <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-[#fcfdfd] dark:bg-slate-950/20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-100 dark:border-slate-900">
                        <Users className="w-3 h-3" />
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Responsible Persons & Delegates List
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">
                      Total: {viewingBooking.responsiblePersons.length} Assigned
                    </span>
                  </div>

                  <table className="w-full text-[11px] text-left">
                    <thead className="bg-[#fcfdfd] dark:bg-slate-950/20 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-3 py-2.5 w-10 text-center whitespace-nowrap">SL</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">NAME</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">DESIGNATION</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">DEPARTMENT</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">COMPANY</th>
                        <th className="px-3 py-2.5 whitespace-nowrap">PHONE NUMBER</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                      {viewingBooking.responsiblePersons.map((person, i) => (
                        <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="px-3 py-2.5 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <div className="size-3.5 rounded border border-emerald-300 dark:border-emerald-700 bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                                <Check className="size-2.5 stroke-[3.5]" />
                              </div>
                              <span className="text-slate-800 dark:text-slate-200 font-mono font-bold">{i + 1}</span>
                            </div>
                          </td>
                          <td className="px-3 py-2.5 font-bold text-slate-850 dark:text-slate-100">
                            {person.name}
                          </td>
                          <td className="px-3 py-2.5">{person.designation}</td>
                          <td className="px-3 py-2.5 font-semibold text-rose-600 dark:text-rose-400">
                            {person.department}
                          </td>
                          <td className="px-3 py-2.5">{person.company}</td>
                          <td className="px-3 py-2.5 font-mono text-[11px] font-bold text-slate-800 dark:text-slate-200">
                            {person.phone}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Approval Workflow & Signatures */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2 pb-1.5">
                    <div className="w-6 h-6 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-100 dark:border-slate-900 shadow-3xs">
                      <FileCheck className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Approval Workflow & Signatures
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      {
                        role: "Dept. Manager",
                        name: viewingBooking.responsiblePersons[0]?.name || "Md. Anik Islam",
                        title: "Deputy Manager",
                        date: `${viewingBooking.date} · 09:25`,
                        status: "Approved",
                      },
                      {
                        role: "Facility Manager",
                        name: "Rajebul Hasan Rajon",
                        title: "Deputy Manager (Admin)",
                        date: `${viewingBooking.date} · 09:30`,
                        status: viewingBooking.status === "Pending" ? "Pending" : "Approved",
                      },
                      {
                        role: "Operations Head",
                        name: "Tahmid Afsar",
                        title: "Asst. Manager (Operations)",
                        date: `${viewingBooking.date} · 09:45`,
                        status: viewingBooking.status === "Pending" ? "Pending" : viewingBooking.status,
                      },
                    ].map((sig, idx) => {
                      const isSigApproved = sig.status === "Approved" || sig.status === "Completed";
                      return (
                        <div
                          key={idx}
                          className={`p-3 border rounded-xl flex flex-col justify-between h-[105px] relative text-slate-700 dark:text-slate-300 transition-colors ${
                            isSigApproved
                              ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10"
                              : "border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/10"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-1.5">
                              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                                {sig.role}
                              </span>
                              <span
                                className={`inline-flex items-center gap-0.5 text-[8.5px] font-black uppercase ${
                                  isSigApproved ? "text-emerald-600" : "text-amber-600"
                                }`}
                              >
                                {isSigApproved ? "✓ Approved" : "⏳ Pending"}
                              </span>
                            </div>
                            <p
                              className={`text-[11.5px] font-extrabold leading-snug truncate ${
                                isSigApproved
                                  ? "text-slate-800 dark:text-slate-100"
                                  : "text-slate-500 dark:text-slate-400 italic"
                              }`}
                            >
                              {sig.name}
                            </p>
                            <p className="text-[9.5px] text-slate-400 dark:text-slate-500 font-semibold truncate leading-tight">
                              {sig.title}
                            </p>
                          </div>
                          <div
                            className={`mt-2 pt-1.5 border-t flex justify-between items-center text-[8.5px] font-mono ${
                              isSigApproved
                                ? "border-emerald-200/50 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400"
                                : "border-amber-200/50 dark:border-amber-800/50 text-amber-600 dark:text-amber-500"
                            }`}
                          >
                            <span>{sig.date.split(" · ")[1]}</span>
                            <span>{sig.date.split(" · ")[0]}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Comments & Approval Notes */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2 pb-1.5">
                    <div className="w-6 h-6 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-100 dark:border-slate-900 shadow-3xs">
                      <MessageSquare className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Comments History & Approval Notes
                    </span>
                  </div>

                  <div className="space-y-3 pr-1">
                    <div className="flex gap-3 items-start bg-slate-50/40 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800 p-3 rounded-xl text-slate-750 dark:text-slate-250">
                      <div className="w-8 h-8 rounded-full bg-rose-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        AI
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[11.5px] font-extrabold text-slate-800 dark:text-slate-100">
                            {viewingBooking.responsiblePersons[0]?.name || "Md. Anik Islam"} <span className="text-slate-400 font-semibold">· Deputy Manager</span>
                          </span>
                          <span className="text-[9.5px] text-slate-400 font-semibold font-mono">
                            {viewingBooking.date} · {viewingBooking.startTime}
                          </span>
                        </div>
                        <p className="text-[11.5px] font-semibold text-slate-650 dark:text-slate-350 leading-relaxed">
                          "{viewingBooking.agenda}"
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-[#fbfcfd] dark:bg-slate-950/30 flex justify-between items-center shrink-0">
                <button
                  onClick={() => window.print()}
                  className="h-8.5 px-3.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="size-3.5" />
                  <span>Print Slip</span>
                </button>

                <button
                  onClick={() => setViewingBooking(null)}
                  className="h-8.5 px-5 bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-700 dark:hover:bg-slate-600 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer uppercase tracking-wider"
                >
                  Close
                </button>
              </div>
            </DialogContent>
          )}
        </Dialog>

        {/* EDIT BOOKING MODAL (Matching Screenshot 3) */}
        {editingBooking && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <form onSubmit={handleSaveEdit} className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl animate-in zoom-in-95">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="font-extrabold text-lg text-foreground flex items-center gap-2">
                  <Pencil className="w-5 h-5 text-blue-500" />
                  Edit Booking
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="p-1 rounded bg-muted text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form Grid matching Screenshot 3 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 text-muted-foreground">
                    Meeting Room <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={editMeetingRoom}
                    onChange={(e) => setEditMeetingRoom(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="Conference Room 1">Conference Room 1</option>
                    <option value="Executive Boardroom">Executive Boardroom</option>
                    <option value="Innovation Lab">Innovation Lab</option>
                    <option value="Conference Room A">Conference Room A</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1 text-muted-foreground">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1 text-muted-foreground">
                    Start Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editStartTime}
                    onChange={(e) => setEditStartTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1 text-muted-foreground">
                    End Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editEndTime}
                    onChange={(e) => setEditEndTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 font-mono"
                  />
                </div>

                <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold mb-1 text-muted-foreground">
                      Agenda <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editAgenda}
                      onChange={(e) => setEditAgenda(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background font-medium focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1 text-muted-foreground">
                      Total Participants <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={editTotalParticipants}
                      onChange={(e) => setEditTotalParticipants(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-background font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>

                {/* Tag Pills fields matching Screenshot 3 */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1 text-muted-foreground">
                    Responsible Department <span className="text-red-500">*</span>
                  </label>
                  <div className="p-2 rounded-xl border border-border bg-background flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-muted font-bold text-xs text-foreground flex items-center gap-1.5 border border-border">
                      {editDept}
                      <X className="w-3.5 h-3.5 cursor-pointer text-muted-foreground hover:text-foreground" />
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1 text-muted-foreground">
                    Responsible Persons <span className="text-red-500">*</span>
                  </label>
                  <div className="p-2 rounded-xl border border-border bg-background flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-muted font-bold text-xs text-foreground flex items-center gap-1.5 border border-border">
                      {editPersons}
                      <X className="w-3.5 h-3.5 cursor-pointer text-muted-foreground hover:text-foreground" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Buttons: CLOSE (left) & UPDATE (right) matching Screenshot 3 */}
              <div className="pt-4 border-t border-border flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="px-6 py-2.5 text-xs font-bold rounded-lg bg-sky-500 text-white hover:bg-sky-600 transition-all shadow-md uppercase tracking-wider"
                >
                  CLOSE
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs font-bold rounded-lg bg-amber-500 text-white hover:bg-amber-600 transition-all shadow-md uppercase tracking-wider"
                >
                  UPDATE
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
