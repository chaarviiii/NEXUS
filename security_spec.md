# Security Specification

## Data Invariants
- Users can only read and write their own profile and medicines.
- Medicine logs must be within reasonable ranges.
- IDs must be valid alphanumeric strings.

## The Dirty Dozen Payloads (Targeting Rejection)

1. **Identity Spoofing**: Attempt to create a user profile with a UID that doesn't match the authenticated user.
2. **Unauthorized Read**: Attempt to read another user's medicine subcollection.
3. **Ghost Field Injection**: Attempt to add `isAdmin: true` to a user profile update.
4. **Invalid Type**: Attempt to set `frequency` to a number instead of a string.
5. **ID Poisoning**: Attempt to use the document ID `../../../illegal_path`.
6. **Immutable Field Change**: Attempt to change `uid` or `createdAt` on update.
7. **Size Violation**: Sending a 1MB string for medicine `name`.
8. **Broken Reference**: Creating medicine logs without a valid medicine parent.
9. **Role Escalation**: Setting `profile` to an undefined enum value.
10. **State Skipping**: Forging `updatedAt` with a future client timestamp (instead of server timestamp).
11. **PII Leak**: Non-admin user trying to list all users in the root collection.
12. **Mass Update**: Attempting to update multiple fields not allowed for standard users in a single operation.

## Test Runner (Logic)
- `tests/firestore.rules.test.ts` will verify these rejections.
