import { useState, type FormEvent } from 'react';
import { addBookReview } from '../api/bookApi';
import type { Review } from '../types';

interface BookReviewsPanelProps {
  bookId: number;
  reviews: Review[];
  isLoading: boolean;
  loadError: string | null;
  defaultReviewerName?: string;
  onReviewAdded: (review: Review) => void;
}

export function BookReviewsPanel({
  bookId,
  reviews,
  isLoading,
  loadError,
  defaultReviewerName = '',
  onReviewAdded,
}: BookReviewsPanelProps) {
  const [reviewerName, setReviewerName] = useState(defaultReviewerName);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const trimmedName = reviewerName.trim();
    const trimmedComment = comment.trim();
    if (!trimmedName || !trimmedComment) {
      setSubmitError('Please provide your name and review comment.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await addBookReview(bookId, {
        reviewerName: trimmedName,
        rating,
        comment: trimmedComment,
      });
      onReviewAdded(created);
      setComment('');
      setRating(5);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to post review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-white/10 dark:bg-white/[0.04] dark:text-white';

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
            Write a Review
          </h4>
          <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                className={`text-lg leading-none transition ${
                  star <= rating ? 'text-amber-400' : 'text-slate-300 dark:text-zinc-600'
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        {submitError && (
          <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {submitError}
          </p>
        )}

        <input
          type="text"
          required
          value={reviewerName}
          onChange={(e) => setReviewerName(e.target.value)}
          placeholder="Your name"
          aria-label="Reviewer name"
          className={inputClass}
        />

        <textarea
          rows={2}
          required
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your thoughts on this book..."
          aria-label="Review comment"
          className={inputClass}
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500 disabled:opacity-60"
          >
            {isSubmitting ? 'Posting...' : 'Post Review'}
          </button>
        </div>
      </form>

      {isLoading ? (
        <p className="text-xs text-slate-500 dark:text-zinc-400">Loading reviews...</p>
      ) : loadError ? (
        <p className="text-xs text-rose-600 dark:text-rose-400">{loadError}</p>
      ) : reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-white/10 dark:text-zinc-400">
          No reviews yet. Be the first to review this title!
        </p>
      ) : (
        <ul className="space-y-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.02]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0F172A] dark:text-white">
                  {review.reviewerName}
                </span>
                <span className="text-xs font-semibold text-amber-400">
                  {'★'.repeat(review.rating)}
                  <span className="text-slate-300 dark:text-zinc-700">
                    {'★'.repeat(Math.max(0, 5 - review.rating))}
                  </span>
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
                {review.comment}
              </p>
              <p className="mt-1.5 text-[10px] text-slate-400 dark:text-zinc-500">
                {new Date(review.createdAt).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
