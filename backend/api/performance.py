from fastapi import APIRouter
from typing import Dict, Any

router = APIRouter()

@router.get("/performance")
def get_performance_metrics() -> Dict[str, Any]:
    """
    Returns the comprehensive metrics of the machine learning models.
    """
    return {
        "internal_test": {
            "accuracy": 83.50,
            "precision": 83.24,
            "recall": 87.45,
            "f1_score": 0.8529,
            "roc_auc": 0.8952,
            "mcc": 0.6663,
            "specificity": 78.95,
            "confusion_matrix": {
                "tp": 382,
                "tn": 370,
                "fp": 39,
                "fn": 110
            }
        },
        "external_validation": {
            "accuracy": 89.67,
            "precision": 90.65,
            "recall": 92.16,
            "f1_score": 0.9140,
            "roc_auc": 0.9458,
            "mcc": 0.8021,
            "specificity": 86.01,
            "confusion_matrix": {
                "tp": 776,
                "tn": 492,
                "fp": 80,
                "fn": 66
            },
            "confidence_analysis": {
                "high_conf_correct": 828,
                "high_conf_incorrect": 33,
                "reliability_pct": 96.2
            }
        },
        "cross_validation": {
            "mean_accuracy": 79.28,
            "std_accuracy": 1.42,
            "mean_auc": 0.8797,
            "std_auc": 0.0076,
            "folds": [78.14, 77.91, 80.13, 78.56, 81.67]
        },
        "scaffold_split": {
            "accuracy": 70.98,
            "roc_auc": 0.7730,
            "explanation": "Murcko scaffold split tests generalization to structurally novel compounds. The ~10% drop indicates structural similarity bias in training/test splits."
        },
        "benchmarks": [
            {"method": "VEGA CAESAR", "accuracy": 59.57, "source": "Regulatory screening tool"},
            {"method": "P&G DART", "accuracy": 70.10, "source": "Regulatory screening tool"},
            {"method": "Paper GCN (2025)", "accuracy": 81.19, "source": "Lee et al., Nature Sci. Reports"},
            {"method": "DARTToxxAI RF (Internal)", "accuracy": 83.50, "source": "This work (internal)"},
            {"method": "DARTToxxAI RF (External)", "accuracy": 89.67, "source": "This work (external)"}
        ],
        "molecular_complexity": {
            "training_mean_heavy_atoms": 18.6,
            "training_mean_molwt": 291.6,
            "external_mean_heavy_atoms": 24.0,
            "external_mean_molwt": 346.0
        }
    }
