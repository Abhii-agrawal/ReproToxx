# ReproToxx AI — Reproductive Toxicity Prediction Platform

ReproToxx AI is a production-quality, full-stack web application designed for predicting whether chemical compounds are reproductively toxic or non-toxic based on their SMILES strings. It incorporates a machine learning model built on ECFP4 molecular fingerprints and key physical molecular descriptors.

## Results & Validation

The underlying model is a **Random Forest Classifier** composed of 500 trees. Performance metrics evaluated in our work match the benchmarks below:

| Validation Split | Accuracy | ROC-AUC | Description |
| :--- | :---: | :---: | :--- |
| **Internal Test Set** (20% holdout) | 83.50% | 0.8952 | Stratified 80-20 holdout split |
| **Scaffold Split** (Murcko Scaffolds) | 70.98% | 0.7730 | Generalization test to structurally novel compounds |
| **5-Fold Cross-Validation** | 79.28% ± 1.42% | 0.8797 | Robust evaluation across training folds |
| **External Validation Set** (Overlap Cleaned) | 89.67% | 0.9458 | Independent validation dataset (1,414 compounds) |

## Setup

### Prerequisites
- **Python** 3.10+
- **Node.js** 18+
- **Docker & Docker Compose** (optional, recommended for quick start)

### Model File Installation
For predictions to run, place your trained Random Forest classifier model file at:
```bash
backend/models/rf_model.pkl
```
*(Optional preprocessors like `scaler.pkl` or `selector.pkl` can also be placed in the same directory if used in your training notebook).*

---

### Quick Start (Docker)

To launch the entire platform (Frontend on `http://localhost:3000`, Backend on `http://localhost:8000`) in containerized environments:
```bash
docker-compose up --build
```

---

### Manual Development Setup

#### 1. Backend Setup
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Place the `rf_model.pkl` in the `models/` directory.
5. Run the FastAPI development server:
   ```bash
   python main.py
   ```

#### 2. Frontend Setup
1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```
4. Access the web interface at `http://localhost:3000`.

---

## Research Reference

If using this platform, please refer to the original dataset and GCN methodology from:
- **Lee et al.** *"Prediction of reproductive and developmental toxicity using attention and gate augmented GCN."* **Nature Scientific Reports**, May 2025.
- **DOI:** [10.1038/s41598-025-02590-y](https://doi.org/10.1038/s41598-025-02590-y)

---

## Disclaimer

**For research purposes only.** This software is a probabilistic screening tool. It is not intended to replace laboratory-based toxicological assays (in vivo/in vitro), regulatory submissions (such as under EU REACH or US EPA), or clinical decision-making. All model outputs must be validated by qualified toxicologists.
