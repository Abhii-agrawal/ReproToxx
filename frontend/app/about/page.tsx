"use client";

import React from "react";
import { Compass, GraduationCap, Github, Dna, ArrowRight, Award } from "lucide-react";
import Link from "next/link";

export default function About() {
  const stack = [
    { category: "Frontend Core", tech: "React, Next.js 14 (App Router), TypeScript" },
    { category: "Styling & Graphs", tech: "Tailwind CSS, Recharts, Framer Motion, Lucide React" },
    { category: "Backend Framework", tech: "FastAPI (Python 3.10), Uvicorn" },
    { category: "Cheminformatics", tech: "RDKit (Python wrapper for structure parsing & drawing)" },
    { category: "Machine Learning", tech: "scikit-learn (Random Forest, joblib serialization), NumPy, pandas" },
    { category: "Compilation", tech: "fpdf2 (Scientific assessment report generation)" }
  ];

  const roadmap = [
    "Assemble larger datasets (scaling training compounds past 4,500)",
    "Multi-task learning models supporting additional toxicology endpoints (mutagenicity, carcinogenicity)",
    "Transfer learning using parameters trained on Tox21/ToxCast databases",
    "Direct comparative evaluation of Graph Neural Networks (GCN, GAT) against tree ensembles",
    "Continuous model drift monitoring and active learning loops",
    "Active learning protocols to guide and prioritize wet-lab experimental testing"
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow space-y-10 animate-fade-in">
      {/* Title */}
      <div className="space-y-2 text-center">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-primary-blue/10 text-primary-blue text-xs font-semibold">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>IIT BHU Internship Project</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
          About DARTToxxAI
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xl mx-auto">
          Translating peer-reviewed chemistry research into predictive diagnostic and screening software.
        </p>
      </div>

      {/* Project Story */}
      <section className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Project Background & Story</h2>
        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
          <p>
            DARTToxxAI was developed as an academic internship research project at the <strong>Indian Institute of Technology (BHU), Varanasi</strong>. The goal of the project was to evaluate whether tabular machine learning models combining Circular Morgan fingerprints and global physical properties could compete with heavy, data-intensive graph deep learning setups.
          </p>
          <p>
            By replicates of the **DARTQSAR** Nature Scientific Reports (Lee et al., 2025) dataset, our research proved that a carefully tuned Random Forest Classifier utilizing 2,068 features achieves an **83.50% test accuracy**, matching or exceeding published graph convolution accuracies (81.19%) while running predictions in milliseconds on standard CPU hardware.
          </p>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Technology Stack</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stack.map((item) => (
            <div key={item.category} className="p-3 border border-border-base rounded-xl bg-bg-base text-xs space-y-1">
              <span className="font-bold text-slate-400 uppercase tracking-wider block">{item.category}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{item.tech}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Roadmap & Future Work */}
      <section className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center space-x-2">
          <Dna className="w-5 h-5 text-secondary-purple" />
          <span>Roadmap & Future Directions</span>
        </h2>
        <ul className="space-y-2">
          {roadmap.map((step, idx) => (
            <li key={idx} className="flex items-start space-x-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              <ArrowRight className="w-4 h-4 text-primary-blue flex-shrink-0 mt-0.5" />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Acknowledgements */}
      <section className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-3">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center space-x-2">
          <Award className="w-5 h-5 text-emerald-500" />
          <span>Acknowledgements</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          We express our gratitude to our research advisors and supervisors at the Indian Institute of Technology (BHU), Varanasi, for guidance throughout the project. We also acknowledge the authors of the DARTQSAR dataset (Lee et al.) for compiling the Nature Scientific Reports reference database, and the open-source RDKit and scikit-learn developer communities for supplying the core tools that make molecular AI screening possible.
        </p>
        
        <div className="pt-4 border-t border-border-base flex justify-center">
          <a
            href="https://github.com/Abhii-agrawal/DARTToxxAI"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-900 shadow transition-colors"
          >
            <Github className="w-4.5 h-4.5" />
            <span>Access Codebase on GitHub</span>
          </a>
        </div>
      </section>
    </div>
  );
}
