# Security Specification - FinAI Tracker

## Data Invariants
1. A transaction MUST belong to the authenticated user (`userId` match).
2. `amount` must be a positive number (we handle signs via `type`).
3. `category` must be one of the predefined list.
4. `type` must be either "income" or "expense".
5. Users can only read and write their own data.
6. `createdAt` and `date` should be valid timestamps.

## The Dirty Dozen Payloads (Targeting /users/{userId}/transactions/{transactionId})

1. **Identity Spoofing**: Create transaction with `userId: "attacker_id"` in someone else's collection.
2. **Resource Poisoning**: Inject 1MB string into `description`.
3. **Negative Money**: Set `amount: -1000`.
4. **Invalid Category**: Set `category: "Hacker Stuff"`.
5. **Orphaned Write**: Create transaction with a `userId` that doesn't exist.
6. **Shadow Update**: Add `isVerified: true` to a transaction.
7. **Time Travel**: Set `date` to a date in 1970 manually.
8. **PII Leak**: Attempt to list all `/users` to find emails.
9. **Terminal State Bypass**: (N/A for this app yet, but we'll lock `createdAt`).
10. **Type Swapping**: Change `amount` from `number` to `string`.
11. **Bulk Delete**: Attempt `delete` on the entire collection without owning documents.
12. **Cross-Tenant Read**: User A tries to `get` User B's transaction.

## Predicted Rule Logic
- `match /users/{userId}`: `allow read, write: if request.auth.uid == userId`
- `match /users/{userId}/transactions/{transactionId}`: 
  - `allow read, list, write: if request.auth.uid == userId`
  - `isValidTransaction()` helper for schema validation.
