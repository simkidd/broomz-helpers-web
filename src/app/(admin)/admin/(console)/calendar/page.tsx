"use client";

import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import type { DatesSetArg, EventClickArg } from "@fullcalendar/core";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { AdminTitle } from "@/components/admin/shell";
import { BookingDetailDialog } from "@/components/admin/booking-detail";
import { ErrorState, Select } from "@/components/ui";
import { adminApi } from "@/lib/api/modules/admin.api";
import { availabilityApi } from "@/lib/api/modules/availability.api";
import { servicesApi } from "@/lib/api/modules/services.api";
import type { CalendarResponse, Paginated, StaffMember } from "@/lib/api/types";
import { MANAGEMENT_ROLES } from "@/lib/api/types";
import { useUser } from "@/hooks/use-user";
import { toLocalDate } from "@/lib/format";

const COLORS: Record<string, string> = {
  PENDING: "#b7791f",
  UNDER_REVIEW: "#2b6cb0",
  AWAITING_QUOTE: "#6b46c1",
  AWAITING_PAYMENT: "#c05621",
  CONFIRMED: "#2f855a",
  ASSIGNED: "#0f766e",
  IN_PROGRESS: "#102b55",
  COMPLETED: "#276749",
};

export default function CalendarPage() {
  const { user } = useUser();
  const manage = !!user && MANAGEMENT_ROLES.includes(user.role);
  const [range, setRange] = useState<{
    view: "day" | "week" | "month";
    date: string;
  }>({ view: "week", date: toLocalDate(new Date()) });
  const [serviceId, setServiceId] = useState("");
  const [staffProfileId, setStaffProfileId] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const cal = useQuery({
    queryKey: ["calendar", range, serviceId, staffProfileId],
    queryFn: () =>
      availabilityApi.calendar({
        ...range,
        serviceId: serviceId || undefined,
        staffProfileId: staffProfileId || undefined,
      }) as Promise<CalendarResponse>,
  });
  const services = useQuery({
    queryKey: ["services-admin-min"],
    enabled: manage,
    queryFn: () => servicesApi.adminList({ limit: 100 }),
  });
  const staff = useQuery({
    queryKey: ["staff-min"],
    enabled: manage,
    queryFn: () =>
      adminApi.staffList({ limit: 100 }) as Promise<Paginated<StaffMember>>,
  });

  const events = useMemo(
    () => [
      ...(cal.data?.events.map((e) => ({
        id: e.id,
        title: e.title,
        start: e.start,
        end: e.end,
        backgroundColor: COLORS[e.extendedProps.status] ?? "#444",
        extendedProps: e.extendedProps,
      })) ?? []),
      // availability indicators: closed days and holidays are shaded
      ...(cal.data?.days
        .filter((d) => !d.isOpen)
        .map((d) => ({
          start: d.date,
          end: d.date,
          allDay: true,
          display: "background" as const,
          color: "#e8e8e4",
          title: d.blocked[0]?.reason ?? "Closed",
        })) ?? []),
    ],
    [cal.data],
  );

  const onDates = (a: DatesSetArg) => {
    const view =
      a.view.type === "dayGridMonth"
        ? "month"
        : a.view.type === "timeGridDay"
          ? "day"
          : "week";
    const mid = new Date((a.start.getTime() + a.end.getTime()) / 2);
    const date = view === "month" ? toLocalDate(mid) : toLocalDate(a.start);
    setRange((r) => (r.view === view && r.date === date ? r : { view, date }));
  };

  return (
    <>
      <AdminTitle title="Calendar">
        {manage && (
          <>
            <Select
              aria-label="Filter by service"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="w-full sm:w-48"
            >
              <option value="">All services</option>
              {services.data?.data.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by staff"
              value={staffProfileId}
              onChange={(e) => setStaffProfileId(e.target.value)}
              className="w-full sm:w-48"
            >
              <option value="">All staff</option>
              {staff.data?.data.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.user.firstName} {s.user.lastName}
                </option>
              ))}
            </Select>
          </>
        )}
      </AdminTitle>
      {cal.isError && (
        <div className="mb-4">
          <ErrorState
            title="Couldn’t load the calendar"
            onRetry={() => cal.refetch()}
          />
        </div>
      )}
      <div className="border border-line bg-white p-3">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          timeZone="Africa/Lagos"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          buttonText={{
            today: "Today",
            month: "Month",
            week: "Week",
            day: "Day",
          }}
          firstDay={1}
          height="auto"
          nowIndicator
          slotMinTime="06:00:00"
          slotMaxTime="20:00:00"
          allDaySlot={false}
          dayMaxEvents={4}
          events={events}
          datesSet={onDates}
          eventClick={(i: EventClickArg) => {
            if (i.event.id) setOpen(i.event.id);
          }}
          eventContent={(a) => (
            <div className="overflow-hidden px-1 text-[11px] leading-tight text-white">
              <p className="truncate font-semibold">
                {a.event.extendedProps.customerName}
              </p>
              <p className="truncate opacity-90">
                {a.event.extendedProps.serviceName}
              </p>
              {(a.event.extendedProps.staff as { name: string }[] | undefined)
                ?.length ? (
                <p className="truncate opacity-80">
                  👤{" "}
                  {(a.event.extendedProps.staff as { name: string }[])
                    .map((s) => s.name.split(" ")[0])
                    .join(", ")}
                </p>
              ) : null}
            </div>
          )}
        />
      </div>
      <ul
        className="mt-3 flex flex-wrap gap-3 text-xs text-muted"
        aria-label="Status colours"
      >
        {Object.entries(COLORS).map(([k, c]) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm" style={{ background: c }} />
            {k.replace(/_/g, " ").toLowerCase()}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-[#e8e8e4]" />
          closed / holiday
        </li>
      </ul>
      <BookingDetailDialog id={open} onClose={() => setOpen(null)} />
    </>
  );
}
