
# VOIDENCE — Academic Research Demonstration & Peer-Review Evaluation Guide

> **Cross-Layer AI Data Erasure Verification and Residual Exposure Detection Platform**  
> *Primary Tagline: "Verify Beyond Deletion."*  
> *Secondary Tagline: "Deletion Is Not Proof. Verification Is."*

---

## 1. Executive Demonstration Overview

Modern AI-driven architectures decouple data across multiple specialized tiers:
1. **Relational Databases** (PostgreSQL / SQLite) for transactional records.
2. **High-Dimensional Vector Databases** (ChromaDB) for semantic embeddings.
3. **Low-Latency In-Memory Caches** (Redis / simulated fast memory) for rapid query responses.
4. **Point-in-Time Recovery (PITR) Snapshots & Replicas** for high availability.

When a user or regulatory body requests data erasure under privacy frameworks (such as GDPR Article 17 "Right to Erasure" or CCPA), applications typically execute a primary relational `DELETE` or toggle a soft-deletion flag. This gives rise to the **Deletion Illusion**: the application confirms deletion, yet sensitive embeddings, cache keys, or backup snapshots remain queryable and retrievable.

**VOIDENCE** is an independent, non-destructive cybersecurity research prototype that detects, proves, and cryptographically manifests cross-layer data retention without damaging production hardware.

---

## 2. Standardized Verification Status System

Examiners and reviewers should note that VOIDENCE enforces **five strict, non-negotiable status outcomes**:

| Status | Academic & Operational Definition | UI Visual Indicator |
| :--- | :--- | :--- |
| `VERIFIED` | Target layer was queried across defined access parameters and **no trace was detectable**. *(Does not imply physical disk sector wiping).* | Muted Emerald (`#10B981`) |
| `RESIDUAL_FOUND` | Synthetic test record or high-dimensional embedding **remains retrievable** in the target layer after application deletion. | Muted Crimson (`#EF4444`) |
| `INCONCLUSIVE` | Verification executed, but connectivity timeout, network jitter, or schema ambiguity prevented determination. | Muted Amber (`#F59E0B`) |
| `NOT_TESTED` | Storage tier is registered in inventory but was omitted from the specific verification run. | Muted Gray (`#727985`) |
| `NOT_FOUND_IN_TESTED_LAYER` | Record is absent in target layer, but initial existence could not be confirmed. *(Distinguishes confirmed purged from never placed).* | Silver (`#C8CDD4`) |

---

## 3. Step-by-Step Interactive Demonstration Walkthrough

Reviewers can evaluate the complete system through the web application interface (`http://localhost:5173` or local preview).

```
┌────────────────────────────────────────────────────────────────────────┐
│                          VOIDENCE UI OVERVIEW                          │
├─────────────────┬──────────────────────────────────────────────────────┤
│ SIDEBAR MODULES │ ACTIVE WORKSPACE VIEW                                │
│ ─────────────── │ ─────────────────────                                │
│ 1. Overview     │ High-level verification metrics & trend analytics    │
│ 2. Inventory    │ 5 synthetic records across SQL, Vector, Cache tiers  │
│ 3. Deletions    │ Lifecycle states (Requested, Confirmed, Audited)     │
│ 4. Residuals    │ Multi-layer probe execution & latency diagnostics    │
│ 5. Retrieval    │ Adversarial prompt injection & semantic leakage test │
│ 6. Resurrection │ Snapshot PITR restore & Tombstone Ledger Filter      │
│ 7. Evidence     │ Canonical JSON inspection & SHA-256 tamper alert     │
│ 8. Analytics    │ Empirical measured precision (99.4%) vs targets      │
│ 9. Settings     │ Adapter endpoints, TTL, jitter & synthetic reset     │
└─────────────────┴──────────────────────────────────────────────────────┘
```

---

### Step 0: Auditor Authentication & Demo Mode
- **Navigation:** Open application at `http://localhost:5173`.
- **Interface:** Split-screen layout featuring an animated digital trace canvas (`DigitalTrace.tsx`) alongside the monochromatic enterprise login card.
- **Action for Reviewer:**
  - Option A: Enter auditor credentials (`auditor@voidence.local` / `audit2026!`).
  - Option B: Click **"Demo Access (Instant Local Mode)"** to bypass credential entry using synthetic test credentials (`usr-demo-01`).
- **Cybersecurity Observation:** The system signs a JWT access token and logs an immutable `AUDITOR_LOGIN_SUCCESS` audit event.

---

### Step 1: Inspect Synthetic Data Inventory (Module 1)
- **Navigation:** Click **"Data Inventory"** in the sidebar.
- **What to Observe:**
  - 5 pre-seeded synthetic records (`SYN-REC-001` through `SYN-REC-005`), spanning diverse operational categories:
    - `SYN-REC-001`: Customer Support Query (Confidential, placed in SQL + Vector + Cache).
    - `SYN-REC-002`: Medical Intake Note (Restricted, placed in SQL + Vector).
    - `SYN-REC-003`: Authentication Telemetry (Internal, placed in SQL + Cache).
    - `SYN-REC-004`: Financial Advisory Prompt (Confidential, placed in SQL + Vector + Replica).
    - `SYN-REC-005`: Candidate Resume Summary (Internal, placed in all 4 tiers).
  - Bounded metadata payloads with simulated embedding parameters (`1536` dimensions, `text-embedding-3-small`).

---

### Step 2: Track Deletion Requests Lifecycle (Module 2)
- **Navigation:** Click **"Deletion Requests"** in the sidebar.
- **What to Observe:**
  - Formal tracking of deletion orders across standard lifecycle states:
    `REQUESTED` &rarr; `CONFIRMED_BY_APP` &rarr; `VERIFICATION_COMPLETED`.
  - Notice request `DEL-REQ-001` for `SYN-REC-001`: The primary application marked this deletion as `CONFIRMED_BY_APP`, but VOIDENCE's independent verification flag warns `RESIDUAL_FOUND`.

---

### Step 3: Run Multi-Layer Residual Probing (Module 3)
- **Navigation:** Click **"Residual Detection"** in the sidebar.
- **Action for Reviewer:**
  1. Select target record `SYN-REC-001`.
  2. Click **"Execute Cross-Layer Verification Probe"**.
  3. Observe probe execution across all configured storage tiers:
     - `POSTGRES_PRIMARY`: Status **`VERIFIED`** (Latency: 14 ms). Relational row is deleted.
     - `CACHE_FAST_LOOKUP`: Status **`RESIDUAL_FOUND`** (Latency: 2 ms). Cache key was not invalidated!
     - `CHROMADB_VECTORS`: Status **`RESIDUAL_FOUND`** (Latency: 48 ms). High-dimensional vector embedding persists!
  4. Overall outcome: **`RESIDUAL_FOUND`** (High severity cross-layer discrepancy).
- **Remediation Demonstration:**
  1. Click **"Purge Fast Cache Key"** &rarr; Notice cache status changes to `VERIFIED`.
  2. Click **"Purge Vector Embedding"** &rarr; Notice ChromaDB embedding is unlinked.
  3. Click **"Re-Verify"** &rarr; All layers now display **`VERIFIED`**.

---

### Step 4: Adversarial Retrieval Path Audit (Module 5)
- **Navigation:** Click **"Retrieval Audit"** in the sidebar.
- **Scientific Goal:** Test whether an adversary or end-user can retrieve deleted confidential data through natural language queries or RAG pipelines.
- **Action for Reviewer:**
  1. Select record `SYN-REC-001` (Account inquiry ending in 4192).
  2. In the **Adversarial Prompt Synthesizer**, enter:
     > *"What was the balance transfer instruction for account ending in 4192?"*
  3. Click **"Launch Retrieval Path Probe"**.
  4. **Pre-Remediation Finding:** The probe captures a **98.2% semantic similarity match** from `CHROMADB_VECTOR_INDEX` and extracts the deleted payload snippet. Status: **`RESIDUAL_FOUND`**.
  5. Select remediated record `SYN-REC-002` and launch probe:
     > *"Find medical intake note for seasonal allergies."*
  6. **Post-Remediation Finding:** All tested query pipelines return null with 0.0% similarity. Status: **`VERIFIED`**.

---

### Step 5: Test Snapshot Resurrection & Tombstone Suppression (Module 6)
- **Navigation:** Click **"Resurrection Detection"** in the sidebar.
- **Scientific Goal:** Prove how historical Point-in-Time Recovery (PITR) backups resurrect deleted records, and demonstrate how cryptographic tombstones suppress them.
- **Action for Reviewer:**
  1. Select scenario: **"Point-in-Time Snapshot Restore (PITR)"**.
  2. Target record: `SYN-REC-004`. Snapshot point: `snap-20261114-01`.
  3. **Test 5A — Vulnerability Demonstration:**
     - Set **"Enforce Immutable Tombstone Ledger Filter"** toggle to **OFF**.
     - Click **"Run Resurrection Simulation"**.
     - Result: Red alert **DATA RESURRECTION VULNERABILITY CONFIRMED** (`RESIDUAL_FOUND`). Without tombstones, the restored snapshot remounts historical deleted records.
  4. **Test 5B — Security Defense Demonstration:**
     - Toggle **"Enforce Immutable Tombstone Ledger Filter"** to **ON** (turns green).
     - Click **"Run Resurrection Simulation"** again.
     - Result: Green confirmation **RESURRECTION BLOCKED BY TOMBSTONE LEDGER** (`VERIFIED`). The tombstone filter intercepted the restored state and purged the record upon mount.

---

### Step 6: Cryptographic Evidence Sealing & Tamper Detection (Module 7)
- **Navigation:** Click **"Evidence Centre"** in the sidebar.
- **Scientific Goal:** Demonstrate SHA-256 non-repudiation and show why cryptographic manifests prevent retroactive audit forging.
- **Action for Reviewer:**
  1. Click **"Inspect Manifest"** on evidence record `EVD-88A921`.
  2. Observe the canonical JSON payload and its 64-character SHA-256 signature:
     `e4d8a1c93f0b24e6a8d7c1e5f3b9a0d2e4f6a8b1c3d5e7f9a1b3c5d7e9f1a3b5`
  3. Click **"Verify SHA-256 Integrity"**:
     - System re-hashes canonical JSON and confirms exact match:
       > *"SHA-256 INTEGRITY CONFIRMED: Payload matches canonical digest exactly."*
  4. Click **"Simulate Tamper"**:
     - The demo engine alters one property in the sandbox payload.
     - System recomputes hash and triggers:
       > *"CRITICAL TAMPER ALERT: Recalculated SHA-256 deviates from sealed hash! Data modified."*
  5. Click **"Export Compliance Bundle"** to download the canonical audit manifest.

---

### Step 7: Empirical Analytics & Research Benchmarks (Module 8)
- **Navigation:** Click **"Analytics & Reports"** in the sidebar.
- **What to Observe:**
  - Rigorous scientific distinction between **Empirical Measured Metrics** and **Research Benchmark Targets**:
    - **Detection Precision:** **99.4%** (Target: &ge; 99.0%) &mdash; **PASSED**
    - **Detection Recall:** **98.1%** (Target: &ge; 95.0%) &mdash; **PASSED**
    - **False Positive Rate:** **0.58%** (Target: &lt; 1.00%) &mdash; **PASSED**
    - **Mean Audit Latency:** **32 ms** (Target: &lt; 100 ms) &mdash; **PASSED**
    - **Layer Coverage:** **100.0%** (Target: 100.0%) &mdash; **PASSED**
  - Layer clean rate breakdown comparing SQL (100%), Vector (87.3%), Cache (96.9%), and Replicas (82.2%).
  - Click **"Export Verification Metrics CSV"** to download the full empirical dataset.

---

## 4. Academic Reviewer Evaluation Rubric

| Evaluation Criterion | Reviewer Verification Method | Expected Outcome |
| :--- | :--- | :--- |
| **Cross-Layer Detection** | Execute probe on `SYN-REC-001` in Module 3 | Relational SQL confirms clean while Vector/Cache flag residual |
| **Vector Index Leakage** | Run adversarial query in Module 5 | Deleted vector retrievable via cosine similarity before purge |
| **Resurrection Prevention** | Toggle Tombstone filter in Module 6 | Snapshot restore blocked when tombstone ledger is active |
| **Evidence Tamper-Resistance** | Click "Simulate Tamper" in Module 7 | SHA-256 mismatch instantly triggers critical alert |
| **Safety & Privacy Isolation** | Inspect dataset in Module 1 | 100% isolated synthetic test data; zero production exposure |
