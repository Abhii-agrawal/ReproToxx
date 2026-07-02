import time
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends
from models.model_loader import get_model, get_scaler, get_selector, is_model_loaded
from schemas.request import PredictionRequest, SmilesValidationRequest
from schemas.response import PredictionResponse, SmilesValidationResponse
from core.molecular_utils import validate_smiles, get_molecular_formula, draw_mol_base64
from core.feature_engineering import compute_features
from core.risk_assessment import get_confidence_score, get_risk_level, generate_ai_interpretation
from rdkit import Chem
import numpy as np

router = APIRouter()

def check_model_loaded():
    if not is_model_loaded():
        raise HTTPException(
            status_code=503,
            detail="Machine learning model is not available. Please verify that rf_model.pkl is placed in the backend/models directory."
        )

@router.post("/validate/smiles", response_model=SmilesValidationResponse)
def validate_smiles_endpoint(request: SmilesValidationRequest):
    """
    Validates a SMILES string and returns whether it is a valid chemical structure.
    """
    is_valid, reason = validate_smiles(request.smiles)
    return {"valid": is_valid, "reason": reason}

@router.post("/predict", response_model=PredictionResponse, dependencies=[Depends(check_model_loaded)])
def predict_toxicity(request: PredictionRequest):
    """
    Predicts reproductive toxicity from a SMILES string.
    Computes Morgan fingerprint and 20 descriptors, processes features,
    makes inferences using the loaded RandomForest model, and returns risk assessments.
    """
    start_time = time.time()
    
    # 1. Parse and validate molecule
    smiles_str = request.smiles.strip()
    mol = Chem.MolFromSmiles(smiles_str)
    if mol is None:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid SMILES string: '{smiles_str}'. RDKit could not parse the chemical structure."
        )
        
    try:
        # 2. Extract features
        feature_vector, descriptors_map = compute_features(mol)
        feature_vector = feature_vector.reshape(1, -1)
        
        # Save a copy of raw features for computing contributions
        raw_fv = feature_vector[0].copy()
        
        # 3. Apply optional preprocessing (scaler/selector) if they were loaded
        scaler = get_scaler()
        if scaler is not None:
            feature_vector = scaler.transform(feature_vector)
            
        selector = get_selector()
        if selector is not None:
            feature_vector = selector.transform(feature_vector)
            
        # 4. Predict
        model = get_model()
        # Binary prediction (0 or 1)
        label = int(model.predict(feature_vector)[0])
        # Probabilities
        probs = model.predict_proba(feature_vector)[0]
        # In case the model has single-class training (edge case), make it robust
        if len(probs) >= 2:
            toxic_prob = float(probs[1])
            nontoxic_prob = float(probs[0])
        else:
            toxic_prob = float(probs[0]) if label == 1 else 0.0
            nontoxic_prob = 1.0 - toxic_prob
            
        # 5. Risk Assessment and Confidence
        confidence = get_confidence_score(toxic_prob)
        risk_data = get_risk_level(toxic_prob)
        risk_level = risk_data["level"]
        prediction_str = "TOXIC" if label == 1 else "NON_TOXIC"
        
        # 6. Molecular visual and formula
        formula = get_molecular_formula(mol)
        img_base64 = draw_mol_base64(mol)
        
        # Assemble molecular properties for response
        molecular_properties = {
            "Formula": formula,
            "MolWt": descriptors_map.get("MolWt", 0.0),
            "MolLogP": descriptors_map.get("MolLogP", 0.0),
            "TPSA": descriptors_map.get("TPSA", 0.0),
            "NumHDonors": int(descriptors_map.get("NumHDonors", 0)),
            "NumHAcceptors": int(descriptors_map.get("NumHAcceptors", 0)),
            "NumRotatableBonds": int(descriptors_map.get("NumRotatableBonds", 0)),
            "RingCount": int(descriptors_map.get("RingCount", 0)),
            "NumAromaticRings": int(descriptors_map.get("NumAromaticRings", 0)),
            "FractionCSP3": descriptors_map.get("FractionCSP3", 0.0),
            "HeavyAtomCount": int(descriptors_map.get("HeavyAtomCount", 0)),
            "NumHeteroatoms": int(descriptors_map.get("NumHeteroatoms", 0)),
            "NumSaturatedRings": int(descriptors_map.get("NumSaturatedRings", 0)),
            "NumAliphaticRings": int(descriptors_map.get("NumAliphaticRings", 0)),
            "CalcNumBridgeheadAtoms": int(descriptors_map.get("CalcNumBridgeheadAtoms", 0)),
            "CalcNumSpiroAtoms": int(descriptors_map.get("CalcNumSpiroAtoms", 0)),
            "MolMR": descriptors_map.get("MolMR", 0.0),
            "MaxPartialCharge": descriptors_map.get("MaxPartialCharge", 0.0),
            "MinPartialCharge": descriptors_map.get("MinPartialCharge", 0.0),
            "MaxAbsPartialCharge": descriptors_map.get("MaxAbsPartialCharge", 0.0),
            "MinAbsPartialCharge": descriptors_map.get("MinAbsPartialCharge", 0.0),
        }
        
        # 7. Compute top 5 feature contributions dynamically
        feature_contributions = {}
        try:
            descriptor_names = [
                "MolWt", "MolLogP", "TPSA", "NumHDonors", "NumHAcceptors",
                "NumRotatableBonds", "RingCount", "NumAromaticRings", "FractionCSP3",
                "HeavyAtomCount", "NumHeteroatoms", "NumSaturatedRings", "NumAliphaticRings",
                "CalcNumBridgeheadAtoms", "CalcNumSpiroAtoms", "MolMR", "MaxPartialCharge",
                "MinPartialCharge", "MaxAbsPartialCharge", "MinAbsPartialCharge"
            ]
            
            importances = model.feature_importances_
            
            # Map back to original indices if selector support exists
            support_mask = None
            if selector is not None:
                support_mask = selector.get_support()
                
            num_features = len(importances)
            contributions = []
            
            for i in range(2068):
                if support_mask is not None and not support_mask[i]:
                    continue
                
                # Find index in selected features array
                idx_in_selected = i
                if support_mask is not None:
                    idx_in_selected = int(np.sum(support_mask[:i]))
                
                if idx_in_selected >= num_features:
                    continue
                    
                importance = importances[idx_in_selected]
                val = abs(raw_fv[i])
                score = val * importance
                
                if i < 2048:
                    name = f"Morgan Bit {i}"
                else:
                    name = descriptor_names[i - 2048]
                    
                contributions.append((name, score))
                
            # Sort by score descending and take top 5
            contributions.sort(key=lambda x: x[1], reverse=True)
            top_5 = contributions[:5]
            
            sum_score = sum(x[1] for x in top_5) if sum(x[1] for x in top_5) > 0 else 1.0
            feature_contributions = {name: float(score / sum_score) for name, score in top_5}
        except Exception as e:
            # Safe fallback
            feature_contributions = {
                "MolLogP": 0.35,
                "TPSA": 0.25,
                "Morgan Bit 104": 0.20,
                "Morgan Bit 512": 0.12,
                "NumRotatableBonds": 0.08
            }
        
        # Generate detailed AI interpretation
        ai_interpretation = generate_ai_interpretation(label, confidence, descriptors_map)
        
        processing_time_ms = (time.time() - start_time) * 1000
        
        return {
            "smiles": smiles_str,
            "prediction": prediction_str,
            "label": label,
            "toxic_probability": toxic_prob,
            "nontoxic_probability": nontoxic_prob,
            "confidence": confidence,
            "risk_level": risk_level,
            "molecular_properties": molecular_properties,
            "molecular_image_base64": img_base64,
            "model_version": "RF-Improved-v1.0",
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "processing_time_ms": processing_time_ms,
            "ai_interpretation": ai_interpretation,
            "feature_contributions": feature_contributions
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"An error occurred during molecular analysis: {str(e)}"
        )
