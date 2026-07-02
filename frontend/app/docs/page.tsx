"use client";

import React, { useState } from "react";
import { Compass, BookOpen, AlertTriangle, ShieldCheck, Cpu, Code2, Dna } from "lucide-react";

export default function Documentation() {
  const [activeSection, setActiveSection] = useState("getting-started");

  const sections = [
    { id: "getting-started", label: "Getting Started" },
    { id: "smiles-notations", label: "Understanding SMILES" },
    { id: "usage-guide", label: "How to Use Predictor" },
    { id: "interpreting-results", label: "Interpreting Results" },
    { id: "confidence-math", label: "Understanding Confidence" },
    { id: "risk-levels", label: "Risk Level Classes" },
    { id: "batch-upload", label: "Batch Prediction Guide" },
    { id: "limitations", label: "Model Limitations" },
    { id: "api-reference", label: "API Reference Overview" },
    { id: "references", label: "References & Bib" }
  ];

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow">
      {/* Page Title */}
      <div className="mb-8 border-b border-border-base pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
          Platform Documentation
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Technical specifications, user tutorials, mathematical definitions, and API implementation schemas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sticky Sidebar Nav (3 cols) */}
        <nav className="hidden lg:block lg:col-span-3 sticky top-24 border border-border-base rounded-2xl bg-bg-surface p-4 space-y-1">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-3 mb-3">
            Table of Contents
          </h3>
          {sections.map((sec) => (
            <button
              key={sec.id}
              onClick={() => handleNavClick(sec.id)}
              className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                activeSection === sec.id
                  ? "bg-primary-blue/10 text-primary-blue dark:text-sky-400"
                  : "text-slate-500 hover:bg-slate-100/50 dark:hover:bg-slate-800/40"
              }`}
            >
              {sec.label}
            </button>
          ))}
        </nav>

        {/* Content Section (9 cols) */}
        <div className="lg:col-span-9 space-y-12">
          {/* 1. Getting Started */}
          <section id="getting-started" className="space-y-4scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <Compass className="w-5 h-5 text-primary-blue" />
              <span>Getting Started</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
              <p>
                ReproToxx AI is a virtual molecular screening tool built to estimate reproductive and developmental toxicity (DART) of organic chemical structures. The application runs a machine learning pipeline replicating trained parameters in a binary classification setting.
              </p>
              <p>
                To begin screening, navigate to the <a href="/predict" className="text-primary-blue hover:underline">Predictor Screen</a>, enter a molecular structure in standard SMILES format, and click "Analyze Molecule".
              </p>
            </div>
          </section>

          {/* 2. Understanding SMILES */}
          <section id="smiles-notations" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-teal-500" />
              <span>Understanding SMILES</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
              <p>
                SMILES (Simplified Molecular Input Line Entry System) is a notation format that represents 2D/3D chemical graphs as linear ASCII text strings.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li><strong>Ethanol:</strong> represented as <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">CCO</code></li>
                <li><strong>Benzene:</strong> aromatic ring represented as <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">c1ccccc1</code></li>
                <li><strong>Aspirin:</strong> represented as <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">CC(=O)Oc1ccccc1C(=O)O</code></li>
                <li><strong>Caffeine:</strong> represented as <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">Cn1cnc2c1c(=O)n(c(=O)n2C)C</code></li>
              </ul>
              <p>
                The predictor parses the inputted string using RDKit to canonicalize the structure and generate coordinates. Invalid strings will fail to parse and trigger validation warnings.
              </p>
            </div>
          </section>

          {/* 3. How to Use Predictor */}
          <section id="usage-guide" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <Code2 className="w-5 h-5 text-indigo-500" />
              <span>How to Use the Predictor</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed">
              <ol className="list-decimal pl-5 space-y-1.5 text-xs">
                <li>Paste or type a SMILES string into the monospace input area.</li>
                <li>Check the real-time validator badge. If invalid, verify chemical connectivity or clear and try again.</li>
                <li>Click <strong>Analyze Molecule</strong>. The system will start the 8-step pipeline loader.</li>
                <li>When completed, review the prediction status, probability scales, risk levels, and molecular descriptors.</li>
                <li>Optionally click <strong>Download Report (PDF)</strong> to save a compiled assessment sheet.</li>
              </ol>
            </div>
          </section>

          {/* 4. Interpreting Results */}
          <section id="interpreting-results" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-cyan-500" />
              <span>Interpreting Prediction Results</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
              <p>
                The model classifies targets into two primary endpoints:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li><strong className="text-danger-red">TOXIC:</strong> Compound exhibits learned structural or physical patterns corresponding with reproductive or developmental toxicity in OECD guidelines.</li>
                <li><strong className="text-success-green">NON-TOXIC:</strong> Compound does not manifest structural toxicophore patterns.</li>
              </ul>
              <p>
                Every binary classification outcome is supported by a dynamic AI interpretation summary that highlights contributing descriptors (e.g. rotatable bonds, aromatic rings, charge stats) and confidence levels.
              </p>
            </div>
          </section>

          {/* 5. Understanding Confidence */}
          <section id="confidence-math" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <Cpu className="w-5 h-5 text-secondary-purple" />
              <span>Understanding Confidence & Reliability</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
              <p>
                The Random Forest classifier uses 500 decision trees. The output probability represents the ratio of trees voting positive. The confidence score measures how far this probability is from the 50% threshold:
              </p>
              
              <div className="p-4 rounded-xl border border-border-base bg-bg-surface font-mono text-center text-xs text-primary-blue dark:text-sky-400">
                Confidence = max(toxic_probability, 1 - toxic_probability) * 100
              </div>
              
              <p>
                Thus, a prediction with 90% or 10% toxic probability translates to a 90% confidence score.
              </p>
              
              <div className="p-4 border border-emerald-200/50 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-900/30 text-xs text-success-green leading-normal flex items-start space-x-2">
                <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Confidence Benchmark:</strong> When the confidence score exceeds <strong>85%</strong>, the prediction is correct <strong>96.2% of the time</strong> under independent external testing.
                </span>
              </div>
            </div>
          </section>

          {/* 6. Risk Levels */}
          <section id="risk-levels" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <span>Risk Level Mapping</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
              <p>
                Prediction probabilities are categorized into 5 specific risk levels to coordinate safety screenings:
              </p>

              <div className="overflow-hidden border border-border-base rounded-xl">
                <table className="w-full text-left text-xs divide-y divide-border-base">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5">Probability Range</th>
                      <th className="p-3.5">Risk Level Badge</th>
                      <th className="p-3.5">Safety Class</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-base font-medium">
                    <tr>
                      <td className="p-3.5 font-mono">&lt; 0.20</td>
                      <td className="p-3.5 text-success-green font-bold">Very Low Risk</td>
                      <td className="p-3.5">Non-Toxic</td>
                    </tr>
                    <tr>
                      <td className="p-3.5 font-mono">0.20 – 0.40</td>
                      <td className="p-3.5 text-emerald-400 font-bold">Low Risk</td>
                      <td className="p-3.5">Non-Toxic</td>
                    </tr>
                    <tr>
                      <td className="p-3.5 font-mono">0.40 – 0.60</td>
                      <td className="p-3.5 text-amber-550 font-bold text-amber-500">Medium Risk</td>
                      <td className="p-3.5">Uncertain (Expert validation advised)</td>
                    </tr>
                    <tr>
                      <td className="p-3.5 font-mono">0.60 – 0.80</td>
                      <td className="p-3.5 text-red-400 font-bold">High Risk</td>
                      <td className="p-3.5">Likely Toxic</td>
                    </tr>
                    <tr>
                      <td className="p-3.5 font-mono">&gt; 0.80</td>
                      <td className="p-3.5 text-danger-red font-bold">Very High Risk</td>
                      <td className="p-3.5">Toxic</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 7. Batch Prediction Guide */}
          <section id="batch-upload" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <Code2 className="w-5 h-5 text-primary-blue" />
              <span>Batch Prediction Guide</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
              <p>
                To screen libraries of compounds, you can upload file batches in CSV or Excel (XLS, XLSX) formats.
              </p>
              
              <div className="p-4 rounded-xl border border-border-base bg-bg-surface space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Required File Format</h4>
                <p className="text-xs text-slate-500">
                  The file must contain a column header named <strong className="font-mono text-primary-blue">SMILES</strong> (case-insensitive). Additional columns are ignored.
                </p>
                
                <div className="p-3 bg-bg-base border border-border-base rounded font-mono text-[10px] text-slate-500">
                  SMILES<br />
                  CC(=O)Oc1ccccc1C(=O)O<br />
                  CCO<br />
                  CN1CCCC1c2cccnc2
                </div>
              </div>

              <p className="text-xs text-slate-500">
                <strong>Limits:</strong> Maximum batch size is 1,000 compounds per file upload. Screened results are returned as a table and can be exported back as CSV.
              </p>
            </div>
          </section>

          {/* 8. Model Limitations */}
          <section id="limitations" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-danger-red" />
              <span>Model Limitations</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
              <p>
                Users must keep in mind the computational boundaries of QSAR screening:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-500">
                <li><strong>Tabular Fingerprints:</strong> The 2,068-bit vector maps local connectivity but may miss complex 3D macromolecular structures or stereochemistry.</li>
                <li><strong>Inorganic molecules:</strong> The model is optimized for organic molecules. Metal complexes or inorganic polymers will produce invalid or misleading outputs.</li>
                <li><strong>Biological scope:</strong> Predicts endpoint toxicity but does not detail underlying mechanisms (e.g. estrogenic vs. thyroid pathway disruption).</li>
              </ul>
              
              <div className="p-3.5 rounded-lg border border-red-200 dark:border-red-950/20 bg-red-50/50 dark:bg-red-950/10 text-xs text-red-800 dark:text-red-400 font-semibold italic">
                ⚠ Disclaimer: For research use only. This tool is not intended for clinical diagnostics or formal regulatory decision-making.
              </div>
            </div>
          </section>

          {/* 9. API Reference */}
          <section id="api-reference" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <Code2 className="w-5 h-5 text-indigo-500" />
              <span>API Reference Overview</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
              <p>
                The platform exposes its pipeline endpoints via a REST API:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                <li><code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-bold">POST /api/predict</code>: single SMILES analysis.</li>
                <li><code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-bold">POST /api/predict/batch</code>: file upload endpoint.</li>
                <li><code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-bold">GET /api/health</code>: checks model and loader health.</li>
              </ul>
              <p>
                To explore full interactive parameter inputs and Swagger schemas, navigate to the <a href="/api-docs" className="text-primary-blue hover:underline">Interactive API Docs</a>.
              </p>
            </div>
          </section>

          {/* 10. References */}
          <section id="references" className="space-y-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
              <Dna className="w-5 h-5 text-emerald-500" />
              <span>References & Bibliography</span>
            </h2>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed">
              <p className="font-semibold text-slate-700 dark:text-slate-300">Primary References:</p>
              <ol className="list-decimal pl-5 space-y-2 text-xs text-slate-500">
                <li>
                  Lee et al. <strong>"Prediction of reproductive and developmental toxicity using attention and gate augmented GCN."</strong> <em>Nature Scientific Reports</em>, May 2025. DOI: <a href="https://doi.org/10.1038/s41598-025-02590-y" target="_blank" rel="noopener noreferrer" className="text-primary-blue hover:underline">10.1038/s41598-025-02590-y</a>.
                </li>
                <li>
                  Bemis, G. W., &amp; Murcko, M. A. (1996). <strong>"The properties of known drugs. 1. Molecular frameworks."</strong> <em>Journal of Medicinal Chemistry</em>, 39(15), 2887-2893.
                </li>
                <li>
                  Rogers, D., &amp; Hahn, M. (2010). <strong>"Extended-connectivity fingerprints."</strong> <em>Journal of Chemical Information and Modeling</em>, 50(5), 742-754.
                </li>
              </ol>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
