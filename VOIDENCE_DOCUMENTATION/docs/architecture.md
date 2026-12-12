# VOIDENCE System Architecture

## 1. High-Level System Architecture

VOIDENCE separates concerns across four distinct operational tiers:

```mermaid
flowchart TD
    subgraph UI ["Client Tier (90% Monochromatic Enterprise UI)"]
        A["React 18 + TypeScript + Vite"]
        A1["Tailwind CSS Design Tokens"]
        A2["Framer Motion Transitions"]
        A3["Recharts Metric Dashboards"]
    end

    subgraph API ["Application & Verification Tier (FastAPI Engine)"]
        B["FastAPI REST Gateway"]
        B1["JWT / Session Auth Layer"]
        B2["Data Inventory Service"]
        B3["Deletion Monitor Service"]
        B4["Verification Engine Core"]
        B5["Evidence & Hash Engine (SHA-256)"]
        B6["Resurrection Simulation Manager"]
    end

    subgraph Adapters ["Storage Adapter Layer"]
        C1["Relational Adapter (PostgreSQL / SQLite)"]
        C2["Vector Adapter (ChromaDB)"]
        C3["Cache Adapter (Simulated / In-Memory Store)"]
        C4["Retrieval Path Prober (Application Query Simulation)"]
    end

    subgraph Storage ["Physical & Simulated Storage Tiers"]
        D1[("PostgreSQL DB")]
        D2[("ChromaDB Vector Store")]
        D3[("Simulated Fast Cache / Key-Value")]
        D4[("Simulated Snapshot & Replicas")]
    end

    A -->|JSON / HTTPS REST API| B
    B --> B2 & B3 & B4 & B5 & B6
    B4 --> C1 & C2 & C3 & C4
    C1 --> D1
    C2 --> D2
    C3 --> D3
    C4 --> D1 & D2 & D3
    B6 --> D4
```

---

## 2. Cross-Layer Verification Flow

When a verification run is triggered, the engine executes the following verification sequence across each configured adapter:

```mermaid
sequenceDiagram
    autonumber
    actor Auditor as Security Auditor / User
    participant Dashboard as VOIDENCE UI
    participant Core as Verification Engine
    participant RelAdapter as Relational Adapter
    participant VecAdapter as ChromaDB Adapter
    participant CacheAdapter as Cache Adapter
    participant Evidence as Evidence & Hash Engine

    Auditor->>Dashboard: Trigger Cross-Layer Verification (Record ID)
    Dashboard->>Core: POST /api/v1/verification/run
    
    par Query Relational Layer
        Core->>RelAdapter: Check Record Existence(Record ID)
        RelAdapter-->>Core: Result: Not Found (HTTP 204 / 0 rows)
    and Query Vector Layer
        Core->>VecAdapter: Query Vector Index(Record ID / Embedding)
        VecAdapter-->>Core: Result: RESIDUAL DETECTED (Vector ID exists!)
    and Query Simulated Cache
        Core->>CacheAdapter: Inspect Cache Key(cache:record_id)
        CacheAdapter-->>Core: Result: Expired / Evicted
    end

    Core->>Evidence: Assemble Multi-Layer Finding & Compute SHA-256
    Evidence-->>Core: Evidence Manifest with Hash: e3b0c44298fc1c...
    Core-->>Dashboard: Verification Summary (Status: RESIDUAL_FOUND)
    Dashboard-->>Auditor: Display Layer Map & Red Alert on Vector Store
```

---

## 3. Directory Structure

```text
VOIDENCE/
├── frontend/                     # Modern React client application
│   ├── public/                   # Static assets & favicon
│   ├── src/
│   │   ├── components/           # Atomic UI components (Buttons, Badges, Modals, Cards)
│   │   ├── layouts/              # AppLayout (Sidebar, TopNav, StatusIndicators)
│   │   ├── pages/                # Route pages (Login, Dashboard, Inventory, Deletion, Residual, etc.)
│   │   ├── services/             # Axios/fetch API clients
│   │   ├── hooks/                # Custom React hooks (useAuth, useVerification)
│   │   ├── types/                # TypeScript interface definitions
│   │   ├── styles/               # Global CSS & Tailwind utilities
│   │   ├── App.tsx               # Root application router
│   │   └── main.tsx              # DOM entry point
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── backend/                      # Python FastAPI core engine
│   ├── app/
│   │   ├── api/                  # API routers grouped by feature
│   │   │   ├── v1/
│   │   │   │   ├── auth.py
│   │   │   │   ├── inventory.py
│   │   │   │   ├── deletion.py
│   │   │   │   ├── verification.py
│   │   │   │   ├── evidence.py
│   │   │   │   └── analytics.py
│   │   ├── models/               # SQLAlchemy ORM models
│   │   ├── schemas/              # Pydantic v2 request/response schemas
│   │   ├── services/             # Business logic services
│   │   ├── adapters/             # Pluggable storage adapters (PG, Chroma, Cache)
│   │   ├── verification/         # Verification algorithms & hash generators
│   │   ├── core/                 # App configuration & security settings
│   │   └── main.py               # FastAPI application factory & SecurityHeadersMiddleware
│   ├── tests/                    # Pytest test suites (unit, integration, mock)
│   │   ├── test_e2e_integration.py # Full 9-module end-to-end integration pipeline
│   │   ├── test_evidence_analytics.py # SHA-256 evidence sealing & metrics
│   │   ├── test_retrieval.py     # Retrieval path audit & semantic leakage
│   │   ├── test_resurrection.py  # Snapshot PITR & tombstone ledger
│   │   ├── test_chroma.py        # Vector embedding lifecycle
│   │   ├── test_verification.py  # Multi-layer verification engine
│   │   ├── test_database.py      # SQLAlchemy ORM models & database init
│   │   └── test_api.py           # REST endpoints & authentication
│   ├── requirements.txt          # Python dependencies
│   └── .env.example              # Safe environment variable template
├── database/                     # Database schemas and DDL migration scripts
│   ├── schema.sql                # Relational schema specification
│   └── seed_synthetic.sql        # Baseline synthetic test data
├── test-data/                    # Synthetic isolated dataset
│   └── synthetic_records.json    # Pre-defined test records for reproducible tests
├── docs/                         # Technical research documentation
│   ├── architecture.md           # System design & component interaction
│   ├── methodology.md            # Cybersecurity verification definitions & status system
│   ├── limitations.md            # Research prototype boundaries & non-destructive rules
│   └── test-results.md           # Benchmark and verification experiment results
├── .gitignore
├── docker-compose.yml            # Optional container orchestration
└── README.md                     # Master documentation & quick-start guide
```

---

## 4. Key Design Decisions

1. **Pluggable Storage Adapters**:
   - The backend uses an abstract base class `BaseStorageAdapter`. Each storage layer (PostgreSQL, SQLite, ChromaDB, Cache) implements standard probing methods: `record_exists()`, `purge_record()`, `get_metadata()`, and `simulate_resurrection()`.
   - This ensures the entire verification engine functions consistently whether running in an ultra-lightweight developer mode (SQLite + Chroma local) or a full enterprise multi-container deployment.

2. **90% Monochromatic Enterprise UI**:
   - The user interface is purpose-built for cybersecurity operations. Visual distractions are removed by adhering strictly to deep grays, blacks, and subtle silver typography.
   - Semantic colors (emerald green, amber, crimson red) are reserved exclusively for verification state indicators, ensuring high-priority findings immediately command the auditor's attention.
