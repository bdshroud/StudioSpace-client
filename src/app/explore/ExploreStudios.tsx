"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { StudioCard } from "../components/FeaturedStudios";
import type { Studio } from "@/data/studios";
import { categories as homeCategories, matchesCategory } from "@/data/categories";

type SortOption = "featured" | "price_asc" | "price_desc" | "rating_desc";

/**
 * Category filter, search, sort & studio grid for the Explore Studios page.
 */
const ExploreStudios = ({
  studios,
  initialCategory,
}: {
  studios: Studio[];
  initialCategory?: string;
}) => {
  const requested = initialCategory?.trim() || "";
  const [active, setActive] = useState(requested.length > 0 ? requested : "All");
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const categories = useMemo(() => {
    const set = new Set<string>(homeCategories.map((c) => c.name));
    studios.forEach((s) => {
      const cat = s.category?.trim();
      if (
        cat &&
        !homeCategories.some((hc) => matchesCategory(cat, hc.name))
      ) {
        set.add(cat);
      }
    });
    if (
      requested &&
      !homeCategories.some((hc) => matchesCategory(requested, hc.name))
    ) {
      set.add(requested);
    }
    return ["All", ...Array.from(set)];
  }, [studios, requested]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const maxPriceNum = maxPrice.trim() ? Number(maxPrice) : null;

    const list = studios.filter((studio) => {
      if (!matchesCategory(studio.category, active)) return false;

      if (maxPriceNum !== null && Number.isFinite(maxPriceNum) && maxPriceNum > 0) {
        if (Number(studio.price) > maxPriceNum) return false;
      }

      if (query) {
        const haystack = [
          studio.name,
          studio.location,
          studio.category,
          studio.overview,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sortBy === "rating_desc") {
      return [...list].sort(
        (a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0)
      );
    }
    return list;
  }, [studios, active, searchQuery, maxPrice, sortBy]);

  const hasFilters =
    active !== "All" ||
    searchQuery.trim().length > 0 ||
    maxPrice.trim().length > 0 ||
    sortBy !== "featured";

  const clearFilters = () => {
    setActive("All");
    setSearchQuery("");
    setMaxPrice("");
    setSortBy("featured");
  };

  return (
    <div>
      {/* Search, price & sort bar */}
      <div className="mt-7 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[1fr_160px_180px_auto]">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by studio name, city, or keyword..."
            aria-label="Search studios"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <input
          type="number"
          min="1"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max $/hr"
          aria-label="Maximum hourly price"
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />

        <div className="relative flex items-center">
          <SlidersHorizontal
            size={15}
            className="pointer-events-none absolute left-3 text-slate-400"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort studios"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Highest Rated</option>
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition-colors hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300"
          >
            <X size={14} />
            Reset
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 sm:gap-2.5">
          {categories.map((cat) => {
            const isActive = active.toLowerCase() === cat.toLowerCase();

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActive(cat)}
                aria-pressed={isActive}
                className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  isActive
                    ? "border-emerald-500 bg-emerald-500 text-[#04100e] shadow-[0_0_18px_rgba(16,185,129,0.3)]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-500"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Showing {filtered.length} of {studios.length} studios
        </span>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          No studios match your current filters.{" "}
          <button
            type="button"
            onClick={clearFilters}
            className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {filtered.map((studio) => (
            <StudioCard key={studio.id} studio={studio} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ExploreStudios;
