import io
import time
from datetime import datetime
from typing import List
import pandas as pd
from fastapi import APIRouter, File, UploadFile, HTTPException, Depends
from models.model_loader import get_model, get_scaler, get_selector, is_model_loaded
from schemas.response import PredictionResponse
from core.molecular_utils import get_molecular_formula, draw_mol_base64
from core.feature_engineering import compute_features
from core.risk_assessment import get_confidence_score, get_risk_level, generate_ai_interpretation
from rdkit import Chem

router = APIRouter()

def check_model_loaded():
    if not is_model_loaded():
        raise HTTPException(
            status_code=503,
            detail="Machine learning model is not available. Please verify that rf_model.pkl is placed in the backend/models directory."
        )

@router.post("/predict/batch", response_model=List[PredictionResponse], dependencies=[Depends(check_model_loaded)])
def predict_batch(file: UploadFile = File(...)):
    """
    Predicts reproductive toxicity for a batch of chemical compounds uploaded via CSV or Excel file.
    Expects a column named 'SMILES' (case-insensitive) and supports up to 1000 molecules.
    """
    # 1. Read file contents into pandas DataFrame
    contents = file.file.read()
    filename = file.filename.lower()
    
    try:
        if filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        elif filename.endswith(('.xls', '.xlsx')):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(
                status_code=400,
                detail="Invalid file format. Only CSV, XLS, and XLSX files are supported."
            )
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=400,
            detail=f"Failed to parse upload file: {str(e)}"
        )

    # 2. Identify SMILES column
    smiles_col = None
    for col in df.columns:
        if col.strip().lower() == 'smiles':
            smiles_col = col
            break
            
    if smiles_col is None:
        raise HTTPException(
            status_code=400,
            detail="Missing required column 'SMILES' (case-insensitive) in the uploaded file."
        )

    # 3. Validate batch size (max 5000)
    num_rows = len(df)
    if num_rows > 5000:
        raise HTTPException(
            status_code=400,
            detail=f"Batch size of {num_rows} exceeds the maximum limit of 5000 molecules per request."
        )

    # 4. Perform prediction for each SMILES
    results = []
    model = get_model()
    scaler = get_scaler()
    selector = get_selector()
    
    for _, row in df.iterrows():
        smiles_val = str(row[smiles_col]).strip()
        if not smiles_val or pd.isna(row[smiles_col]):
            continue
            
        start_time = time.time()
        
        # Parse smiles
        mol = Chem.MolFromSmiles(smiles_val)
        if mol is None:
            # Append invalid placeholder so the row is represented but flagged
            results.append({
                "smiles": smiles_val,
                "prediction": "INVALID",
                "label": -1,
                "toxic_probability": 0.0,
                "nontoxic_probability": 0.0,
                "confidence": 0.0,
                "risk_level": "Invalid SMILES",
                "molecular_properties": {},
                "molecular_image_base64": "",
                "model_version": "RF-Improved-v1.0",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "processing_time_ms": 0.0,
                "ai_interpretation": f"Error: RDKit could not parse the SMILES string '{smiles_val}'."
            })
            continue
            
        try:
            # Feature extraction
            feature_vector, descriptors_map = compute_features(mol)
            feature_vector = feature_vector.reshape(1, -1)
            
            # Preprocessing
            if scaler is not None:
                feature_vector = scaler.transform(feature_vector)
            if selector is not None:
                feature_vector = selector.transform(feature_vector)
                
            # Predict
            label = int(model.predict(feature_vector)[0])
            probs = model.predict_proba(feature_vector)[0]
            
            if len(probs) >= 2:
                toxic_prob = float(probs[1])
                nontoxic_prob = float(probs[0])
            else:
                toxic_prob = float(probs[0]) if label == 1 else 0.0
                nontoxic_prob = 1.0 - toxic_prob
                
            confidence = get_confidence_score(toxic_prob)
            risk_data = get_risk_level(toxic_prob)
            risk_level = risk_data["level"]
            prediction_str = "TOXIC" if label == 1 else "NON_TOXIC"
            
            formula = get_molecular_formula(mol)
            
            # Optimization: Skip image rendering and text generation for large batch collections to maximize processing speed
            img_base64 = ""
            ai_interpretation = ""
            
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
            
            processing_time_ms = (time.time() - start_time) * 1000
            
            results.append({
                "smiles": smiles_val,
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
                "ai_interpretation": ai_interpretation
            })
        except Exception as e:
            results.append({
                "smiles": smiles_val,
                "prediction": "ERROR",
                "label": -1,
                "toxic_probability": 0.0,
                "nontoxic_probability": 0.0,
                "confidence": 0.0,
                "risk_level": "Processing Error",
                "molecular_properties": {},
                "molecular_image_base64": "",
                "model_version": "RF-Improved-v1.0",
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "processing_time_ms": 0.0,
                "ai_interpretation": f"Error during feature extraction or model prediction: {str(e)}"
            })
            
    return results
