from pydantic import BaseModel, Field

class PredictionRequest(BaseModel):
    smiles: str = Field(..., description="SMILES string of the compound to predict", example="CC(=O)Oc1ccccc1C(=O)O")

class SmilesValidationRequest(BaseModel):
    smiles: str = Field(..., description="SMILES string to validate", example="CCO")
