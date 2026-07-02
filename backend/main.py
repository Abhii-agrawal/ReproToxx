import os
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models.model_loader import load_model_artifacts
from api.health import router as health_router
from api.performance import router as performance_router
from api.predict import router as predict_router
from api.batch import router as batch_router
from api.report import router as report_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("main")

app = FastAPI(
    title="ReproToxx AI Backend",
    description="REST API for predicting reproductive toxicity of chemical compounds from SMILES strings",
    version="1.0.0"
)

# CORS configuration
cors_origins_str = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
origins = [origin.strip() for origin in cors_origins_str.split(",") if origin.strip()]
# Fallback to wildcard in development if empty
if not origins:
    origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes with /api prefix
app.include_router(health_router, prefix="/api", tags=["Metadata & Health"])
app.include_router(performance_router, prefix="/api", tags=["Performance Metrics"])
app.include_router(predict_router, prefix="/api", tags=["Toxicity Predictions"])
app.include_router(batch_router, prefix="/api", tags=["Batch Predictions"])
app.include_router(report_router, prefix="/api", tags=["Reports"])

@app.on_event("startup")
def startup_event():
    logger.info("Initializing ReproToxx AI Backend services...")
    load_model_artifacts()
    logger.info("Service initialized.")

@app.get("/")
def read_root():
    return {
        "message": "Welcome to ReproToxx AI Backend",
        "docs_url": "/docs",
        "health_check": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
