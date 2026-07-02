import math
import numpy as np
import logging
from typing import Optional, List, Dict, Any, Tuple
from rdkit import Chem
from rdkit.Chem import AllChem
from rdkit.Chem import Descriptors
from rdkit.Chem import Lipinski
from rdkit.Chem import rdMolDescriptors
from rdkit import DataStructs

logger = logging.getLogger("feature_engineering")

def clean_value(val: Any) -> float:
    """
    Cleans descriptor values, replacing None, NaN, +inf, and -inf with 0.0.
    """
    if val is None:
        return 0.0
    try:
        f_val = float(val)
        if math.isnan(f_val) or math.isinf(f_val):
            return 0.0
        return f_val
    except Exception:
        return 0.0

def compute_morgan_fingerprint(mol: Chem.Mol, radius: int = 2, n_bits: int = 2048) -> np.ndarray:
    """
    Generates Morgan fingerprint (ECFP4) as a binary numpy array.
    """
    fp = AllChem.GetMorganFingerprintAsBitVect(mol, radius=radius, nBits=n_bits)
    fp_array = np.zeros((n_bits,), dtype=np.float32)
    DataStructs.ConvertToNumpyArray(fp, fp_array)
    return fp_array

def compute_molecular_descriptors(mol: Chem.Mol) -> Tuple[np.ndarray, Dict[str, float]]:
    """
    Calculates the 20 specific physicochemical descriptors listed in Section 2.3.
    Returns a numpy array of size 20 and a dictionary mapping names to cleaned values.
    """
    # Define descriptor computation mappings
    descriptors_dict = {}
    
    # 1. MolWt
    try:
        descriptors_dict["MolWt"] = clean_value(Descriptors.MolWt(mol))
    except Exception:
        descriptors_dict["MolWt"] = 0.0

    # 2. MolLogP
    try:
        descriptors_dict["MolLogP"] = clean_value(Descriptors.MolLogP(mol))
    except Exception:
        descriptors_dict["MolLogP"] = 0.0

    # 3. TPSA
    try:
        descriptors_dict["TPSA"] = clean_value(Descriptors.TPSA(mol))
    except Exception:
        descriptors_dict["TPSA"] = 0.0

    # 4. NumHDonors
    try:
        descriptors_dict["NumHDonors"] = clean_value(Lipinski.NumHDonors(mol))
    except Exception:
        descriptors_dict["NumHDonors"] = 0.0

    # 5. NumHAcceptors
    try:
        descriptors_dict["NumHAcceptors"] = clean_value(Lipinski.NumHAcceptors(mol))
    except Exception:
        descriptors_dict["NumHAcceptors"] = 0.0

    # 6. NumRotatableBonds
    try:
        descriptors_dict["NumRotatableBonds"] = clean_value(Lipinski.NumRotatableBonds(mol))
    except Exception:
        descriptors_dict["NumRotatableBonds"] = 0.0

    # 7. RingCount
    try:
        descriptors_dict["RingCount"] = clean_value(Lipinski.RingCount(mol))
    except Exception:
        descriptors_dict["RingCount"] = 0.0

    # 8. NumAromaticRings
    try:
        descriptors_dict["NumAromaticRings"] = clean_value(Lipinski.NumAromaticRings(mol))
    except Exception:
        descriptors_dict["NumAromaticRings"] = 0.0

    # 9. FractionCSP3
    try:
        descriptors_dict["FractionCSP3"] = clean_value(Lipinski.FractionCSP3(mol))
    except Exception:
        descriptors_dict["FractionCSP3"] = 0.0

    # 10. HeavyAtomCount
    try:
        descriptors_dict["HeavyAtomCount"] = clean_value(Lipinski.HeavyAtomCount(mol))
    except Exception:
        descriptors_dict["HeavyAtomCount"] = 0.0

    # 11. NumHeteroatoms
    try:
        descriptors_dict["NumHeteroatoms"] = clean_value(Lipinski.NumHeteroatoms(mol))
    except Exception:
        descriptors_dict["NumHeteroatoms"] = 0.0

    # 12. NumSaturatedRings
    try:
        descriptors_dict["NumSaturatedRings"] = clean_value(Lipinski.NumSaturatedRings(mol))
    except Exception:
        descriptors_dict["NumSaturatedRings"] = 0.0

    # 13. NumAliphaticRings
    try:
        descriptors_dict["NumAliphaticRings"] = clean_value(Lipinski.NumAliphaticRings(mol))
    except Exception:
        descriptors_dict["NumAliphaticRings"] = 0.0

    # 14. CalcNumBridgeheadAtoms
    try:
        descriptors_dict["CalcNumBridgeheadAtoms"] = clean_value(rdMolDescriptors.CalcNumBridgeheadAtoms(mol))
    except Exception:
        descriptors_dict["CalcNumBridgeheadAtoms"] = 0.0

    # 15. CalcNumSpiroAtoms
    try:
        descriptors_dict["CalcNumSpiroAtoms"] = clean_value(rdMolDescriptors.CalcNumSpiroAtoms(mol))
    except Exception:
        descriptors_dict["CalcNumSpiroAtoms"] = 0.0

    # 16. MolMR
    try:
        descriptors_dict["MolMR"] = clean_value(Descriptors.MolMR(mol))
    except Exception:
        descriptors_dict["MolMR"] = 0.0

    # 17. MaxPartialCharge
    try:
        descriptors_dict["MaxPartialCharge"] = clean_value(Descriptors.MaxPartialCharge(mol))
    except Exception:
        descriptors_dict["MaxPartialCharge"] = 0.0

    # 18. MinPartialCharge
    try:
        descriptors_dict["MinPartialCharge"] = clean_value(Descriptors.MinPartialCharge(mol))
    except Exception:
        descriptors_dict["MinPartialCharge"] = 0.0

    # 19. MaxAbsPartialCharge
    try:
        descriptors_dict["MaxAbsPartialCharge"] = clean_value(Descriptors.MaxAbsPartialCharge(mol))
    except Exception:
        descriptors_dict["MaxAbsPartialCharge"] = 0.0

    # 20. MinAbsPartialCharge
    try:
        descriptors_dict["MinAbsPartialCharge"] = clean_value(Descriptors.MinAbsPartialCharge(mol))
    except Exception:
        descriptors_dict["MinAbsPartialCharge"] = 0.0

    # Order descriptors array exactly as listed above
    descriptors_list = [
        descriptors_dict["MolWt"],
        descriptors_dict["MolLogP"],
        descriptors_dict["TPSA"],
        descriptors_dict["NumHDonors"],
        descriptors_dict["NumHAcceptors"],
        descriptors_dict["NumRotatableBonds"],
        descriptors_dict["RingCount"],
        descriptors_dict["NumAromaticRings"],
        descriptors_dict["FractionCSP3"],
        descriptors_dict["HeavyAtomCount"],
        descriptors_dict["NumHeteroatoms"],
        descriptors_dict["NumSaturatedRings"],
        descriptors_dict["NumAliphaticRings"],
        descriptors_dict["CalcNumBridgeheadAtoms"],
        descriptors_dict["CalcNumSpiroAtoms"],
        descriptors_dict["MolMR"],
        descriptors_dict["MaxPartialCharge"],
        descriptors_dict["MinPartialCharge"],
        descriptors_dict["MaxAbsPartialCharge"],
        descriptors_dict["MinAbsPartialCharge"]
    ]
    
    return np.array(descriptors_list, dtype=np.float32), descriptors_dict

def compute_features(mol: Chem.Mol) -> Tuple[np.ndarray, Dict[str, float]]:
    """
    Computes ECFP4 fingerprint and 20 molecular descriptors, then concatenates them
    to yield the final 2068-dimensional feature vector.
    Returns (feature_vector, descriptors_map).
    """
    fp_array = compute_morgan_fingerprint(mol, radius=2, n_bits=2048)
    descriptor_array, descriptors_dict = compute_molecular_descriptors(mol)
    feature_vector = np.concatenate([fp_array, descriptor_array])
    return feature_vector, descriptors_dict
