import io
import base64
import logging
from typing import Optional, Tuple
from rdkit import Chem
from rdkit.Chem import Draw
from rdkit.Chem import rdMolDescriptors

logger = logging.getLogger("molecular_utils")

def validate_smiles(smiles: str) -> Tuple[bool, str]:
    """
    Validates a SMILES string using RDKit.
    Returns (is_valid, error_reason).
    """
    if not smiles or not smiles.strip():
        return False, "SMILES string is empty."
    
    try:
        mol = Chem.MolFromSmiles(smiles.strip())
        if mol is None:
            return False, "Invalid SMILES structure (could not be parsed by RDKit)."
        return True, ""
    except Exception as e:
        return False, f"Error validating SMILES: {str(e)}"

def get_molecular_formula(mol: Chem.Mol) -> str:
    """
    Calculates the molecular formula of a molecule.
    """
    try:
        return rdMolDescriptors.CalcMolFormula(mol)
    except Exception as e:
        logger.error(f"Error calculating molecular formula: {e}")
        return "Unknown"

def draw_mol_base64(mol: Chem.Mol, size: Tuple[int, int] = (400, 400)) -> str:
    """
    Renders a molecule to a 2D structure and returns it as a base64 encoded PNG string.
    """
    try:
        # Generate coordinates if not already present
        # RDKit Draw.MolToImage does this automatically, but doing it explicitly guarantees success
        mol_to_draw = Chem.Mol(mol) # copy
        Chem.AllChem.Compute2DCoords(mol_to_draw)
        
        # Draw molecular structure
        img = Draw.MolToImage(mol_to_draw, size=size)
        
        # Save to bytes buffer
        buffered = io.BytesIO()
        img.save(buffered, format="PNG")
        
        # Base64 encode
        img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
        return img_str
    except Exception as e:
        logger.error(f"Failed to generate molecular image: {e}")
        return ""
