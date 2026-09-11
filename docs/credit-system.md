# SkillHop: Closed-Loop Credit Economy & Escrow

SkillHop solves the classic economic "double coincidence of wants" problem without real-money transactions.

## The Credit Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Available: Registration (+5 SYSTEM_GRANT)
    Available --> Escrowed: Book Session (Credits locked)
    
    state "WebRTC Session Verification" as Verify {
        [*] --> HeartbeatTracking
        HeartbeatTracking --> DurationCalculation
    }
    
    Escrowed --> Verify
    
    Verify --> Settled: Verified Duration >= 15 min (Teacher receives reward)
    Verify --> Refunded: Verified Duration < 15 min (Learner refunded 100%)
    
    Settled --> Available: Teacher balance credited
    Refunded --> Available: Learner escrow returned
```

## Duration-Based Reward Formula

The reward calculation is centralized inside `CreditCalculationService`:

| Verified Active Duration | Teacher Credits Earned | Learner Escrow Treatment |
|---|---|---|
| **0 – 4 minutes** | **0 Credits** | 100% refunded to learner (Anti-abuse protection) |
| **5 – 14 minutes** | **0 Credits** | 100% refunded to learner |
| **15 – 29 minutes** | **1 Credit** | Excess escrow refunded if booked longer |
| **30 – 44 minutes** | **2 Credits** | Full settlement for 30m slot |
| **45 – 59 minutes** | **3 Credits** | Full settlement for 45m slot |
| **60+ minutes** | **4 Credits (+1 / 15m)** | Full settlement for 60m+ slot |

## Idempotent Settlement Architecture

To prevent race conditions or duplicate credit awards:
1. All settlement operations run inside an interactive database transaction (`prisma.$transaction`).
2. The settlement query checks `where: { id: sessionId, settlementStatus: 'PENDING' }`.
3. If called multiple times (e.g. rapid double-clicks, duplicate socket events), subsequent calls return the existing settled session without executing balance modifications.
