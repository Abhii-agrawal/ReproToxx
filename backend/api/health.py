from fastapi import APIRouter
from models.model_loader import is_model_loaded
from schemas.response import HealthResponse, ModelInfoResponse
from typing import Dict, Any

router = APIRouter()

@router.get("/health", response_model=HealthResponse)
def health_check():
    """
    Checks the status of the service and indicates if the ML model is successfully loaded.
    """
    loaded = is_model_loaded()
    status = "healthy" if loaded else "degraded"
    return {
        "status": status,
        "model_loaded": loaded,
        "version": "1.0.0"
    }

@router.get("/model/info", response_model=ModelInfoResponse)
def model_info():
    """
    Returns parameters and evaluation metrics for the trained Random Forest classifier.
    """
    return {
        "name": "Random Forest Classifier (Improved)",
        "n_estimators": 500,
        "features": 2068,
        "training_samples": 3602,
        "internal_accuracy": 0.8350,
        "external_accuracy": 0.8967
    }

@router.get("/dataset/info")
def dataset_info() -> Dict[str, Any]:
    """
    Returns statistical information on the DARTQSAR and External Validation datasets.
    """
    return {
        "dartqsar": {
            "source": "Lee et al. Nature Scientific Reports, May 2025",
            "doi": "10.1038/s41598-025-02590-y",
            "original_count": 4514,
            "deduplicated_count": 4503,
            "removed_duplicates": 11,
            "contradictory_labels_removed": 2,
            "toxic_count": 2463,
            "toxic_percentage": 54.7,
            "nontoxic_count": 2040,
            "nontoxic_percentage": 45.3,
            "missing_values": 0,
            "valid_smiles_percentage": 100.0,
            "training_split_count": 3602,
            "testing_split_count": 901
        },
        "external_validation": {
            "source": "Frontiers in Toxicology, 2025",
            "original_count": 2154,
            "deduplicated_clean_count": 1414,
            "overlap_removed": 739,
            "toxic_percentage": 59.5,
            "nontoxic_percentage": 40.5
        }
    }
