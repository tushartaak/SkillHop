# SkillHop: Database Design & Schema

SkillHop uses **MongoDB 7.0+** with **Mongoose ODM** configured for full multi-document ACID transactions via replica set sessions.

## Entity-Relationship & Collection Diagram

```mermaid
erDiagram
    User ||--|| CreditAccount : "has"
    User ||--o{ UserSkill : "offers/wants"
    User ||--o{ Availability : "schedules"
    User ||--o{ Booking : "participates in"
    User ||--o{ CreditLedger : "owns transactions"
    User ||--o{ Review : "authors/receives"
    User ||--o{ Notification : "receives"
    
    SkillCategory ||--o{ Skill : "groups"
    Skill ||--o{ UserSkill : "links"
    Skill ||--o{ Booking : "teaches"
    
    Booking ||--o| Session : "executes"
    Booking ||--o{ CreditLedger : "references"
    Booking ||--o{ Review : "reviewed via"
    
    Session ||--o{ SessionParticipant : "tracks"
    Session ||--o{ SessionHeartbeat : "logs"
```

## MongoDB Collections & Schema Models

1. **`users`**: Email (unique index), passwordHash, fullName, bio, avatar, role (`LEARNER`, `MENTOR`, `ADMIN`), status (`ACTIVE`, `SUSPENDED`).
2. **`creditaccounts`**: `userId` (unique), `availableBalance` (min: 0), `escrowBalance` (min: 0), `totalEarned`, `totalSpent`.
3. **`creditledgers`**: Immutable append-only audit trail with `transactionRef` (unique index), `userId`, `bookingId`, `type`, `amount`, `balanceBefore`, `balanceAfter`, `metadata`.
4. **`skillcategories`**: `slug` (unique index), `name`, `description`, `icon`.
5. **`skills`**: `name` (unique index), `categoryId`, `description`, `tags`.
6. **`userskills`**: Compound unique index on `(userId, skillId, type)` to prevent duplicate listings; `experienceLevel`, `yearsOfExperience`.
7. **`availabilities`**: Compound unique index on `(userId, dayOfWeek, startTime)`; `endTime`, `slotDurationMinutes`, `isActive`.
8. **`bookings`**: `learnerId`, `teacherId`, `skillId`, `scheduledStartTime`, `scheduledEndTime`, `status` (`PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`), `requiredCredits`.
9. **`sessions`**: `bookingId` (unique), `teacherId`, `learnerId`, `status`, `verifiedDurationMinutes`, `teacherCreditsAwarded`, `learnerCreditsRefunded`.
10. **`sessionparticipants`**: `sessionId`, `userId`, `joinedAt`, `leftAt`.
11. **`sessionheartbeats`**: `sessionId`, `userId`, `timestamp` with TTL index for automatic cleanup.
12. **`reviews`**: Compound unique index on `(sessionId, learnerId)`; `teacherId`, `rating` (1 to 5), `comment`.
13. **`notifications`**: `userId`, `type`, `title`, `message`, `isRead`, `link`.

## ACID Multi-Document Transactions

All balance-affecting operations (escrow locking upon booking, session settlement, escrow refund upon cancellation, starter credit grants) run inside **Mongoose transaction sessions** (`session.startTransaction()`):
- **Atomicity**: Either all document writes across `creditaccounts`, `bookings`, `sessions`, and `creditledgers` succeed, or the entire operation rolls back.
- **Negative Balance Protection**: Pre-checks ensure `availableBalance - requiredCredits >= 0` before updating.
- **Idempotency**: Completed sessions cannot be settled twice; second attempts detect the `SETTLED` status and safely return without re-crediting.

## Immutable Ledger Properties

The `CreditLedger` collection is **append-only**:
- Documents are never updated or deleted.
- Every transaction captures `transactionRef`, signed `amount`, `balanceBefore`, and `balanceAfter`.
- Provides 100% auditability for viva and academic project defense.
