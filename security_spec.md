# Security Specification — APLIKASI GURU CERDAS (SMAN 2 Pangkep)

## 1. Data Invariants
1. **Strict Tenant Isolation**: Every document under `/users/{userId}` (including `classes`, `students`, `attendanceDays`, `kkmRecords`, `learningProgress`, and `materials`) belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId` and `data.ownerId == userId`.
2. **PII Isolation**: User profile documents at `/users/{userId}` contain email and display name and are strictly accessible only to the owner (`request.auth.uid == userId`).
3. **Immutable Ownership & Keys**: `uid`, `ownerId`, `classKey`, `dateKey`, `babId`, and `createdAt` cannot be modified after document creation.
4. **Strict Timestamp Integrity**: `createdAt` and `updatedAt` must equal `request.time` from the Firestore server clock.
5. **Relational Integrity**: Child records under `/users/{userId}/classes/{classKey}/...` (`students`, `attendanceDays`, `kkmRecords`) require the parent class config `/users/{userId}/classes/{classKey}` to exist (or be created atomically in the same batch via `existsAfter`).
6. **Bounded Payloads & No Shadow Fields**: Every collection enforces `keys().hasAll(...)` and `keys().hasOnly(...)`, string `.size()` bounds, numeric range bounds, and bounded list sizes (`<= 80` for class attendance, `<= 30` for chapter topics).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Write**: Writing `/users/userA` with `request.auth == null`.
2. **Unverified Email Write**: Writing `/users/userA` with `request.auth.token.email_verified == false`.
3. **Cross-Tenant Read/Write (IDOR)**: User B reading or writing `/users/userA/classes/XA/students/s1`.
4. **Shadow Field Injection**: Creating `/users/userA/classes/XA/students/s1` with extra key `isAdmin: true`.
5. **OwnerId Spoofing**: Creating `/users/userA/materials/m1` with `ownerId: "userB"`.
6. **Fake Server Timestamp**: Creating `/users/userA/classes/XA/students/s1` with client-supplied past timestamp instead of `request.time`.
7. **Immutable Field Mutation**: Updating `createdAt` or `ownerId` on an existing `Student` document.
8. **Invalid ClassKey**: Writing to `/users/userA/classes/X_INVALID`.
9. **Path ID Poisoning**: Creating a document with ID exceeding 128 chars or containing invalid characters (`../bad`).
10. **Score Out of Bounds**: Setting `bab1: 150` on a `StudentKkm` document.
11. **Unbounded Array / List Bomb**: Writing `statuses` with 150 elements in `AttendanceDay`.
12. **Blanket List Query Bypass**: Attempting `list` on `/users` collection or another user's subcollection.
