"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/lib/store";
import { PredictionResult } from "@/types";
import { api } from "@/lib/api";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import {
  BarChart3,
  TrendingUp,
  Percent,
  Activity,
  AlertTriangle,
  Info,
  ShieldCheck,
  Compass
} from "lucide-react";

// Pre-populated sample records to display if the session history is empty
const SAMPLE_RECORDS: PredictionResult[] = [
  {
    smiles: "CC(=O)Oc1ccccc1C(=O)O",
    prediction: "NON_TOXIC",
    label: 0,
    toxic_probability: 0.18,
    nontoxic_probability: 0.82,
    confidence: 82.0,
    risk_level: "Very Low Risk",
    timestamp: "2026-07-01T10:00:00Z",
    processing_time_ms: 12,
    ai_interpretation: "",
    molecular_properties: {} as any,
    molecular_image_base64: "",
    model_version: "RF-Improved-v1.0"
  },
  {
    smiles: "CC(C)Cc1ccc(cc1)C(C)C(=O)O",
    prediction: "NON_TOXIC",
    label: 0,
    toxic_probability: 0.28,
    nontoxic_probability: 0.72,
    confidence: 72.0,
    risk_level: "Low Risk",
    timestamp: "2026-07-01T10:05:00Z",
    processing_time_ms: 15,
    ai_interpretation: "",
    molecular_properties: {} as any,
    molecular_image_base64: "",
    model_version: "RF-Improved-v1.0"
  },
  {
    smiles: "CCCCOC(=O)c1ccccc1C(=O)OCCCC",
    prediction: "TOXIC",
    label: 1,
    toxic_probability: 0.89,
    nontoxic_probability: 0.11,
    confidence: 89.0,
    risk_level: "Very High Risk",
    timestamp: "2026-07-01T10:10:00Z",
    processing_time_ms: 14,
    ai_interpretation: "",
    molecular_properties: {} as any,
    molecular_image_base64: "",
    model_version: "RF-Improved-v1.0"
  },
  {
    smiles: "Cn1cnc2c1c(=O)n(c(=O)n2C)C",
    prediction: "NON_TOXIC",
    label: 0,
    toxic_probability: 0.35,
    nontoxic_probability: 0.65,
    confidence: 65.0,
    risk_level: "Low Risk",
    timestamp: "2026-07-01T10:15:00Z",
    processing_time_ms: 16,
    ai_interpretation: "",
    molecular_properties: {} as any,
    molecular_image_base64: "",
    model_version: "RF-Improved-v1.0"
  },
  {
    smiles: "CCO",
    prediction: "NON_TOXIC",
    label: 0,
    toxic_probability: 0.12,
    nontoxic_probability: 0.88,
    confidence: 88.0,
    risk_level: "Very Low Risk",
    timestamp: "2026-07-01T10:20:00Z",
    processing_time_ms: 9,
    ai_interpretation: "",
    molecular_properties: {} as any,
    molecular_image_base64: "",
    model_version: "RF-Improved-v1.0"
  },
  {
    smiles: "c1ccccc1",
    prediction: "NON_TOXIC",
    label: 0,
    toxic_probability: 0.44,
    nontoxic_probability: 0.56,
    confidence: 56.0,
    risk_level: "Medium Risk",
    timestamp: "2026-07-01T10:25:00Z",
    processing_time_ms: 10,
    ai_interpretation: "",
    molecular_properties: {} as any,
    molecular_image_base64: "",
    model_version: "RF-Improved-v1.0"
  },
  {
    smiles: "CN1CCCC1c2cccnc2",
    prediction: "TOXIC",
    label: 1,
    toxic_probability: 0.68,
    nontoxic_probability: 0.32,
    confidence: 68.0,
    risk_level: "High Risk",
    timestamp: "2026-07-01T10:30:00Z",
    processing_time_ms: 18,
    ai_interpretation: "",
    molecular_properties: {} as any,
    molecular_image_base64: "",
    model_version: "RF-Improved-v1.0"
  }
];

export default function Dashboard() {
  const { history } = useStore();
  const [mounted, setMounted] = useState(false);
  
  // Decide whether to show actual history or fallback sample records
  const isHistoryEmpty = history.length === 0;
  const dataRecords = isHistoryEmpty ? SAMPLE_RECORDS : history;

  useEffect(() => {
    setMounted(false); // Wait for hydration
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <Activity className="w-8 h-8 text-primary-blue animate-spin" />
      </div>
    );
  }

  // 1. KPI Computations
  const totalPredictions = dataRecords.length;
  const avgConfidence = dataRecords.reduce((acc, curr) => acc + curr.confidence, 0) / totalPredictions;
  const toxicCount = dataRecords.filter(r => r.label === 1).length;
  const nontoxicCount = dataRecords.filter(r => r.label === 0).length;
  const toxicPct = (toxicCount / totalPredictions) * 100;
  const nontoxicPct = (nontoxicCount / totalPredictions) * 100;

  // 2. Chart 1: Donut Prediction Distribution
  const pieData = [
    { name: "Toxic", value: toxicCount, color: "#DC2626" },
    { name: "Non-Toxic", value: nontoxicCount, color: "#059669" }
  ];

  // 3. Chart 2: Confidence bins (10% steps, from 50 to 100)
  const confidenceBins = [
    { range: "50-60%", count: 0 },
    { range: "60-70%", count: 0 },
    { range: "70-80%", count: 0 },
    { range: "80-90%", count: 0 },
    { range: "90-100%", count: 0 }
  ];
  dataRecords.forEach(r => {
    const conf = r.confidence;
    if (conf >= 90) confidenceBins[4].count++;
    else if (conf >= 80) confidenceBins[3].count++;
    else if (conf >= 70) confidenceBins[2].count++;
    else if (conf >= 60) confidenceBins[1].count++;
    else confidenceBins[0].count++;
  });

  // 4. Chart 3: Predictions over time (by index/session)
  const lineData = [...dataRecords].reverse().map((r, idx) => ({
    name: `compound ${idx + 1}`,
    toxic_prob: r.toxic_probability * 100,
    confidence: r.confidence
  }));

  // 5. Chart 4: Risk levels count
  const riskLevels = [
    { name: "Very Low", count: 0, color: "#10B981" },
    { name: "Low", count: 0, color: "#34D399" },
    { name: "Medium", count: 0, color: "#F59E0B" },
    { name: "High", count: 0, color: "#F87171" },
    { name: "Very High", count: 0, color: "#EF4444" }
  ];
  dataRecords.forEach(r => {
    const lvl = r.risk_level;
    if (lvl.includes("Very Low")) riskLevels[0].count++;
    else if (lvl.includes("Low")) riskLevels[1].count++;
    else if (lvl.includes("Medium")) riskLevels[2].count++;
    else if (lvl.includes("Very High")) riskLevels[4].count++;
    else if (lvl.includes("High")) riskLevels[3].count++;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-8">
      {/* Header title */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
            Analytics Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Overview of molecular screening, safety metrics, and historical model performance runs.
          </p>
        </div>
        
        {isHistoryEmpty && (
          <div className="flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-900/30 text-amber-800 dark:text-amber-300 text-xs font-semibold">
            <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>Showing sample data. Start analyzing compounds to see live metrics!</span>
          </div>
        )}
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1 */}
        <div className="p-5 rounded-2xl border border-border-base bg-bg-surface shadow-sm flex items-center space-x-4">
          <div className="p-3.5 rounded-xl bg-primary-blue/10 text-primary-blue">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Screened Compounds</div>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-0.5">{totalPredictions}</div>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="p-5 rounded-2xl border border-border-base bg-bg-surface shadow-sm flex items-center space-x-4">
          <div className="p-3.5 rounded-xl bg-secondary-purple/10 text-secondary-purple">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Mean Confidence</div>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-white mt-0.5">{avgConfidence.toFixed(1)}%</div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="p-5 rounded-2xl border border-border-base bg-bg-surface shadow-sm flex items-center space-x-4">
          <div className="p-3.5 rounded-xl bg-red-50 text-danger-red dark:bg-red-950/30">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Toxic predictions</div>
            <div className="text-2xl font-extrabold text-danger-red mt-0.5">
              {toxicCount} <span className="text-sm font-semibold text-slate-400">({toxicPct.toFixed(0)}%)</span>
            </div>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="p-5 rounded-2xl border border-border-base bg-bg-surface shadow-sm flex items-center space-x-4">
          <div className="p-3.5 rounded-xl bg-emerald-50 text-success-green dark:bg-emerald-950/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Non-Toxic predictions</div>
            <div className="text-2xl font-extrabold text-success-green mt-0.5">
              {nontoxicCount} <span className="text-sm font-semibold text-slate-400">({nontoxicPct.toFixed(0)}%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* CHARTS ROW 1: Donut & Bar chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Donut Chart */}
        <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Prediction Class Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} molecules`, "Count"]} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Confidence Bins */}
        <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Prediction Confidence Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={confidenceBins} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.5)" />
                <XAxis dataKey="range" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip formatter={(value) => [`${value} compounds`, "Count"]} />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]}>
                  {confidenceBins.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={idx >= 3 ? "#059669" : idx === 2 ? "#D97706" : "#2563EB"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* CHARTS ROW 2: Line & Horizontal Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Line chart: Probability trends */}
        <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Molecular Run Prediction History
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.5)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} unit="%" />
                <Tooltip formatter={(value) => [`${parseFloat(value as string).toFixed(1)}%`, ""]} />
                <Legend />
                <Line type="monotone" dataKey="toxic_prob" name="Toxic Prob" stroke="#dc2626" strokeWidth={2.5} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="confidence" name="Confidence" stroke="#7c3aed" strokeWidth={1.5} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Categories */}
        <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Risk Classification Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={riskLevels} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(226, 232, 240, 0.5)" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={80} />
                <Tooltip formatter={(value) => [`${value} compounds`, "Count"]} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {riskLevels.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Model Performance Comparison table */}
      <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">ReproToxx AI Model Performance</h3>
          <p className="text-xs text-slate-400 mt-1">Comparison metrics of holdout testing vs independent external validation splits.</p>
        </div>

        <div className="overflow-x-auto border border-border-base rounded-xl">
          <table className="w-full text-left text-xs divide-y divide-border-base">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Validation Metric</th>
                <th className="p-3.5 text-center">Internal Test Set (DARTQSAR Holdout)</th>
                <th className="p-3.5 text-center">External Validation Set (Nature Reference)</th>
                <th className="p-3.5">Significance / Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-base">
              <tr>
                <td className="p-3.5 font-bold">Accuracy</td>
                <td className="p-3.5 text-center font-mono">83.50%</td>
                <td className="p-3.5 text-center font-mono">89.67%</td>
                <td className="p-3.5 text-slate-500">Overall ratio of correct classification outcomes</td>
              </tr>
              <tr>
                <td className="p-3.5 font-bold">Precision</td>
                <td className="p-3.5 text-center font-mono">83.24%</td>
                <td className="p-3.5 text-center font-mono">90.65%</td>
                <td className="p-3.5 text-slate-500">Ratio of true positives over all toxic classifications</td>
              </tr>
              <tr>
                <td className="p-3.5 font-bold">Recall / Sensitivity</td>
                <td className="p-3.5 text-center font-mono font-bold text-primary-blue dark:text-sky-400">87.45%</td>
                <td className="p-3.5 text-center font-mono font-bold text-primary-blue dark:text-sky-400">92.16%</td>
                <td className="p-3.5 text-slate-500">Critical for toxicity screening: catching actual toxicants</td>
              </tr>
              <tr>
                <td className="p-3.5 font-bold">F1-Score</td>
                <td className="p-3.5 text-center font-mono">0.8529</td>
                <td className="p-3.5 text-center font-mono">0.9140</td>
                <td className="p-3.5 text-slate-500">Harmonic mean representing precision/recall balance</td>
              </tr>
              <tr>
                <td className="p-3.5 font-bold">ROC-AUC</td>
                <td className="p-3.5 text-center font-mono">0.8952</td>
                <td className="p-3.5 text-center font-mono">0.9458</td>
                <td className="p-3.5 text-slate-500">Model's capacity to segregate toxic from non-toxic structures</td>
              </tr>
              <tr>
                <td className="p-3.5 font-bold">Matthews Corr. (MCC)</td>
                <td className="p-3.5 text-center font-mono">0.6663</td>
                <td className="p-3.5 text-center font-mono">0.8021</td>
                <td className="p-3.5 text-slate-500">Balanced correlation index (-1.0 to 1.0) on binary splits</td>
              </tr>
              <tr>
                <td className="p-3.5 font-bold">Specificity</td>
                <td className="p-3.5 text-center font-mono">78.95%</td>
                <td className="p-3.5 text-center font-mono">86.01%</td>
                <td className="p-3.5 text-slate-500">Rate of correctly classifying actual non-toxicants</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent predictions list */}
      <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
          Recent Predictions Screened
        </h3>
        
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
              {dataRecords.slice(0, 10).map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                  <td className="p-3.5 text-slate-400">{new Date(item.timestamp).toLocaleTimeString()}</td>
                  <td className="p-3.5 truncate max-w-xs">{item.smiles}</td>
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
                  <td className="p-3.5 text-center font-sans font-bold">{item.risk_level}</td>
                  <td className="p-3.5 text-center font-sans">
                    <Link
                      href="/predict"
                      className="px-2.5 py-1 rounded bg-primary-blue/10 hover:bg-primary-blue/20 text-primary-blue dark:text-sky-400 font-semibold"
                    >
                      Inspect
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
