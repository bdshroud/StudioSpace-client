"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { CalendarClock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { API_BASE_URL, getAccessToken } from "../lib/api";
import { authClient } from "../lib/auth-client";

const localToday = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

const formSchema = z.object({
  date: z
    .string()
    .min(1, "Please select a booking date.")
    .refine(
      (value) => value >= localToday(),
      "Booking date cannot be in the past."
    ),
  time: z
    .string()
    .min(1, "Please select a booking time.")
    .refine(
      (value) => /^\d{2}:\d{2}$/.test(value),
      "Please enter a valid booking time."
    ),
  durationHours: z.coerce
    .number()
    .int()
    .min(1, "Minimum duration is 1 hour.")
    .max(12, "Maximum duration is 12 hours."),
  notes: z.string().max(500, "Notes must be 500 characters or less.").optional(),
});

type BookingFormInput = z.input<typeof formSchema>;
type BookingFormOutput = z.output<typeof formSchema>;

type BookingFormProps = {
  studioId: string;
  studioName?: string;
  hourlyPrice?: number;
  securityDeposit?: number;
  ownerId?: string;
};

type BookedSlot = {
  time: string;
  durationHours?: number;
  status: string;
};

export function BookingForm({
  studioId,
  studioName = "this studio",
  hourlyPrice = 0,
  securityDeposit = 0,
  ownerId,
}: BookingFormProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [showForm, setShowForm] = useState(false);
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [checkingSlots, setCheckingSlots] = useState(false);
  const [bookedSuccess, setBookedSuccess] = useState(false);

  const form = useForm<BookingFormInput, unknown, BookingFormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: localToday(),
      time: "10:00",
      durationHours: 2,
      notes: "",
    },
  });

  const selectedDate = useWatch({ control: form.control, name: "date" });
  const selectedDuration =
    Number(useWatch({ control: form.control, name: "durationHours" })) || 1;

  const isOwner = Boolean(
    ownerId && session?.user?.id && ownerId === session.user.id
  );

  useEffect(() => {
    if (!showForm || !selectedDate || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(() => {
      if (active) setCheckingSlots(true);
    });

    fetch(
      `${API_BASE_URL}/api/studios/${studioId}/availability?date=${encodeURIComponent(
        selectedDate
      )}`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : { bookedSlots: [] }))
      .then((data: { bookedSlots?: BookedSlot[] }) => {
        if (active) {
          setBookedSlots(
            Array.isArray(data.bookedSlots) ? data.bookedSlots : []
          );
        }
      })
      .catch(() => {
        if (active) setBookedSlots([]);
      })
      .finally(() => {
        if (active) setCheckingSlots(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [showForm, selectedDate, studioId]);

  const handleOpenBooking = () => {
    if (!session?.user) {
      toast.info("Please sign in to book a studio.");
      router.push(`/signin?next=${encodeURIComponent(`/studios/${studioId}`)}`);
      return;
    }
    setBookedSuccess(false);
    setShowForm(true);
  };

  async function onSubmit(data: BookingFormOutput) {
    try {
      const token = await getAccessToken();
      const res = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          studioId,
          date: data.date,
          time: data.time,
          durationHours: data.durationHours,
          notes: data.notes ?? "",
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Booking failed");
      }

      toast.success("Booking submitted successfully!", {
        description: `Date: ${data.date} at ${data.time} (${data.durationHours}h)`,
      });

      setBookedSuccess(true);
      form.reset({
        date: localToday(),
        time: "10:00",
        durationHours: 2,
        notes: "",
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error";
      toast.error(message);
    }
  }

  if (isOwner) {
    return (
      <div className="mt-5 space-y-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          You own this studio listing.
        </div>
        <Link
          href="/dashboard/host-bookings"
          className="inline-flex w-full items-center justify-center rounded-full border border-emerald-600/60 py-2.5 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950"
        >
          Manage Incoming Requests
        </Link>
      </div>
    );
  }

  const estimatedTotal = hourlyPrice * selectedDuration;

  return (
    <>
      <Button
        type="button"
        onClick={handleOpenBooking}
        className="mt-5 h-11 w-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 text-sm font-semibold text-[#04100e] shadow-[0_0_24px_rgba(16,185,129,0.3)] hover:opacity-95"
      >
        Book Workspace Now
      </Button>

      {showForm && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-900/50 px-4 py-6 backdrop-blur-[2px]"
          onClick={() => setShowForm(false)}
        >
          <div
            className="relative z-[10000] w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <Card className="w-full border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
              {bookedSuccess ? (
                <div className="p-6 text-center">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                    <CheckCircle2 size={24} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    Booking Request Sent!
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Your reservation for {studioName} is pending host
                    confirmation.
                  </p>
                  <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <Link
                      href="/myBookings"
                      className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      View My Bookings
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowForm(false)}
                    >
                      Done
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CalendarClock size={18} className="text-emerald-500" />
                      Book {studioName}
                    </CardTitle>
                    <CardDescription>
                      Choose your date, start time, and session duration.
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <form
                      id="booking-form"
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-4"
                    >
                      <FieldGroup>
                        <Controller
                          name="date"
                          control={form.control}
                          render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                              <FieldLabel htmlFor="booking-date">
                                Booking date
                              </FieldLabel>
                              <Input
                                {...field}
                                id="booking-date"
                                type="date"
                                min={localToday()}
                                aria-invalid={fieldState.invalid}
                              />
                              {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                              )}
                            </Field>
                          )}
                        />

                        {checkingSlots ? (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Checking existing reservations...
                          </p>
                        ) : (
                          bookedSlots.length > 0 && (
                            <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                              Reserved start times on {selectedDate}:{" "}
                              {bookedSlots.map((slot) => slot.time).join(", ")}
                            </div>
                          )
                        )}

                        <div className="grid grid-cols-2 gap-3">
                          <Controller
                            name="time"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="booking-time">
                                  Start time
                                </FieldLabel>
                                <Input
                                  {...field}
                                  id="booking-time"
                                  type="time"
                                  aria-invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />

                          <Controller
                            name="durationHours"
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="booking-duration">
                                  Duration (hours)
                                </FieldLabel>
                                <Input
                                  {...field}
                                  value={String(field.value ?? 1)}
                                  id="booking-duration"
                                  type="number"
                                  min={1}
                                  max={12}
                                  aria-invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && (
                                  <FieldError errors={[fieldState.error]} />
                                )}
                              </Field>
                            )}
                          />
                        </div>

                        <Controller
                          name="notes"
                          control={form.control}
                          render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                              <FieldLabel htmlFor="booking-notes">
                                Session notes (optional)
                              </FieldLabel>
                              <textarea
                                {...field}
                                id="booking-notes"
                                rows={2}
                                placeholder="Equipment needs, crew size, or setup notes..."
                                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus:border-emerald-500"
                              />
                              {fieldState.invalid && (
                                <FieldError errors={[fieldState.error]} />
                              )}
                            </Field>
                          )}
                        />
                      </FieldGroup>

                      {hourlyPrice > 0 && (
                        <div className="rounded-xl bg-slate-50 p-3.5 text-sm dark:bg-slate-800/70">
                          <div className="flex justify-between text-slate-600 dark:text-slate-300">
                            <span>
                              ${hourlyPrice} × {selectedDuration}{" "}
                              {selectedDuration === 1 ? "hour" : "hours"}
                            </span>
                            <span className="font-semibold text-slate-900 dark:text-white">
                              ${estimatedTotal.toFixed(2)}
                            </span>
                          </div>
                          {securityDeposit > 0 && (
                            <div className="mt-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                              <span>Refundable security deposit</span>
                              <span>${securityDeposit}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </form>
                  </CardContent>

                  <CardFooter className="justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        form.reset();
                        setShowForm(false);
                      }}
                    >
                      Cancel
                    </Button>

                    <Button
                      type="submit"
                      form="booking-form"
                      disabled={form.formState.isSubmitting}
                      className="bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      {form.formState.isSubmitting
                        ? "Submitting..."
                        : "Confirm Request"}
                    </Button>
                  </CardFooter>
                </>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
