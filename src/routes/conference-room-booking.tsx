import { useState, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { Clock, ChevronRight, ChevronDown, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/conference-room-booking")({
  head: () => ({
    meta: [
      { title: "Room Booking — CRIPTON" },
      {
        name: "description",
        content: "Reserve a meeting room and notify the responsible departments.",
      },
    ],
  }),
  component: ConferenceRoomBookingPage,
});

interface RoomSpec {
  id: string;
  name: string;
  capacity: number;
  floor: string;
}

const ROOM_SPECS: RoomSpec[] = [
  { id: "RM-101", name: "Executive Boardroom", capacity: 24, floor: "5th Floor (HQ)" },
  { id: "RM-102", name: "Innovation Lab", capacity: 14, floor: "4th Floor (Tech Wing)" },
  { id: "RM-103", name: "Conference Room A", capacity: 10, floor: "3rd Floor (Admin)" },
  { id: "RM-104", name: "Grand Auditorium", capacity: 60, floor: "Ground Floor" },
  { id: "RM-105", name: "Conference Room 1", capacity: 16, floor: "2nd Floor" },
];

const DEPARTMENT_OPTIONS = [
  "Software & IT",
  "Executive Committee",
  "Merchandising",
  "Accounts & Finance",
  "Human Resources",
  "Operations & Supply Chain",
  "EHS & Compliance",
  "Procurement",
  "WEB-Team",
];

const EMPLOYEE_OPTIONS = [
  "Tahmid Afsar Shapno (2023043910)",
  "Md. Anik Islam (2023044078)",
  "Dipon Saha (2022035599)",
  "Kamrul Hasan (2021004512)",
  "Farhana Ahmed (2024001120)",
  "Md. Zahidul Islam (2020001001)",
];

const TIME_SLOTS = [
  "08:00 AM", "08:30 AM", "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM",
  "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
  "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM", "07:00 PM",
];

interface BookedSlot {
  id: string;
  start: string;
  end: string;
  bookedBy: string;
  department: string;
  meetingAgenda: string;
  room: string;
  date: string;
  status: "Approved" | "Pending" | "In Progress" | "Completed";
}

function ConferenceRoomBookingPage() {
  const todayStr = new Date().toISOString().split("T")[0];

  // Form States
  const [date, setDate] = useState(todayStr);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [totalParticipants, setTotalParticipants] = useState("1");
  const [agenda, setAgenda] = useState("");
  const [responsibleDepartment, setResponsibleDepartment] = useState("");
  const [responsiblePersons, setResponsiblePersons] = useState("");

  // Booked slots list & toast state
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [successToast, setSuccessToast] = useState("");

  const handleReset = () => {
    setDate(todayStr);
    setSelectedRoom("");
    setStartTime("");
    setEndTime("");
    setTotalParticipants("1");
    setAgenda("");
    setResponsibleDepartment("");
    setResponsiblePersons("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || !startTime || !endTime || !agenda.trim() || !responsibleDepartment || !responsiblePersons) {
      return;
    }

    const newSlot: BookedSlot = {
      id: `SLOT-${Math.floor(100 + Math.random() * 900)}`,
      start: startTime,
      end: endTime,
      bookedBy: responsiblePersons,
      department: responsibleDepartment,
      meetingAgenda: agenda.trim(),
      room: selectedRoom,
      date,
      status: "Pending",
    };

    setBookedSlots((prev) => [newSlot, ...prev]);
    setSuccessToast(
      `Booking submitted for "${selectedRoom}" (${startTime} - ${endTime})! Reference: ${newSlot.id}`
    );

    setTimeout(() => {
      setSuccessToast("");
    }, 5000);

    setAgenda("");
  };

  const filteredBookedSlots = useMemo(() => {
    return bookedSlots.filter((slot) => {
      const matchesDate = slot.date === date;
      const matchesRoom = !selectedRoom || slot.room === selectedRoom;
      return matchesDate && matchesRoom;
    });
  }, [bookedSlots, date, selectedRoom]);

  return (
    <div className="min-h-screen flex bg-background text-foreground transition-colors duration-300 font-sans">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col relative overflow-y-auto">
        <Topbar />

        <div className="p-4 sm:p-6 space-y-5 w-full">
          {/* Breadcrumb & Page Title */}
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground mb-1">
              <Link to="/" className="hover:text-foreground transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span>Conference Room</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-foreground font-semibold">Conference Room Booking</span>
            </div>
            <h1 className="text-xl font-bold text-foreground tracking-tight">
              Room Booking
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Reserve a meeting room and notify the responsible departments.
            </p>
          </div>

          {/* Toast Notification Banner */}
          {successToast && (
            <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 flex items-center gap-3 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="flex-1 text-xs font-semibold">{successToast}</div>
            </div>
          )}

          {/* MAIN 2-COLUMN SPLIT LAYOUT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT PANEL: BOOKING DETAILS FORM CARD */}
            <div className="lg:col-span-6 bg-card border border-border rounded-xl p-5 shadow-2xs space-y-4">
              <h2 className="text-sm font-bold text-foreground">
                Booking Details
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Row 1: Date & Meeting Room */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-5 space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      DATE <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="w-full h-9.5 px-3 text-xs rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary font-medium"
                    />
                  </div>

                  <div className="sm:col-span-7 space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      MEETING ROOM <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={selectedRoom}
                        onChange={(e) => setSelectedRoom(e.target.value)}
                        required
                        className={`w-full h-9.5 px-3 pr-8 text-xs rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer ${
                          selectedRoom ? "text-foreground font-medium" : "text-muted-foreground"
                        }`}
                      >
                        <option value="">Select Meeting Room</option>
                        {ROOM_SPECS.map((r) => (
                          <option key={r.id} value={r.name}>
                            {r.name} ({r.floor} • Cap: {r.capacity})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Row 2: Start Time, End Time & Total Participants */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      START TIME <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        required
                        className={`w-full h-9.5 pl-8 pr-7 text-xs rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer ${
                          startTime ? "text-foreground font-medium" : "text-muted-foreground"
                        }`}
                      >
                        <option value="">SELECT TIME</option>
                        {TIME_SLOTS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      END TIME <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        required
                        className={`w-full h-9.5 pl-8 pr-7 text-xs rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer ${
                          endTime ? "text-foreground font-medium" : "text-muted-foreground"
                        }`}
                      >
                        <option value="">SELECT TIME</option>
                        {TIME_SLOTS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      TOTAL PARTICIPANTS <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={totalParticipants}
                      onChange={(e) => setTotalParticipants(e.target.value)}
                      required
                      className="w-full h-9.5 px-3 text-xs rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary font-semibold"
                    />
                  </div>
                </div>

                {/* Row 3: Agenda */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    AGENDA <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter agenda..."
                    value={agenda}
                    onChange={(e) => setAgenda(e.target.value)}
                    required
                    className="w-full p-3 text-xs rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary resize-none placeholder:text-muted-foreground/70"
                  />
                </div>

                {/* Row 4: Responsible Department */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    RESPONSIBLE DEPARTMENT <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={responsibleDepartment}
                      onChange={(e) => setResponsibleDepartment(e.target.value)}
                      required
                      className={`w-full h-9.5 px-3 pr-8 text-xs rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer ${
                        responsibleDepartment ? "text-foreground font-medium" : "text-muted-foreground"
                      }`}
                    >
                      <option value="">Select Departments</option>
                      {DEPARTMENT_OPTIONS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Row 5: Responsible Persons */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    RESPONSIBLE PERSONS <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={responsiblePersons}
                      onChange={(e) => setResponsiblePersons(e.target.value)}
                      required
                      className={`w-full h-9.5 px-3 pr-8 text-xs rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer ${
                        responsiblePersons ? "text-foreground font-medium" : "text-muted-foreground"
                      }`}
                    >
                      <option value="">Select Employees</option>
                      {EMPLOYEE_OPTIONS.map((emp) => (
                        <option key={emp} value={emp}>{emp}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Action Buttons (Submit & Reset) */}
                <div className="pt-2 flex items-center gap-2.5">
                  <button
                    type="submit"
                    className="h-9 px-5 text-[11px] font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white active:scale-[0.98] transition-all uppercase tracking-wider cursor-pointer shadow-2xs"
                  >
                    SUBMIT
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-9 px-5 text-[11px] font-bold rounded-lg border border-border bg-card hover:bg-muted text-foreground active:scale-[0.98] transition-all uppercase tracking-wider cursor-pointer"
                  >
                    RESET
                  </button>
                </div>
              </form>
            </div>

            {/* RIGHT PANEL: BOOKED SLOTS TABLE CARD */}
            <div className="lg:col-span-6 bg-card border border-border rounded-xl p-5 shadow-2xs flex flex-col justify-between min-h-[410px]">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-foreground">
                    Booked Slots
                  </h2>
                  <span className="text-[11px] font-semibold text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full border border-border/60">
                    {filteredBookedSlots.length} Today
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-muted/50 text-muted-foreground font-bold border-y border-border/60 uppercase tracking-wider text-[10px]">
                        <th className="py-2.5 px-3">SL</th>
                        <th className="py-2.5 px-3">START</th>
                        <th className="py-2.5 px-3">END</th>
                        <th className="py-2.5 px-3">BOOKED BY</th>
                        <th className="py-2.5 px-3">AGENDA</th>
                        <th className="py-2.5 px-3">ROOM</th>
                        <th className="py-2.5 px-3 text-center">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {filteredBookedSlots.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-20 text-center text-muted-foreground">
                            <div className="space-y-1">
                              <p className="font-semibold text-xs text-muted-foreground">
                                No Booked Slots
                              </p>
                              <p className="text-[11px] text-muted-foreground/80">
                                No bookings found for today.
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredBookedSlots.map((slot, idx) => (
                          <tr key={slot.id} className="hover:bg-muted/30 transition-colors">
                            <td className="py-2.5 px-3 font-mono text-muted-foreground">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-3 font-mono font-semibold text-foreground whitespace-nowrap">
                              {slot.start}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-muted-foreground whitespace-nowrap">
                              {slot.end}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-foreground whitespace-nowrap">
                              {slot.bookedBy}
                            </td>
                            <td className="py-2.5 px-3 max-w-[160px] truncate text-foreground">
                              {slot.meetingAgenda}
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap text-foreground">
                              {slot.room}
                            </td>
                            <td className="py-2.5 px-3 text-center whitespace-nowrap">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  slot.status === "Approved"
                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                    : slot.status === "Pending"
                                    ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                    : "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                                }`}
                              >
                                {slot.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer Centered Text */}
              <div className="pt-4 text-center">
                <p className="text-[11px] text-muted-foreground">
                  {selectedRoom
                    ? `Showing today's slots for ${selectedRoom}.`
                    : "Showing today's slots for all rooms."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
