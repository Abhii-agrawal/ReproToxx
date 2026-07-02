"use client";

import React from "react";
import { Database, ShieldAlert, CheckCircle2, AlertTriangle, Info, BookOpen } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const DART_PIE = [
  { name: "Toxic (Positive)", value: 2463, color: "#dc2626" },
  { name: "Non-Toxic (Negative)", value: 2040, color: "#059669" }
];

const EXT_PIE = [
  { name: "Toxic (Positive)", value: 841, color: "#ef4444" },
  { name: "Non-Toxic (Negative)", value: 573, color: "#34d399" }
];

const SAMPLE_COMPOUNDS = [
  { cas: "50-78-2", name: "Aspirin", smiles: "CC(=O)Oc1ccccc1C(=O)O", label: "Negative (0)", class: "Non-Toxic" },
  { cas: "58-08-2", name: "Caffeine", smiles: "Cn1cnc2c1c(=O)n(c(=O)n2C)C", label: "Negative (0)", class: "Non-Toxic" },
  { cas: "103-90-2", name: "Paracetamol", smiles: "CC(=O)Nc1ccc(O)cc1", label: "Negative (0)", class: "Non-Toxic" },
  { cas: "15687-27-1", name: "Ibuprofen", smiles: "CC(C)Cc1ccc(cc1)C(C)C(=O)O", label: "Negative (0)", class: "Non-Toxic" },
  { cas: "54-11-5", name: "Nicotine", smiles: "CN1CCCC1c2cccnc2", label: "Positive (1)", class: "Toxic" },
  { cas: "84-74-2", name: "Dibutyl phthalate (DBP)", smiles: "CCCCOC(=O)c1ccccc1C(=O)OCCCC", label: "Positive (1)", class: "Toxic" },
  { cas: "80-05-7", name: "Bisphenol A (BPA)", smiles: "CC(C)(c1ccc(O)cc1)c1ccc(O)cc1", label: "Positive (1)", class: "Toxic" },
  { cas: "64-17-5", name: "Ethanol", smiles: "CCO", label: "Negative (0)", class: "Non-Toxic" },
  { cas: "71-43-2", name: "Benzene", smiles: "c1ccccc1", label: "Positive (1)", class: "Toxic" },
  { cas: "50-00-0", name: "Formaldehyde", smiles: "C=O", label: "Positive (1)", class: "Toxic" }
];

export default function DatasetPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-12 animate-fade-in">
      {/* Title */}
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
          Dataset & Repositories
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Detailed overview of the DARTQSAR training database, independent validation datasets, cleaning logs, and database schemas.
        </p>
      </div>

      {/* Bibliographic Citation Card */}
      <div className="p-6 rounded-2xl border border-primary-blue/20 bg-primary-blue/5 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-primary-blue font-bold text-xs uppercase tracking-wider">
          <BookOpen className="w-4.5 h-4.5" />
          <span>Core Reference Citation</span>
        </div>
        <div className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed space-y-2">
          <p>
            The primary training dataset used for this project is <strong>DARTQSAR</strong>, which includes <strong>4,503 compounds</strong> after canonization, structural sanitization, and deduplication.
          </p>
          <p className="font-semibold text-slate-800 dark:text-slate-200 pl-4 border-l-2 border-primary-blue/40">
            Lee et al. "DARTQSAR: A Benchmark Developmental and Reproductive Toxicity Database for QSAR Modeling." Nature Scientific Reports, May 2025.
          </p>
          <p className="flex items-center space-x-1 pt-1">
            <span className="font-bold text-slate-500 uppercase tracking-widest text-[10px]">DOI:</span>
            <a
              href="https://doi.org/10.1038/s41598-025-02590-y"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-blue hover:underline font-mono"
            >
              10.1038/s41598-025-02590-y
            </a>
          </p>
        </div>
      </div>

      {/* Dataset Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* DARTQSAR Details (7 cols) */}
        <section className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center space-x-2">
              <Database className="w-5 h-5 text-primary-blue" />
              <span>DARTQSAR Training Set</span>
            </h2>
            
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              DARTQSAR (Developmental and Reproductive Toxicity QSAR) is a benchmark chemical toxicity dataset compiled for QSAR (Quantitative Structure-Activity Relationship) modeling. It gathers experimental data points validated under OECD test guidelines.
            </p>

            <div className="grid grid-cols-2 gap-4 text-xs font-medium">
              <div className="p-3 border border-border-base rounded-xl bg-bg-base">
                <span className="text-slate-400 block mb-0.5">Original Compounds</span>
                <span className="text-lg font-extrabold">4,514</span>
              </div>
              <div className="p-3 border border-border-base rounded-xl bg-bg-base">
                <span className="text-slate-400 block mb-0.5">After Deduplication</span>
                <span className="text-lg font-extrabold text-primary-blue">4,503</span>
              </div>
              <div className="p-3 border border-border-base rounded-xl bg-bg-base col-span-2 space-y-1.5">
                <span className="text-slate-400 block">Source Regulatory Databases</span>
                <div className="flex flex-wrap gap-1.5">
                  {["European Chemicals Agency (ECHA)", "US EPA CompTox", "NITE (Japan)", "HCIS (Australia)", "NIER (Korea)"].map(db => (
                    <span key={db} className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded text-slate-600 dark:text-slate-400">
                      {db}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border border-border-base rounded-xl bg-bg-base/30 space-y-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Statistical Cleaning Audit</h3>
              <ul className="list-disc pl-5 text-xs text-slate-500 space-y-1">
                <li><strong>11 duplicates</strong> detected and removed via canonical SMILES matching.</li>
                <li><strong>2 duplicate pairs</strong> had contradicting labels (removed to maintain high data quality).</li>
                <li><strong>0 missing values</strong>. RDKit computed 100% of required molecular descriptors.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* DART Split Pie (5 cols) */}
        <section className="lg:col-span-5 p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4 text-center">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            DARTQSAR Toxicity Split
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={DART_PIE} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4} dataKey="value">
                  {DART_PIE.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} compounds`, "Count"]} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[11px] text-slate-400 font-semibold leading-normal">
            Balanced dataset containing 2,463 Toxic (54.7%) and 2,040 Non-Toxic (45.3%) compounds.
          </div>
        </section>
      </div>

      {/* External validation & leakage prevention */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Overlap Removal details (5 cols) */}
        <section className="lg:col-span-5 p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4 text-center">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            External Set Toxicity Split
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={EXT_PIE} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4} dataKey="value">
                  {EXT_PIE.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} compounds`, "Count"]} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-[11px] text-slate-400 font-semibold leading-normal">
            Contains 841 Toxic (59.5%) and 573 Non-Toxic (40.5%) compounds after overlap removal.
          </div>
        </section>

        {/* External Set description (7 cols) */}
        <section className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-secondary-purple" />
              <span>External Validation Set & Overlap Removal</span>
            </h2>
            
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              To verify true model generalization, an independent dataset was sourced from **Frontiers in Toxicology, 2025**. Any compound already present in the DARTQSAR training set was removed to guarantee zero data leakage.
            </p>

            <div className="grid grid-cols-3 gap-4 text-center text-xs font-semibold">
              <div className="p-3 border border-border-base rounded-xl bg-bg-base">
                <span className="text-slate-400 block mb-0.5">Original Size</span>
                <span className="text-lg font-extrabold">2,154</span>
              </div>
              <div className="p-3 border border-border-base rounded-xl bg-bg-base">
                <span className="text-slate-400 block mb-0.5 text-danger-red">Overlaps Removed</span>
                <span className="text-lg font-extrabold text-danger-red">739</span>
              </div>
              <div className="p-3 border border-border-base rounded-xl bg-bg-base">
                <span className="text-slate-400 block mb-0.5 text-success-green">Clean Test Size</span>
                <span className="text-lg font-extrabold text-success-green">1,414</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-border-base bg-bg-base/30 text-xs text-slate-500 leading-relaxed flex items-start space-x-2">
              <Info className="w-4.5 h-4.5 text-primary-blue flex-shrink-0 mt-0.5" />
              <span>
                <strong>Data Leakage Prevention:</strong> Cross-database overlap is a major source of overoptimistic performance. Removing the 739 training overlaps ensures our external validation accuracy (89.67%) reflects genuine out-of-sample predictability.
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Database Schema */}
      <section className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
          Database Column Schema
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm">
          {[
            { col: "CAS RN", type: "VARCHAR", desc: "Chemical Abstracts Service Registry Number. Standard unique identifier for chemical compounds (e.g. 50-78-2)." },
            { col: "SMILES", type: "TEXT", desc: "Simplified Molecular Input Line Entry System. Represents structural graph connectivity as ASCII strings (e.g. CCO)." },
            { col: "Label", type: "INTEGER (0 / 1)", desc: "Binary toxicity endpoint. Positive (Toxic = 1) denotes reproductive hazard, Negative (Non-toxic = 0) denotes benign." }
          ].map(schema => (
            <div key={schema.col} className="p-4 border border-border-base rounded-xl bg-bg-base space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-primary-blue dark:text-sky-400">{schema.col}</span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-mono font-bold">{schema.type}</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{schema.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sample Compounds Table */}
      <section className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Sample Compound Database Records
          </h3>
          <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md font-semibold">
            10 Example Compounds
          </span>
        </div>

        <div className="overflow-x-auto border border-border-base rounded-xl">
          <table className="w-full text-left text-xs divide-y divide-border-base">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3.5">CAS RN</th>
                <th className="p-3.5">Chemical Name</th>
                <th className="p-3.5">SMILES String</th>
                <th className="p-3.5 text-center">Endpoint Label</th>
                <th className="p-3.5 text-center">Safety Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-base font-mono">
              {SAMPLE_COMPOUNDS.map((mol) => (
                <tr key={mol.cas} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                  <td className="p-3.5 font-bold text-slate-600 dark:text-slate-400">{mol.cas}</td>
                  <td className="p-3.5 font-sans font-semibold text-slate-800 dark:text-white">{mol.name}</td>
                  <td className="p-3.5 truncate max-w-xs">{mol.smiles}</td>
                  <td className="p-3.5 text-center font-bold">{mol.label}</td>
                  <td className="p-3.5 text-center font-sans">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        mol.class === "Toxic"
                          ? "bg-red-50 border border-red-150 text-danger-red dark:bg-red-950/20"
                          : "bg-emerald-50 border border-emerald-150 text-success-green dark:bg-emerald-950/20"
                      }`}
                    >
                      {mol.class}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
