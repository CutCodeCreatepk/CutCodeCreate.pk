import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Clock,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import RevealBlock from './RevealBlock';

type ReviewStatus = 'pending' | 'approved' | 'rejected';

interface ReviewRecord {
  id: string;
  name: string;
  rating: number;
  feedback: string;
  status: ReviewStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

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
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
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

  // Auth & admin moderation state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(
    () => typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#admin',
  );
  const [adminTab, setAdminTab] = useState<ReviewStatus>('pending');
  const [adminReviews, setAdminReviews] = useState<ReviewRecord[]>([]);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Open admin moderation panel only when visiting the private #admin link
  useEffect(() => {
    const syncAdminHash = () => {
      const isAdminHash = window.location.hash.toLowerCase() === '#admin';
      if (isAdminHash) {
        setAdminOpen(true);
        window.setTimeout(() => {
          document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        setAdminOpen(false);
      }
    };

    syncAdminHash();
    window.addEventListener('hashchange', syncAdminHash);
    return () => window.removeEventListener('hashchange', syncAdminHash);
  }, []);

  const handleCloseAdmin = () => {
    setAdminOpen(false);
    setConfirmDeleteId(null);
    if (window.location.hash.toLowerCase() === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Verify admin privileges strictly (verified admin email OR /admins/{uid} doc)
  useEffect(() => {
    let active = true;
    const verifyAdmin = async () => {
      if (!authReady || !user) {
        if (active) {
          setIsAdmin(false);
          setCheckingAdmin(false);
        }
        return;
      }

      if (user.emailVerified && user.email === ADMIN_EMAIL) {
        if (active) {
          setIsAdmin(true);
          setCheckingAdmin(false);
        }
        return;
      }

      setCheckingAdmin(true);
      try {
        const snap = await getDoc(doc(db, 'admins', user.uid));
        if (active) {
          setIsAdmin(snap.exists());
          setCheckingAdmin(false);
        }
      } catch {
        if (active) {
          setIsAdmin(false);
          setCheckingAdmin(false);
        }
      }
    };

    verifyAdmin();
    return () => {
      active = false;
    };
  }, [authReady, user]);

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

  // Real-time listener for admin moderation queue (gated on authReady + isAdmin + adminOpen)
  useEffect(() => {
    if (!authReady || !isAdmin || !adminOpen) return;

    const reviewsPath = 'reviews';
    const q = query(
      collection(db, reviewsPath),
      orderBy('createdAt', 'desc'),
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
            status: (data.status as ReviewStatus) ?? 'pending',
            createdAt: (data.createdAt as Timestamp | null) ?? null,
            updatedAt: (data.updatedAt as Timestamp | null) ?? null,
          };
        });
        setAdminReviews(rows);
        setAdminError(null);
      },
      (error) => {
        setAdminError('Unable to load moderation queue.');
        try {
          handleFirestoreError(error, OperationType.LIST, reviewsPath);
        } catch {
          // Logged by handleFirestoreError
        }
      },
    );

    return unsubscribe;
  }, [authReady, isAdmin, adminOpen]);

  const averageRating = useMemo(() => {
    if (approvedReviews.length === 0) return null;
    const sum = approvedReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / approvedReviews.length).toFixed(1);
  }, [approvedReviews]);

  const adminCounts = useMemo(() => {
    return adminReviews.reduce(
      (acc, r) => {
        acc[r.status] = (acc[r.status] || 0) + 1;
        return acc;
      },
      { pending: 0, approved: 0, rejected: 0 } as Record<ReviewStatus, number>,
    );
  }, [adminReviews]);

  const filteredAdminReviews = useMemo(
    () => adminReviews.filter((r) => r.status === adminTab),
    [adminReviews, adminTab],
  );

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

  const handleSignIn = async () => {
    setAdminError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (code !== 'auth/popup-closed-by-user') {
        setAdminError('Sign-in failed. Please allow popups and try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setAdminReviews([]);
      setConfirmDeleteId(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleModerate = async (reviewId: string, nextStatus: ReviewStatus) => {
    setActionBusyId(reviewId);
    setAdminError(null);
    const path = `reviews/${reviewId}`;
    try {
      await updateDoc(doc(db, 'reviews', reviewId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      setAdminError('Could not update review status. Please confirm admin access.');
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch {
        // Logged by handleFirestoreError
      }
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDelete = async (reviewId: string) => {
    setActionBusyId(reviewId);
    setAdminError(null);
    const path = `reviews/${reviewId}`;
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      setConfirmDeleteId(null);
    } catch (error) {
      setAdminError('Could not delete review.');
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        // Logged by handleFirestoreError
      }
    } finally {
      setActionBusyId(null);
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

        {/* Admin Moderation Panel (accessible strictly via #admin URL hash + Google Admin Auth) */}
        {adminOpen && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-[#A292B8]/25 bg-[#171321] p-6 text-[#F5F2F8] shadow-[0_20px_50px_rgba(10,8,16,0.45)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#A292B8]/16 pb-4">
              <div>
                <h3 className="flex items-center gap-2 text-[17px] font-semibold">
                  <ShieldCheck className="h-4.5 w-4.5 text-[#C6BCD4]" aria-hidden="true" />
                  Review Moderation
                </h3>
                <p className="mt-1 text-[13px] text-[#E6E0EE]/72">
                  Approve or reject submitted reviews before they appear publicly.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {user && (
                  <>
                    <span className="text-[12px] text-[#C6BCD4]">{user.email}</span>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={authBusy}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#A292B8]/25 bg-[#29213D] px-3 py-1.5 text-[12px] font-medium text-[#F5F2F8] transition-colors hover:bg-[#44315F] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Sign Out
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleCloseAdmin}
                  aria-label="Close admin panel"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#A292B8]/25 bg-[#29213D]/60 text-[#E6E0EE]/80 transition-colors hover:bg-[#44315F] hover:text-[#F5F2F8] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {!user ? (
              <div className="py-8 text-center">
                <p className="text-[14px] text-[#E6E0EE]/80">
                  Sign in with the studio admin Google account to manage submitted reviews.
                </p>
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={authBusy}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#44315F] px-5 py-2.5 text-[14px] font-medium text-[#F5F2F8] transition-colors hover:bg-[#665080] disabled:opacity-60 cursor-pointer"
                >
                  {authBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                  )}
                  Sign in with Google
                </button>
                {adminError && (
                  <p className="mt-3 text-[13px] text-[#F2B8C2]">{adminError}</p>
                )}
              </div>
            ) : checkingAdmin ? (
              <div className="flex items-center justify-center gap-2 py-8 text-[14px] text-[#C6BCD4]">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Checking admin permissions...
              </div>
            ) : !isAdmin ? (
              <div className="py-8 text-center">
                <p className="text-[14px] text-[#F2B8C2]">
                  The signed-in account ({user.email}) does not have admin moderation access.
                </p>
                <p className="mt-1.5 text-[12.5px] text-[#E6E0EE]/70">
                  Please sign in with the authorized studio admin account.
                </p>
              </div>
            ) : (
              <div className="mt-5">
                {adminError && (
                  <p className="mb-4 rounded-lg border border-[#F2B8C2]/30 bg-[#3B1822]/60 px-4 py-2.5 text-[13px] text-[#F2B8C2]">
                    {adminError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 border-b border-[#A292B8]/14 pb-4">
                  {(['pending', 'approved', 'rejected'] as ReviewStatus[]).map((tab) => {
                    const active = adminTab === tab;
                    const label = tab.charAt(0).toUpperCase() + tab.slice(1);
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => {
                          setAdminTab(tab);
                          setConfirmDeleteId(null);
                        }}
                        className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#44315F] text-[#F5F2F8] border border-[#A292B8]/35'
                            : 'bg-[#29213D]/60 text-[#E6E0EE]/72 border border-transparent hover:bg-[#29213D] hover:text-[#F5F2F8]'
                        }`}
                      >
                        {label}
                        <span className="font-mono text-[11px] tabular-nums text-[#C6BCD4]">
                          {adminCounts[tab]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {filteredAdminReviews.length === 0 ? (
                  <p className="py-8 text-center text-[14px] text-[#E6E0EE]/70">
                    No {adminTab} reviews right now.
                  </p>
                ) : (
                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {filteredAdminReviews.map((review) => {
                      const busy = actionBusyId === review.id;
                      const isConfirming = confirmDeleteId === review.id;
                      return (
                        <div
                          key={review.id}
                          className="flex flex-col justify-between rounded-xl border border-[#A292B8]/18 bg-[#29213D]/70 p-4"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-[15px] font-semibold text-[#F5F2F8]">
                                  {review.name}
                                </p>
                                <p className="mt-0.5 text-[11.5px] text-[#E6E0EE]/62">
                                  {formatReviewDate(review.createdAt)}
                                </p>
                              </div>
                              <StarRow rating={review.rating} />
                            </div>
                            <p className="mt-3 text-[13.5px] leading-[1.6] text-[#E6E0EE]/88 whitespace-pre-wrap">
                              {review.feedback}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#A292B8]/14 pt-3">
                            {review.status !== 'approved' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleModerate(review.id, 'approved')}
                                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#44315F] px-3 py-1.5 text-[12px] font-medium text-[#F5F2F8] transition-colors hover:bg-[#665080] disabled:opacity-60 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Approve
                              </button>
                            )}

                            {review.status !== 'rejected' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleModerate(review.id, 'rejected')}
                                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#A292B8]/25 bg-transparent px-3 py-1.5 text-[12px] font-medium text-[#E6E0EE]/85 transition-colors hover:bg-[#171321] disabled:opacity-60 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                Reject
                              </button>
                            )}

                            {review.status !== 'pending' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleModerate(review.id, 'pending')}
                                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#A292B8]/20 bg-transparent px-3 py-1.5 text-[12px] font-medium text-[#C6BCD4] transition-colors hover:bg-[#171321] disabled:opacity-60 cursor-pointer"
                              >
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                Pending
                              </button>
                            )}

                            {isConfirming ? (
                              <div className="ml-auto flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDelete(review.id)}
                                  className="inline-flex min-h-[34px] items-center rounded-md bg-[#6B2638] px-2.5 py-1.5 text-[12px] font-medium text-[#FAF2F4] transition-colors hover:bg-[#823247] disabled:opacity-60 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="inline-flex min-h-[34px] items-center rounded-md border border-[#A292B8]/20 px-2.5 py-1.5 text-[12px] text-[#E6E0EE]/75 hover:text-[#F5F2F8] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setConfirmDeleteId(review.id)}
                                aria-label={`Delete review by ${review.name}`}
                                className="ml-auto inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1.5 text-[12px] text-[#E6E0EE]/62 transition-colors hover:bg-[#3B1822]/70 hover:text-[#F2B8C2] disabled:opacity-60 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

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
