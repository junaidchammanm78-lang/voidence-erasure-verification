from enum import Enum

class VerificationStatus(str, Enum):
    """
    Standardized verification statuses for the VOIDENCE engine.
    Under no circumstances does 'VERIFIED' imply physical destruction has been independently proven.
    """
    VERIFIED = "VERIFIED"
    RESIDUAL_FOUND = "RESIDUAL_FOUND"
    INCONCLUSIVE = "INCONCLUSIVE"
    NOT_TESTED = "NOT_TESTED"
    NOT_FOUND_IN_TESTED_LAYER = "NOT_FOUND_IN_TESTED_LAYER"


class StorageLayer(str, Enum):
    """
    Supported storage tiers monitored by VOIDENCE.
    """
    POSTGRES_PRIMARY = "POSTGRES_PRIMARY"
    CHROMADB_VECTORS = "CHROMADB_VECTORS"
    CACHE_FAST_LOOKUP = "CACHE_FAST_LOOKUP"
    SNAPSHOT_REPLICA = "SNAPSHOT_REPLICA"
    SEARCH_INDEX = "SEARCH_INDEX"


class DeletionRequestStatus(str, Enum):
    """
    Lifecycle states for an issued deletion request.
    """
    REQUESTED = "REQUESTED"
    PROCESSING = "PROCESSING"
    CONFIRMED_BY_APP = "CONFIRMED_BY_APP"
    VERIFICATION_PENDING = "VERIFICATION_PENDING"
    VERIFICATION_COMPLETED = "VERIFICATION_COMPLETED"
    VERIFICATION_FAILED = "VERIFICATION_FAILED"


class SensitivityLevel(str, Enum):
    """
    Synthetic classification levels for test data records.
    """
    PUBLIC = "PUBLIC"
    INTERNAL = "INTERNAL"
    CONFIDENTIAL = "CONFIDENTIAL"
    RESTRICTED = "RESTRICTED"
