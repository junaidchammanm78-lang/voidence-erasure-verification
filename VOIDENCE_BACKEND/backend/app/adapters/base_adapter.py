from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from app.core.constants import StorageLayer

class BaseStorageAdapter(ABC):
    """
    Abstract Base Class for all VOIDENCE storage layer adapters.
    Ensures uniform interrogation methods across Relational, Vector, Cache, and Replica tiers.
    """
    def __init__(self, layer_id: StorageLayer, name: str):
        self.layer_id = layer_id
        self.name = name

    @abstractmethod
    def record_exists(self, record_id: str) -> bool:
        """
        Interrogates the storage layer using its native query parameters to check if record_id exists.
        """
        pass

    @abstractmethod
    def query_residual(self, record_id: str) -> Dict[str, Any]:
        """
        Performs a diagnostic probe for residual data.
        Returns a dictionary containing:
        - found: bool (True if residual data remains)
        - latency_ms: int
        - raw_response: dict
        - explanation: str
        """
        pass

    @abstractmethod
    def purge(self, record_id: str) -> bool:
        """
        Forces an explicit hard purge in this specific layer for testing remediation.
        """
        pass

    @abstractmethod
    def health_check(self) -> Dict[str, Any]:
        """
        Tests connection endpoint and latency.
        """
        pass
