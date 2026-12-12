# VOIDENCE — UI/UX Transformation & Architecture Redesign Plan

## 1. Phase 1 Audit Summary (Existing Causes of Poor UX)
1. **Immediate Admin Gate at `/`**: Opening the root URL drops visitors straight into `LoginPage` with zero public introduction, product context, or interactive explanation of cross-layer data erasure.
2. **No URL Routing**: `App.tsx` relied on local `useState` switching instead of true URL routes (`/`, `/platform`, `/how-it-works`, `/login`, `/dashboard`, `/inventory`, etc.).
3. **Typography & Layout Monotony**: Every page overused `text-xs font-mono` and identical stacked cards/tables, blurring hierarchy between prose (`Inter`), headings (`Space Grotesk`), and telemetry (`JetBrains Mono`).
4. **Disconnected Module APIs**: Modules 5, 6, 7, and 8 used inline `setTimeout` arrays instead of calling existing backend REST endpoints (`/retrieval`, `/resurrection`, `/evidence`, `/analytics`) with transparent offline fallback.
5. **Under-engineered Motion & Mobile UX**: Fixed desktop sidebar squeezed small screens (`375px`), dropdowns snapped without exit transitions, and `DigitalTrace` didn't honor `prefers-reduced-motion`.
6. **Honest Authentication Boundary**: `LoginPage` pre-filled hardcoded credentials and bypassed the backend `/api/v1/auth/login` endpoint.

---

## 2. Phase 2 Redesign Architecture

### 2.1 Route Structure
- `/` — Public Landing Page (10 art-directed sections A–J)
- `/platform` — Platform & Storage Layer Architecture Explorer
- `/how-it-works` — Formal 5-Step Methodology & Status Taxonomy
- `/login` — Auditor Authentication & Clearly Labeled Local Demo Access
- `/dashboard` — Protected Security Audit Overview
- `/inventory` — Synthetic Data Inventory (Module 1)
- `/deletion-requests` — Deletion Request Monitor (Module 2)
- `/residual-detection` — Cross-Layer Residual Prober (Module 3 & 4)
- `/retrieval-audit` — Retrieval Path Auditor (Module 5)
- `/resurrection` — Resurrection & Tombstone Simulator (Module 6)
- `/evidence` — SHA-256 Cryptographic Evidence Centre (Module 7)
- `/analytics` — Empirical Analytics & Reports (Module 8)
- `/settings` — Storage Adapters & Environment Configuration (Module 9)

### 2.2 Visual & Motion System
- **Base Monochromatic Palette**: `#08090B`, `#101216`, `#0C0E12`, `#14171C`, `#1B1F25`, `#292E35` with `#F5F6F7`, `#A3A9B2`, `#727985`, `#C8CDD4` text and restrained semantic colors (`#10B981`, `#F59E0B`, `#EF4444`).
- **Motion System (`MotionConfig reducedMotion="user"`)**:
  - Hover `150–200ms`, Button feedback `120–180ms`, Dropdown `180–250ms`, Modal `200–300ms`, Page transition `250–350ms`, Scroll reveal `350–550ms` (`once: true`).
  - Hero features a bespoke geometric V-Shield & cross-layer data verification visualization.

### 2.3 Verification & Authenticity Guardrails
- Preserves existing FastAPI backend, SQLite/PostgreSQL adapters, ChromaDB vector probing, and SHA-256 non-repudiation logic.
- Clearly badges whether data originates from `LIVE BACKEND` or `LOCAL TEST DATA` fallback.
- Never fabricates customer logos, commercial certifications, user counts, or fake login claims.
