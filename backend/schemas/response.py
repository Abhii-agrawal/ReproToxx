from pydantic import BaseModel, Field
from typing import Dict, Any, List

class PredictionResponse(BaseModel):
    smiles: str
    prediction: str = Field(..., description="TOXIC or NON_TOXIC")
    label: int = Field(..., description="0 for Non-toxic, 1 for Toxic")
    toxic_probability: float
    nontoxic_probability: float
    confidence: float
    risk_level: str
    molecular_properties: Dict[str, Any]
    molecular_image_base64: str
    model_version: str
    timestamp: str
    processing_time_ms: float
    ai_interpretation: str = Field(..., description="Generated AI summary of findings")
    feature_contributions: Dict[str, float] = Field(default=None, description="Top 5 feature contributions for the prediction")

class BatchPredictionResponse(BaseModel):
    results: List[PredictionResponse]
    total_processed: int
    successful_count: int
    failed_count: int

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    version: str

class ModelInfoResponse(BaseModel):
    name: str
    n_estimators: int
    features: int
    training_samples: int
    internal_accuracy: float
    external_accuracy: float

class SmilesValidationResponse(BaseModel):
    valid: bool
    reason: str
