"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import ParticleBackground from "@/components/animations/ParticleBackground";
import {
  Search,
  CheckCircle,
  Cpu,
  Fingerprint,
  TrendingUp,
  AlertTriangle,
  HelpCircle,
  Database,
  ArrowRight,
  ShieldCheck,
  Zap,
  BarChart3,
  Dna,
  BookOpen
} from "lucide-react";

export default function Home() {
  // Stats counts
  const stats = [
    { label: "Training Compounds", value: "4,503" },
    { label: "Internal Accuracy", value: "83.50%" },
    { label: "External Accuracy", value: "89.67%" },
    { label: "Molecular Features", value: "2,068" },
    { label: "External Validation", value: "1,414" },
    { label: "High-Conf. Reliability", value: "96.2%" }
  ];

  const pipelineSteps = [
    {
      step: "01",
      title: "Input SMILES",
      desc: "User submits molecular SMILES representation string.",
      icon: <Search className="w-5 h-5 text-primary-blue" />
    },
    {
      step: "02",
      title: "Molecule Validation",
      desc: "RDKit parses, canonicalizes and validates the structure.",
      icon: <CheckCircle className="w-5 h-5 text-teal-500" />
    },
    {
      step: "03",
      title: "Feature Extraction",
      desc: "Generates 2,048-bit Morgan fingerprints (ECFP4).",
      icon: <Fingerprint className="w-5 h-5 text-indigo-500" />
    },
    {
      step: "04",
      title: "Descriptor Calculation",
      desc: "Computes 20 physicochemical descriptor values.",
      icon: <Cpu className="w-5 h-5 text-cyan-500" />
    },
    {
      step: "05",
      title: "AI Prediction",
      desc: "Random Forest (500 trees) processes 2,068 features.",
      icon: <TrendingUp className="w-5 h-5 text-secondary-purple" />
    },
    {
      step: "06",
      title: "Risk Assessment",
      desc: "Outputs confidence-calibrated toxicity prediction.",
      icon: <ShieldCheck className="w-5 h-5 text-emerald-500" />
    }
  ];

  const mattersCards = [
    {
      title: "Public Health Impact",
      desc: "80,000+ chemicals are in active commercial use. Fewer than 20% have published reproductive toxicity records. Traditional animal testing costs $50,000–$500,000 per compound and takes 6–12 months.",
      icon: <AlertTriangle className="w-6 h-6 text-amber-500" />
    },
    {
      title: "Regulatory Mandates",
      desc: "EU REACH, US EPA, and GHS regulations mandate reproductive safety profiles for all industrial chemicals. Computational models enable rapid, cost-effective screening to prioritize high-risk targets.",
      icon: <Database className="w-6 h-6 text-primary-blue" />
    },
    {
      title: "AI Advantage",
      desc: "ReproToxx AI performs predictions in milliseconds, enables batch chemical screening, and achieves 83.50% test accuracy — within 1.69% of state-of-the-art graph neural networks.",
      icon: <Zap className="w-6 h-6 text-teal-500" />
    }
  ];

  const highlights = [
    { value: "83.50%", label: "Accuracy (Internal Test Set)", sub: "Stratified 20% holdout" },
    { value: "0.8952", label: "Area Under ROC (Internal)", sub: "Strong classification separation" },
    { value: "89.67%", label: "Accuracy (External Validation)", sub: "Independent 1,414 dataset" },
    { value: "96.2%", label: "Reliability (>85% Confidence)", sub: "Precision in high-confidence zones" }
  ];

  const mechanisms = [
    {
      title: "Endocrine Disruption",
      desc: "Compounds (e.g. phthalate plasticizers, BPA) mimic or disrupt endogenous estrogen/androgen receptors, impairing fertility.",
      icon: <Dna className="w-6 h-6 text-primary-blue" />
    },
    {
      title: "Genetic Damage",
      desc: "DNA adducts or chromosomal damage directly affecting reproductive germ cell integrity and embryogenesis.",
      icon: <Cpu className="w-6 h-6 text-secondary-purple" />
    },
    {
      title: "Developmental Toxicity",
      desc: "Congenital abnormalities, birth defects, growth retardation, and postnatal functional deficits caused by prenatal exposure.",
      icon: <HelpCircle className="w-6 h-6 text-teal-500" />
    },
    {
      title: "Fertility Impairment",
      desc: "Direct cellular physiological damage to ovary/testis tissues, hindering healthy sperm and egg cell maturation.",
      icon: <ShieldCheck className="w-6 h-6 text-emerald-500" />
    }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden border-b border-border-base bg-slate-50/50 dark:bg-transparent py-16 sm:py-24">
        <ParticleBackground />
        
        {/* Decorative Grid Line Background */}
        <div className="absolute inset-0 molecule-bg -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border border-primary-blue/30 bg-primary-blue/5 text-primary-blue dark:text-sky-400 text-xs font-semibold"
              >
                <Dna className="w-3.5 h-3.5 animate-spin-slow" />
                <span>IIT BHU Research Project — Version 1.0 Production</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight"
              >
                <span className="block text-slate-800 dark:text-white">ReproToxx AI</span>
                <span className="block mt-1 bg-gradient-to-r from-primary-blue via-secondary-purple to-accent-cyan bg-clip-text text-transparent text-3xl sm:text-4xl lg:text-5xl font-bold">
                  AI-Powered Reproductive Toxicity Prediction
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed"
              >
                Predict the reproductive and developmental toxicity of chemical structures from SMILES strings in milliseconds. Powered by a 500-tree Random Forest model trained on 4,503 experimentally validated compounds.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
              >
                <Link
                  href="/predict"
                  className="flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl font-medium text-white bg-gradient-to-r from-primary-blue to-secondary-purple shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.01]"
                >
                  <span>Start Predicting</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/performance"
                  className="flex items-center justify-center px-6 py-3.5 rounded-xl font-medium text-slate-700 dark:text-slate-200 border border-border-base bg-bg-surface hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  View Model Performance
                </Link>
              </motion.div>
            </div>

            {/* Right Molecule Visual */}
            <div className="lg:col-span-5 flex justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="relative w-72 h-72 sm:w-80 sm:h-80"
              >
                {/* Glowing Aura */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary-blue/20 to-secondary-purple/20 rounded-full blur-3xl animate-pulse-slow" />
                
                {/* SVG Molecule wireframe with CSS animations */}
                <svg
                  viewBox="0 0 100 100"
                  className="w-full h-full text-primary-blue/70 dark:text-sky-400/80 animate-spin-slow"
                >
                  <circle cx="50" cy="50" r="3" className="fill-current text-secondary-purple" />
                  <circle cx="25" cy="35" r="4" className="fill-current" />
                  <circle cx="75" cy="35" r="4" className="fill-current" />
                  <circle cx="50" cy="78" r="4.5" className="fill-current text-accent-cyan" />
                  <circle cx="20" cy="65" r="3.5" className="fill-current" />
                  <circle cx="80" cy="65" r="3.5" className="fill-current" />
                  
                  {/* Connectors */}
                  <line x1="50" y1="50" x2="25" y2="35" stroke="currentColor" strokeWidth="1" className="anim-line" />
                  <line x1="50" y1="50" x2="75" y2="35" stroke="currentColor" strokeWidth="1" className="anim-line" />
                  <line x1="50" y1="50" x2="50" y2="78" stroke="currentColor" strokeWidth="1" />
                  <line x1="25" y1="35" x2="20" y2="65" stroke="currentColor" strokeWidth="0.8" />
                  <line x1="75" y1="35" x2="80" y2="65" stroke="currentColor" strokeWidth="0.8" />
                  <line x1="20" y1="65" x2="50" y2="78" stroke="currentColor" strokeWidth="1" className="anim-line" />
                  <line x1="80" y1="65" x2="50" y2="78" stroke="currentColor" strokeWidth="1" className="anim-line" />
                </svg>

                {/* Micro Floating Elements */}
                <div className="absolute top-8 left-8 w-4 h-4 rounded-full bg-primary-blue/20 dark:bg-sky-500/20 blur-sm animate-bounce" />
                <div className="absolute bottom-12 right-12 w-6 h-6 rounded-full bg-secondary-purple/20 blur-sm animate-bounce [animation-delay:1s]" />
              </motion.div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="mt-16 sm:mt-24 p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-md">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 text-center">
              {stats.map((stat) => (
                <div key={stat.label} className="space-y-1">
                  <div className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-primary-blue to-secondary-purple bg-clip-text text-transparent">
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pipeline How it works */}
      <section className="py-20 border-b border-border-base bg-bg-surface/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
              How ReproToxx AI Works
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
              A comprehensive screening workflow translating molecular SMILES arrays into risk assessments.
            </p>
          </div>

          {/* Pipeline grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 relative">
            {pipelineSteps.map((step, idx) => (
              <div
                key={step.title}
                className="p-5 rounded-xl border border-border-base bg-bg-surface relative group hover:border-primary-blue/40 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg border border-border-base bg-bg-base flex items-center justify-center mb-4 text-primary-blue">
                  {step.icon}
                </div>
                <div className="text-xs font-semibold text-slate-400 mb-1">
                  STAGE {step.step}
                </div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why This Matters */}
      <section className="py-20 border-b border-border-base">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
              Why This Matters
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
              Computational toxicity screening acts as a vital bridge between chemical discovery and regulatory safety.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {mattersCards.map((card) => (
              <div
                key={card.title}
                className="p-6 rounded-xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4 hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-lg bg-bg-base flex items-center justify-center shadow-sm">
                  {card.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Model highlights */}
      <section className="py-20 border-b border-border-base bg-slate-50/50 dark:bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
              Model Evaluation Benchmarks
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
              Experimental holdout and validation set performance scores from our Nature Scientific Reports replication.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {highlights.map((h) => (
              <div
                key={h.label}
                className="p-6 rounded-xl border border-border-base bg-bg-surface text-center space-y-2 hover:border-secondary-purple/40 transition-colors"
              >
                <div className="text-4xl font-extrabold bg-gradient-to-r from-primary-blue to-secondary-purple bg-clip-text text-transparent">
                  {h.value}
                </div>
                <div className="text-sm font-bold text-slate-800 dark:text-white">
                  {h.label}
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500">
                  {h.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Toxicity Mechanisms */}
      <section className="py-20 border-b border-border-base">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
              Understanding Reproductive Toxicity
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
              Key biological endpoints targeted during standard in vitro and in vivo screening protocols.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mechanisms.map((mech) => (
              <div
                key={mech.title}
                className="p-6 rounded-xl border border-border-base bg-bg-surface/40 hover:bg-bg-surface transition-colors space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-bg-base border border-border-base flex items-center justify-center text-primary-blue">
                  {mech.icon}
                </div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">
                  {mech.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {mech.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Research Foundation Section */}
      <section className="py-20 bg-slate-50/50 dark:bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Info */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <h2 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
                Academic & Research Foundation
              </h2>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed">
                ReproToxx AI is built on the **DARTQSAR** database compiled by Lee et al. (published in **Nature Scientific Reports, May 2025**). The study maps developmental and reproductive toxicity profiles for over 4,500 organic compounds.
              </p>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed">
                While the original paper focused on complex graph-convolution neural networks (GCN) reaching 81.19% accuracy, our work leverages a refined Random Forest ensemble leveraging Morgan ECFP4 fingerprints and 20 critical physicochemical descriptors, achieving a clean **83.50% Holdout Test accuracy** and showing superb generalization on external independent evaluation datasets.
              </p>
              <div className="flex items-center space-x-3 pt-2">
                <Link
                  href="/model"
                  className="flex items-center space-x-2 text-sm text-primary-blue dark:text-sky-400 font-semibold hover:underline"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Learn more about feature extraction</span>
                </Link>
              </div>
            </div>

            {/* Right citation card */}
            <div className="lg:col-span-5">
              <div className="p-6 rounded-2xl border border-border-base bg-bg-surface shadow-md relative overflow-hidden">
                {/* Bracket glow */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-secondary-purple/5 rounded-full blur-2xl" />
                
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                  Academic Citation
                </h3>
                
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">
                    "Prediction of reproductive and developmental toxicity using attention and gate augmented GCN."
                  </p>
                  
                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 font-medium">
                    <p>Lee, J., Park, S., &amp; Choi, Y. (2025).</p>
                    <p className="italic text-primary-blue dark:text-sky-400">Nature Scientific Reports, Volume 15.</p>
                    <p>DOI: 10.1038/s41598-025-02590-y</p>
                  </div>
                  
                  <div className="pt-4 border-t border-border-base flex items-center justify-between text-xs text-slate-400">
                    <span>Journal: Nature Portfolio</span>
                    <a
                      href="https://doi.org/10.1038/s41598-025-02590-y"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-border-base hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors flex items-center space-x-1"
                    >
                      <span>View Paper</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Sub-component of external link icon
function ExternalLink(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}
