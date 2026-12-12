import json
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from app.core.config import settings

# Configure database engine
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    # SQLite requires check_same_thread=False when used in multi-threaded FastAPI apps
    connect_args["check_same_thread"] = False

engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    echo=False,  # Set to True for verbose SQL query logging
    future=True,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
    expire_on_commit=False,
)

Base = declarative_base()

def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency that provides a transactional database session per request,
    ensuring proper cleanup and closure when the request finishes.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db() -> None:
    """
    Initializes database tables according to SQLAlchemy Base metadata
    and seeds default storage layer records if they do not yet exist.
    """
    # Import all models to ensure they are registered with Base.metadata
    from app.models.user import User
    from app.models.storage_location import StorageLocation
    from app.models.data_record import DataRecord
    from app.models.deletion_request import DeletionRequest
    from app.models.verification import VerificationRun, VerificationResult
    from app.models.evidence import EvidenceRecord
    from app.models.audit import AuditEvent
    from app.models.verification_code import VerificationCode
    from app.models.session import UserSession

    Base.metadata.create_all(bind=engine)

    # Seed baseline storage layers if not present
    with SessionLocal() as db:
        existing_layers = db.query(StorageLocation).count()
        if existing_layers == 0:
            default_layers = [
                StorageLocation(
                    id="POSTGRES_PRIMARY",
                    name="PostgreSQL Primary Database",
                    tier_type="RELATIONAL",
                    connection_endpoint="postgresql://localhost:5432/voidence_db",
                    is_active=True,
                ),
                StorageLocation(
                    id="CHROMADB_VECTORS",
                    name="ChromaDB High-Dimensional Vector Store",
                    tier_type="VECTOR",
                    connection_endpoint="http://localhost:8001",
                    is_active=True,
                ),
                StorageLocation(
                    id="CACHE_FAST_LOOKUP",
                    name="In-Memory / Fast Cache Tier",
                    tier_type="CACHE",
                    connection_endpoint="cache://local-memory",
                    is_active=True,
                ),
                StorageLocation(
                    id="SNAPSHOT_REPLICA",
                    name="Point-In-Time Backup & Replica Store",
                    tier_type="REPLICA",
                    connection_endpoint="snapshot://local-archive",
                    is_active=True,
                ),
                StorageLocation(
                    id="SEARCH_INDEX",
                    name="Auxiliary Inverted Search Index",
                    tier_type="SEARCH",
                    connection_endpoint="http://localhost:9200",
                    is_active=False,
                ),
            ]
            db.add_all(default_layers)
            db.commit()
