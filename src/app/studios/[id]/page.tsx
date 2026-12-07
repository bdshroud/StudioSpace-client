import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Star,
  Users,
  ShieldCheck,
  UserRound,
  MessageSquare,
  Clock,
} from "lucide-react";
import type { Studio } from "@/data/studios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { BookingForm } from "../bookingform";
import { API_BASE_URL } from "@/app/lib/api";
import StudioGallery from "./StudioGallery";
import ReviewForm from "./ReviewForm";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

const StatusMessage = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <main className="flex flex-1 items-center justify-center px-4 py-24 sm:px-6">
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
        {title}
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {description}
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 px-6 py-2.5 text-sm font-semibold text-[#04100e] transition-transform hover:scale-105"
      >
        <ArrowLeft size={16} />
        Back to Home
      </Link>
    </div>
  </main>
);

const detailsPage = async ({ params }: Props) => {
  const { id } = await params;

  let studio: Studio | null = null;
  let fetchFailed = false;

  try {
    const res = await fetch(`${API_BASE_URL}/api/studios/${id}`, {
      cache: "no-store",
    });
    const payload: unknown = await res.json();
    fetchFailed = !res.ok && res.status !== 404;
    studio = res.ok ? (payload as Studio) : null;
  } catch {
    fetchFailed = true;
  }

  if (!studio) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />
        {fetchFailed ? (
          <StatusMessage
            title="Something went wrong"
            description="We couldn't load this studio. Please check that your API server is running and try again."
          />
        ) : (
          <StatusMessage
            title="Studio not found"
            description="The studio you're looking for doesn't exist or may have been removed."
          />
        )}
        <Footer />
      </div>
    );
  }

  const amenities = studio.amenities ?? [];
  const rating = Number(studio.rating ?? 0);
  const reviews = Number(studio.reviews ?? 0);
  const galleryImages =
    studio.gallery && studio.gallery.length > 0
      ? studio.gallery
      : [studio.image];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
          <Link
            href="/explore"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-600 dark:text-emerald-400"
          >
            <ArrowLeft
              size={16}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to Studios
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
            <StudioGallery
              images={galleryImages}
              studioName={studio.name}
              category={studio.category}
            />

            <div className="flex flex-col gap-6">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">
                  {studio.name}
                </h1>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Star
                      size={15}
                      className="fill-amber-400 text-amber-400"
                    />
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {rating.toFixed(1)}
                    </span>
                    <span>({reviews} reviews)</span>
                  </span>

                  <span className="flex items-center gap-1.5">
                    <MapPin size={15} className="text-emerald-500" />
                    {studio.location}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="text-3xl font-extrabold text-emerald-500">
                    ${studio.price}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {" "}
                    / hr
                  </span>
                </p>

                <BookingForm
                  studioId={studio.id}
                  studioName={studio.name}
                  hourlyPrice={studio.price}
                  securityDeposit={studio.securityDeposit ?? 0}
                  ownerId={studio.ownerId}
                />
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-8 lg:col-span-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Workspace Overview
                </h2>

                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {studio.overview ||
                    "No detailed overview is available for this workspace yet."}
                </p>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Full Workspace Specifications
                </h2>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950">
                      <Users
                        className="text-emerald-600 dark:text-emerald-400"
                        size={22}
                      />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Maximum Capacity
                      </p>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {studio.maxCapacity ?? "Not specified"}{" "}
                        {studio.maxCapacity ? "people" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950">
                      <ShieldCheck
                        className="text-emerald-600 dark:text-emerald-400"
                        size={22}
                      />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Security Deposit
                      </p>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {studio.securityDeposit != null
                          ? `$${studio.securityDeposit}`
                          : "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950">
                      <Clock
                        className="text-emerald-600 dark:text-emerald-400"
                        size={22}
                      />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Hourly Price
                      </p>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        ${studio.price} / hour
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950">
                      <MapPin
                        className="text-emerald-600 dark:text-emerald-400"
                        size={22}
                      />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Category
                      </p>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {studio.category}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Amenities &amp; Facilities
                </h2>

                {amenities.length > 0 ? (
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {amenities.map((amenity, index) => (
                      <div
                        key={`${amenity}-${index}`}
                        className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                          ✓
                        </span>
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                          {amenity}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                    No amenities have been added yet.
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                <div className="flex items-center gap-2">
                  <MessageSquare className="text-emerald-500" size={22} />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Reviews &amp; Ratings
                  </h2>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-5 rounded-xl bg-slate-50 p-5 dark:bg-slate-800/70">
                  <div>
                    <p className="text-4xl font-extrabold text-slate-900 dark:text-white">
                      {rating.toFixed(1)}
                    </p>
                    <div className="mt-2 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((item) => (
                        <Star
                          key={item}
                          size={16}
                          className={
                            item <= Math.round(rating)
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300 dark:text-slate-700"
                          }
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {reviews} {reviews === 1 ? "Review" : "Reviews"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Overall workspace rating
                    </p>
                  </div>
                </div>

                <ReviewForm studioId={studio.id} ownerId={studio.ownerId} />
              </section>
            </div>

            <div>
              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                <div className="flex items-center gap-2">
                  <UserRound className="text-emerald-500" size={22} />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    Host Details
                  </h2>
                </div>

                <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950">
                  <UserRound
                    size={28}
                    className="text-emerald-600 dark:text-emerald-400"
                  />
                </div>

                <div className="mt-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Hosted by
                  </p>
                  <p className="mt-1 break-words font-semibold text-slate-900 dark:text-white">
                    {studio.userName || "Host information unavailable"}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Contact Email
                  </p>
                  <p className="mt-2 break-all text-sm text-slate-700 dark:text-slate-300">
                    {studio.userEmail || "Host email unavailable"}
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default detailsPage;
