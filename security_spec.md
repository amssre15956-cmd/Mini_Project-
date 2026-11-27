# Solar Saathi Firestore Security Specification

## 1. Data Invariants
1. A user profile at `/users/{userId}` can only be read, created, or updated by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. A saved calculation at `/users/{userId}/calculations/{calcId}` must belong to an existing user document `/users/{userId}` (Master Gate) and have `userId == request.auth.uid` and `id == calcId`.
3. A monthly bill entry at `/users/{userId}/monthlyBills/{billId}` must belong to an existing user document `/users/{userId}` and have `userId == request.auth.uid` and `id == billId`.
4. A quote request at `/users/{userId}/quoteRequests/{requestId}` must belong to `/users/{userId}`, start with `status == 'Submitted'`, and cannot mutate `createdAt` or `userId`.
5. All `createdAt` and `updatedAt` timestamps must equal `request.time`.
6. Document IDs (`userId`, `calcId`, `billId`, `requestId`, `vendorId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
7. All strings enforce `.size()` upper bounds matching `firebase-blueprint.json`.
8. `/vendors/{vendorId}` is read-only for clients (`allow write: if false`).

## 2. The Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get(/users/userA)` -> DENIED.
2. **Cross-user profile creation**: User B attempts `create(/users/userA, { uid: "userA", ... })` -> DENIED.
3. **Ghost field / Shadow write**: User A attempts `create(/users/userA, { ..., isAdmin: true })` -> DENIED by `hasOnly`.
4. **Unverified email write**: User A with `email_verified: false` attempts `create(/users/userA, ...)` -> DENIED.
5. **Timestamp forgery**: User A sends `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> DENIED.
6. **Immutable field mutation**: User A updates `uid` or `createdAt` on `/users/userA` -> DENIED.
7. **Orphaned calculation write**: User A writes `/users/userA/calculations/c1` before `/users/userA` exists -> DENIED by Master Gate `exists()`.
8. **ID Poisoning**: User A writes `/users/userA/calculations/bad id with spaces and 2000 chars...` -> DENIED by `isValidId()`.
9. **Value Poisoning**: User A writes `recommendedKw: -5` or `name: <500 chars>` -> DENIED by numeric range & string size checks.
10. **Blanket list query**: User B attempts `list(/users)` or `list(/users/userA/calculations)` -> DENIED.
11. **Terminal status tampering**: User A attempts to update `/users/userA/quoteRequests/q1` after `status` is `'Contacted'` or sets `status: 'Approved'` -> DENIED.
12. **Vendor tampering**: Any authenticated user attempts `create/update/delete` on `/vendors/v1` -> DENIED.
