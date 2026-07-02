import os
import logging
import joblib

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("model_loader")

MODEL_PATH = os.path.join(os.path.dirname(__file__), "rf_model.pkl")
SCALER_PATH = os.path.join(os.path.dirname(__file__), "scaler.pkl")
SELECTOR_PATH = os.path.join(os.path.dirname(__file__), "selector.pkl")

_model = None
_scaler = None
_selector = None

def load_model_artifacts():
    global _model, _scaler, _selector
    
    # Load Main Model
    if os.path.exists(MODEL_PATH):
        try:
            logger.info(f"Loading Random Forest model from {MODEL_PATH}...")
            _model = joblib.load(MODEL_PATH)
            logger.info("Random Forest model successfully loaded.")
        except Exception as e:
            logger.error(f"Failed to load Random Forest model: {e}")
            _model = None
    else:
        logger.warning(f"rf_model.pkl not found at {MODEL_PATH}. Prediction features will be disabled.")
        _model = None

    # Load Scaler if present (optional, in case custom scaler was used in notebook)
    if os.path.exists(SCALER_PATH):
        try:
            logger.info(f"Loading scaler from {SCALER_PATH}...")
            _scaler = joblib.load(SCALER_PATH)
            logger.info("Scaler successfully loaded.")
        except Exception as e:
            logger.error(f"Failed to load scaler: {e}")
            _scaler = None
            
    # Load Selector if present (optional, in case custom feature selector was used in notebook)
    if os.path.exists(SELECTOR_PATH):
        try:
            logger.info(f"Loading selector from {SELECTOR_PATH}...")
            _selector = joblib.load(SELECTOR_PATH)
            logger.info("Selector successfully loaded.")
        except Exception as e:
            logger.error(f"Failed to load selector: {e}")
            _selector = None

def get_model():
    return _model

def get_scaler():
    return _scaler

def get_selector():
    return _selector

def is_model_loaded() -> bool:
    return _model is not None
