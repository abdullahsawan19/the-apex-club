"use client";

import AppSelect from "@/components/ui/select";
import type { BookingStatus, PaymentStatus } from "@/models/Booking";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import BookingsFiltersBar, {
  type BookingSortOption,
} from "./BookingsFiltersBar";
import BookingsStatsRow from "./BookingsStatsRow";

export interface SerializedBooking {
  id: string;
  carId: string;
  carTitle: string;
  carCategory: string;
  customerName: string;
  customerEmail: string;
  sessionDate: string;
  sessionSlot: string;
  totalPrice: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
}

interface BookingsExplorerProps {
  bookings: SerializedBooking[];
  pageSize?: number;
}

interface LocalChanges {
  source: SerializedBooking[];
  patches: Record<string, Partial<SerializedBooking>>;
}

const EMPTY_PATCHES: Record<string, Partial<SerializedBooking>> = {};

const STATUS_STYLES: Record<BookingStatus, string> = {
  Confirmed:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 focus-visible:ring-emerald-500/40",
  Pending:
    "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 focus-visible:ring-amber-500/40",
  Completed:
    "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30 focus-visible:ring-sky-500/40",
  Cancelled:
    "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30 focus-visible:ring-rose-500/40",
};

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  Paid: "text-emerald-700 dark:text-emerald-400",
  Unpaid: "text-amber-700 dark:text-amber-400",
  Refunded: "text-sky-700 dark:text-sky-400",
};

function getStatusOptions(current: BookingStatus) {
  const list: BookingStatus[] =
    current === "Pending"
      ? ["Pending", "Confirmed", "Completed", "Cancelled"]
      : ["Confirmed", "Completed", "Cancelled"];

  return list.map((value) => ({ value, label: value }));
}

export default function BookingsExplorer({
  bookings,
  pageSize = 6,
}: BookingsExplorerProps) {
  const router = useRouter();
  const [localChanges, setLocalChanges] = useState<LocalChanges>({
    source: bookings,
    patches: EMPTY_PATCHES,
  });
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | BookingStatus>(
    "All",
  );
  const [sortBy, setSortBy] = useState<BookingSortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const patches =
    localChanges.source === bookings ? localChanges.patches : EMPTY_PATCHES;

  const items = useMemo(
    () =>
      bookings.map((booking) =>
        patches[booking.id] ? { ...booking, ...patches[booking.id] } : booking,
      ),
    [bookings, patches],
  );

  const changeSearch = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const changeDate = (value: string) => {
    setSelectedDate(value);
    setCurrentPage(1);
  };

  const changeStatusFilter = (value: "All" | BookingStatus) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const changeSort = (value: BookingSortOption) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const handleStatusChange = async (
    booking: SerializedBooking,
    newStatus: BookingStatus,
  ) => {
    if (newStatus === booking.status) return;

    if (newStatus === "Cancelled" && booking.paymentStatus === "Paid") {
      const confirmed = window.confirm(
        "This booking is paid. Cancelling it will refund the driver through Stripe. Continue?",
      );

      if (!confirmed) return;
    }

    const needsManualPayment =
      (newStatus === "Confirmed" || newStatus === "Completed") &&
      booking.paymentStatus === "Unpaid";

    if (needsManualPayment) {
      const confirmed = window.confirm(
        "This booking has not been paid online. Mark it as paid manually (for example, cash at the track) and continue?",
      );

      if (!confirmed) return;
    }

    setUpdatingId(booking.id);

    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          markPaid: needsManualPayment,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.error || "Failed to update booking status.");
        return;
      }

      setLocalChanges({
        source: bookings,
        patches: {
          ...patches,
          [booking.id]: {
            status: data.booking.status as BookingStatus,
            paymentStatus: data.booking.paymentStatus as PaymentStatus,
          },
        },
      });

      if (data.note) {
        toast.warning(data.note as string);
      } else if (data.refunded) {
        toast.success("Booking cancelled and the payment was refunded.");
      } else if (data.markedPaid) {
        toast.success(
          `Marked as paid manually. Status changed to ${newStatus}.`,
        );
      } else {
        toast.success(`Status changed to ${newStatus}.`);
      }

      router.refresh();
    } catch {
      toast.error("Network error while updating booking status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (selectedDate && item.sessionDate !== selectedDate) return false;
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (!q) return true;

      return [
        item.customerName,
        item.customerEmail,
        item.carTitle,
        item.carCategory,
        item.sessionDate,
        item.sessionSlot,
        item.status,
        item.paymentStatus,
        String(item.totalPrice),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "price-high") return b.totalPrice - a.totalPrice;
      if (sortBy === "price-low") return a.totalPrice - b.totalPrice;
      const diff = a.sessionDate.localeCompare(b.sessionDate);
      return sortBy === "newest" ? -diff : diff;
    });
  }, [items, searchQuery, selectedDate, statusFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / pageSize),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedBookings = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, safePage, pageSize]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedDate.length > 0 ||
    statusFilter !== "All" ||
    sortBy !== "newest";

  const resetAll = () => {
    setSearchQuery("");
    setSelectedDate("");
    setStatusFilter("All");
    setSortBy("newest");
    setCurrentPage(1);
  };

  return (
    <div className="w-full p-6 bg-card border border-border rounded-xl shadow-sm space-y-5">
      <div>
        <h2 className="text-xl font-bold">Track Session Bookings</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Showing {paginatedBookings.length} of {filteredAndSorted.length}{" "}
          matching bookings ({items.length} total)
        </p>
      </div>

      <BookingsStatsRow
        bookings={items}
        activeStatus={statusFilter}
        onSelectStatus={changeStatusFilter}
      />
      <BookingsFiltersBar
        searchQuery={searchQuery}
        onSearchChange={changeSearch}
        selectedDate={selectedDate}
        onDateChange={changeDate}
        statusFilter={statusFilter}
        onStatusChange={changeStatusFilter}
        sortBy={sortBy}
        onSortChange={changeSort}
        hasActiveFilters={hasActiveFilters}
        onReset={resetAll}
      />

      <div className="w-full min-h-[380px] rounded-xl border border-border bg-background overflow-hidden flex flex-col justify-between">
        {items.length === 0 ? (
          <div className="flex-1 min-h-[380px] p-8 flex flex-col items-center justify-center text-center space-y-2">
            <p className="text-sm font-medium">No bookings in database yet.</p>
            <p className="text-xs text-muted-foreground max-w-md">
              Run the seed script or complete a booking flow to see records
              here.
            </p>
          </div>
        ) : paginatedBookings.length === 0 ? (
          <div className="flex-1 min-h-[380px] p-8 flex flex-col items-center justify-center text-center space-y-2">
            <p className="text-sm font-medium">No matching bookings found.</p>
            <p className="text-xs text-muted-foreground max-w-md">
              Try clearing the selected date, changing status, or adjusting
              search.
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-3.5 px-4 font-semibold">Driver</th>
                  <th className="py-3.5 px-4 font-semibold">Vehicle</th>
                  <th className="py-3.5 px-4 font-semibold">Date &amp; Slot</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedBookings.map((b) => {
                  const isUpdating = updatingId === b.id;

                  return (
                    <tr
                      key={b.id}
                      className="hover:bg-muted/25 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-foreground">
                          {b.customerName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {b.customerEmail}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-foreground">
                          {b.carTitle}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {b.carCategory}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-foreground">
                          {b.sessionDate}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {b.sessionSlot}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1.5">
                          <AppSelect
                            value={b.status}
                            onValueChange={(value) =>
                              handleStatusChange(b, value as BookingStatus)
                            }
                            disabled={isUpdating}
                            ariaLabel={`Change status for ${b.customerName}`}
                            options={getStatusOptions(b.status)}
                            triggerClassName={`flex min-w-[7.5rem] items-center justify-between gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${STATUS_STYLES[b.status]}`}
                          />
                          {isUpdating && (
                            <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <p className="font-semibold text-foreground">
                          ${b.totalPrice}
                        </p>
                        <p
                          className={`text-xs font-medium ${PAYMENT_STYLES[b.paymentStatus]}`}
                        >
                          {b.paymentStatus}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
        <p className="text-xs text-muted-foreground">
          Page <span className="font-semibold text-foreground">{safePage}</span>{" "}
          of <span className="font-semibold text-foreground">{totalPages}</span>
        </p>

        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-medium hover:bg-muted disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronLeft className="size-4" />
            <span>Prev</span>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setCurrentPage(num)}
              className={`min-w-8 h-8 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                num === safePage
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-medium hover:bg-muted disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
