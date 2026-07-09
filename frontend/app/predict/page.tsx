"use client";

import React, { useState, useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { PredictionResult } from "@/types";
import PipelineAnimation from "@/components/animations/PipelineAnimation";
import Toast from "@/components/ui/Toast";
import axios from "axios";
import {
  HelpCircle,
  Clipboard,
  X,
  FileDown,
  Copy,
  RefreshCw,
  History,
  UploadCloud,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle,
  FileText,
  Search,
  Trash2,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const EXAMPLE_MOLECULES = [
  { name: "Ibuprofen (Non-toxic)", smiles: "CC(C)Cc1ccc(cc1)C(C)C(=O)O" },
  { name: "Diethyl Phthalate (Toxic)", smiles: "CCOC(=O)c1ccccc1C(=O)OCC" },
  { name: "Aspirin (Non-toxic)", smiles: "CC(=O)Oc1ccccc1C(=O)O" }
];

export default function Predict() {
  const { history, addPrediction, deletePrediction, clearHistory } = useStore();
  const [mounted, setMounted] = useState(false);

  // Form State
  const [smiles, setSmiles] = useState("");
  const [isValidSmiles, setIsValidSmiles] = useState<boolean | null>(null);
  const [validationMessage, setValidationMessage] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  // Inference state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);
  const [apiResult, setApiResult] = useState<PredictionResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Batch upload state
  const [isBatchOpen, setIsBatchOpen] = useState(false);
  const [isBatchLoading, setIsBatchLoading] = useState(false);
  const [batchResults, setBatchResults] = useState<PredictionResult[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // History / filter states
  const [historySearch, setHistorySearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState("all"); // all, toxic, nontoxic, highconf, lowconf

  // UI Toast feedback
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "warning" | "info" } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Real-time SMILES Validation
  useEffect(() => {
    if (!smiles.trim()) {
      setIsValidSmiles(null);
      setValidationMessage("");
      return;
    }

    const timer = setTimeout(async () => {
      setIsValidating(true);
      try {
        const res = await api.post("/api/validate/smiles", { smiles });
        setIsValidSmiles(res.data.valid);
        setValidationMessage(res.data.reason || (res.data.valid ? "Valid SMILES structure" : "Invalid structure"));
      } catch (err) {
        setIsValidSmiles(false);
        setValidationMessage("Failed to validate SMILES structure.");
      } finally {
        setIsValidating(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [smiles]);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!smiles.trim()) return;

    setIsAnalyzing(true);
    setApiError(null);
    setApiResult(null);
    setIsPipelineRunning(true);

    try {
      const res = await api.post("/api/predict", { smiles });
      // Store API result inside local state to read when pipeline finishes
      setApiResult(res.data);
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || "Prediction request failed. Check server status.";
      setApiError(errMsg);
      setIsPipelineRunning(false);
      setIsAnalyzing(false);
      setToast({ message: errMsg, type: "error" });
    }
  };

  // Triggers once the 8-step pipeline loader completes
  const handlePipelineComplete = () => {
    setIsPipelineRunning(false);
    setIsAnalyzing(false);
    if (apiResult) {
      addPrediction(apiResult);
      setToast({ message: "Molecule analyzed successfully!", type: "success" });
    }
  };

  // Clipboard Utilities
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setSmiles(text);
      setToast({ message: "Pasted from clipboard", type: "info" });
    } catch (err) {
      setToast({ message: "Could not access clipboard", type: "warning" });
    }
  };

  const handleSearchPubChem = async () => {
    if (!smiles.trim()) return;
    setIsSearchLoading(true);
    setToast({ message: "Querying PubChem database...", type: "info" });
    try {
      const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(smiles.trim())}/property/CanonicalSMILES,ConnectivitySMILES/JSON`;
      const response = await axios.get(url);
      const props = response.data?.PropertyTable?.Properties?.[0];
      const smileVal = props?.CanonicalSMILES || props?.ConnectivitySMILES;
      if (smileVal) {
        setSmiles(smileVal);
        setToast({ message: `Resolved "${smiles.trim()}" to SMILES!`, type: "success" });
      } else {
        setToast({ message: `Could not find chemical structure for "${smiles.trim()}"`, type: "warning" });
      }
    } catch (err) {
      setToast({ message: "Unable to find chemical structure by name.", type: "error" });
    } finally {
      setIsSearchLoading(false);
    }
  };

  const handleCopyResult = (text: string) => {
    navigator.clipboard.writeText(text);
    setToast({ message: "Result copied to clipboard!", type: "success" });
  };

  const handleDownloadPDF = async (result: PredictionResult) => {
    try {
      setToast({ message: "Compiling PDF report...", type: "info" });
      const response = await api.post("/api/report/pdf", result, {
        responseType: "blob"
      });
      const file = new Blob([response.data], { type: "application/pdf" });
      const fileURL = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = fileURL;
      link.setAttribute("download", `DARTToxxAI_Report_${result.smiles.slice(0, 8)}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      setToast({ message: "PDF downloaded successfully", type: "success" });
    } catch (err) {
      setToast({ message: "Failed to download PDF report", type: "error" });
    }
  };

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processBatchFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processBatchFile(e.target.files[0]);
    }
  };

  const processBatchFile = async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "csv" && ext !== "xlsx" && ext !== "xls") {
      setToast({ message: "Unsupported format. Upload CSV or Excel file.", type: "error" });
      return;
    }

    setIsBatchLoading(true);
    setToast({ message: "Processing batch file...", type: "info" });

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/api/predict/batch", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setBatchResults(res.data);
      setToast({ message: `Successfully screened ${res.data.length} compounds`, type: "success" });
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || "Batch processing failed.";
      setToast({ message: errMsg, type: "error" });
    } finally {
      setIsBatchLoading(false);
    }
  };

  const exportBatchToCSV = () => {
    if (batchResults.length === 0) return;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "SMILES,Prediction,Probability,Confidence,Risk Level\n";
    
    batchResults.forEach((r) => {
      csvContent += `"${r.smiles}","${r.prediction}",${r.toxic_probability.toFixed(4)},${r.confidence.toFixed(1)}%,"${r.risk_level}"\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "darttoxxai_batch_results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export History to CSV
  const exportHistoryToCSV = () => {
    if (history.length === 0) return;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Timestamp,SMILES,Prediction,Confidence,Risk Level,MolWt,LogP,TPSA\n";
    
    history.forEach((r) => {
      csvContent += `"${r.timestamp}","${r.smiles}","${r.prediction}",${r.confidence.toFixed(1)}%,"${r.risk_level}",${r.molecular_properties.MolWt || 0},${r.molecular_properties.MolLogP || 0},${r.molecular_properties.TPSA || 0}\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "darttoxxai_prediction_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // History Filtering
  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.smiles.toLowerCase().includes(historySearch.toLowerCase());
    
    if (!matchesSearch) return false;
    
    switch (historyFilter) {
      case "toxic":
        return item.label === 1;
      case "nontoxic":
        return item.label === 0;
      case "highconf":
        return item.confidence >= 85;
      case "lowconf":
        return item.confidence < 60;
      default:
        return true;
    }
  });

  // Circle Gauge calculations
  const getGaugeProps = (pct: number) => {
    const radius = 40;
    const strokeWidth = 6;
    const circ = 2 * Math.PI * radius;
    const strokeOffset = circ - (pct / 100) * circ;
    
    let strokeColor = "text-danger-red";
    if (pct >= 80) strokeColor = "text-success-green";
    else if (pct >= 60) strokeColor = "text-warning-yellow";
    
    return { circ, strokeOffset, strokeColor, strokeWidth, radius };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow">
      {mounted && toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header title */}
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
          Molecular Toxicity Assessment
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base">
          Input a SMILES string to analyze chemical structures and predict reproductive endpoints.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Input & Result (7 cols) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Main Predictor Form */}
          <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Compound Input</h2>
            
            <form onSubmit={handlePredict} className="space-y-4">
              <div className="relative">
                <textarea
                  value={smiles}
                  onChange={(e) => setSmiles(e.target.value)}
                  placeholder="Enter SMILES string... e.g. CC(=O)Oc1ccccc1C(=O)O"
                  disabled={isAnalyzing}
                  className="w-full h-28 p-4 rounded-xl border border-border-base bg-bg-base font-mono text-sm leading-relaxed outline-none focus:border-primary-blue/60 focus:ring-1 focus:ring-primary-blue/30 resize-none transition-all"
                  maxLength={500}
                />
                
                {/* Float helper buttons inside Textarea */}
                <div className="absolute bottom-3 right-3 flex items-center space-x-2">
                  {smiles && (
                    <button
                      type="button"
                      onClick={() => setSmiles("")}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handlePaste}
                    title="Paste from clipboard"
                    className="p-1.5 rounded-lg border border-border-base bg-bg-surface hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                  >
                    <Clipboard className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Real-time validator badge */}
              {smiles && (
                <div className="flex items-center space-x-2 text-xs font-semibold">
                  {isValidating ? (
                    <span className="text-slate-400 flex items-center space-x-1 animate-pulse">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Validating structure...</span>
                    </span>
                  ) : isValidSmiles ? (
                    <span className="text-success-green flex items-center space-x-1 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 px-2 py-0.5 rounded-full">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>{validationMessage}</span>
                    </span>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full">
                      <span className="text-danger-red flex items-center space-x-1 bg-red-50 dark:bg-red-950/20 border border-red-200/50 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>{validationMessage}</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleSearchPubChem}
                        disabled={isSearchLoading}
                        className="text-primary-blue dark:text-sky-400 hover:underline flex items-center space-x-1 text-xs font-bold sm:ml-auto"
                      >
                        {isSearchLoading ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Search className="w-3 h-3" />
                        )}
                        <span>Resolve name via PubChem</span>
                      </button>
                    </div>
                  )}
                  {!isValidSmiles && smiles && (
                    <span className="text-slate-400 ml-auto">{smiles.length} chars</span>
                  )}
                </div>
              )}

              {/* Sample Chemicals Pills */}
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-400">Example Compounds:</div>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_MOLECULES.map((mol) => (
                    <button
                      key={mol.name}
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => setSmiles(mol.smiles)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                        smiles === mol.smiles
                          ? "bg-primary-blue/10 border-primary-blue/40 text-primary-blue dark:text-sky-400 font-semibold"
                          : "border-border-base bg-bg-base text-slate-500 hover:border-slate-300 dark:hover:border-slate-600"
                      }`}
                    >
                      {mol.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Predict button */}
              <button
                type="submit"
                disabled={isAnalyzing || !smiles.trim() || isValidSmiles === false}
                className="w-full py-3.5 rounded-xl font-medium text-white bg-gradient-to-r from-primary-blue to-secondary-purple shadow-md hover:shadow-lg disabled:opacity-50 hover:scale-[1.005] active:scale-[0.995] transition-all flex items-center justify-center space-x-2"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Analyzing Molecule...</span>
                  </>
                ) : (
                  <span>Analyze Molecule</span>
                )}
              </button>
            </form>
          </div>

          {/* Pipeline Loader Overlay */}
          <AnimatePresence>
            {isPipelineRunning && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="py-6"
              >
                <PipelineAnimation
                  onComplete={handlePipelineComplete}
                  isError={!!apiError}
                  errorMessage={apiError || ""}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* PREDICTION RESULT CARD */}
          {!isPipelineRunning && apiResult && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-6"
            >
              {/* Header result */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-border-base pb-4 gap-4">
                <div>
                  <div className="text-xs text-slate-400 font-semibold">CLASSIFICATION</div>
                  <div className="flex items-center space-x-2.5 mt-1">
                    <span
                      className={`text-xl sm:text-2xl font-extrabold px-4 py-1.5 rounded-xl border ${
                        apiResult.label === 1
                          ? "bg-red-50 dark:bg-red-950/20 border-red-200/50 text-danger-red"
                          : "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/50 text-success-green"
                      }`}
                    >
                      {apiResult.prediction.replace("_", "-")}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                      Random Forest (500 trees)
                    </span>
                  </div>
                </div>

                <div className="text-right sm:text-left">
                  <div className="text-xs text-slate-400 font-semibold">ANALYSIS TIME</div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">
                    {new Date(apiResult.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Low Confidence Warning */}
              {apiResult.confidence < 70 && (
                <div className="p-4 border border-warning-yellow/30 bg-amber-500/10 rounded-xl flex items-center space-x-2 text-warning-yellow">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 text-warning-yellow" />
                  <span className="text-xs font-bold uppercase tracking-wider">Low confidence — manual review recommended</span>
                </div>
              )}

              {/* Stats & Gauge Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                {/* Circular Gauge */}
                <div className="flex flex-col items-center justify-center p-4 border border-border-base rounded-xl bg-bg-base relative">
                  {(() => {
                    const { circ, strokeOffset, strokeColor, strokeWidth, radius } = getGaugeProps(apiResult.confidence);
                    return (
                      <div className="relative w-24 h-24 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          {/* Background Track */}
                          <circle
                            cx="48"
                            cy="48"
                            r={radius}
                            className="stroke-slate-100 dark:stroke-slate-800 fill-none"
                            strokeWidth={strokeWidth}
                          />
                          {/* Colored arc indicator */}
                          <circle
                            cx="48"
                            cy="48"
                            r={radius}
                            className={`${strokeColor} fill-none transition-all duration-1000 ease-out`}
                            strokeWidth={strokeWidth}
                            strokeDasharray={circ}
                            strokeDashoffset={strokeOffset}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-base font-extrabold text-slate-800 dark:text-white leading-none">
                            {apiResult.confidence.toFixed(1)}%
                          </span>
                          <span className="text-[9px] text-slate-400 mt-0.5">Confident</span>
                        </div>
                      </div>
                    );
                  })()}
                  <span className="text-xs font-semibold text-slate-400 mt-2">Model Confidence</span>
                </div>

                {/* Probabilities */}
                <div className="md:col-span-2 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
                      <span>Toxic Probability</span>
                      <span className="text-danger-red">{ (apiResult.toxic_probability * 100).toFixed(1) }%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-danger-red rounded-full"
                        style={{ width: `${apiResult.toxic_probability * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
                      <span>Non-toxic Probability</span>
                      <span className="text-success-green">{ (apiResult.nontoxic_probability * 100).toFixed(1) }%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-success-green rounded-full"
                        style={{ width: `${apiResult.nontoxic_probability * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Risk Level Badge */}
              <div className="flex items-center space-x-3 p-4 rounded-xl border border-border-base bg-bg-base">
                <span className="text-xs font-semibold text-slate-400 uppercase">Risk Categorization</span>
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                    apiResult.risk_level.includes("High")
                      ? "bg-red-50 border border-red-200/50 text-danger-red dark:bg-red-950/20"
                      : apiResult.risk_level.includes("Low")
                      ? "bg-emerald-50 border border-emerald-200/50 text-success-green dark:bg-emerald-950/20"
                      : "bg-amber-50 border border-amber-200/50 text-warning-yellow dark:bg-amber-950/20"
                  }`}
                >
                  {apiResult.risk_level}
                </span>
              </div>

              {/* AI Analysis Panel */}
              <div className="p-4 rounded-xl border border-border-base bg-bg-base/60 space-y-2">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  AI Interpretation Summary
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {apiResult.ai_interpretation}
                </p>
              </div>
              
              {/* Top 5 Molecular Feature Contributions */}
              {apiResult.feature_contributions && (
                <div className="p-4 rounded-xl border border-border-base bg-bg-base/60 space-y-3">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Top 5 Molecular Feature Contributions
                  </div>
                  <div className="space-y-2">
                    {Object.entries(apiResult.feature_contributions).map(([featureName, weight]) => (
                      <div key={featureName} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                          <span>{featureName}</span>
                          <span>{(weight * 100).toFixed(1)}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary-blue to-secondary-purple rounded-full animate-progress"
                            style={{ width: `${weight * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => handleDownloadPDF(apiResult)}
                  className="flex items-center space-x-1.5 px-4 py-2 text-xs font-medium text-white bg-primary-blue rounded-lg hover:opacity-95 shadow-sm"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Download Report (PDF)</span>
                </button>
                <button
                  onClick={() => handleCopyResult(`${apiResult.smiles}: ${apiResult.prediction} (${apiResult.confidence.toFixed(1)}% confidence)`)}
                  className="flex items-center space-x-1.5 px-4 py-2 text-xs font-medium border border-border-base bg-bg-surface hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copy Result</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* RIGHT COLUMN: Molecular Analysis Side Panel (5 cols) */}
        <div className="lg:col-span-5">
          <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-6 sticky top-24">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Molecular Analysis</h2>
            
            {apiResult ? (
              <div className="space-y-6">
                {/* 2D Molecular Image */}
                <div className="flex flex-col items-center justify-center p-4 border border-border-base rounded-xl bg-white max-w-sm mx-auto shadow-sm">
                  {apiResult.molecular_image_base64 ? (
                    <img
                      src={`data:image/png;base64,${apiResult.molecular_image_base64}`}
                      alt="2D Molecular Structure Representation"
                      className="w-full h-auto max-h-56 object-contain"
                    />
                  ) : (
                    <div className="w-full h-48 bg-slate-50 flex items-center justify-center text-slate-400 text-xs italic">
                      No structure drawn
                    </div>
                  )}
                  {apiResult.molecular_image_base64 && (
                    <a
                      href={`data:image/png;base64,${apiResult.molecular_image_base64}`}
                      download={`molecule_${apiResult.smiles.slice(0,8)}.png`}
                      className="mt-3 inline-flex items-center space-x-1 text-xs text-primary-blue hover:underline"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>Download Image</span>
                    </a>
                  )}
                </div>

                {/* Physicochemical Properties Table */}
                <div className="space-y-3">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Calculated Properties
                  </div>
                  
                  <div className="max-h-80 overflow-y-auto border border-border-base rounded-xl divide-y divide-border-base">
                    {(() => {
                      const props = apiResult.molecular_properties;
                      if (!props) return null;
                      
                      return Object.entries(props).map(([key, val]) => {
                        const valStr = typeof val === "number" ? val.toFixed(key === "FractionCSP3" || key === "MolLogP" || key === "MolMR" ? 2 : 0) : String(val);
                        return (
                          <div key={key} className="flex items-center justify-between p-3 text-xs">
                            <span className="font-semibold text-slate-500">{key}</span>
                            <span className="font-mono text-slate-800 dark:text-slate-200 font-bold bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded">
                              {valStr}
                            </span>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
                  These properties are calculated dynamically from the molecular structure using RDKit's descriptors library and concatenated with ECFP4 fingerprint vectors for machine learning inference.
                </div>
              </div>
            ) : (
              <div className="py-20 text-center space-y-3">
                <HelpCircle className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs mx-auto italic">
                  Enter a valid SMILES string on the left to trigger the feature engineering pipeline and prediction models.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BATCH PREDICTION SECTION */}
      <section className="mt-12">
        <div className="rounded-2xl border border-border-base bg-bg-surface overflow-hidden shadow-sm">
          {/* Section Header */}
          <button
            onClick={() => setIsBatchOpen(!isBatchOpen)}
            className="w-full flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-blue to-accent-cyan flex items-center justify-center text-white">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div className="text-left">
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Batch Prediction Screening</h3>
                <p className="text-xs text-slate-400">Screen up to 5000 molecules simultaneously using CSV or Excel files</p>
              </div>
            </div>
            {isBatchOpen ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
          </button>

          {isBatchOpen && (
            <div className="p-6 border-t border-border-base space-y-6 animate-fade-in">
              {/* File Dropzone */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                  dragActive
                    ? "border-primary-blue bg-primary-blue/5"
                    : "border-border-base bg-bg-base/40 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                />
                
                <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-3 animate-pulse-slow" />
                <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-300 mb-1">
                  Drag and drop your file here, or click to browse
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Supports CSV, XLS, and XLSX formats. The file must contain a column named "SMILES" (case-insensitive) with up to 5,000 compounds.
                </p>
              </div>

              {/* Batch Processing Status */}
              {isBatchLoading && (
                <div className="flex flex-col items-center justify-center py-10 space-y-3">
                  <RefreshCw className="w-8 h-8 text-primary-blue animate-spin" />
                  <span className="text-sm font-semibold text-slate-600">Screening molecular structures...</span>
                </div>
              )}

              {/* Results table */}
              {!isBatchLoading && batchResults.length > 0 && (
                <div className="space-y-4 animate-fade-in">
                  {/* Batch Summary Stats */}
                  {(() => {
                    const toxic = batchResults.filter((r) => r.prediction === "TOXIC").length;
                    const nontoxic = batchResults.filter((r) => r.prediction === "NON_TOXIC").length;
                    const uncertain = batchResults.filter((r) => r.confidence < 70).length;
                    
                    return (
                      <div className="grid grid-cols-3 gap-4 p-4 border border-border-base bg-bg-base/30 rounded-xl text-center text-xs">
                        <div className="p-2.5 rounded-lg border border-border-base bg-bg-surface/50 space-y-1">
                          <span className="text-slate-400 font-semibold uppercase block tracking-wider text-[9px]">Toxic Compounds</span>
                          <span className="text-lg font-extrabold text-danger-red block">{toxic}</span>
                        </div>
                        <div className="p-2.5 rounded-lg border border-border-base bg-bg-surface/50 space-y-1">
                          <span className="text-slate-400 font-semibold uppercase block tracking-wider text-[9px]">Non-Toxic Compounds</span>
                          <span className="text-lg font-extrabold text-success-green block">{nontoxic}</span>
                        </div>
                        <div className="p-2.5 rounded-lg border border-border-base bg-bg-surface/50 space-y-1">
                          <span className="text-slate-400 font-semibold uppercase block tracking-wider text-[9px]">Uncertain (&lt;70% Conf.)</span>
                          <span className="text-lg font-extrabold text-warning-yellow block">{uncertain}</span>
                        </div>
                      </div>
                    );
                  })()}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Screened Results ({batchResults.length})
                    </span>
                    <button
                      onClick={exportBatchToCSV}
                      className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-border-base text-xs font-semibold text-slate-600 dark:text-slate-300 bg-bg-base hover:bg-slate-50"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      <span>Export to CSV</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto border border-border-base rounded-xl">
                    <table className="w-full text-left text-xs divide-y divide-border-base">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                        <tr>
                          <th className="p-3.5">#</th>
                          <th className="p-3.5">SMILES</th>
                          <th className="p-3.5 text-center">Prediction</th>
                          <th className="p-3.5 text-center">Probability</th>
                          <th className="p-3.5 text-center">Confidence</th>
                          <th className="p-3.5 text-center">Risk Level</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-base font-mono">
                        {batchResults.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                            <td className="p-3.5 text-slate-400">{idx + 1}</td>
                            <td className="p-3.5 truncate max-w-xs">{item.smiles}</td>
                            <td className="p-3.5 text-center font-bold">
                              <span
                                className={`px-2 py-0.5 rounded-full ${
                                  item.prediction === "TOXIC"
                                    ? "bg-red-50 text-danger-red dark:bg-red-950/20"
                                    : item.prediction === "NON_TOXIC"
                                    ? "bg-emerald-50 text-success-green dark:bg-emerald-950/20"
                                    : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                {item.prediction}
                              </span>
                            </td>
                            <td className="p-3.5 text-center">{(item.toxic_probability * 100).toFixed(1)}%</td>
                            <td className="p-3.5 text-center">{item.confidence.toFixed(1)}%</td>
                            <td className="p-3.5 text-center font-bold font-sans">{item.risk_level}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* PREDICTION HISTORY SECTION */}
      <section className="mt-8">
        <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-border-base pb-4 gap-4">
            <div className="flex items-center space-x-2">
              <History className="w-5 h-5 text-slate-400" />
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Inference History</h3>
            </div>
            
            {history.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={exportHistoryToCSV}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-border-base text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Export History</span>
                </button>
                <button
                  onClick={clearHistory}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 hover:bg-red-50 text-xs font-semibold text-danger-red"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              </div>
            )}
          </div>

          {mounted && history.length > 0 ? (
            <div className="space-y-4">
              {/* Search & Filter bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Search */}
                <div className="relative flex-grow">
                  <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search history by SMILES..."
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-border-base bg-bg-base text-sm outline-none focus:border-primary-blue/60"
                  />
                </div>

                {/* Filters */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: "all", label: "All" },
                    { id: "toxic", label: "Toxic" },
                    { id: "nontoxic", label: "Non-Toxic" },
                    { id: "highconf", label: "High Conf (>85%)" },
                    { id: "lowconf", label: "Low Conf (<60%)" }
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setHistoryFilter(filter.id)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                        historyFilter === filter.id
                          ? "bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700 font-semibold"
                          : "border-border-base bg-bg-base text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* History Table */}
              {filteredHistory.length > 0 ? (
                <div className="overflow-x-auto border border-border-base rounded-xl">
                  <table className="w-full text-left text-xs divide-y divide-border-base">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                      <tr>
                        <th className="p-3.5">Timestamp</th>
                        <th className="p-3.5">SMILES</th>
                        <th className="p-3.5 text-center">Prediction</th>
                        <th className="p-3.5 text-center">Confidence</th>
                        <th className="p-3.5 text-center">Risk Level</th>
                        <th className="p-3.5 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-base font-mono">
                      {filteredHistory.slice(0, 20).map((item, idx) => (
                        <tr key={`${item.timestamp}-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                          <td className="p-3.5 text-slate-400 truncate max-w-[120px]" title={new Date(item.timestamp).toLocaleString()}>
                            {new Date(item.timestamp).toLocaleString()}
                          </td>
                          <td className="p-3.5 truncate max-w-xs" title={item.smiles}>{item.smiles}</td>
                          <td className="p-3.5 text-center font-bold">
                            <span
                              className={`px-2 py-0.5 rounded-full ${
                                item.prediction === "TOXIC"
                                  ? "bg-red-50 text-danger-red dark:bg-red-950/20"
                                  : "bg-emerald-50 text-success-green dark:bg-emerald-950/20"
                              }`}
                            >
                              {item.prediction}
                            </span>
                          </td>
                          <td className="p-3.5 text-center">{item.confidence.toFixed(1)}%</td>
                          <td className="p-3.5 text-center font-bold font-sans">{item.risk_level}</td>
                          <td className="p-3.5 text-center font-sans">
                            <div className="flex items-center justify-center space-x-2">
                              <button
                                onClick={() => {
                                  setSmiles(item.smiles);
                                  setApiResult(item);
                                }}
                                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-primary-blue"
                                title="Re-load prediction results"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDownloadPDF(item)}
                                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-emerald-500"
                                title="Download PDF report"
                              >
                                <FileDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deletePrediction(item.timestamp)}
                                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-danger-red"
                                title="Remove from history"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-10 text-center text-slate-400 italic">
                  No prediction history matches the active filters.
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 text-center text-slate-400 italic">
              No chemical compounds screened yet in this session. Run predictions above to compile a history list.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
