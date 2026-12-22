# Security Specification — Радуга Декор

## 1. Data Invariants
1. **Lead PII Isolation**: Phone numbers, names, and comments in `/leads/{leadId}` are strictly PII. Anonymous or non-admin visitors MUST NEVER be able to `get`, `list`, `update`, or `delete` any document in `/leads`.
2. **Valid Initial Status**: Every newly created lead MUST start with `status == 'new'` and `createdAt == request.time`. Clients cannot submit pre-completed leads or spoof timestamps.
3. **Strict Key & Size Discipline**: Every lead write must satisfy `hasAll(...) && hasOnly(...)` on create and `affectedKeys().hasOnly(['status', 'updatedAt'])` on admin status update. Every string has an explicit `.size()` bound.
4. **Immutable Fields**: `createdAt`, `mode`, `materialId`, `materialName`, `serviceScope`, `areaSqm`, `estimatedMin`, `estimatedMax`, `customerName`, `phone`, and `comment` cannot change after creation.
5. **Terminal State Protection**: Once a lead reaches `completed`, non-owner actors cannot reopen it (only verified bootstrapped admin `isAdmin()` can correct state if needed).
6. **Zero Self-Assigned Privileges**: `/admins/{userId}` is read-only for the authenticated user checking their own record; all client writes (`create`, `update`, `delete`) are permanently denied.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Anonymous `list` on `/leads` -> DENIED (PII leak guard).
2. Signed-in non-admin `get` on `/leads/{id}` -> DENIED (PII leak guard).
3. Lead `create` with spoofed `status: "completed"` -> DENIED (must be `"new"`).
4. Lead `create` with ghost shadow field `isVerified: true` -> DENIED (`hasOnly`).
5. Lead `create` with oversized `leadId` (200 chars) -> DENIED (`isValidId`).
6. Lead `create` with client-spoofed `createdAt` timestamp -> DENIED (`request.time`).
7. Lead `create` with `areaSqm: -50` or `areaSqm: 999999` -> DENIED (numeric bounds 1..5000).
8. Lead `create` with `estimatedMax < estimatedMin` -> DENIED (estimate integrity).
9. Lead `create` with 2KB `customerName` or invalid `phone: "abc"` -> DENIED (string bounds & regex).
10. Admin spoofing with unverified email `email_verified: false` -> DENIED (`email_verified == true`).
11. Signed-in non-admin writing `/admins/{uid}` to elevate self -> DENIED (all writes false).
12. Non-admin `update` or `delete` on `/leads/{id}` -> DENIED.
