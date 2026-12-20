import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Loader2, Star } from 'lucide-react';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import type { ReviewRecord, ReviewStatus } from '../types/cms';
import RevealBlock from './RevealBlock';

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
const NAME_MIN = 2;
const NAME_MAX = 80;
const FEEDBACK_MIN = 10;
const FEEDBACK_MAX = 1200;

const RATING_LABELS: Record<number, string> = {
  1: 'Needs improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very good',
  5: 'Excellent',
};

function formatReviewDate(timestamp: Timestamp | null): string {
  if (!timestamp || typeof timestamp.toDate !== 'function') return 'Just now';
  try {
    return timestamp.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const iconClass = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`${iconClass} ${
            value <= rating
              ? 'fill-[#C6BCD4] text-[#C6BCD4]'
              : 'fill-transparent text-[#A292B8]/35'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export default function ReviewsSection() {
  // Public approved reviews state
  const [approvedReviews, setApprovedReviews] = useState<ReviewRecord[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [publicError, setPublicError] = useState<string | null>(null);

  // Review submission form state
  const [name, setName] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState(false);

  // Real-time listener for public APPROVED reviews (no composite index needed)
  useEffect(() => {
    const reviewsPath = 'reviews';
    const q = query(
      collection(db, reviewsPath),
      where('status', '==', 'approved'),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows: ReviewRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            name: String(data.name ?? ''),
            rating: Number(data.rating ?? 0),
            feedback: String(data.feedback ?? ''),
            status: (data.status as ReviewStatus) ?? 'approved',
            createdAt: (data.createdAt as Timestamp | null) ?? null,
            updatedAt: (data.updatedAt as Timestamp | null) ?? null,
          };
        });
        rows.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
        setApprovedReviews(rows);
        setLoadingPublic(false);
        setPublicError(null);
      },
      (error) => {
        setLoadingPublic(false);
        setPublicError('Could not load reviews right now. Please try again shortly.');
        try {
          handleFirestoreError(error, OperationType.LIST, reviewsPath);
        } catch {
          // Structured error already logged inside handleFirestoreError
        }
      },
    );

    return unsubscribe;
  }, []);

  const averageRating = useMemo(() => {
    if (approvedReviews.length === 0) return null;
    const sum = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / approvedReviews.length).toFixed(1);
  }, [approvedReviews]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(false);

    const trimmedName = name.trim();
    const trimmedFeedback = feedback.trim();

    if (trimmedName.length < NAME_MIN || trimmedName.length > NAME_MAX) {
      setFormError(`Please enter a name between ${NAME_MIN} and ${NAME_MAX} characters.`);
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setFormError('Please select a star rating from 1 to 5.');
      return;
    }
    if (trimmedFeedback.length < FEEDBACK_MIN || trimmedFeedback.length > FEEDBACK_MAX) {
      setFormError(
        `Please write feedback between ${FEEDBACK_MIN} and ${FEEDBACK_MAX} characters.`,
      );
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        name: trimmedName,
        rating,
        feedback: trimmedFeedback,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setName('');
      setRating(5);
      setFeedback('');
      setFormSuccess(true);
    } catch (error) {
      setFormError('Could not save your review right now. Please try again.');
      try {
        handleFirestoreError(error, OperationType.CREATE, 'reviews');
      } catch {
        // Logged by handleFirestoreError
      }
    } finally {
      setSubmitting(false);
    }
  };

  const activeStarValue = hoverRating ?? rating;

  return (
    <section
      id="reviews"
      className="border-t border-[#1C1917]/12 bg-[#E8E4E0] py-20 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#161514] md:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <RevealBlock>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                07. Reviews &amp; Feedback
              </p>
              <h2 className="mt-3 text-[clamp(1.9rem,3.1vw,2.8rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#1C1917] dark:text-[#F0ECE6]">
                Real words from people we&apos;ve built with.
              </h2>
              <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.65] text-[#5C544D] dark:text-[#B0A79E]">
                Every review shown here is genuinely submitted by visitors and verified before
                publishing. Share your experience with CutCodeCreate.pk below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {/* Live Summary Badge (only real database data) */}
              <div className="flex items-center gap-3 rounded-xl border border-[#A292B8]/22 bg-[#171321] px-4 py-2.5 text-[#F5F2F8] shadow-[0_8px_24px_rgba(10,8,16,0.24)]">
                {averageRating ? (
                  <>
                    <span className="font-mono text-[18px] font-semibold tabular-nums text-[#F5F2F8]">
                      {averageRating}
                    </span>
                    <div className="h-6 w-[1px] bg-[#A292B8]/20" aria-hidden="true" />
                    <div>
                      <StarRow rating={Math.round(Number(averageRating))} />
                      <p className="mt-0.5 text-[11px] text-[#E6E0EE]/72">
                        {approvedReviews.length}{' '}
                        {approvedReviews.length === 1 ? 'review' : 'reviews'}
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="text-[12.5px] font-medium text-[#E6E0EE]/82">
                    {loadingPublic ? 'Loading reviews...' : '0 published reviews yet'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </RevealBlock>

        {/* Main Content Grid: Review Form + Public Approved Review Cards */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Submission Form */}
          <RevealBlock className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#A292B8]/20 bg-gradient-to-br from-[#171321] via-[#221B33] to-[#29213D] p-6 text-[#F5F2F8] shadow-[0_18px_46px_rgba(10,8,16,0.34)] sm:p-7"
              noValidate
            >
              <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-[#F5F2F8]">
                Leave a Review
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#E6E0EE]/72">
                Share honest feedback on our work. Reviews appear publicly once approved by our
                team.
              </p>

              {/* Name */}
              <div className="mt-6">
                <label
                  htmlFor="review-name"
                  className="block text-[13px] font-medium text-[#ECE8F2]"
                >
                  Your Name
                </label>
                <input
                  id="review-name"
                  type="text"
                  required
                  minLength={NAME_MIN}
                  maxLength={NAME_MAX}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formSuccess) setFormSuccess(false);
                  }}
                  placeholder="Enter your name"
                  className="mt-2 h-11 w-full rounded-lg border border-[#A292B8]/22 bg-[#171321]/80 px-3.5 text-[14px] text-[#F5F2F8] placeholder:text-[#A292B8]/55 transition-colors focus:border-[#A292B8]/65 focus:outline-none"
                />
              </div>

              {/* Interactive 1-5 Star Rating */}
              <div className="mt-5">
                <span className="block text-[13px] font-medium text-[#ECE8F2]">
                  Star Rating
                </span>
                <div
                  className="mt-2 flex flex-wrap items-center gap-3"
                  onMouseLeave={() => setHoverRating(null)}
                >
                  <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((value) => {
                      const active = value <= activeStarValue;
                      return (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={rating === value}
                          aria-label={`${value} star${value === 1 ? '' : 's'}`}
                          onClick={() => {
                            setRating(value);
                            if (formSuccess) setFormSuccess(false);
                          }}
                          onMouseEnter={() => setHoverRating(value)}
                          onFocus={() => setHoverRating(value)}
                          onBlur={() => setHoverRating(null)}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#A292B8]/16 bg-[#171321]/70 transition-all hover:border-[#A292B8]/45 hover:bg-[#29213D] cursor-pointer"
                        >
                          <Star
                            className={`h-5 w-5 transition-colors ${
                              active
                                ? 'fill-[#C6BCD4] text-[#C6BCD4]'
                                : 'fill-transparent text-[#A292B8]/40'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[12.5px] font-medium text-[#C6BCD4]">
                    {activeStarValue}/5 &middot; {RATING_LABELS[activeStarValue]}
                  </span>
                </div>
              </div>

              {/* Written Feedback */}
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="review-feedback"
                    className="text-[13px] font-medium text-[#ECE8F2]"
                  >
                    Written Feedback
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[#C6BCD4]/72">
                    {feedback.length}/{FEEDBACK_MAX}
                  </span>
                </div>
                <textarea
                  id="review-feedback"
                  required
                  rows={4}
                  minLength={FEEDBACK_MIN}
                  maxLength={FEEDBACK_MAX}
                  value={feedback}
                  onChange={(e) => {
                    setFeedback(e.target.value);
                    if (formSuccess) setFormSuccess(false);
                  }}
                  placeholder="Tell others about your experience working with CutCodeCreate.pk..."
                  className="mt-2 w-full resize-y rounded-lg border border-[#A292B8]/22 bg-[#171321]/80 px-3.5 py-3 text-[14px] leading-[1.6] text-[#F5F2F8] placeholder:text-[#A292B8]/55 transition-colors focus:border-[#A292B8]/65 focus:outline-none"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg border border-[#F2B8C2]/30 bg-[#3B1822]/60 px-3.5 py-2.5 text-[13px] text-[#F2B8C2]"
                >
                  {formError}
                </p>
              )}

              {formSuccess && (
                <p
                  role="status"
                  className="mt-4 rounded-lg border border-[#A292B8]/30 bg-[#29213D] px-3.5 py-2.5 text-[13px] text-[#ECE8F2]"
                >
                  Thank you! Your review was saved and is awaiting admin approval before appearing
                  publicly.
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#44315F] px-5 py-2.5 text-[14px] font-semibold text-[#F5F2F8] transition-colors hover:bg-[#665080] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Submitting...
                  </>
                ) : (
                  'Submit Review'
                )}
              </button>
            </form>
          </RevealBlock>

          {/* Public Approved Reviews Grid */}
          <div className="lg:col-span-7">
            {loadingPublic ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {[0, 1].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-[190px] animate-pulse rounded-2xl border border-[#A292B8]/14 bg-[#171321]/75"
                    aria-hidden="true"
                  />
                ))}
              </div>
            ) : publicError ? (
              <div className="rounded-2xl border border-[#A292B8]/20 bg-[#171321] p-8 text-center text-[14px] text-[#E6E0EE]/82">
                {publicError}
              </div>
            ) : approvedReviews.length === 0 ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-[#A292B8]/18 bg-gradient-to-br from-[#171321] via-[#241D36] to-[#29213D] px-6 py-12 text-center text-[#F5F2F8]">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#A292B8]/22 bg-[#29213D]">
                  <Star className="h-5 w-5 text-[#C6BCD4]" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-[18px] font-semibold text-[#F5F2F8]">
                  No published reviews yet
                </h3>
                <p className="mt-2 max-w-sm text-[14px] leading-[1.6] text-[#E6E0EE]/72">
                  We never post fake testimonials. Be the first to share genuine feedback using the
                  form—approved reviews will appear right here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {approvedReviews.map((review) => (
                  <article
                    key={review.id}
                    className="flex h-full flex-col justify-between rounded-2xl border border-[#A292B8]/18 bg-gradient-to-br from-[#171321] via-[#221B33] to-[#29213D] p-6 text-[#F5F2F8] shadow-[0_12px_32px_rgba(10,8,16,0.32)] transition-all duration-300 hover:border-[#A292B8]/34 hover:shadow-[0_16px_40px_rgba(10,8,16,0.44),0_0_24px_rgba(102,80,128,0.18)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#A292B8]/24 bg-[#44315F]/75 text-[13px] font-semibold uppercase text-[#F5F2F8]"
                            aria-hidden="true"
                          >
                            {review.name.charAt(0)}
                          </span>
                          <div className="min-w-0">
                            <h3 className="truncate text-[15px] font-semibold text-[#F5F2F8]">
                              {review.name}
                            </h3>
                            <p className="text-[11.5px] text-[#E6E0EE]/60">
                              {formatReviewDate(review.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 pt-0.5">
                          <StarRow rating={review.rating} />
                        </div>
                      </div>

                      <p className="mt-4 text-[14px] leading-[1.68] text-[#E6E0EE]/88 whitespace-pre-wrap">
                        &ldquo;{review.feedback}&rdquo;
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#A292B8]/14 pt-3 text-[11.5px] text-[#C6BCD4]/75">
                      <span>Verified feedback</span>
                      <span className="font-mono tabular-nums">{review.rating}.0 / 5</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
