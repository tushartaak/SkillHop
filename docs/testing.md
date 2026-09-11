# SkillHop: Automated Testing & QA Matrix

SkillHop features automated unit tests, business logic integration tests, and anti-abuse validation.

## Automated Test Suites

Run test suite:
```bash
npm test --prefix backend
```

### Test Coverage Summary

1. **`CreditCalculationService` (Unit Tests)**:
   - Boundary tests for durations: 0m, 4m (0 credits), 5m (0 credits), 14m (0 credits), 15m (1 credit), 30m (2 credits), 45m (3 credits), 60m (4 credits).
   - Escrow requirement tests: 15m (1 cr), 30m (2 cr), 45m (3 cr), 60m (4 cr).
2. **Authentication & Ledger Grants**:
   - Registration creates User, CreditAccount, and automatic `SYSTEM_GRANT` ledger transaction of 5 credits.
   - Password hashing with bcrypt.
   - Duplicate email registration rejection.
3. **Anti-Abuse & Booking Safeguards**:
   - Self-booking rejection (`learnerId === teacherId`).
   - Insufficient credits rejection.
   - Atomic escrow locking (deducts available balance, increments escrow balance).
   - Slot collision rejection (prevents double-booking overlapping slots).
4. **Session Settlement & Idempotency**:
   - Verified active duration settlement.
   - Teacher reward transfer.
   - Idempotency verification: calling session end twice does not award credits twice.
   - Review validation: reviews can only be submitted for completed settled sessions; duplicate reviews rejected.
