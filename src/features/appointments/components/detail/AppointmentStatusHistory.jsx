import { FiClock, FiArrowRight } from "react-icons/fi";

import { getAppointmentStatusConfig } from "../AppointmentStatus";

// ==========================================
// FORMAT DATE AND TIME
// ==========================================

function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date
    .toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Phnom_Penh",
    })
    .replace(/\b(am|pm)\b/gi, (value) => value.toUpperCase());
}

// ==========================================
// COMPACT STATUS BADGE
// ==========================================

function HistoryStatusBadge({ status }) {
  // Initial appointment creation.
  if (!status) {
    return (
      <span
        className="
                inline-flex items-center
                rounded-md bg-[#F1E7DC]
                px-2 py-0.5
                text-[11px] font-medium
                text-[#755B43]
            "
      >
        Created
      </span>
    );
  }

  const config = getAppointmentStatusConfig(status);

  return (
    <span
      className={`
            inline-flex items-center
            rounded-md px-2 py-0.5
            text-[11px] font-medium
            ${config.className}
        `}
    >
      {config.label ?? status.replaceAll("_", " ")}
    </span>
  );
}

// ==========================================
// GET CHANGED BY INFORMATION
// ==========================================

function getChangedBy(history) {
  const user = history.changed_by_user;

  // Registered user.
  if (user?.name) {
    return user.role ? `${user.name} (${user.role})` : user.name;
  }

  // User information is unavailable.
  if (history.changed_by != null) {
    return `User #${history.changed_by}`;
  }

  // Automatic system action.
  if (history.changed_by === null) {
    return "System";
  }

  return "—";
}

// ==========================================
// STATUS HISTORY ITEM
// ==========================================

function StatusHistoryItem({ history, isLast = false }) {
  const config = getAppointmentStatusConfig(history.new_status);

  const StatusIcon = config.icon ?? FiClock;

  return (
    <div
      className="
            relative flex min-w-0
            items-start gap-3
        "
    >
      {/* TIMELINE CONNECTOR */}

      {!isLast && (
        <div
          aria-hidden="true"
          className="
                        absolute left-[13px]
                        top-8 -bottom-0
                        w-px bg-[#E8E5E1]
                    "
        />
      )}

      {/* STATUS ICON */}

      <div
        className={`
                relative z-10
                flex h-7 w-7 shrink-0
                items-center justify-center
                rounded-full
                ${config.className}
            `}
      >
        <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
      </div>

      {/* HISTORY INFORMATION */}

      <div
        className={`
                flex min-w-0 flex-1
                flex-col gap-1
                ${isLast ? "" : "pb-5"}
            `}
      >
        {/* STATUS TRANSITION AND DATE */}

        <div
          className="
                    flex flex-wrap items-center
                    justify-between
                    gap-x-3 gap-y-1
                "
        >
          <div
            className="
                        flex flex-wrap
                        items-center gap-2
                    "
          >
            {/* OLD STATUS */}

            <HistoryStatusBadge status={history.old_status} />

            <FiArrowRight
              className="
                                h-3.5 w-3.5
                                shrink-0
                                text-[#666666]
                            "
              aria-hidden="true"
            />

            {/* NEW STATUS */}

            {history.new_status ? (
              <HistoryStatusBadge status={history.new_status} />
            ) : (
              <span
                className="
                                text-xs text-[#666666]
                            "
              >
                —
              </span>
            )}
          </div>

          {/* DATE AND TIME */}

          <time
            dateTime={history.created_at}
            className="
                            text-[11px]
                            text-[#666666]
                        "
          >
            {formatDateTime(history.created_at)}
          </time>
        </div>

        {/* CHANGED BY */}

        <p
          className="
                    text-xs leading-relaxed
                    text-[#666666]
                "
        >
          Changed by{" "}
          <span
            className="
                        font-medium
                        text-[#1C1C1C]
                    "
          >
            {getChangedBy(history)}
          </span>
        </p>

        {/* STATUS CHANGE REASON */}

        {history.reason && (
          <p
            className="
                        whitespace-pre-wrap
                        break-words
                        text-xs leading-relaxed
                        text-[#666666]
                    "
          >
            {history.reason}
          </p>
        )}
      </div>
    </div>
  );
}

// ==========================================
// APPOINTMENT STATUS HISTORY
// ==========================================

function AppointmentStatusHistory({ histories = [] }) {
  // Validate history list.
  const historyList = Array.isArray(histories) ? histories : [];

  // Sort newest history first.
  const sortedHistories = [...historyList].sort((a, b) => {
    const dateDifference =
      (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0);

    return dateDifference || Number(b.id ?? 0) - Number(a.id ?? 0);
  });

  return (
    <section
      className="
            w-full min-w-0
            rounded-xl border
            border-[#E8E5E1]
            bg-white
        "
    >
      {/* SECTION HEADER */}

      <div
        className="
                flex items-center
                justify-between gap-3
                border-b border-[#E8E5E1]
                px-3 py-3 sm:px-4
            "
      >
        <div
          className="
                    flex min-w-0
                    items-center gap-2
                "
        >
          <FiClock
            className="
                            h-4 w-4 shrink-0
                            text-[#755B43]
                        "
            aria-hidden="true"
          />

          <h2
            className="
                        text-sm font-semibold
                        text-[#1C1C1C]
                    "
          >
            Appointment Status History
          </h2>
        </div>

        {sortedHistories.length > 0 && (
          <span
            className="
                        shrink-0
                        text-[11px]
                        text-[#666666]
                    "
          >
            Latest first
          </span>
        )}
      </div>

      {/* TIMELINE CONTENT */}

      <div className="p-3 sm:p-4">
        {sortedHistories.length === 0 ? (
          /* EMPTY STATE */

          <div
            className="
                        flex flex-col
                        items-center justify-center
                        gap-2 py-8 text-center
                    "
          >
            <FiClock
              className="
                                h-8 w-8
                                text-[#C5A68A]
                            "
              aria-hidden="true"
            />

            <p
              className="
                            text-sm font-medium
                            text-[#1C1C1C]
                        "
            >
              No status history available
            </p>

            <p
              className="
                            text-xs
                            text-[#666666]
                        "
            >
              Appointment status changes will appear here.
            </p>
          </div>
        ) : (
          /* STATUS TIMELINE */

          <div className="flex flex-col">
            {sortedHistories.map((history, index) => (
              <StatusHistoryItem
                key={history.id}
                history={history}
                isLast={index === sortedHistories.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default AppointmentStatusHistory;
