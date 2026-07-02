"use client";

import React from "react";
import Link from "next/link";
import { Dna, GraduationCap, ExternalLink } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: "Home", href: "/" },
    { name: "Predictor", href: "/predict" },
    { name: "Dashboard", href: "/dashboard" },
    { name: "Model Explainer", href: "/model" },
    { name: "Performance Metrics", href: "/performance" },
    { name: "Dataset Details", href: "/dataset" },
    { name: "Documentation", href: "/docs" },
    { name: "About Project", href: "/about" },
    { name: "Contact Support", href: "/contact" }
  ];

  const researchLinks = [
    { name: "Nature Sci. Reports Paper", href: "https://doi.org/10.1038/s41598-025-02590-y" },
    { name: "DARTQSAR Dataset Source", href: "https://doi.org/10.1038/s41598-025-02590-y" },
    { name: "RDKit Documentation", href: "https://www.rdkit.org/docs/" },
    { name: "scikit-learn Classifier API", href: "https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html" },
    { name: "Frontiers in Toxicology 2025", href: "https://www.frontiersin.org/journals/toxicology" }
  ];

  return (
    <footer className="mt-auto bg-slate-50 dark:bg-slate-900 border-t border-border-base transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1: Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-blue to-secondary-purple flex items-center justify-center text-white">
                <Dna className="w-4 h-4" />
              </div>
              <span className="font-bold text-lg text-slate-800 dark:text-white">
                ReproToxx AI
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              AI-Powered Reproductive Toxicity Prediction Platform. Screening chemical compound safety in milliseconds using advanced ensemble learning on curated molecular databases.
            </p>
            <div className="flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400">
              <GraduationCap className="w-4 h-4 text-primary-blue" />
              <span>Internship project at <strong>IIT BHU</strong></span>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
              Platform Sitemap
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 dark:text-slate-300 hover:text-primary-blue dark:hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Citations */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
              Scientific References
            </h3>
            <ul className="space-y-2.5">
              {researchLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-sm text-slate-600 dark:text-slate-300 hover:text-primary-blue dark:hover:text-white transition-colors group"
                  >
                    <span className="truncate">{link.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Scope */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Contact & Affiliation
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Indian Institute of Technology (BHU), Varanasi, India.
              <br />
              Email: <span className="text-primary-blue">support@reprotoxx.ai</span>
            </p>
            <div className="p-3.5 rounded-lg bg-red-50/50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-900/30">
              <span className="text-xs text-red-800 dark:text-red-300 leading-normal block">
                <strong>Scope Notice:</strong> Predictions are generated probabilistically by a machine learning model. This screening utility is not certified for formal regulatory filings or clinical diagnostic assessments.
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border-base flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            &copy; {currentYear} ReproToxx AI. All rights reserved. Developed for research validation.
          </p>
          <div className="flex items-center space-x-4">
            <span>Research Purposes Only</span>
            <span>•</span>
            <span className="max-w-md text-right hidden lg:inline">
              This tool is not intended for clinical or regulatory decision-making without laboratory validation by qualified experts.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
