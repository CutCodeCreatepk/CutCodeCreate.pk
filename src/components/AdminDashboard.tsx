import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Archive,
  ArrowLeft,
  Check,
  Clock,
  ExternalLink,
  FolderPlus,
  Globe,
  Inbox,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MessageCircle,
  Pencil,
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
  setDoc,
  updateDoc,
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
import { BRAND, FOUNDERS, SERVICE_OPTIONS, type ServiceCategory } from '../data/portfolioData';
import {
  DEFAULT_SITE_CONFIG,
  getAuthErrorMessage,
  sanitizeHttpUrl,
  type InquiryRecord,
  type InquiryStatus,
  type ProjectRecord,
  type ReviewRecord,
  type ReviewStatus,
  type SiteConfigData,
} from '../types/cms';

type AdminTab = 'inquiries' | 'reviews' | 'projects' | 'photos' | 'settings';

interface AdminDashboardProps {
  onExit: () => void;
}

function formatDate(timestamp: Timestamp | null): string {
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

function buildClientWhatsappUrl(rawPhone: string, clientName: string): string | null {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 7) return null;
  const normalized = digits.startsWith('03') && digits.length === 11
    ? `92${digits.slice(1)}`
    : digits;
  const greeting = `Hi ${clientName.split(' ')[0] || 'there'}, thanks for reaching out to CutCodeCreate.pk! Regarding your project inquiry: `;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(greeting)}`;
}

export default function AdminDashboard({ onExit }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Inquiries state
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [inquiryFilter, setInquiryFilter] = useState<InquiryStatus>('new');
  const [inquiryError, setInquiryError] = useState<string | null>(null);
  const [inquiryBusyId, setInquiryBusyId] = useState<string | null>(null);
  const [confirmDeleteInquiryId, setConfirmDeleteInquiryId] = useState<string | null>(null);

  // Reviews state
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [reviewFilter, setReviewFilter] = useState<ReviewStatus>('pending');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewBusyId, setReviewBusyId] = useState<string | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);

  // Projects state
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [projectError, setProjectError] = useState<string | null>(null);
  const [projectNotice, setProjectNotice] = useState<string | null>(null);
  const [projectSaving, setProjectSaving] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pCategory, setPCategory] = useState<ServiceCategory>(SERVICE_OPTIONS[0]);
  const [pClient, setPClient] = useState('');
  const [pYear, setPYear] = useState(String(new Date().getFullYear()));
  const [pSummary, setPSummary] = useState('');
  const [pLiveUrl, setPLiveUrl] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pDeliverables, setPDeliverables] = useState('');
  const [pPublished, setPPublished] = useState(true);

  // Site Config state
  const [siteForm, setSiteForm] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [siteSaving, setSiteSaving] = useState(false);
  const [siteError, setSiteError] = useState<string | null>(null);
  const [siteNotice, setSiteNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    let active = true;
    const verify = async () => {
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
    verify();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Live inquiries queue for admin
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setInquiries(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name ?? ''),
              email: String(data.email ?? ''),
              phone: String(data.phone ?? ''),
              company: String(data.company ?? ''),
              services: Array.isArray(data.services)
                ? data.services.map((item) => String(item))
                : [],
              budget: String(data.budget ?? ''),
              message: String(data.message ?? ''),
              status: (data.status as InquiryStatus) ?? 'new',
              createdAt: (data.createdAt as Timestamp | null) ?? null,
              updatedAt: (data.updatedAt as Timestamp | null) ?? null,
            };
          }),
        );
        setInquiryError(null);
      },
      (error) => {
        setInquiryError('Could not load inquiries.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'inquiries');
        } catch {
          // logged
        }
      },
    );
    return unsub;
  }, [authReady, isAdmin]);

  // Live reviews queue for admin
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setReviews(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name ?? ''),
              rating: Number(data.rating ?? 0),
              feedback: String(data.feedback ?? ''),
              status: (data.status as ReviewStatus) ?? 'pending',
              createdAt: (data.createdAt as Timestamp | null) ?? null,
              updatedAt: (data.updatedAt as Timestamp | null) ?? null,
            };
          }),
        );
        setReviewError(null);
      },
      (error) => {
        setReviewError('Could not load reviews.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'reviews');
        } catch {
          // logged
        }
      },
    );
    return unsub;
  }, [authReady, isAdmin]);

  // Live projects list for admin
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setProjects(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title ?? ''),
              category: (data.category as ServiceCategory) ?? SERVICE_OPTIONS[0],
              client: String(data.client ?? ''),
              year: String(data.year ?? ''),
              summary: String(data.summary ?? ''),
              liveUrl: String(data.liveUrl ?? ''),
              imageUrl: String(data.imageUrl ?? ''),
              deliverables: Array.isArray(data.deliverables)
                ? data.deliverables.map((item) => String(item))
                : [],
              published: Boolean(data.published),
              createdAt: (data.createdAt as Timestamp | null) ?? null,
              updatedAt: (data.updatedAt as Timestamp | null) ?? null,
            };
          }),
        );
        setProjectError(null);
      },
      (error) => {
        setProjectError('Could not load projects.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'projects');
        } catch {
          // logged
        }
      },
    );
    return unsub;
  }, [authReady, isAdmin]);

  // Load current site config for editing
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const unsub = onSnapshot(
      doc(db, 'site_config', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setSiteForm({
            tagline: String(data.tagline ?? DEFAULT_SITE_CONFIG.tagline),
            intro: String(data.intro ?? DEFAULT_SITE_CONFIG.intro),
            availability: String(data.availability ?? DEFAULT_SITE_CONFIG.availability),
            location: String(data.location ?? DEFAULT_SITE_CONFIG.location),
            email: String(data.email ?? DEFAULT_SITE_CONFIG.email),
            whatsappDisplay: String(data.whatsappDisplay ?? DEFAULT_SITE_CONFIG.whatsappDisplay),
            whatsappUrl: String(data.whatsappUrl ?? DEFAULT_SITE_CONFIG.whatsappUrl),
            instagramHandle: String(data.instagramHandle ?? DEFAULT_SITE_CONFIG.instagramHandle),
            instagramUrl: String(data.instagramUrl ?? DEFAULT_SITE_CONFIG.instagramUrl),
            statProjects: String(data.statProjects ?? DEFAULT_SITE_CONFIG.statProjects),
            statClients: String(data.statClients ?? DEFAULT_SITE_CONFIG.statClients),
            statResponse: String(data.statResponse ?? DEFAULT_SITE_CONFIG.statResponse),
            zaviyaarPhotoUrl: String(data.zaviyaarPhotoUrl ?? DEFAULT_SITE_CONFIG.zaviyaarPhotoUrl),
            hassanPhotoUrl: String(data.hassanPhotoUrl ?? DEFAULT_SITE_CONFIG.hassanPhotoUrl),
          });
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, 'site_config/main');
        } catch {
          // logged
        }
      },
    );
    return unsub;
  }, [authReady, isAdmin]);

  const inquiryCounts = useMemo(
    () =>
      inquiries.reduce(
        (acc, item) => {
          acc[item.status] = (acc[item.status] || 0) + 1;
          return acc;
        },
        { new: 0, replied: 0, archived: 0 } as Record<InquiryStatus, number>,
      ),
    [inquiries],
  );

  const visibleInquiries = useMemo(
    () => inquiries.filter((item) => item.status === inquiryFilter),
    [inquiries, inquiryFilter],
  );

  const reviewCounts = useMemo(
    () =>
      reviews.reduce(
        (acc, r) => {
          acc[r.status] = (acc[r.status] || 0) + 1;
          return acc;
        },
        { pending: 0, approved: 0, rejected: 0 } as Record<ReviewStatus, number>,
      ),
    [reviews],
  );

  const visibleReviews = useMemo(
    () => reviews.filter((r) => r.status === reviewFilter),
    [reviews, reviewFilter],
  );

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(getAuthErrorMessage(error));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setInquiries([]);
      setReviews([]);
      setProjects([]);
      setConfirmDeleteInquiryId(null);
      setConfirmDeleteReviewId(null);
      setConfirmDeleteProjectId(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    setInquiryBusyId(id);
    setInquiryError(null);
    try {
      await updateDoc(doc(db, 'inquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      setInquiryError('Could not update inquiry status.');
      try {
        handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
      } catch {
        // logged
      }
    } finally {
      setInquiryBusyId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setInquiryBusyId(id);
    setInquiryError(null);
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      setConfirmDeleteInquiryId(null);
    } catch (error) {
      setInquiryError('Could not delete inquiry.');
      try {
        handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
      } catch {
        // logged
      }
    } finally {
      setInquiryBusyId(null);
    }
  };

  const handleModerateReview = async (id: string, status: ReviewStatus) => {
    setReviewBusyId(id);
    setReviewError(null);
    try {
      await updateDoc(doc(db, 'reviews', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      setReviewError('Could not update review status.');
      try {
        handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
      } catch {
        // logged
      }
    } finally {
      setReviewBusyId(null);
    }
  };

  const handleDeleteReview = async (id: string) => {
    setReviewBusyId(id);
    setReviewError(null);
    try {
      await deleteDoc(doc(db, 'reviews', id));
      setConfirmDeleteReviewId(null);
    } catch (error) {
      setReviewError('Could not delete review.');
      try {
        handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
      } catch {
        // logged
      }
    } finally {
      setReviewBusyId(null);
    }
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setPTitle('');
    setPCategory(SERVICE_OPTIONS[0]);
    setPClient('');
    setPYear(String(new Date().getFullYear()));
    setPSummary('');
    setPLiveUrl('');
    setPImageUrl('');
    setPDeliverables('');
    setPPublished(true);
  };

  const handleEditProject = (project: ProjectRecord) => {
    setProjectNotice(null);
    setProjectError(null);
    setEditingProjectId(project.id);
    setPTitle(project.title);
    setPCategory(project.category);
    setPClient(project.client);
    setPYear(project.year);
    setPSummary(project.summary);
    setPLiveUrl(project.liveUrl);
    setPImageUrl(project.imageUrl);
    setPDeliverables(project.deliverables.join('\n'));
    setPPublished(project.published);
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setProjectError(null);
    setProjectNotice(null);

    const title = pTitle.trim();
    const client = pClient.trim();
    const year = pYear.trim();
    const summary = pSummary.trim();
    const liveUrl = pLiveUrl.trim();
    const imageUrl = pImageUrl.trim();

    if (title.length < 2 || title.length > 100) {
      setProjectError('Title must be between 2 and 100 characters.');
      return;
    }
    if (client.length < 2 || client.length > 80) {
      setProjectError('Client name must be between 2 and 80 characters.');
      return;
    }
    if (year.length < 2 || year.length > 12) {
      setProjectError('Year must be between 2 and 12 characters.');
      return;
    }
    if (summary.length < 10 || summary.length > 600) {
      setProjectError('Summary must be between 10 and 600 characters.');
      return;
    }
    if (liveUrl && !sanitizeHttpUrl(liveUrl)) {
      setProjectError('Live URL must start with https:// or http:// (or leave blank).');
      return;
    }
    if (imageUrl && !sanitizeHttpUrl(imageUrl)) {
      setProjectError('Image URL must start with https:// or http:// (or leave blank).');
      return;
    }

    const deliverables = pDeliverables
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 8);

    setProjectSaving(true);
    try {
      const payload = {
        title,
        category: pCategory,
        client,
        year,
        summary,
        liveUrl: liveUrl ? sanitizeHttpUrl(liveUrl) : '',
        imageUrl: imageUrl ? sanitizeHttpUrl(imageUrl) : '',
        deliverables,
        published: pPublished,
        updatedAt: serverTimestamp(),
      };

      if (editingProjectId) {
        await updateDoc(doc(db, 'projects', editingProjectId), payload);
        setProjectNotice('Project updated and synced live.');
      } else {
        await addDoc(collection(db, 'projects'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        setProjectNotice('New project added! Published projects appear automatically on your website.');
      }
      resetProjectForm();
    } catch (error) {
      setProjectError('Could not save project. Check field limits and admin permissions.');
      try {
        handleFirestoreError(
          error,
          editingProjectId ? OperationType.UPDATE : OperationType.CREATE,
          editingProjectId ? `projects/${editingProjectId}` : 'projects',
        );
      } catch {
        // logged
      }
    } finally {
      setProjectSaving(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setProjectError(null);
    try {
      await deleteDoc(doc(db, 'projects', id));
      setConfirmDeleteProjectId(null);
      if (editingProjectId === id) resetProjectForm();
      setProjectNotice('Project deleted.');
    } catch (error) {
      setProjectError('Could not delete project.');
      try {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      } catch {
        // logged
      }
    }
  };

  const handleSaveSiteConfig = async (e: FormEvent) => {
    e.preventDefault();
    setSiteError(null);
    setSiteNotice(null);

    const whatsappUrl = sanitizeHttpUrl(siteForm.whatsappUrl);
    const instagramUrl = sanitizeHttpUrl(siteForm.instagramUrl);
    const rawZaviyaarPhoto = siteForm.zaviyaarPhotoUrl.trim();
    const rawHassanPhoto = siteForm.hassanPhotoUrl.trim();
    const zaviyaarPhotoUrl = rawZaviyaarPhoto ? sanitizeHttpUrl(rawZaviyaarPhoto) : '';
    const hassanPhotoUrl = rawHassanPhoto ? sanitizeHttpUrl(rawHassanPhoto) : '';

    if (!whatsappUrl) {
      setSiteError('WhatsApp URL must start with https:// or http://.');
      return;
    }
    if (!instagramUrl) {
      setSiteError('Instagram URL must start with https:// or http://.');
      return;
    }
    if (rawZaviyaarPhoto && !zaviyaarPhotoUrl) {
      setSiteError("Zaviyaar's photo URL must start with https:// or http:// (or leave blank for default).");
      return;
    }
    if (rawHassanPhoto && !hassanPhotoUrl) {
      setSiteError("Hassan's photo URL must start with https:// or http:// (or leave blank for default).");
      return;
    }
    if (siteForm.intro.trim().length < 10) {
      setSiteError('Hero intro must be at least 10 characters.');
      return;
    }

    setSiteSaving(true);
    try {
      await setDoc(doc(db, 'site_config', 'main'), {
        tagline: siteForm.tagline.trim(),
        intro: siteForm.intro.trim(),
        availability: siteForm.availability.trim(),
        location: siteForm.location.trim(),
        email: siteForm.email.trim(),
        whatsappDisplay: siteForm.whatsappDisplay.trim(),
        whatsappUrl,
        instagramHandle: siteForm.instagramHandle.trim(),
        instagramUrl,
        statProjects: siteForm.statProjects.trim(),
        statClients: siteForm.statClients.trim(),
        statResponse: siteForm.statResponse.trim(),
        zaviyaarPhotoUrl,
        hassanPhotoUrl,
        updatedAt: serverTimestamp(),
      });
      setSiteNotice('Site content saved! Changes are live on the public website.');
    } catch (error) {
      setSiteError('Could not save site content. Check field values and try again.');
      try {
        handleFirestoreError(error, OperationType.WRITE, 'site_config/main');
      } catch {
        // logged
      }
    } finally {
      setSiteSaving(false);
    }
  };

  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  return (
    <div className="min-h-screen bg-[#110E19] text-[#F5F2F8]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#A292B8]/16 bg-[#171321]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#A292B8]/25 bg-[#29213D]">
              <ShieldCheck className="h-4.5 w-4.5 text-[#C6BCD4]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold text-[#F5F2F8]">
                {BRAND.name} Admin Studio
              </p>
              <p className="truncate text-[11px] text-[#C6BCD4]/72">
                Private site management dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#A292B8]/22 bg-[#29213D]/60 px-3 py-1.5 text-[12.5px] font-medium text-[#E6E0EE] transition-colors hover:bg-[#44315F] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#44315F] px-3.5 py-1.5 text-[13px] font-medium text-[#F5F2F8] transition-colors hover:bg-[#665080] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Public Site</span>
              <span className="sm:hidden">Site</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12">
        {!authReady ? (
          <div className="flex items-center justify-center gap-2 py-24 text-[14px] text-[#C6BCD4]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Checking session...
          </div>
        ) : !user ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-[#A292B8]/22 bg-gradient-to-br from-[#171321] via-[#221B33] to-[#29213D] p-8 text-center shadow-[0_24px_64px_rgba(0,0,0,0.45)] sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A292B8]/25 bg-[#44315F]/45">
              <ShieldCheck className="h-7 w-7 text-[#C6BCD4]" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-[24px] font-semibold tracking-[-0.02em] text-[#F5F2F8]">
              Admin Sign-In
            </h1>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#E6E0EE]/78">
              Sign in with the verified studio Google account ({ADMIN_EMAIL}) to manage reviews,
              add projects, and edit live website content.
            </p>

            <button
              type="button"
              onClick={handleSignIn}
              disabled={authBusy}
              className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#44315F] px-5 py-2.5 text-[14px] font-semibold text-[#F5F2F8] transition-colors hover:bg-[#665080] disabled:opacity-60 cursor-pointer"
            >
              {authBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="h-4 w-4" aria-hidden="true" />
              )}
              Sign in with Google
            </button>

            {authError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-[#F2B8C2]/30 bg-[#3B1822]/65 p-4 text-left text-[13px] leading-[1.55] text-[#F7CBD3]"
              >
                <p className="font-semibold text-[#FFE0E5]">Could not sign in</p>
                <p className="mt-1">{authError}</p>
              </div>
            )}

            <p className="mt-6 text-[11.5px] leading-[1.55] text-[#C6BCD4]/60">
              Current domain: <span className="font-mono text-[#C6BCD4]/85">{hostname}</span>
              <br />
              If sign-in is blocked, add this domain under Firebase Authentication &rarr; Settings
              &rarr; Authorized domains and allow browser popups.
            </p>
          </div>
        ) : checkingAdmin ? (
          <div className="flex items-center justify-center gap-2 py-24 text-[14px] text-[#C6BCD4]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Verifying admin access...
          </div>
        ) : !isAdmin ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-[#F2B8C2]/25 bg-[#171321] p-8 text-center">
            <h1 className="text-[20px] font-semibold text-[#FFE0E5]">Access Restricted</h1>
            <p className="mt-2.5 text-[14px] text-[#E6E0EE]/80">
              The account <span className="font-medium text-[#F5F2F8]">{user.email}</span> does not
              have admin access to this dashboard.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#44315F] px-5 py-2 text-[14px] font-medium text-[#F5F2F8] hover:bg-[#665080] cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </button>
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#A292B8]/25 px-5 py-2 text-[14px] font-medium text-[#E6E0EE] hover:bg-[#29213D] cursor-pointer"
              >
                Back to Site
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Dashboard Tabs & Summary */}
            <div className="flex flex-col justify-between gap-5 border-b border-[#A292B8]/16 pb-6 md:flex-row md:items-end">
              <div>
                <p className="text-[12px] font-medium text-[#C6BCD4]">Signed in as {user.email}</p>
                <h1 className="mt-1.5 text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold tracking-[-0.02em] text-[#F5F2F8]">
                  Manage CutCodeCreate.pk
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'inquiries', label: `Inquiries (${inquiryCounts.new} new)` },
                    { id: 'reviews', label: `Reviews (${reviewCounts.pending} pending)` },
                    { id: 'projects', label: `Projects (${projects.length})` },
                    { id: 'photos', label: 'Team Photos' },
                    { id: 'settings', label: 'Site Content' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[40px] rounded-lg px-4 py-2 text-[13.5px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border border-[#A292B8]/38 bg-[#44315F] text-[#F5F2F8]'
                          : 'border border-[#A292B8]/14 bg-[#171321] text-[#E6E0EE]/76 hover:bg-[#29213D] hover:text-[#F5F2F8]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TAB 0: CLIENT INQUIRIES */}
            {activeTab === 'inquiries' && (
              <div className="mt-8">
                {inquiryError && (
                  <p className="mb-4 rounded-lg border border-[#F2B8C2]/30 bg-[#3B1822]/60 px-4 py-2.5 text-[13px] text-[#F2B8C2]">
                    {inquiryError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {(['new', 'replied', 'archived'] as InquiryStatus[]).map((status) => {
                    const active = inquiryFilter === status;
                    const label = status.charAt(0).toUpperCase() + status.slice(1);
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => {
                          setInquiryFilter(status);
                          setConfirmDeleteInquiryId(null);
                        }}
                        className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border border-[#A292B8]/35 bg-[#29213D] text-[#F5F2F8]'
                            : 'bg-[#171321] text-[#E6E0EE]/68 hover:text-[#F5F2F8]'
                        }`}
                      >
                        {label}
                        <span className="font-mono text-[11px] tabular-nums text-[#C6BCD4]">
                          {inquiryCounts[status]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {visibleInquiries.length === 0 ? (
                  <div className="mt-6 flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#A292B8]/16 bg-[#171321] p-12 text-center text-[14px] text-[#E6E0EE]/70">
                    <Inbox className="h-6 w-6 text-[#C6BCD4]/55" aria-hidden="true" />
                    <p>No {inquiryFilter} inquiries right now.</p>
                  </div>
                ) : (
                  <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {visibleInquiries.map((inquiry) => {
                      const busy = inquiryBusyId === inquiry.id;
                      const confirming = confirmDeleteInquiryId === inquiry.id;
                      const waUrl = inquiry.phone
                        ? buildClientWhatsappUrl(inquiry.phone, inquiry.name)
                        : null;
                      const emailHref = `mailto:${inquiry.email}?subject=${encodeURIComponent(
                        `Re: Your Project Inquiry — ${BRAND.name}`,
                      )}`;

                      return (
                        <article
                          key={inquiry.id}
                          className="flex flex-col justify-between rounded-2xl border border-[#A292B8]/20 bg-gradient-to-br from-[#171321] to-[#29213D] p-5"
                        >
                          <div>
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[16px] font-semibold text-[#F5F2F8]">
                                  {inquiry.name}
                                </p>
                                <p className="mt-0.5 text-[12px] text-[#C6BCD4]/80 break-all">
                                  {inquiry.email}
                                  {inquiry.phone ? ` · ${inquiry.phone}` : ''}
                                </p>
                                {inquiry.company && (
                                  <p className="mt-0.5 text-[12px] text-[#E6E0EE]/62 break-all">
                                    {inquiry.company}
                                  </p>
                                )}
                              </div>
                              <div className="text-right shrink-0">
                                <span className="inline-block rounded-md border border-[#A292B8]/25 bg-[#171321] px-2.5 py-1 text-[11.5px] font-medium text-[#E6E0EE]">
                                  {inquiry.budget}
                                </span>
                                <p className="mt-1 text-[11px] text-[#E6E0EE]/55">
                                  {formatDate(inquiry.createdAt)}
                                </p>
                              </div>
                            </div>

                            {inquiry.services.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {inquiry.services.map((service) => (
                                  <span
                                    key={service}
                                    className="rounded-md bg-[#44315F]/55 px-2.5 py-0.5 text-[11.5px] font-medium text-[#ECE8F2]"
                                  >
                                    {service}
                                  </span>
                                ))}
                              </div>
                            )}

                            <p className="mt-3.5 rounded-xl border border-[#A292B8]/12 bg-[#110E19]/65 p-3.5 text-[13.5px] leading-[1.6] text-[#E6E0EE]/90 whitespace-pre-wrap">
                              {inquiry.message}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#A292B8]/14 pt-3.5">
                            <a
                              href={emailHref}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#44315F] px-3 py-1.5 text-[12px] font-medium text-[#F5F2F8] hover:bg-[#665080]"
                            >
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                              Email
                            </a>
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#A292B8]/30 bg-[#171321] px-3 py-1.5 text-[12px] font-medium text-[#ECE8F2] hover:bg-[#29213D]"
                              >
                                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                WhatsApp
                              </a>
                            )}

                            {inquiry.status !== 'replied' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleUpdateInquiryStatus(inquiry.id, 'replied')}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#A292B8]/25 px-3 py-1.5 text-[12px] font-medium text-[#E6E0EE] hover:bg-[#171321] disabled:opacity-60 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Replied
                              </button>
                            )}
                            {inquiry.status !== 'archived' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleUpdateInquiryStatus(inquiry.id, 'archived')}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#A292B8]/20 px-3 py-1.5 text-[12px] font-medium text-[#C6BCD4] hover:bg-[#171321] disabled:opacity-60 cursor-pointer"
                              >
                                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                                Archive
                              </button>
                            )}
                            {inquiry.status !== 'new' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleUpdateInquiryStatus(inquiry.id, 'new')}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#A292B8]/20 px-3 py-1.5 text-[12px] font-medium text-[#C6BCD4] hover:bg-[#171321] disabled:opacity-60 cursor-pointer"
                              >
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                Reopen
                              </button>
                            )}

                            {confirming ? (
                              <div className="ml-auto flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDeleteInquiry(inquiry.id)}
                                  className="min-h-[36px] rounded-md bg-[#6B2638] px-2.5 text-[12px] font-medium text-[#FAF2F4] hover:bg-[#823247] cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteInquiryId(null)}
                                  className="min-h-[36px] rounded-md border border-[#A292B8]/20 px-2.5 text-[12px] text-[#E6E0EE]/75 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setConfirmDeleteInquiryId(inquiry.id)}
                                className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 text-[12px] text-[#E6E0EE]/62 hover:bg-[#3B1822]/70 hover:text-[#F2B8C2] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 1: REVIEWS MODERATION */}
            {activeTab === 'reviews' && (
              <div className="mt-8">
                {reviewError && (
                  <p className="mb-4 rounded-lg border border-[#F2B8C2]/30 bg-[#3B1822]/60 px-4 py-2.5 text-[13px] text-[#F2B8C2]">
                    {reviewError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {(['pending', 'approved', 'rejected'] as ReviewStatus[]).map((status) => {
                    const active = reviewFilter === status;
                    const label = status.charAt(0).toUpperCase() + status.slice(1);
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => {
                          setReviewFilter(status);
                          setConfirmDeleteReviewId(null);
                        }}
                        className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border border-[#A292B8]/35 bg-[#29213D] text-[#F5F2F8]'
                            : 'bg-[#171321] text-[#E6E0EE]/68 hover:text-[#F5F2F8]'
                        }`}
                      >
                        {label}
                        <span className="font-mono text-[11px] tabular-nums text-[#C6BCD4]">
                          {reviewCounts[status]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {visibleReviews.length === 0 ? (
                  <div className="mt-6 rounded-2xl border border-[#A292B8]/16 bg-[#171321] p-12 text-center text-[14px] text-[#E6E0EE]/70">
                    No {reviewFilter} reviews right now.
                  </div>
                ) : (
                  <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                    {visibleReviews.map((review) => {
                      const busy = reviewBusyId === review.id;
                      const confirming = confirmDeleteReviewId === review.id;
                      return (
                        <article
                          key={review.id}
                          className="flex flex-col justify-between rounded-2xl border border-[#A292B8]/20 bg-gradient-to-br from-[#171321] to-[#29213D] p-5"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-[15px] font-semibold text-[#F5F2F8]">
                                  {review.name}
                                </p>
                                <p className="mt-0.5 text-[11.5px] text-[#E6E0EE]/60">
                                  {formatDate(review.createdAt)}
                                </p>
                              </div>
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`h-3.5 w-3.5 ${
                                      s <= review.rating
                                        ? 'fill-[#C6BCD4] text-[#C6BCD4]'
                                        : 'text-[#A292B8]/30'
                                    }`}
                                    aria-hidden="true"
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="mt-3 text-[14px] leading-[1.6] text-[#E6E0EE]/88 whitespace-pre-wrap">
                              {review.feedback}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#A292B8]/14 pt-3.5">
                            {review.status !== 'approved' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleModerateReview(review.id, 'approved')}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#44315F] px-3 py-1.5 text-[12px] font-medium text-[#F5F2F8] hover:bg-[#665080] disabled:opacity-60 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                Approve
                              </button>
                            )}
                            {review.status !== 'rejected' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleModerateReview(review.id, 'rejected')}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#A292B8]/25 px-3 py-1.5 text-[12px] font-medium text-[#E6E0EE] hover:bg-[#171321] disabled:opacity-60 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                                Reject
                              </button>
                            )}
                            {review.status !== 'pending' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleModerateReview(review.id, 'pending')}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#A292B8]/20 px-3 py-1.5 text-[12px] font-medium text-[#C6BCD4] hover:bg-[#171321] disabled:opacity-60 cursor-pointer"
                              >
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                Pending
                              </button>
                            )}

                            {confirming ? (
                              <div className="ml-auto flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleDeleteReview(review.id)}
                                  className="min-h-[36px] rounded-md bg-[#6B2638] px-2.5 text-[12px] font-medium text-[#FAF2F4] hover:bg-[#823247] cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteReviewId(null)}
                                  className="min-h-[36px] rounded-md border border-[#A292B8]/20 px-2.5 text-[12px] text-[#E6E0EE]/75 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setConfirmDeleteReviewId(review.id)}
                                className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 text-[12px] text-[#E6E0EE]/62 hover:bg-[#3B1822]/70 hover:text-[#F2B8C2] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PROJECTS MANAGER */}
            {activeTab === 'projects' && (
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveProject}
                  className="lg:col-span-5 rounded-2xl border border-[#A292B8]/22 bg-gradient-to-br from-[#171321] to-[#29213D] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-[18px] font-semibold">
                      <FolderPlus className="h-5 w-5 text-[#C6BCD4]" aria-hidden="true" />
                      {editingProjectId ? 'Edit Project' : 'Add New Project'}
                    </h2>
                    {editingProjectId && (
                      <button
                        type="button"
                        onClick={resetProjectForm}
                        className="text-[12px] text-[#C6BCD4] underline cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div>
                    <label htmlFor="p-title" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Project Title *
                    </label>
                    <input
                      id="p-title"
                      required
                      maxLength={100}
                      value={pTitle}
                      onChange={(e) => setPTitle(e.target.value)}
                      placeholder="e.g., Modern Cafe Website"
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="p-category" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                        Category *
                      </label>
                      <select
                        id="p-category"
                        value={pCategory}
                        onChange={(e) => setPCategory(e.target.value as ServiceCategory)}
                        className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19] px-3 text-[13.5px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                      >
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="p-year" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                        Year *
                      </label>
                      <input
                        id="p-year"
                        required
                        maxLength={12}
                        value={pYear}
                        onChange={(e) => setPYear(e.target.value)}
                        placeholder="2026"
                        className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="p-client" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Client / Brand Name *
                    </label>
                    <input
                      id="p-client"
                      required
                      maxLength={80}
                      value={pClient}
                      onChange={(e) => setPClient(e.target.value)}
                      placeholder="e.g., Roast & Co."
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="p-summary" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Short Summary *
                    </label>
                    <textarea
                      id="p-summary"
                      required
                      rows={3}
                      maxLength={600}
                      value={pSummary}
                      onChange={(e) => setPSummary(e.target.value)}
                      placeholder="What you built, scope, and outcome..."
                      className="mt-1.5 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 py-2 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="p-live-url" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Live Project URL (optional)
                    </label>
                    <input
                      id="p-live-url"
                      type="url"
                      maxLength={300}
                      value={pLiveUrl}
                      onChange={(e) => setPLiveUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[13.5px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="p-image-url" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Preview Image URL (optional)
                    </label>
                    <input
                      id="p-image-url"
                      type="url"
                      maxLength={400}
                      value={pImageUrl}
                      onChange={(e) => setPImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[13.5px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="p-deliverables" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Deliverables (one per line, up to 8)
                    </label>
                    <textarea
                      id="p-deliverables"
                      rows={3}
                      value={pDeliverables}
                      onChange={(e) => setPDeliverables(e.target.value)}
                      placeholder={'Responsive UI\nCustom Branding\nMobile Optimization'}
                      className="mt-1.5 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 py-2 text-[13.5px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-[13.5px] text-[#ECE8F2] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pPublished}
                      onChange={(e) => setPPublished(e.target.checked)}
                      className="h-4 w-4 accent-[#665080]"
                    />
                    Publish live on public website
                  </label>

                  {projectError && (
                    <p className="rounded-lg border border-[#F2B8C2]/30 bg-[#3B1822]/60 px-3 py-2 text-[12.5px] text-[#F2B8C2]">
                      {projectError}
                    </p>
                  )}
                  {projectNotice && (
                    <p className="rounded-lg border border-[#A292B8]/30 bg-[#29213D] px-3 py-2 text-[12.5px] text-[#ECE8F2]">
                      {projectNotice}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={projectSaving}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#44315F] px-5 py-2.5 text-[14px] font-semibold text-[#F5F2F8] hover:bg-[#665080] disabled:opacity-60 cursor-pointer"
                  >
                    {projectSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : null}
                    {editingProjectId ? 'Update Project' : 'Add Project'}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-4">
                  {projects.length === 0 ? (
                    <div className="rounded-2xl border border-[#A292B8]/16 bg-[#171321] p-12 text-center text-[14px] text-[#E6E0EE]/72">
                      No custom projects added yet. Add your first project on the left—once
                      published, it will appear live in your Selected Projects section.
                    </div>
                  ) : (
                    projects.map((project) => {
                      const confirming = confirmDeleteProjectId === project.id;
                      return (
                        <article
                          key={project.id}
                          className="flex flex-col justify-between gap-4 rounded-2xl border border-[#A292B8]/20 bg-[#171321] p-5 sm:flex-row sm:items-start"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                              <span
                                className={`rounded px-2 py-0.5 font-medium ${
                                  project.published
                                    ? 'bg-[#44315F] text-[#F5F2F8]'
                                    : 'bg-[#29213D]/70 text-[#C6BCD4]'
                                }`}
                              >
                                {project.published ? 'Published' : 'Draft'}
                              </span>
                              <span className="text-[#C6BCD4]">{project.category}</span>
                              <span className="text-[#E6E0EE]/55">&middot; {project.year}</span>
                            </div>
                            <h3 className="mt-2 text-[17px] font-semibold text-[#F5F2F8]">
                              {project.title}
                            </h3>
                            <p className="text-[12.5px] text-[#C6BCD4]/80">{project.client}</p>
                            <p className="mt-2 text-[13.5px] leading-[1.55] text-[#E6E0EE]/80">
                              {project.summary}
                            </p>
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-flex items-center gap-1 text-[12.5px] text-[#C6BCD4] hover:text-[#F5F2F8]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                View live link
                              </a>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                            <button
                              type="button"
                              onClick={() => handleEditProject(project)}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#A292B8]/25 px-3 text-[12px] font-medium text-[#E6E0EE] hover:bg-[#29213D] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </button>

                            {confirming ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProject(project.id)}
                                  className="min-h-[36px] rounded-md bg-[#6B2638] px-2.5 text-[12px] font-medium text-[#FAF2F4] hover:bg-[#823247] cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProjectId(null)}
                                  className="min-h-[36px] rounded-md border border-[#A292B8]/20 px-2.5 text-[12px] text-[#E6E0EE]/75 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProjectId(project.id)}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 text-[12px] text-[#E6E0EE]/62 hover:bg-[#3B1822]/70 hover:text-[#F2B8C2] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: SITE CONTENT & SETTINGS */}
            {activeTab === 'settings' && (
              <form
                onSubmit={handleSaveSiteConfig}
                className="mt-8 max-w-3xl rounded-2xl border border-[#A292B8]/22 bg-gradient-to-br from-[#171321] to-[#29213D] p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="flex items-center gap-2 text-[19px] font-semibold">
                      <Globe className="h-5 w-5 text-[#C6BCD4]" aria-hidden="true" />
                      Live Website Content
                    </h2>
                    <p className="mt-1 text-[13px] text-[#E6E0EE]/72">
                      Update your hero intro, contact details, and stats instantly without editing
                      code.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="s-tagline" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Tagline
                    </label>
                    <input
                      id="s-tagline"
                      required
                      maxLength={120}
                      value={siteForm.tagline}
                      onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="s-location" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Location
                    </label>
                    <input
                      id="s-location"
                      required
                      maxLength={100}
                      value={siteForm.location}
                      onChange={(e) => setSiteForm({ ...siteForm, location: e.target.value })}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="s-intro" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                    Hero Intro Paragraph
                  </label>
                  <textarea
                    id="s-intro"
                    required
                    rows={3}
                    maxLength={400}
                    value={siteForm.intro}
                    onChange={(e) => setSiteForm({ ...siteForm, intro: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 py-2 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="s-avail" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                    Availability Line
                  </label>
                  <input
                    id="s-avail"
                    required
                    maxLength={140}
                    value={siteForm.availability}
                    onChange={(e) => setSiteForm({ ...siteForm, availability: e.target.value })}
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="s-email" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Contact Email
                    </label>
                    <input
                      id="s-email"
                      type="email"
                      required
                      maxLength={120}
                      value={siteForm.email}
                      onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="s-wa-disp" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      WhatsApp Display Number
                    </label>
                    <input
                      id="s-wa-disp"
                      required
                      maxLength={40}
                      value={siteForm.whatsappDisplay}
                      onChange={(e) => setSiteForm({ ...siteForm, whatsappDisplay: e.target.value })}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="s-wa-url" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      WhatsApp URL
                    </label>
                    <input
                      id="s-wa-url"
                      type="url"
                      required
                      maxLength={200}
                      value={siteForm.whatsappUrl}
                      onChange={(e) => setSiteForm({ ...siteForm, whatsappUrl: e.target.value })}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[13.5px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="s-ig-handle" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                      Instagram Handle
                    </label>
                    <input
                      id="s-ig-handle"
                      required
                      maxLength={60}
                      value={siteForm.instagramHandle}
                      onChange={(e) => setSiteForm({ ...siteForm, instagramHandle: e.target.value })}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="s-ig-url" className="block text-[12.5px] font-medium text-[#ECE8F2]">
                    Instagram URL
                  </label>
                  <input
                    id="s-ig-url"
                    type="url"
                    required
                    maxLength={200}
                    value={siteForm.instagramUrl}
                    onChange={(e) => setSiteForm({ ...siteForm, instagramUrl: e.target.value })}
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[13.5px] text-[#F5F2F8] focus:border-[#A292B8]/65 focus:outline-none"
                  />
                </div>

                <div className="border-t border-[#A292B8]/16 pt-4">
                  <p className="text-[13px] font-medium text-[#ECE8F2]">Hero Stats Strip</p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="st-proj" className="block text-[11.5px] text-[#C6BCD4]">
                        Projects Completed
                      </label>
                      <input
                        id="st-proj"
                        required
                        maxLength={20}
                        value={siteForm.statProjects}
                        onChange={(e) => setSiteForm({ ...siteForm, statProjects: e.target.value })}
                        className="mt-1 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8]"
                      />
                    </div>
                    <div>
                      <label htmlFor="st-clients" className="block text-[11.5px] text-[#C6BCD4]">
                        Happy Clients
                      </label>
                      <input
                        id="st-clients"
                        required
                        maxLength={20}
                        value={siteForm.statClients}
                        onChange={(e) => setSiteForm({ ...siteForm, statClients: e.target.value })}
                        className="mt-1 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8]"
                      />
                    </div>
                    <div>
                      <label htmlFor="st-resp" className="block text-[11.5px] text-[#C6BCD4]">
                        Avg. Response Time
                      </label>
                      <input
                        id="st-resp"
                        required
                        maxLength={20}
                        value={siteForm.statResponse}
                        onChange={(e) => setSiteForm({ ...siteForm, statResponse: e.target.value })}
                        className="mt-1 h-10 w-full rounded-lg border border-[#A292B8]/22 bg-[#110E19]/80 px-3 text-[14px] text-[#F5F2F8]"
                      />
                    </div>
                  </div>
                </div>

                {siteError && (
                  <p className="rounded-lg border border-[#F2B8C2]/30 bg-[#3B1822]/60 px-3.5 py-2.5 text-[13px] text-[#F2B8C2]">
                    {siteError}
                  </p>
                )}
                {siteNotice && (
                  <p className="rounded-lg border border-[#A292B8]/30 bg-[#29213D] px-3.5 py-2.5 text-[13px] text-[#ECE8F2]">
                    {siteNotice}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={siteSaving}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#44315F] px-6 py-2.5 text-[14px] font-semibold text-[#F5F2F8] hover:bg-[#665080] disabled:opacity-60 cursor-pointer"
                  >
                    {siteSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => setSiteForm(DEFAULT_SITE_CONFIG)}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-[#A292B8]/22 px-4 py-2 text-[13px] text-[#C6BCD4] hover:bg-[#29213D] cursor-pointer"
                  >
                    Reset Fields to Default
                  </button>
                </div>
              </form>
            )}

            {/* TAB 4: TEAM PHOTOS (DEDICATED) */}
            {activeTab === 'photos' && (
              <form
                onSubmit={handleSaveSiteConfig}
                className="mt-8 max-w-4xl rounded-2xl border border-[#A292B8]/22 bg-gradient-to-br from-[#171321] to-[#29213D] p-6 sm:p-8 space-y-6"
              >
                <div>
                  <h2 className="text-[20px] font-semibold text-[#F5F2F8]">
                    Team Portraits (Zaviyaar &amp; Hassan)
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#E6E0EE]/75">
                    Public visitors cannot change these photos anymore. Paste a direct image URL
                    (<span className="font-mono text-[#C6BCD4]">https://...</span>) and click{' '}
                    <strong className="font-semibold text-[#F5F2F8]">Save Team Photos</strong> to
                    update both the Hero and About sections live for everyone.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {FOUNDERS.map((founder) => {
                    const isZaviyaar = founder.id === 'zaviyaar';
                    const fieldVal = isZaviyaar
                      ? siteForm.zaviyaarPhotoUrl
                      : siteForm.hassanPhotoUrl;
                    const previewUrl = sanitizeHttpUrl(fieldVal) || founder.image;
                    const fieldId = `tab-photo-${founder.id}`;

                    return (
                      <div
                        key={founder.id}
                        className="flex flex-col rounded-2xl border border-[#A292B8]/20 bg-[#110E19]/80 p-5"
                      >
                        <div className="aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#A292B8]/18 bg-[#171321]">
                          <img
                            src={previewUrl}
                            alt={founder.name}
                            className="h-full w-full object-cover object-top"
                          />
                        </div>

                        <div className="mt-4">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[16px] font-semibold text-[#F5F2F8]">
                              {founder.name}
                            </p>
                            <span className="rounded-md bg-[#29213D] px-2 py-0.5 text-[11px] font-medium text-[#C6BCD4]">
                              {fieldVal.trim() ? 'Custom URL' : 'Default'}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12.5px] text-[#C6BCD4]/75">{founder.role}</p>
                        </div>

                        <label
                          htmlFor={fieldId}
                          className="mt-4 block text-[12.5px] font-medium text-[#ECE8F2]"
                        >
                          New Photo URL (https://...)
                        </label>
                        <input
                          id={fieldId}
                          type="url"
                          maxLength={400}
                          placeholder="https://... (leave blank for default)"
                          value={fieldVal}
                          onChange={(e) =>
                            setSiteForm(
                              isZaviyaar
                                ? { ...siteForm, zaviyaarPhotoUrl: e.target.value }
                                : { ...siteForm, hassanPhotoUrl: e.target.value },
                            )
                          }
                          className="mt-1.5 h-11 w-full rounded-lg border border-[#A292B8]/25 bg-[#171321] px-3.5 text-[13.5px] text-[#F5F2F8] placeholder:text-[#A292B8]/45 focus:border-[#A292B8]/70 focus:outline-none"
                        />

                        {fieldVal.trim() && (
                          <button
                            type="button"
                            onClick={() =>
                              setSiteForm(
                                isZaviyaar
                                  ? { ...siteForm, zaviyaarPhotoUrl: '' }
                                  : { ...siteForm, hassanPhotoUrl: '' },
                              )
                            }
                            className="mt-2.5 self-start text-[12px] font-medium text-[#C6BCD4] underline underline-offset-2 hover:text-[#F5F2F8] cursor-pointer"
                          >
                            Reset to Default Portrait
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {siteError && (
                  <p className="rounded-lg border border-[#F2B8C2]/30 bg-[#3B1822]/60 px-3.5 py-2.5 text-[13px] text-[#F2B8C2]">
                    {siteError}
                  </p>
                )}
                {siteNotice && (
                  <p className="rounded-lg border border-[#A292B8]/30 bg-[#29213D] px-3.5 py-2.5 text-[13px] text-[#ECE8F2]">
                    {siteNotice}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={siteSaving}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#44315F] px-6 py-2.5 text-[14px] font-semibold text-[#F5F2F8] hover:bg-[#665080] disabled:opacity-60 cursor-pointer"
                  >
                    {siteSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    Save Team Photos
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
