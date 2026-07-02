export interface MolecularProperties {
  Formula: string;
  MolWt: number;
  MolLogP: number;
  TPSA: number;
  NumHDonors: number;
  NumHAcceptors: number;
  NumRotatableBonds: number;
  HeavyAtomCount: number;
  RingCount: number;
  NumAromaticRings: number;
  FractionCSP3: number;
  NumHeteroatoms: number;
  NumSaturatedRings: number;
  NumAliphaticRings: number;
  CalcNumBridgeheadAtoms: number;
  CalcNumSpiroAtoms: number;
  MolMR: number;
  MaxPartialCharge: number;
  MinPartialCharge: number;
  MaxAbsPartialCharge: number;
  MinAbsPartialCharge: number;
}

export interface PredictionResult {
  smiles: string;
  prediction: "TOXIC" | "NON_TOXIC" | "INVALID" | "ERROR";
  label: number;
  toxic_probability: number;
  nontoxic_probability: number;
  confidence: number;
  risk_level: string;
  molecular_properties: MolecularProperties;
  molecular_image_base64: string;
  model_version: string;
  timestamp: string;
  processing_time_ms: number;
  ai_interpretation: string;
  feature_contributions?: Record<string, number>;
}

export interface ModelInfo {
  name: string;
  n_estimators: number;
  features: number;
  training_samples: number;
  internal_accuracy: number;
  external_accuracy: number;
}

export interface DatasetDetails {
  source: string;
  doi?: string;
  original_count: number;
  deduplicated_count?: number;
  deduplicated_clean_count?: number;
  removed_duplicates?: number;
  contradictory_labels_removed?: number;
  toxic_count?: number;
  toxic_percentage: number;
  nontoxic_count?: number;
  nontoxic_percentage: number;
  missing_values?: number;
  valid_smiles_percentage?: number;
  training_split_count?: number;
  testing_split_count?: number;
  overlap_removed?: number;
}

export interface DatasetInfoResponse {
  dartqsar: DatasetDetails;
  external_validation: DatasetDetails;
}
