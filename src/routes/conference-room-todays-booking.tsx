import { useState, useMemo, useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Search,
  Timer,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/conference-room-todays-booking")({
  head: () => ({
    meta: [
      { title: "Today's Booking — CRIPTON" },
      {
        name: "description",
        content: "Today's room-by-room conference room booking list.",
      },
    ],
  }),
  component: TodaysBookingPage,
});

interface ConferenceRoomInfo {
  id: string;
  name: string;
  floor: string;
  capacity: number;
}

const CONFERENCE_ROOMS: ConferenceRoomInfo[] = [
  { id: "RM-101", name: "Executive Boardroom", floor: "5th Floor (HQ)", capacity: 24 },
  { id: "RM-102", name: "Innovation Lab", floor: "4th Floor (Tech Wing)", capacity: 14 },
  { id: "RM-103", name: "Conference Room A", floor: "3rd Floor (Admin)", capacity: 10 },
  { id: "RM-104", name: "Grand Auditorium", floor: "Ground Floor", capacity: 60 },
  { id: "RM-105", name: "Conference Room 1", floor: "2nd Floor", capacity: 16 },
];

interface ResponsiblePerson {
  name: string;
  designation: string;
  department: string;
  company: string;
  phone: string;
}

type BookingStatus = "Pending" | "In Progress" | "Completed";

interface TodayBookingRecord {
  id: string;
  room: string;
  date: string;
  startTime: string;
  endTime: string;
  bookedBy: string;
  department: string;
  agenda: string;
  participants: number;
  status: BookingStatus;
  startedAt?: number;
  responsiblePersons: ResponsiblePerson[];
}

function getTodayDateString() {
  return new Date().toISOString().split("T")[0];
}

function parseTimeToMinutes(timeStr: string): number {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + mins;
}

function getAllocatedSeconds(startTime: string, endTime: string): number {
  const diffMins = parseTimeToMinutes(endTime) - parseTimeToMinutes(startTime);
  return diffMins > 0 ? diffMins * 60 : 3600;
}

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, "0")).join(":");
}

function TodaysBookingPage() {
  const todayStr = getTodayDateString();
  const formattedToday = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const [selectedRoom, setSelectedRoom] = useState<string>("ALL");
  const [appliedRoom, setAppliedRoom] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ACTIVE");
  const [appliedStatus, setAppliedStatus] = useState<string>("ACTIVE");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [kioskRoom, setKioskRoom] = useState<string>("Executive Boardroom");
  const timelineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onFullScreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullScreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFullScreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullScreenChange);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setNowTick(now);
      setBookings((prev) => {
        let changed = false;
        const next = prev.map((b) => {
          if (b.status === "In Progress" && b.startedAt) {
            const allocatedMs = getAllocatedSeconds(b.startTime, b.endTime) * 1000;
            if (now - b.startedAt >= allocatedMs) {
              changed = true;
              toast.success(`Meeting ${b.id} countdown finished and marked as Completed.`);
              return { ...b, status: "Completed" as const };
            }
          }
          return b;
        });
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const [bookings, setBookings] = useState<TodayBookingRecord[]>(() => [
      {
        id: "CRB-2001",
        room: "Executive Boardroom",
        date: todayStr,
        startTime: "09:30 AM",
        endTime: "11:00 AM",
        bookedBy: "Md. Zahidul Islam",
        department: "Executive Committee",
        agenda: "Q4 Corporate Strategy & Budget Alignment",
        participants: 16,
        status: "Completed",
        responsiblePersons: [
          {
            name: "Md. Zahidul Islam",
            designation: "Chief Operating Officer",
            department: "Executive Committee",
            company: "Pakiza Software Limited",
            phone: "01711002233",
          },
          {
            name: "Kamrul Hasan",
            designation: "Manager Accounts",
            department: "Accounts & Finance",
            company: "Pakiza Software Limited",
            phone: "01733334444",
          },
          {
            name: "Rajebul Hasan Rajon",
            designation: "Deputy Manager",
            department: "HR, Admin and Compliance",
            company: "Pakiza Software Limited",
            phone: "01811223344",
          },
        ],
      },
      {
        id: "CRB-2002",
        room: "Executive Boardroom",
        date: todayStr,
        startTime: "02:30 PM",
        endTime: "04:00 PM",
        bookedBy: "Tahmid Afsar Shapno",
        department: "Software & IT",
        agenda: "ERP HRIS Module Rollout & Architecture Review",
        participants: 12,
        status: "Pending",
        responsiblePersons: [
          {
            name: "Shahadath Hossain Tamim",
            designation: "Asst. Manager",
            department: "Business Innovation",
            company: "Pakiza Software Limited",
            phone: "01846221715",
          },
          {
            name: "Md. Anik Islam",
            designation: "Deputy Manager",
            department: "Business Innovation",
            company: "Pakiza Software Limited",
            phone: "01324726844",
          },
          {
            name: "Md Rahat Hossain",
            designation: "Asst. Manager",
            department: "Database Administrator (DBA)",
            company: "Pakiza Software Limited",
            phone: "01920810537",
          },
          {
            name: "Sohanur Rahman Sohan",
            designation: "Executive",
            department: "HR, Admin and Compliance",
            company: "Pakiza Software Limited",
            phone: "01321175928",
          },
          {
            name: "Md. Shahid Hasan",
            designation: "Sr. Executive",
            department: "Business Innovation",
            company: "Pakiza Software Limited",
            phone: "01951600749",
          },
          {
            name: "Md. Piyash Hasan",
            designation: "Executive",
            department: "Business Innovation",
            company: "Pakiza Software Limited",
            phone: "01790800372",
          },
          {
            name: "Md. Sadmanur Islam Shishir",
            designation: "Jr. Executive",
            department: "Business Innovation",
            company: "Pakiza Software Limited",
            phone: "01946432534",
          },
        ],
      },
      {
        id: "CRB-2003",
        room: "Innovation Lab",
        date: todayStr,
        startTime: "11:00 AM",
        endTime: "12:30 PM",
        bookedBy: "Dipon Saha",
        department: "WEB-Team",
        agenda: "UI/UX Design System & Component Workshop",
        participants: 9,
        status: "In Progress",
        startedAt: Date.now() - 12 * 60 * 1000,
        responsiblePersons: [
          {
            name: "Dipon Saha",
            designation: "Manager",
            department: "WEB-Team",
            company: "Pakiza Software Limited",
            phone: "01712345678",
          },
        ],
      },
      {
        id: "CRB-2004",
        room: "Conference Room A",
        date: todayStr,
        startTime: "10:00 AM",
        endTime: "11:30 AM",
        bookedBy: "Kamrul Hasan",
        department: "Accounts & Finance",
        agenda: "Monthly Audit & Cash Flow Reconciliation",
        participants: 7,
        status: "Completed",
        responsiblePersons: [
          {
            name: "Kamrul Hasan",
            designation: "Manager Accounts",
            department: "Accounts & Finance",
            company: "Pakiza Software Limited",
            phone: "01733334444",
          },
        ],
      },
      {
        id: "CRB-2005",
        room: "Conference Room A",
        date: todayStr,
        startTime: "04:00 PM",
        endTime: "05:00 PM",
        bookedBy: "Farhana Ahmed",
        department: "Merchandising",
        agenda: "Buyer Order Briefing & Sample Verification",
        participants: 8,
        status: "Pending",
        responsiblePersons: [
          {
            name: "Farhana Ahmed",
            designation: "Sr. Merchandiser",
            department: "Merchandising",
            company: "Pakiza Apparels Limited",
            phone: "01812345678",
          },
        ],
      },
      {
        id: "CRB-2006",
        room: "Conference Room 1",
        date: todayStr,
        startTime: "01:30 PM",
        endTime: "03:00 PM",
        bookedBy: "Md. Anik Islam",
        department: "Human Resources",
        agenda: "Annual Performance Appraisal Calibration",
        participants: 11,
        status: "Pending",
        responsiblePersons: [
          {
            name: "Md. Anik Islam",
            designation: "Deputy Manager",
            department: "Human Resources",
            company: "Pakiza Software Limited",
            phone: "01324726844",
          },
        ],
      },
    ]);

  const handleStartMeeting = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status: "In Progress", startedAt: Date.now() }
          : b
      )
    );
    toast.success(`Meeting ${bookingId} started. Countdown timer is now running.`);
  };

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings
      .filter((b) => {
        const matchesRoom = appliedRoom === "ALL" || b.room === appliedRoom;
        if (!matchesRoom) return false;

        const matchesStatus =
          appliedStatus === "ACTIVE"
            ? b.status === "Pending" || b.status === "In Progress"
            : b.status === appliedStatus;
        if (!matchesStatus) return false;

        if (!q) return true;
        return (
          b.id.toLowerCase().includes(q) ||
          b.room.toLowerCase().includes(q) ||
          b.bookedBy.toLowerCase().includes(q) ||
          b.department.toLowerCase().includes(q) ||
          b.agenda.toLowerCase().includes(q) ||
          b.status.toLowerCase().includes(q)
        );
      })
      .sort(
        (a, b) =>
          parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime)
      );
  }, [bookings, appliedRoom, appliedStatus, searchQuery]);

  const handleSearch = () => {
    setAppliedRoom(selectedRoom);
    setAppliedStatus(selectedStatus);
  };

  const handleResetFilters = () => {
    setSelectedRoom("ALL");
    setAppliedRoom("ALL");
    setSelectedStatus("ACTIVE");
    setAppliedStatus("ACTIVE");
    setSearchQuery("");
  };

  const handleEnterFullScreen = () => {
    if (appliedRoom !== "ALL") {
      setKioskRoom(appliedRoom);
    }
    setIsFullScreen(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const handleExitFullScreen = () => {
    setIsFullScreen(false);
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleFinishMeeting = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: "Completed" } : b
      )
    );
    toast.success(`Meeting ${bookingId} marked as Completed.`);
  };

  const kioskRoomBookings = useMemo(() => {
    return bookings
      .filter((b) => b.room === kioskRoom && b.status !== "Completed")
      .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));
  }, [bookings, kioskRoom]);

  const activeKioskMeeting = useMemo(() => {
    return kioskRoomBookings.find((b) => b.status === "In Progress") || null;
  }, [kioskRoomBookings]);

  const nextPendingKioskMeeting = useMemo(() => {
    return kioskRoomBookings.find((b) => b.status === "Pending") || null;
  }, [kioskRoomBookings]);

  const kioskTimeDisplay = useMemo(() => {
    const dt = new Date(nowTick);
    const timeStr = dt.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const weekday = dt.toLocaleDateString("en-US", { weekday: "short" });
    const month = dt.toLocaleDateString("en-US", { month: "long" });
    const day = String(dt.getDate()).padStart(2, "0");
    const year = dt.getFullYear();
    return `${timeStr} • ${weekday}, ${month} ${day}, ${year}`;
  }, [nowTick]);

  return (
    <div className="min-h-screen flex bg-background text-foreground transition-colors duration-300 font-sans">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col relative overflow-y-auto">
        <Topbar />

        <div className="p-4 sm:p-6 space-y-5 w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Link to="/" className="hover:text-foreground transition-colors">
                  Home
                </Link>
                <ChevronRight className="w-3 h-3" />
                <span>Conference Room</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-foreground font-semibold">Today&apos;s Booking</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900 flex items-center justify-center shrink-0">
                  <CalendarDays className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-foreground tracking-tight leading-tight">
                    Today&apos;s Booking
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Today&apos;s room-by-room booking schedule for each conference room ({formattedToday}).
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="h-9 px-3.5 rounded-lg border border-border bg-card text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>{formattedToday}</span>
              </span>
              <button
                type="button"
                onClick={handleEnterFullScreen}
                className="h-9 px-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full Screen</span>
              </button>
            </div>
          </div>

          {/* Filter Section with Meeting Room & Status */}
          <div className="p-4 rounded-xl border border-border bg-card shadow-2xs">
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-full sm:w-64 space-y-1">
                <label className="block text-[11px] font-semibold text-muted-foreground">
                  Meeting Room
                </label>
                <div className="relative">
                  <select
                    value={selectedRoom}
                    onChange={(e) => setSelectedRoom(e.target.value)}
                    className="w-full h-9 px-3 pr-8 text-xs rounded-lg border border-border bg-background font-medium focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
                  >
                    <option value="ALL">All Meeting Rooms</option>
                    {CONFERENCE_ROOMS.map((room) => (
                      <option key={room.id} value={room.name}>
                        {room.name} ({room.floor})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="w-full sm:w-52 space-y-1">
                <label className="block text-[11px] font-semibold text-muted-foreground">
                  Status
                </label>
                <div className="relative">
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full h-9 px-3 pr-8 text-xs rounded-lg border border-border bg-background font-medium focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
                  >
                    <option value="ACTIVE">Pending &amp; In Progress</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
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
                title="Reset filters"
                className="size-9 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-all flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <div className="flex-1 min-w-[220px] sm:ml-auto sm:max-w-xs relative">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by Book No, Booked By, Agenda..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-8.5 pr-3 text-xs rounded-lg border border-border bg-background font-normal focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <span className="inline-flex items-center px-3 h-9 rounded-lg text-[11px] font-bold border bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800">
                {filteredBookings.length} Booking{filteredBookings.length === 1 ? "" : "s"} Today
              </span>
            </div>
          </div>

          {/* Card View: Booking Data on Top + Responsible Persons & Delegates List Under It */}
          {filteredBookings.length === 0 ? (
            <div className="rounded-xl border border-border bg-card shadow-2xs py-20 text-center text-muted-foreground">
              <div className="space-y-1">
                <p className="font-semibold text-xs text-muted-foreground">No data found</p>
                <p className="text-[11px] text-muted-foreground/80">
                  No bookings scheduled for today matching the selected filter.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((item, idx) => {
                const allocatedSeconds = getAllocatedSeconds(item.startTime, item.endTime);
                const elapsedSeconds = item.startedAt
                  ? Math.floor((nowTick - item.startedAt) / 1000)
                  : 0;
                const remainingSeconds = Math.max(0, allocatedSeconds - elapsedSeconds);

                return (
                <div
                  key={item.id}
                  className="rounded-xl border border-border bg-card shadow-2xs overflow-hidden grid grid-cols-1 lg:grid-cols-12"
                >
                  {/* Left Side: Clean Redesigned Booking Details */}
                  <div className="lg:col-span-5 p-5 border-b lg:border-b-0 lg:border-r border-border/70 bg-card flex flex-col justify-between gap-4">
                    <div className="space-y-4">
                      {/* Header: Booking ID, Room & Status */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-muted-foreground">
                              #{idx + 1}
                            </span>
                            <span className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900">
                              {item.id}
                            </span>
                          </div>
                          <h2 className="text-base font-bold text-foreground tracking-tight">
                            {item.room}
                          </h2>
                        </div>

                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border shrink-0 ${
                            item.status === "Pending"
                              ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-400"
                              : item.status === "In Progress"
                              ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-400"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      {/* Time, Date & Participants Strip */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-2.5 px-3 rounded-lg bg-muted/40 border border-border/60 text-xs">
                        <div className="flex items-center gap-1.5 font-mono font-semibold text-foreground">
                          <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          <span>
                            {item.startTime} – {item.endTime}
                          </span>
                        </div>
                        <span className="text-border">•</span>
                        <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                          <CalendarDays className="w-3.5 h-3.5" />
                          <span>{item.date}</span>
                        </div>
                        <span className="text-border">•</span>
                        <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                          <Users className="w-3.5 h-3.5" />
                          <span>{item.participants} Participants</span>
                        </div>
                      </div>

                      {/* Clean Key-Value Details */}
                      <div className="space-y-2.5 text-xs pt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                              <User className="w-3 h-3" />
                              Booked By
                            </span>
                            <p className="font-semibold text-foreground">{item.bookedBy}</p>
                          </div>

                          <div className="space-y-0.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                              <Building2 className="w-3 h-3" />
                              Department
                            </span>
                            <p className="font-semibold text-foreground">{item.department}</p>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-border/50 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            Agenda / Purpose
                          </span>
                          <p className="font-medium text-foreground leading-relaxed">
                            {item.agenda}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar: Pending -> Start Button | In Progress -> Auto Countdown */}
                    {(item.status === "Pending" || item.status === "In Progress") && (
                      <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-3 flex-wrap">
                        {item.status === "Pending" ? (
                          <>
                            <span className="text-[11px] text-muted-foreground font-medium">
                              Ready to begin scheduled meeting
                            </span>
                            <button
                              type="button"
                              onClick={() => handleStartMeeting(item.id)}
                              className="h-8.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>Start</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300">
                              <Timer className="w-3.5 h-3.5 animate-pulse" />
                              <span className="text-[10px] font-bold uppercase tracking-wider">
                                Remaining:
                              </span>
                              <span className="font-mono text-xs font-extrabold">
                                {formatCountdown(remainingSeconds)}
                              </span>
                            </div>
                            <span className="text-[11px] text-muted-foreground font-medium">
                              Auto-completes when timer ends
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Side: RESPONSIBLE PERSONS & DELEGATES LIST */}
                  <div className="lg:col-span-7 bg-card flex flex-col">
                    <div className="px-4 sm:px-5 py-3 border-b border-border/60 bg-muted/10 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-slate-800">
                          <Users className="w-3 h-3" />
                        </div>
                        <span className="text-[11px] font-bold text-foreground uppercase tracking-wider">
                          RESPONSIBLE PERSONS &amp; DELEGATES LIST
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        Total: {item.responsiblePersons.length} Assigned
                      </span>
                    </div>

                    <div className="overflow-x-auto flex-1">
                      <table className="w-full text-[11px] text-left border-collapse">
                        <thead className="bg-muted/30 border-b border-border/60 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                          <tr>
                            <th className="px-3.5 py-2 w-10 text-center whitespace-nowrap">SL</th>
                            <th className="px-3.5 py-2 whitespace-nowrap">NAME</th>
                            <th className="px-3.5 py-2 whitespace-nowrap">DESIGNATION</th>
                            <th className="px-3.5 py-2 whitespace-nowrap">DEPARTMENT</th>
                            <th className="px-3.5 py-2 whitespace-nowrap">COMPANY</th>
                            <th className="px-3.5 py-2 whitespace-nowrap">PHONE NUMBER</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/40 text-muted-foreground font-medium">
                          {item.responsiblePersons.map((person, pIdx) => (
                            <tr key={pIdx} className="hover:bg-muted/20 transition-colors">
                              <td className="px-3.5 py-2 text-center font-mono">
                                {pIdx + 1}
                              </td>
                              <td className="px-3.5 py-2 font-bold text-foreground whitespace-nowrap">
                                {person.name}
                              </td>
                              <td className="px-3.5 py-2 whitespace-nowrap">{person.designation}</td>
                              <td className="px-3.5 py-2 whitespace-nowrap">{person.department}</td>
                              <td className="px-3.5 py-2 whitespace-nowrap">{person.company}</td>
                              <td className="px-3.5 py-2 font-mono text-foreground whitespace-nowrap">
                                {person.phone}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* FULLSCREEN KIOSK DISPLAY OVERLAY */}
      {isFullScreen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white overflow-hidden select-none">
          {/* Top Hero Section */}
          <div className="relative flex-1 flex flex-col justify-between p-6 sm:p-8 text-white overflow-hidden">
            {/* Conference Room Background Image */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=80')",
              }}
            />
            {/* Brand Color Tint Overlay */}
            <div
              className={`absolute inset-0 transition-colors duration-500 ${
                activeKioskMeeting ? "bg-primary/90" : "bg-primary/85"
              }`}
            />

            {/* Top Hero Bar */}
            <div className="relative z-10 flex items-center justify-between gap-4">
              {/* Left: Pakiza Software Logo */}
              <div className="flex items-center">
                <img
                  src="/images/pakiza-software-logo-white.png"
                  alt="Pakiza Software"
                  className="h-10 sm:h-12 w-auto object-contain drop-shadow-sm"
                />
              </div>

              {/* Right: Room Dropdown & Exit Full Screen */}
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <select
                    value={kioskRoom}
                    onChange={(e) => setKioskRoom(e.target.value)}
                    className="h-9 pl-3 pr-8 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold outline-none appearance-none cursor-pointer backdrop-blur-sm"
                  >
                    {CONFERENCE_ROOMS.map((room) => (
                      <option key={room.id} value={room.name} className="text-slate-900">
                        {room.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-white/80 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <button
                  type="button"
                  onClick={handleExitFullScreen}
                  className="h-9 px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold flex items-center gap-1.5 backdrop-blur-sm transition-all cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Exit Full Screen</span>
                </button>
              </div>
            </div>

            {/* Center Main Section: In Progress -> Auto-loads Pending -> Available */}
            <div className="relative z-10 flex flex-col items-center justify-center text-center space-y-5 my-auto py-4">
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight drop-shadow-sm">
                {kioskRoom}
              </h1>

              {activeKioskMeeting ? (
                <div className="space-y-4 max-w-2xl w-full">
                  <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-bold uppercase tracking-widest backdrop-blur-sm">
                    <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" />
                    <span>In Progress • {activeKioskMeeting.id}</span>
                  </div>

                  {/* Countdown */}
                  <div>
                    <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-white text-primary font-mono text-2xl sm:text-4xl font-black shadow-lg">
                      <Timer className="w-6 h-6 sm:w-7 sm:h-7 animate-pulse" />
                      <span>
                        {formatCountdown(
                          Math.max(
                            0,
                            getAllocatedSeconds(
                              activeKioskMeeting.startTime,
                              activeKioskMeeting.endTime
                            ) -
                              (activeKioskMeeting.startedAt
                                ? Math.floor((nowTick - activeKioskMeeting.startedAt) / 1000)
                                : 0)
                          )
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Date & Time Duration */}
                  <div className="flex flex-wrap items-center justify-center gap-4 text-sm sm:text-base font-semibold text-white/95">
                    <span className="inline-flex items-center gap-1.5 bg-white/10 px-3.5 py-1.5 rounded-lg border border-white/20">
                      <CalendarDays className="w-4 h-4" />
                      <span>Date: {activeKioskMeeting.date}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-white/10 px-3.5 py-1.5 rounded-lg border border-white/20 font-mono">
                      <Clock className="w-4 h-4" />
                      <span>
                        {activeKioskMeeting.startTime} – {activeKioskMeeting.endTime}
                      </span>
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-medium text-white/90">
                    {activeKioskMeeting.agenda} • Host: {activeKioskMeeting.bookedBy}
                  </p>

                  {/* Finish Button */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => handleFinishMeeting(activeKioskMeeting.id)}
                      className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-white hover:bg-slate-100 text-primary font-extrabold text-sm sm:text-base uppercase tracking-wider shadow-lg transition-all active:scale-95 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Finish</span>
                    </button>
                  </div>
                </div>
              ) : nextPendingKioskMeeting ? (
                <div className="space-y-4 max-w-2xl w-full">
                  <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-400 text-slate-900 text-xs font-extrabold uppercase tracking-widest shadow-sm">
                    <span>Pending • {nextPendingKioskMeeting.id}</span>
                  </div>

                  {/* Date & Time Duration */}
                  <div className="flex flex-wrap items-center justify-center gap-4 text-sm sm:text-base font-semibold text-white/95">
                    <span className="inline-flex items-center gap-1.5 bg-white/10 px-3.5 py-1.5 rounded-lg border border-white/20">
                      <CalendarDays className="w-4 h-4" />
                      <span>Date: {nextPendingKioskMeeting.date}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-white/10 px-3.5 py-1.5 rounded-lg border border-white/20 font-mono">
                      <Clock className="w-4 h-4" />
                      <span>
                        {nextPendingKioskMeeting.startTime} – {nextPendingKioskMeeting.endTime}
                      </span>
                    </span>
                  </div>

                  <p className="text-base sm:text-lg font-semibold text-white">
                    {nextPendingKioskMeeting.agenda}
                  </p>
                  <p className="text-xs sm:text-sm text-white/85">
                    Host: {nextPendingKioskMeeting.bookedBy} ({nextPendingKioskMeeting.department})
                  </p>

                  {/* Start Button */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => handleStartMeeting(nextPendingKioskMeeting.id)}
                      className="inline-flex items-center gap-2.5 px-8 py-3 rounded-xl bg-white hover:bg-slate-100 text-primary font-extrabold text-sm sm:text-base uppercase tracking-wider shadow-lg transition-all active:scale-95 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Start Meeting</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-2xl sm:text-4xl font-bold tracking-tight">
                    No Schedule for Today
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Hero Live Clock & Date */}
            <div className="relative z-10 text-center">
              <p className="text-xl sm:text-3xl font-bold tracking-tight drop-shadow-sm">
                {kioskTimeDisplay}
              </p>
            </div>
          </div>

          {/* Bottom Schedule Strip */}
          <div className="bg-white text-slate-800 px-6 py-4 border-t border-slate-200 space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                  activeKioskMeeting
                    ? "bg-primary/15 text-primary"
                    : nextPendingKioskMeeting
                    ? "bg-amber-100 text-amber-800"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {kioskRoom} • {kioskRoomBookings.length} Today
              </span>
              <span className="text-sm font-bold text-primary">
                Next Schedule
              </span>
            </div>

            {/* Horizontal Timeline Cards */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  timelineRef.current?.scrollBy({ left: -320, behavior: "smooth" })
                }
                className="p-1.5 text-primary hover:bg-slate-100 rounded-lg transition cursor-pointer shrink-0"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <div
                ref={timelineRef}
                className="flex-1 flex items-stretch gap-3 overflow-x-auto no-scrollbar py-1"
              >
                {kioskRoomBookings.length === 0 ? (
                  <div className="flex-1 min-w-[260px] bg-primary text-white px-5 py-3.5 rounded-xs flex flex-col justify-center">
                    <span className="text-sm font-bold">
                      No Schedule for Today
                    </span>
                    <span className="text-xs text-white/90">
                      No meetings scheduled for {kioskRoom} today.
                    </span>
                  </div>
                ) : (
                  kioskRoomBookings.map((slot) => {
                    const isCurrent = slot.status === "In Progress";
                    const isDone = slot.status === "Completed";
                    return (
                      <div
                        key={slot.id}
                        className={`min-w-[270px] flex-1 px-4 py-3 rounded-xs flex flex-col justify-center transition-all ${
                          isCurrent
                            ? "bg-primary text-white ring-2 ring-primary/40"
                            : isDone
                            ? "bg-slate-200 text-slate-600"
                            : "bg-amber-400 text-slate-900"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-sm font-extrabold">
                          <span>{slot.startTime}</span>
                          <span className="flex-1 border-b-2 border-current mx-1 opacity-70" />
                          <span>{slot.endTime}</span>
                        </div>
                        <div className="text-xs font-semibold truncate mt-1">
                          {slot.agenda} | Host: {slot.bookedBy}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  timelineRef.current?.scrollBy({ left: 320, behavior: "smooth" })
                }
                className="p-1.5 text-primary hover:bg-slate-100 rounded-lg transition cursor-pointer shrink-0"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Bottom Brand Footer */}
            <div className="text-center pt-1">
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded bg-primary text-white text-xs font-black tracking-widest uppercase">
                CRIPTON
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
