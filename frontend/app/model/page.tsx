"use client";

import React, { useState } from "react";
import {
  Database,
  Layers,
  Split,
  Binary,
  Cpu,
  Workflow,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Compass,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ModelExplainer() {
  const [activeStep, setActiveStep] = useState<number | null>(0);

  const toggleStep = (idx: number) => {
    setActiveStep(activeStep === idx ? null : idx);
  };

  const pipeline = [
    {
      title: "1. Dataset Overview & Chemical Classes",
      icon: <Database className="w-5 h-5 text-primary-blue" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            The platform is trained on the **DARTQSAR** database from Lee et al. (2025). This curated dataset comprises experimentally validated compounds mapping reproductive endpoints from major global databases (ECHA, EPA CompTox, NITE Japan, HCIS Australia, NIER Korea).
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Split specifications */}
            <div className="space-y-2.5">
              <div className="flex justify-between text-xs border-b border-slate-100 dark:border-slate-800 pb-1">
                <span className="text-slate-500 font-semibold">Total Deduplicated Compounds</span>
                <span className="font-mono font-bold">4,503</span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-100 dark:border-slate-800 pb-1">
                <span className="text-slate-500 font-semibold">Toxic Compounds (Positive)</span>
                <span className="font-mono font-bold text-danger-red">2,463 (54.7%)</span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-100 dark:border-slate-800 pb-1">
                <span className="text-slate-500 font-semibold">Non-Toxic Compounds (Negative)</span>
                <span className="font-mono font-bold text-success-green">2,040 (45.3%)</span>
              </div>
            </div>
            
            {/* Visual representation */}
            <div className="flex items-center justify-center p-4 border border-border-base rounded-xl bg-bg-base/40">
              <div className="relative w-28 h-28 rounded-full border-[10px] border-emerald-500 flex items-center justify-center">
                {/* Simulated donut arc using absolute half border */}
                <div className="absolute inset-[-10px] rounded-full border-[10px] border-t-red-600 border-r-red-600 border-b-transparent border-l-transparent transform rotate-45" />
                <div className="text-center">
                  <span className="text-sm font-extrabold text-slate-800 dark:text-white">54.7%</span>
                  <span className="text-[9px] text-slate-400 block font-semibold uppercase">Toxic Ratio</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "2. Data Quality & Preprocessing Protocols",
      icon: <Layers className="w-5 h-5 text-teal-500" />,
      content: (
        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          <p>
            Rigorous preprocessing was applied to prevent computational bias and target leakage during training:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li><strong>Deduplication:</strong> 4,514 raw chemical records were scrubbed to remove 11 structural duplicates.</li>
            <li><strong>Label Conflict Resolution:</strong> 2 duplicate pairs displaying contradictory experimental toxicity outcomes were removed to maintain training integrity.</li>
            <li><strong>Completeness:</strong> 0 missing descriptors or bit vectors. No statistical value imputation was required.</li>
            <li><strong>Structure Sanity:</strong> 100% of smiles strings verified using RDKit's parser to guarantee chemical validity.</li>
            <li><strong>Leakage Prevention:</strong> 739 overlapping compounds present in the training set were completely removed from the external frontiers dataset (1,414 remaining) before scoring.</li>
          </ul>
        </div>
      )
    },
    {
      title: "3. Data Split Strategy (Stratified vs. Murcko)",
      icon: <Split className="w-5 h-5 text-indigo-500" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Standard random splits can artificially boost performance because structurally related compounds may end up in both training and test sets. We evaluated both methods:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border border-border-base rounded-xl bg-bg-base/40 space-y-2">
              <h4 className="text-xs font-bold text-primary-blue uppercase tracking-wider">Stratified 80-20 Split</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Splits training (3,602) and testing (901) samples while preserving the 54.7% toxic compound ratio across both sets. Under random state 42, the model scores **83.50% Holdout Test Accuracy**.
              </p>
            </div>
            
            <div className="p-4 border border-border-base rounded-xl bg-bg-base/40 space-y-2">
              <h4 className="text-xs font-bold text-secondary-purple uppercase tracking-wider">Bemis-Murcko Scaffold Split</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Partitions molecules based on ring core scaffolds so that no compound in the test set shares a core structure with the training set. Achieves **70.98% Generalization Accuracy**.
              </p>
            </div>
          </div>
          
          <div className="p-3.5 rounded-lg border border-amber-200/50 bg-amber-50/45 text-xs text-slate-500 leading-relaxed">
            <strong>Key Finding:</strong> The 9.52% accuracy gap between stratified split and Murcko split indicates that roughly 10% of the prediction confidence stems from core structural similarities. Scaffold splits reflect true generalization to completely novel chemical classes.
          </div>
        </div>
      )
    },
    {
      title: "4. Feature Engineering (2,068 Dimensions)",
      icon: <Binary className="w-5 h-5 text-cyan-500" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Molecules are converted into vectors by concatenating local topological fingerprints with global physicochemical properties:
          </p>
          
          {/* Flow diagram */}
          <div className="p-4 rounded-xl bg-bg-base border border-border-base flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 text-center">
            <div className="flex-grow p-2.5 rounded border border-dashed border-border-base bg-slate-50 dark:bg-slate-800">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Input SMILES</div>
              <div className="text-xs font-mono mt-1 font-semibold truncate">CC(=O)Oc1ccccc1C(=O)O</div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 self-center hidden md:block" />
            <div className="flex-grow grid grid-cols-2 gap-2">
              <div className="p-2 border border-border-base bg-slate-50 dark:bg-slate-800 rounded">
                <span className="text-[9px] font-semibold text-slate-400 block uppercase">ECFP4 (Morgan)</span>
                <span className="text-xs font-extrabold font-mono">2,048 Bits</span>
              </div>
              <div className="p-2 border border-border-base bg-slate-50 dark:bg-slate-800 rounded">
                <span className="text-[9px] font-semibold text-slate-400 block uppercase">RDKit Descriptors</span>
                <span className="text-xs font-extrabold font-mono">20 Descriptors</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 self-center hidden md:block" />
            <div className="flex-grow p-2.5 rounded border border-primary-blue bg-primary-blue/5">
              <div className="text-[10px] font-bold text-primary-blue uppercase">Feature Vector</div>
              <div className="text-xs font-extrabold font-mono mt-1">2,068 Dimensions</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Part A: ECFP4 Fingerprints (2,048 bits)</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Generates circular atomic neighborhoods up to a radius of 2 bonds. Captures aromatic rings, atom connectivity, halogen configurations, and phthalate patterns.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Part B: Physical Descriptors (20 descriptors)</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Global properties: molecular weight, Crippen LogP (lipophilicity), topological polar surface area (TPSA), rotatable bonds (flexibility), hydrogen bond donor/acceptor counts, Gasteiger partial charges (min/max), spiropentanes, and bridgehead atoms.
            </p>
          </div>
        </div>
      )
    },
    {
      title: "5. Model Architecture & Hyperparameters",
      icon: <Cpu className="w-5 h-5 text-secondary-purple" />,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            The platform wraps a scikit-learn **Random Forest Classifier (Improved)**. Hyperparameters are tuned to maximize recall on minority classes and prevent overfitting:
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "n_estimators", val: "500 Trees" },
              { label: "max_depth", val: "None (Unlimited)" },
              { label: "class_weight", val: "'balanced'" },
              { label: "random_state", val: "42" }
            ].map(param => (
              <div key={param.label} className="p-3 border border-border-base rounded-lg bg-bg-base/40 text-center">
                <span className="text-[9px] text-slate-400 uppercase block font-semibold">{param.label}</span>
                <span className="text-xs font-bold font-mono mt-0.5 block">{param.val}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Alternative Models Evaluated (Accuracy %)</h4>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-center text-xs">
              <div className="p-2 border border-border-base rounded">
                <span className="block text-slate-400 font-medium">RF Original</span>
                <span className="font-mono font-bold">77.91%</span>
              </div>
              <div className="p-2 border border-border-base rounded">
                <span className="block text-slate-400 font-medium">XGBoost</span>
                <span className="font-mono font-bold">79.69%</span>
              </div>
              <div className="p-2 border border-border-base rounded">
                <span className="block text-slate-400 font-medium">LightGBM</span>
                <span className="font-mono font-bold">78.36%</span>
              </div>
              <div className="p-2 border border-border-base rounded">
                <span className="block text-slate-400 font-medium">GradBoost</span>
                <span className="font-mono font-bold">79.58%</span>
              </div>
              <div className="p-2 border border-border-base rounded">
                <span className="block text-slate-400 font-medium">Ensemble</span>
                <span className="font-mono font-bold">80.36%</span>
              </div>
              <div className="p-2 border border-primary-blue bg-primary-blue/5 rounded text-primary-blue dark:text-sky-400">
                <span className="block font-bold">RF Improved</span>
                <span className="font-mono font-extrabold">83.50%</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "6. Three-Tier Validation Strategy",
      icon: <Workflow className="w-5 h-5 text-emerald-500" />,
      content: (
        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          <p>
            To ensure robustness, our modeling pipeline was validated across three progressive validation tiers:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs">
            <li><strong>Tier 1: Internal Holdout:</strong> Evaluated on 901 stratified test compounds (20% split) achieving 83.50% accuracy.</li>
            <li><strong>Tier 2: 5-Fold Cross-Validation:</strong> Splits the DARTQSAR set into 5 folds, yielding a mean accuracy of <strong>79.28% ± 1.42%</strong> and a mean ROC-AUC of 0.8797.</li>
            <li><strong>Tier 3: External Validation:</strong> Evaluated on 1,414 completely independent compounds (Frontiers in Toxicology, 2025) achieving **89.67% accuracy** and 0.9458 AUC.</li>
          </ul>
        </div>
      )
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-8">
      {/* Title */}
      <div className="space-y-2 text-center">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-primary-blue/10 text-primary-blue text-xs font-semibold">
          <Compass className="w-3.5 h-3.5" />
          <span>Molecular ML Pipeline</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
          Model Explainer
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xl mx-auto">
          Deep-dive into the data pipeline, preprocessing, features, model architectures, and training steps.
        </p>
      </div>

      {/* Accordion pipeline */}
      <div className="space-y-4">
        {pipeline.map((step, idx) => {
          const isOpen = activeStep === idx;
          return (
            <div
              key={step.title}
              className="rounded-2xl border border-border-base bg-bg-surface overflow-hidden shadow-sm transition-shadow hover:shadow-md"
            >
              {/* Header button */}
              <button
                onClick={() => toggleStep(idx)}
                className="w-full flex items-center justify-between p-5 text-left bg-slate-50/50 dark:bg-slate-800/20 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-colors focus:outline-none"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="w-9 h-9 rounded-lg border border-border-base bg-bg-base flex items-center justify-center">
                    {step.icon}
                  </div>
                  <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-white">
                    {step.title}
                  </span>
                </div>
                {isOpen ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
              </button>

              {/* Accordion content */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="p-5 border-t border-border-base bg-bg-base/30">
                      {step.content}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Rationale Section */}
      <div className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 space-y-4">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-primary-blue" />
          <span>Core Engineering Design Choices</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-white">Why ECFP4 Fingerprints?</h4>
            <p>
              Extended Connectivity Fingerprints (ECFP4) are the golden standard in molecular property prediction. By mapping paths up to a radius of 2 bonds, they capture exact topological configurations of functional groups, aromaticity, and atom-connectivity pathways.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-white">Why Combine With Physicochemical Descriptors?</h4>
            <p>
              Circular fingerprints only represent structural connectivity but lack global physical features. Integrating descriptors (e.g. LogP partition ratios, topological polar surface area, absolute partial charges) supplies critical physical parameters for cell membrane penetration.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-white">Why Choose Random Forest?</h4>
            <p>
              Random Forest is highly resilient to high-dimensional overfitting and collinearity, which are common in chemical fingerprint matrices. It runs millisecond predictions without GPUs, making it ideal for scalable web-based screening tools.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-white">Why class_weight='balanced'?</h4>
            <p>
              The training split contains slightly more toxic than non-toxic structures (54.7% vs 45.3%). Utilizing balanced class weights scales loss functions inversely to frequency, boosting recall for minority classes to catch actual toxicants.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
