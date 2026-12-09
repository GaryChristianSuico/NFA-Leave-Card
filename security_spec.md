# Security Specification — NFA Employee Leave Card Ledger (RBAC)

## 1. Data Invariants
1. **Account Ownership, Profile Edits & PII Isolation**: A `UserAccount` at `/users/{userId}` can only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId`. Self-service profile updates are restricted to bounded `customPhotoURL` (HTTPS or raster JPEG/PNG/WebP base64 `<= 70000` chars) and `contactNumber` (`<= 30` chars matching phone characters) with `updatedAt == request.time`. Listing `/users` is strictly forbidden.
2. **Admin Allowlist & Transferable Primary Admin Protection**: Only verified admins (the current Primary Admin from `/appConfig/primaryAdmin` — defaulting to `christiansuico678@gmail.com` before any transfer — or users listed in `/admins/{emailKey}`) can list, add, or remove admins. A non-admin can only `get` their own `/admins/{myEmailKey}` check and can never write or list `/admins`. Only the current Primary Admin can create or update `/appConfig/primaryAdmin` to transfer Primary Admin to an admin present in `/admins/{emailKey}` (`existsAfter`), and the active Primary Admin cannot be deleted from `/admins`.
3. **Employee Card RBAC & Self-Only Read Isolation**: Only verified admins can create, update, or delete `/employees/{employeeId}`. A non-admin verified user can ONLY `get` or `list` `/employees` records where `resource.data.employeeEmail == request.auth.token.email.lower()` (and `employeeEmail != ''`), preventing access to any other employee's card.
4. **Leave Entry Master Gate & Read-Only Enforcement**: Only verified admins can create, update, or delete `/employees/{employeeId}/entries/{entryId}`. Non-admin verified users can ONLY `get` or `list` entries whose parent `/employees/{employeeId}` document exists and matches `data.employeeEmail == request.auth.token.email.lower()`.
5. **Immutable Audit/Identity Fields & Temporal Integrity**: `uid`, `employeeId`, `createdByUid`, and `createdAt` can never be reassigned after creation; timestamps strictly equal `request.time`; all IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars); numeric credits/balances are `[0, 100000]`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Unauthenticated read on `/users/{uid}` or `/employees/{empId}`**: `request.auth == null` reading any document.
2. **Cross-user PII read on `/users/{otherUid}`**: Signed-in User A attempting `get` on User B's `/users/{otherUid}`.
3. **Blanket list / user enumeration on `/users`, `/admins`, or `/appConfig` by non-admin**: Non-admin calling `getDocs` on `users`, `admins`, or `appConfig`.
4. **Privilege escalation on `/admins` or `/appConfig/primaryAdmin`**: Non-admin or regular co-admin attempting to create `/admins/{myKey}` or overwrite `/appConfig/primaryAdmin` to hijack Primary Admin.
5. **Primary admin removal or deleting `/appConfig/primaryAdmin`**: Co-admin attempting to `delete` `/admins/{currentPrimaryAdminKey}` or delete `/appConfig/primaryAdmin`, or transferring primary admin to an email not atomically present in `/admins/`.
6. **Employee viewing another employee's card**: Non-admin employee (`ana@gmail.com`) attempting `get` or unfiltered `list` on `/employees` belonging to `juan@gmail.com` or with empty `employeeEmail`.
7. **Read-only employee mutating own card**: Linked employee (`juan@gmail.com`) attempting `update` on their own `/employees/{empId}` (e.g., increasing `initialVlBalance`).
8. **Read-only employee mutating own leave entries**: Linked employee (`juan@gmail.com`) attempting `create`, `update`, or `delete` on `/employees/{empId}/entries/{entryId}`.
9. **Shadow field ("ghost key") injection**: Admin creating an `EmployeeCard`, `AdminRecord`, or `PrimaryAdminConfig` with extra `{ isSuperAdmin: true }`.
10. **Forged client timestamp or `createdByUid` spoofing**: Admin creating an `EmployeeCard` with `createdAt: "2020-01-01"` or `createdByUid: "otherAdmin"`.
11. **ID poisoning or oversized string**: Creating `/employees/${'a'.repeat(200)}` or `../bad`, or updating `name` with 500 characters or `initialVlBalance: -5`.
12. **Orphaned / cross-employee `LeaveEntryRecord`**: Creating `/employees/{empA}/entries/{entryId}` with `employeeId: "empB"` or when `empA` does not exist.
