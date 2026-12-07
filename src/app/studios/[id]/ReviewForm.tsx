"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquare, Star, Trash2 } from "lucide-react";
import { authClient } from "@/app/lib/auth-client";
import {
  API_BASE_URL,
  getAccessToken,
  getApiErrorMessage,
  readApiJson,
} from "@/app/lib/api";
import { toast } from "sonner";

type ReviewFormProps = {
  studioId: string;
  ownerId?: string;
};

type Review = {
  _id: string;
  userId?: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

const getStudioReviews = async (
  studioId: string,
  signal?: AbortSignal
): Promise<Review[]> => {
  const response = await fetch(
    `${API_BASE_URL}/api/studios/${studioId}/reviews`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch reviews");
  }

  return response.json();
};

const ReviewForm = ({ studioId, ownerId }: ReviewFormProps) => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    getStudioReviews(studioId, controller.signal)
      .then(setReviews)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.error("Failed to fetch studio reviews:", error);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setFetching(false);
        }
      });

    return () => controller.abort();
  }, [studioId]);

  const currentUserId = session?.user?.id;
  const currentUserRole = (
    session?.user as unknown as { role?: string } | undefined
  )?.role;
  const isOwner = Boolean(ownerId && currentUserId && ownerId === currentUserId);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (rating === 0 || !comment.trim()) {
      toast.error("Please provide a rating and review.");
      return;
    }

    try {
      setLoading(true);
      const token = await getAccessToken();

      const response = await fetch(
        `${API_BASE_URL}/api/studios/${studioId}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rating,
            comment,
          }),
        }
      );

      const data = await readApiJson<unknown>(response);

      if (!response.ok) {
        throw new Error(getApiErrorMessage(data) || "Failed to submit review");
      }

      toast.success("Review submitted successfully!");
      setRating(0);
      setHoveredRating(0);
      setComment("");

      setReviews(await getStudioReviews(studioId));
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      setDeletingId(reviewId);
      const token = await getAccessToken();

      const response = await fetch(
        `${API_BASE_URL}/api/studios/${studioId}/reviews/${reviewId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readApiJson<unknown>(response);

      if (!response.ok) {
        throw new Error(getApiErrorMessage(data) || "Failed to delete review");
      }

      setReviews((prev) => prev.filter((item) => item._id !== reviewId));
      toast.success("Review deleted");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete review"
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (isPending) {
    return <p className="mt-5 text-sm text-slate-500">Checking session...</p>;
  }

  const displayedStars = hoveredRating || rating;

  return (
    <div className="mt-6 space-y-6">
      <div>
        <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          Customer Reviews ({reviews.length})
        </h3>

        {fetching ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Loading reviews...
          </p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No reviews have been submitted yet.
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => {
              const canDelete =
                (currentUserId && review.userId === currentUserId) ||
                currentUserRole === "admin";

              return (
                <div
                  key={review._id}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-semibold text-slate-900 dark:text-white">
                      {review.userName}
                    </h4>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteReview(review._id)}
                          disabled={deletingId === review._id}
                          aria-label="Delete review"
                          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        size={16}
                        className={
                          value <= review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300 dark:text-slate-700"
                        }
                      />
                    ))}
                  </div>

                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                    {review.comment}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!session ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/50">
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Want to share your experience?
          </h3>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Please sign in to write a review for this studio.
          </p>

          <Link
            href={`/signin?next=${encodeURIComponent(`/studios/${studioId}`)}`}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Sign In to Write a Review
          </Link>
        </div>
      ) : isOwner ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
          As the host of this studio, you can view guest feedback here.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950/60"
        >
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <MessageSquare size={20} className="text-emerald-500" />
              Write a Review
            </h3>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Share your experience with this studio.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Your Rating
            </label>

            <div
              className="flex items-center gap-1.5"
              onMouseLeave={() => setHoveredRating(0)}
              role="radiogroup"
              aria-label="Studio rating"
            >
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= displayedStars;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} star${value > 1 ? "s" : ""}`}
                    onMouseEnter={() => setHoveredRating(value)}
                    onClick={() => setRating(value)}
                    className="rounded-md p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    <Star
                      size={26}
                      className={
                        active
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300 dark:text-slate-600"
                      }
                    />
                  </button>
                );
              })}
            </div>

            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {rating > 0 ? `${rating} out of 5 stars` : "Select your rating"}
            </p>
          </div>

          <div>
            <label
              htmlFor="review"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Your Review
            </label>

            <textarea
              id="review"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell others about your experience..."
              rows={4}
              required
              className="w-full resize-y rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading || rating === 0 || !comment.trim()}
            className="w-full rounded-lg bg-gradient-to-r from-emerald-400 to-teal-500 px-6 py-3 text-sm font-semibold text-[#04100e] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}
    </div>
  );
};

export default ReviewForm;
