# Security Specification — CutCodeCreate.pk Reviews System

## Phase 0: Data Invariants
1. Every document in `/reviews/{reviewId}` must have a valid ID (`^[a-zA-Z0-9_\-]+$`, length 1–128).
2. Public visitors can create a review ONLY with `status == 'pending'`, integer `rating` in `[1, 5]`, trimmed/bounded `name` (`2..80` chars), bounded `feedback` (`10..1200` chars), and exact server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
3. No shadow/extra fields are allowed on `/reviews/{reviewId}` (`keys().hasAll(...) && keys().hasOnly(...)`).
4. Public `get` and `list` on `/reviews` are strictly enforced by Firestore rules to return ONLY documents with `status == 'approved'`.
5. Only a verified admin (`email_verified == true && email == 'hassanxfury@gmail.com'` OR existing `/admins/{request.auth.uid}` doc) can read/list `pending` or `rejected` reviews, transition `status` (`affectedKeys().hasOnly(['status', 'updatedAt'])`), or delete a review.
6. Immutable fields on `/reviews/{reviewId}` (`name`, `rating`, `feedback`, `createdAt`) cannot be altered on update, even by an admin.
7. `/admins/{adminId}` is read-only for the matching authenticated UID and denies all client writes.

## Phase 0: "Dirty Dozen" Adversarial Payloads
1. **Self-Approved Create**: `{ name: "Ali", rating: 5, feedback: "Great studio experience!", status: "approved", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` → DENIED (status must be `'pending'`).
2. **Ghost/Shadow Field Create**: `{ name: "Ali", rating: 5, feedback: "Great studio experience!", status: "pending", isAdmin: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` → DENIED (`keys().hasOnly`).
3. **Invalid Rating Float/Out-of-Range**: `{ name: "Ali", rating: 6, feedback: "Great studio experience!", status: "pending", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` → DENIED (`rating is int && rating >= 1 && rating <= 5`).
4. **Feedback Too Short**: `{ name: "Ali", rating: 4, feedback: "Good", status: "pending", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` → DENIED (`feedback.size() >= 10`).
5. **1MB Feedback Poisoning**: `{ name: "Ali", rating: 5, feedback: "<10000 chars>", status: "pending", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` → DENIED (`feedback.size() <= 1200`).
6. **Spoofed Client Timestamp**: `{ name: "Ali", rating: 5, feedback: "Awesome work done here!", status: "pending", createdAt: "2020-01-01", updatedAt: "2020-01-01" }` → DENIED (`== request.time`).
7. **Poisoned Document ID**: `reviewId = "bad id with spaces!@#" + "a".repeat(200)` → DENIED (`isValidId`).
8. **Unauthenticated List of Pending Reviews**: `query(collection(db, 'reviews'), where('status', '==', 'pending'))` → DENIED (`existing().status == 'approved' || isAdmin()`).
9. **Spoofed Admin Email (unverified)**: Auth token `{ email: "hassanxfury@gmail.com", email_verified: false }` trying to approve a review → DENIED (`email_verified == true`).
10. **Admin Mutating Immutable Feedback Text**: Admin update modifying `feedback` alongside `status` → DENIED (`affectedKeys().hasOnly(['status', 'updatedAt'])` and equality checks).
11. **Value Poisoning on Status Update**: Admin update `{ status: "featured", updatedAt: serverTimestamp() }` → DENIED (`status in ['pending', 'approved', 'rejected']`).
12. **Client Self-Granting Admin Role**: `setDoc(doc(db, 'admins', uid), { role: 'admin', createdAt: serverTimestamp() })` → DENIED (`allow write: if false`).
