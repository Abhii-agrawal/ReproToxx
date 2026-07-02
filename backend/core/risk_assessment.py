from typing import Dict, Any

def get_confidence_score(toxic_prob: float) -> float:
    """
    Confidence = max(toxic_probability, 1 - toxic_probability) * 100
    """
    return max(toxic_prob, 1 - toxic_prob) * 100

def get_risk_level(toxic_prob: float) -> Dict[str, str]:
    """
    Maps toxic probability to risk levels.
    """
    if toxic_prob < 0.20:
        return {"level": "Very Low Risk", "status": "Non-Toxic"}
    elif toxic_prob < 0.40:
        return {"level": "Low Risk", "status": "Non-Toxic"}
    elif toxic_prob <= 0.60:
        return {"level": "Medium Risk", "status": "Uncertain"}
    elif toxic_prob <= 0.80:
        return {"level": "High Risk", "status": "Likely Toxic"}
    else:
        return {"level": "Very High Risk", "status": "Toxic"}

def generate_ai_interpretation(
    prediction_label: int, 
    confidence: float, 
    descriptors: Dict[str, float]
) -> str:
    """
    Generates dynamic interpretation based on predictions, confidence, and molecular features.
    """
    pred_str = "TOXIC" if prediction_label == 1 else "NON-TOXIC"
    conf_fmt = f"{confidence:.1f}"
    
    # Generate notes on features for toxic prediction
    feature_highlights = []
    if descriptors.get("MolWt", 0) > 350:
        feature_highlights.append("higher molecular weight")
    if descriptors.get("MolLogP", 0) > 3.0:
        feature_highlights.append("elevated lipophilicity (LogP)")
    if descriptors.get("NumAromaticRings", 0) >= 2:
        feature_highlights.append("aromatic ring patterns")
    if descriptors.get("NumRotatableBonds", 0) > 5:
        feature_highlights.append("molecular flexibility (rotatable bonds)")
        
    features_str = " or ".join(feature_highlights) if feature_highlights else "aromatic rings, lipophilicity, and atomic configurations"

    if confidence > 80.0:
        if prediction_label == 1:
            return (
                f"ReproToxx AI predicts this compound is reproductively toxic with "
                f"{conf_fmt}% confidence. The molecular features — particularly {features_str} — "
                f"align with patterns associated with reproductive toxicity in the DARTQSAR "
                f"training dataset of 4,503 validated compounds.\n\n"
                f"⚠ This compound should be flagged for detailed toxicological "
                f"assessment before use in biological systems or consumer products."
            )
        else:
            return (
                f"ReproToxx AI predicts this compound is non-toxic to reproductive "
                f"systems with {conf_fmt}% confidence. The molecular profile does not exhibit "
                f"characteristic patterns of reproductive toxicants observed in the "
                f"training dataset.\n\n"
                f"ℹ While this prediction is encouraging, laboratory validation is "
                f"recommended before drawing regulatory conclusions."
            )
    else:
        # 50% to 80% confidence
        return (
            f"ReproToxx AI predicts {pred_str} with {conf_fmt}% confidence. "
            f"This is a borderline prediction — the molecular features show mixed "
            f"signals relative to training data patterns. Manual expert review "
            f"and additional experimental testing are strongly recommended."
        )
