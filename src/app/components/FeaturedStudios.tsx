import Link from "next/link";
import { Star, MapPin, ArrowRight } from "lucide-react";
import type { Studio } from "@/data/studios";
import { getCategoryBadgeColor } from "@/data/categories";
import { fetchStudios } from "../lib/studios";

export const StudioCard = ({ studio }: { studio: Studio }) => {
  const rating = Number(studio.rating ?? 0);
  const reviews = Number(studio.reviews ?? 0);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-400/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.25)] dark:border-slate-800 dark:bg-slate-900">
      {/* Image + category badge */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={studio.image}
          alt={studio.name}
          width={800}
          height={500}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold text-white shadow-sm ${getCategoryBadgeColor(
            studio.category
          )}`}
        >
          {studio.category}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          {studio.name}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          <span className="font-bold text-emerald-700 dark:text-emerald-400">
            ${studio.price}
          </span>
          <span className="text-slate-500 dark:text-slate-400"> / hr</span>
        </p>
        <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Star size={13} className="fill-amber-400 text-amber-400" />
          <span className="font-medium text-slate-700 dark:text-slate-200">
            {rating.toFixed(1)}
          </span>
          <span>({reviews})</span>
        </p>
        <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <MapPin size={13} className="text-emerald-500 dark:text-emerald-400" />
          {studio.location}
        </p>

        <Link
          href={`/studios/${studio.id}`}
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-600/60 py-2.5 text-sm font-semibold text-emerald-700 transition-all duration-300 hover:bg-emerald-400 hover:text-[#04100e] hover:shadow-[0_0_20px_rgba(16,185,129,0.45)] dark:border-emerald-500/50 dark:text-emerald-400 dark:hover:text-[#04100e]"
        >
          View Details
          <ArrowRight
            size={15}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>
    </article>
  );
};

const FeaturedStudios = async () => {
  let studios: Studio[] = [];
  let errorMessage = "";

  try {
    studios = await fetchStudios();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to load studios.";
  }

  return (
    <section className="bg-slate-50 py-14 dark:bg-slate-950 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <span className="mb-3 block h-[3px] w-10 rounded-full bg-emerald-400" />
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Featured Studios
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Handpicked creative spaces, just for you.
            </p>
          </div>
          <Link
            href="/explore"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-600 dark:text-emerald-400"
          >
            View All Studios
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            {errorMessage}
          </div>
        ) : studios.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            No studios listed yet.{" "}
            <Link
              href="/addStudio"
              className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Be the first host to list a space.
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {studios.slice(0, 6).map((studio) => (
              <StudioCard key={studio.id} studio={studio} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedStudios;
