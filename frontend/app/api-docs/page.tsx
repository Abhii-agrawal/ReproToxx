"use client";

import React, { useState } from "react";
import { api } from "@/lib/api";
import { Code2, Play, ChevronRight, ChevronDown, CheckCircle, RefreshCw } from "lucide-react";

interface EndpointInfo {
  method: "GET" | "POST";
  path: string;
  summary: string;
  requestBody?: string;
  responseBody: string;
  tryable: boolean;
  tryPayload?: any;
}

export default function ApiDocs() {
  const [activeTab, setActiveTab] = useState<number | null>(0);
  const [tryResults, setTryResults] = useState<Record<string, { loading: boolean; data: any; error: any }>>({});

  const endpoints: EndpointInfo[] = [
    {
      method: "GET",
      path: "/api/health",
      summary: "Checks the status of the service and indicates if the Random Forest model is successfully loaded.",
      responseBody: JSON.stringify({
        status: "healthy",
        model_loaded: true,
        version: "1.0.0"
      }, null, 2),
      tryable: true
    },
    {
      method: "GET",
      path: "/api/model/info",
      summary: "Returns the configuration hyperparameters and target accuracy specifications of the Random Forest model.",
      responseBody: JSON.stringify({
        name: "Random Forest Classifier (Improved)",
        n_estimators: 500,
        features: 2068,
        training_samples: 3602,
        internal_accuracy: 0.8350,
        external_accuracy: 0.8967
      }, null, 2),
      tryable: true
    },
    {
      method: "GET",
      path: "/api/performance",
      summary: "Returns the complete set of validation metrics (F1-score, Recall, ROC-AUC, MCC, folds, benchmarks).",
      responseBody: JSON.stringify({
        internal_test: {
          accuracy: 83.50,
          precision: 83.24,
          recall: 87.45,
          f1_score: 0.8529,
          roc_auc: 0.8952,
          mcc: 0.6663,
          specificity: 78.95,
          confusion_matrix: { tp: 382, tn: 370, fp: 39, fn: 110 }
        },
        external_validation: {
          accuracy: 89.67,
          precision: 90.65,
          recall: 92.16,
          f1_score: 0.9140,
          roc_auc: 0.9458,
          mcc: 0.8021,
          specificity: 86.01,
          confusion_matrix: { tp: 776, tn: 492, fp: 80, fn: 66 },
          confidence_analysis: { high_conf_correct: 828, high_conf_incorrect: 33, reliability_pct: 96.2 }
        }
      }, null, 2),
      tryable: true
    },
    {
      method: "GET",
      path: "/api/dataset/info",
      summary: "Returns statistical properties and Overlap deduplication reports for training and validation datasets.",
      responseBody: JSON.stringify({
        dartqsar: {
          original_count: 4514,
          deduplicated_count: 4503,
          removed_duplicates: 11,
          toxic_percentage: 54.7,
          nontoxic_percentage: 45.3
        },
        external_validation: {
          original_count: 2154,
          deduplicated_clean_count: 1414,
          overlap_removed: 739
        }
      }, null, 2),
      tryable: true
    },
    {
      method: "POST",
      path: "/api/validate/smiles",
      summary: "Validates a SMILES string structural integrity using RDKit's chemical parser.",
      requestBody: JSON.stringify({
        smiles: "CC(=O)Oc1ccccc1C(=O)O"
      }, null, 2),
      responseBody: JSON.stringify({
        valid: true,
        reason: "Valid SMILES structure"
      }, null, 2),
      tryable: true,
      tryPayload: { smiles: "CC(=O)Oc1ccccc1C(=O)O" }
    },
    {
      method: "POST",
      path: "/api/predict",
      summary: "Evaluates a SMILES string, running feature extraction and Random Forest predictions.",
      requestBody: JSON.stringify({
        smiles: "CCO"
      }, null, 2),
      responseBody: JSON.stringify({
        smiles: "CCO",
        prediction: "NON_TOXIC",
        label: 0,
        toxic_probability: 0.12,
        nontoxic_probability: 0.88,
        confidence: 88.0,
        risk_level: "Very Low Risk",
        molecular_properties: {
          Formula: "C2H6O",
          MolWt: 46.07,
          MolLogP: -0.001,
          TPSA: 20.23,
          NumHDonors: 1,
          NumHAcceptors: 1,
          NumRotatableBonds: 0
        },
        molecular_image_base64: "[base64 PNG string]",
        model_version: "RF-Improved-v1.0",
        timestamp: "2026-07-01T12:00:00Z",
        processing_time_ms: 12.5,
        ai_interpretation: "ReproToxx AI predicts this compound is non-toxic to reproductive systems..."
      }, null, 2),
      tryable: true,
      tryPayload: { smiles: "CCO" }
    },
    {
      method: "POST",
      path: "/api/report/pdf",
      summary: "Accepts a prediction response object and returns a compiled professional scientific PDF report download.",
      requestBody: JSON.stringify({
        smiles: "CCO",
        prediction: "NON_TOXIC",
        label: 0,
        toxic_probability: 0.12,
        nontoxic_probability: 0.88,
        confidence: 88.0,
        risk_level: "Very Low Risk",
        molecular_properties: { Formula: "C2H6O" },
        molecular_image_base64: "[base64 PNG string]",
        model_version: "RF-Improved-v1.0",
        timestamp: "2026-07-01T12:00:00Z",
        processing_time_ms: 12.5,
        ai_interpretation: "ReproToxx AI predicts this compound is non-toxic..."
      }, null, 2),
      responseBody: "Binary File Stream (application/pdf)",
      tryable: false
    }
  ];

  const handleTryIt = async (idx: number, endpoint: EndpointInfo) => {
    const key = `${endpoint.method}_${endpoint.path}`;
    setTryResults((prev) => ({ ...prev, [key]: { loading: true, data: null, error: null } }));

    try {
      let res;
      if (endpoint.method === "GET") {
        res = await api.get(endpoint.path);
      } else {
        res = await api.post(endpoint.path, endpoint.tryPayload);
      }
      setTryResults((prev) => ({ ...prev, [key]: { loading: false, data: res.data, error: null } }));
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || err.message || "Failed to execute request.";
      setTryResults((prev) => ({ ...prev, [key]: { loading: false, data: null, error: errMsg } }));
    }
  };

  const getMethodColor = (method: "GET" | "POST") => {
    return method === "GET"
      ? "bg-emerald-50 text-success-green border-emerald-250 dark:bg-emerald-950/20"
      : "bg-blue-50 text-primary-blue border-blue-250 dark:bg-blue-950/20";
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-8">
      {/* Title */}
      <div className="space-y-2 border-b border-border-base pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-4xl flex items-center space-x-3">
          <Code2 className="w-8 h-8 text-primary-blue" />
          <span>Interactive API Reference</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Swagger-style documentation. Query endpoints in real time to inspect molecular parameters and JSON responses.
        </p>
      </div>

      {/* Endpoint list */}
      <div className="space-y-4">
        {endpoints.map((ep, idx) => {
          const isOpen = activeTab === idx;
          const key = `${ep.method}_${ep.path}`;
          const result = tryResults[key];

          return (
            <div
              key={key}
              className="rounded-2xl border border-border-base bg-bg-surface overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Header Toggle */}
              <button
                onClick={() => setActiveTab(isOpen ? null : idx)}
                className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-4 text-left hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors focus:outline-none gap-3"
              >
                <div className="flex items-center space-x-3">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded border font-mono ${getMethodColor(ep.method)}`}>
                    {ep.method}
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-bold text-slate-850 dark:text-slate-200">
                    {ep.path}
                  </span>
                </div>
                <div className="flex items-center space-x-2.5 text-xs text-slate-450 dark:text-slate-400">
                  <span className="truncate max-w-[200px] sm:max-w-xs">{ep.summary}</span>
                  {isOpen ? <ChevronDown className="w-4 h-4 flex-shrink-0" /> : <ChevronRight className="w-4 h-4 flex-shrink-0" />}
                </div>
              </button>

              {/* Collapsible details */}
              {isOpen && (
                <div className="p-4 border-t border-border-base bg-bg-base/30 space-y-4 animate-fade-in text-xs">
                  {/* Summary */}
                  <div>
                    <h4 className="font-bold text-slate-500 uppercase tracking-widest mb-1">Description</h4>
                    <p className="text-slate-600 dark:text-slate-400 leading-normal">{ep.summary}</p>
                  </div>

                  {/* Request Body */}
                  {ep.requestBody && (
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-500 uppercase tracking-widest">Example Request Body (JSON)</h4>
                      <pre className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono overflow-x-auto text-[11px] leading-relaxed">
                        {ep.requestBody}
                      </pre>
                    </div>
                  )}

                  {/* Response Model */}
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-500 uppercase tracking-widest">Example Response Payload</h4>
                    <pre className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono overflow-x-auto text-[11px] leading-relaxed">
                      {ep.responseBody}
                    </pre>
                  </div>

                  {/* Try it Out Section */}
                  {ep.tryable && (
                    <div className="pt-4 border-t border-border-base space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-500 uppercase tracking-widest">Interactive API Execution</h4>
                        <button
                          onClick={() => handleTryIt(idx, ep)}
                          disabled={result?.loading}
                          className="flex items-center space-x-1.5 px-3 py-1.5 bg-primary-blue hover:opacity-95 disabled:opacity-50 text-white rounded-lg font-semibold text-xs shadow"
                        >
                          {result?.loading ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-current" />
                          )}
                          <span>Send Request</span>
                        </button>
                      </div>

                      {/* Try it Payload editor for post */}
                      {ep.tryPayload && (
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-400 font-bold uppercase">Payload inputs</span>
                          <textarea
                            value={JSON.stringify(ep.tryPayload, null, 2)}
                            onChange={(e) => {
                              try {
                                ep.tryPayload = JSON.parse(e.target.value);
                              } catch (err) {}
                            }}
                            className="w-full p-2.5 rounded-xl border border-border-base bg-bg-base font-mono text-[11px] outline-none"
                            rows={3}
                          />
                        </div>
                      )}

                      {/* Try Results */}
                      {result && (
                        <div className="space-y-1.5 animate-fade-in">
                          <span className="text-[10px] text-slate-400 font-bold uppercase">API Response Output</span>
                          {result.data && (
                            <pre className="p-3 bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 rounded-xl font-mono overflow-x-auto text-[11px] leading-relaxed">
                              {JSON.stringify(result.data, null, 2)}
                            </pre>
                          )}
                          {result.error && (
                            <pre className="p-3 bg-red-950/20 border border-red-900/30 text-danger-red rounded-xl font-mono overflow-x-auto text-[11px] leading-relaxed">
                              Error: {JSON.stringify(result.error, null, 2)}
                            </pre>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
