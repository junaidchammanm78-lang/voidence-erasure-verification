# VOIDENCE Formal Academic Verification Methodology

> **Cross-Layer AI Data Erasure Verification and Residual Exposure Detection Platform**  
> *Publication Version 1.0 — Academic Research & Evaluation Framework*

---

## 1. Executive Summary & Problem Formulation

Modern AI architectures decouple data across multiple specialized tiers:
- **Primary Relational Tables** (PostgreSQL / SQLite) for core transactional state.
- **High-Dimensional Vector Databases** (ChromaDB) for semantic embeddings.
- **In-Memory Caching Layers** (Redis / simulated fast memory) for rapid query responses.
- **Point-in-Time Recovery (PITR) Snapshots & Asynchronous Replicas** for high availability.

Under global data protection standards (e.g., GDPR Article 17 "Right to Erasure", CCPA, HIPAA), an organization is legally and ethically bound to erase user data upon verified request. However, when an application executes a deletion command, standard engineering practices typically purge only the primary relational record or set a soft-deletion flag.

This produces the **Deletion Illusion**: the application UI confirms that data has been removed because basic SQL queries filter it out, yet high-dimensional vector embeddings, fast-lookup cache keys, and historical snapshot archives retain the confidential information, allowing unauthorized retrieval via semantic similarity or restore operations.

**VOIDENCE** formalizes an independent, multi-tiered verification methodology to audit and prove data erasure states across disparate storage engines.

---

## 2. Formal Threat Model

```mermaid
flowchart LR
    subgraph Adversaries ["Threat Actors"]
        A1["Attacker 1: RAG Query Prober"]
        A2["Attacker 2: Cache Key Peeker"]
        A3["Attacker 3: Snapshot Restoration Exploiter"]
    end

    subgraph Boundaries ["System Vulnerability Boundaries"]
        B1["Vector Embedding Space"]
        B2["Lingering In-Memory Cache"]
        B3["Unfiltered PITR Backup Restore"]
    end

    A1 -->|Natural Language Prompts| B1
    A2 -->|Unexpired Key Lookups| B2
    A3 -->|Outage Disaster Recovery| B3
```

### 2.1 Attacker Profiles
1. **Adversarial RAG Querier**: Submits natural language prompts designed to trigger semantic nearest-neighbor retrieval of supposedly deleted confidential records.
2. **Residual Cache Peeker**: Queries high-speed cache endpoints using known session or record keys before TTL expiration occurs.
3. **Restoration Exploiter**: Leverages routine backup restores following engineering outages to access resurrected records that lacked tombstone filtering.

---

## 3. Deletion Taxonomy & Operational Definitions

VOIDENCE formally categorizes deletion into three distinct engineering tiers:

### 3.1 Logical Deletion (Soft Deletion)
- **Mechanism:** Updating a status flag (e.g., `is_active = FALSE`, `deleted_at = NOW()`).
- **Exposure:** 100% of the raw payload remains on disk, in backups, and within vector collections.
- **Audit Verdict:** The record is considered fully present.

### 3.2 Physical Deletion (Hard Deletion)
- **Mechanism:** Executing `DELETE FROM table WHERE id = ?`. Relational database marks pointers and page slots as reusable.
- **Exposure:** Vector indices, caches, and backup snapshots are unaffected unless explicitly coordinated.
- **Audit Verdict:** Primary layer is clean, but cross-layer residual exposure remains high.

### 3.3 Cryptographic Erasure (Crypto-Shredding)
- **Mechanism:** Data is stored encrypted under a unique per-record or per-user key managed in a KMS; deletion is achieved by destroying the key.
- **Exposure:** Ciphertext remains, but computational reconstruction is cryptographically infeasible.

---

## 4. The 5 Formal Verification Statuses

VOIDENCE enforces five standardized verification status definitions:

```text
┌───────────────────────────────┬────────────────────────────────────────────────────────────────┐
│ STATUS IDENTIFIER             │ SCIENTIFIC AND OPERATIONAL DEFINITION                          │
├───────────────────────────────┼────────────────────────────────────────────────────────────────┤
│ 1. VERIFIED                   │ Target layer was queried across defined access parameters and  │
│                               │ no trace was detectable within that layer's queryable boundary │
├───────────────────────────────┼────────────────────────────────────────────────────────────────┤
│ 2. RESIDUAL_FOUND             │ Test record or corresponding vector embedding / cache key was   │
│                               │ definitively located in the target layer after deletion.       │
├───────────────────────────────┼────────────────────────────────────────────────────────────────┤
│ 3. INCONCLUSIVE               │ Probe executed, but connectivity timeout, network jitter, or   │
│                               │ schema ambiguity prevented conclusive determination.           │
├───────────────────────────────┼────────────────────────────────────────────────────────────────┤
│ 4. NOT_TESTED                 │ Storage tier is registered in inventory but was omitted from   │
│                               │ the specific verification run.                                 │
├───────────────────────────────┼────────────────────────────────────────────────────────────────┤
│ 5. NOT_FOUND_IN_TESTED_LAYER  │ Record is absent in target layer, but initial existence could │
│                               │ not be confirmed (distinguishes purged from never placed).     │
└───────────────────────────────┴────────────────────────────────────────────────────────────────┘
```

---

## 5. Mathematical Formulations

### 5.1 Detection Precision
The proportion of flagged residual exposures that represent genuine lingering data:
$$\text{Precision} = \frac{\text{TP}}{\text{TP} + \text{FP}}$$

### 5.2 Detection Recall (Sensitivity)
The proportion of all actual lingering residual records that VOIDENCE successfully captured:
$$\text{Recall} = \frac{\text{TP}}{\text{TP} + \text{FN}}$$

### 5.3 False Positive Rate (FPR)
The rate at which properly purged records are incorrectly flagged as residual:
$$\text{FPR} = \frac{\text{FP}}{\text{FP} + \text{TN}}$$

### 5.4 High-Dimensional Vector Distance Metric
In ChromaDB vector spaces, semantic similarity between synthetic query vector $q$ and stored document vector $d$ is determined via Cosine Distance:
$$\text{Cosine Distance}(q, d) = 1 - \frac{q \cdot d}{\|q\|_2 \|d\|_2}$$
A residual finding is triggered if:
$$\text{Cosine Similarity}(q, d) \ge \tau \quad (\text{where threshold } \tau = 0.85)$$

---

## 6. Cryptographic Evidence Manifests (SHA-256)

Every verification run produces a canonical JSON payload $P$ containing:
1. `verification_run_id` (UUIDv4)
2. `deletion_request_id`
3. `record_id`
4. `overall_status`
5. `findings` (Layer-by-layer probe results and latencies)
6. `timestamp_utc`

The canonical non-repudiation digest $H$ is computed as:
$$H = \text{SHA-256}(\text{Canonicalize}(P))$$

### Fundamental Cybersecurity Axiom: Integrity vs. Historical Truth
> **A SHA-256 digest proves data integrity, NOT historical truth.**
> - The cryptographic hash guarantees that the **evidence manifest has remained completely unaltered since observation time**.
> - It does **not** independently prove that untracked side-channels or physical disk sectors were sanitized.
> - Its scientific purpose is to provide a tamper-evident audit ledger for compliance, regulatory evaluation, and peer review.
