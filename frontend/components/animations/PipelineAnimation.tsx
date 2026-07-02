"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, Loader2, Circle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PipelineAnimationProps {
  onComplete: () => void;
  isError?: boolean;
  errorMessage?: string;
}

export default function PipelineAnimation({ onComplete, isError, errorMessage }: PipelineAnimationProps) {
  const steps = [
    "Validating SMILES Structure...",
    "Generating Molecular Graph...",
    "Computing Morgan Fingerprints...",
    "Calculating Physicochemical Descriptors...",
    "Processing Feature Vector...",
    "Running Random Forest Analysis...",
    "Computing Confidence Scores...",
    "Generating Risk Assessment..."
  ];

  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    if (isError) return;

    const intervalTime = 300; // ~300ms per step = 2.4s total animation time
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) {
          setCompletedSteps((completed) => [...completed, prev]);
          return prev + 1;
        } else {
          setCompletedSteps((completed) => [...completed, prev]);
          clearInterval(interval);
          // Wait a brief moment on the last step before completing
          setTimeout(() => {
            onComplete();
          }, 200);
          return prev;
        }
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isError, onComplete, steps.length]);

  return (
    <div className="w-full max-w-lg mx-auto p-6 rounded-xl border border-border-base bg-bg-surface shadow-lg relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-primary-blue/10 rounded-full blur-xl animate-pulse-slow" />
      <div className="absolute -bottom-12 -left-12 w-24 h-24 bg-secondary-purple/10 rounded-full blur-xl animate-pulse-slow" />

      <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center justify-between">
        <span>AI Analysis Pipeline</span>
        <span className="text-xs font-normal text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
          {isError ? "Interrupted" : `${Math.round(((currentStep + 1) / steps.length) * 100)}%`}
        </span>
      </h3>

      {isError ? (
        <div className="text-center py-6">
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/30 text-danger-red flex items-center justify-center mx-auto mb-4">
            <span className="text-xl font-bold">!</span>
          </div>
          <h4 className="font-semibold text-slate-800 dark:text-white mb-2">Analysis Failed</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {errorMessage || "An error occurred during molecular feature extraction."}
          </p>
        </div>
      ) : (
        <div className="space-y-4 relative">
          {/* Vertical connecting line */}
          <div className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-slate-200 dark:bg-slate-700 -z-0" />

          {steps.map((step, idx) => {
            const isCompleted = completedSteps.includes(idx);
            const isActive = idx === currentStep;

            return (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.05 }}
                className={`flex items-start space-x-3.5 relative z-10 transition-colors duration-300 ${
                  isActive
                    ? "text-slate-800 dark:text-white"
                    : isCompleted
                    ? "text-slate-500 dark:text-slate-400"
                    : "text-slate-400 dark:text-slate-600"
                }`}
              >
                <div className="flex-shrink-0 mt-0.5 bg-bg-surface">
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-success-green" />
                  ) : isActive ? (
                    <Loader2 className="w-5 h-5 text-primary-blue animate-spin" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-200 dark:text-slate-800" />
                  )}
                </div>
                <div className="flex-grow pt-px">
                  <span className={`text-sm ${isActive ? "font-semibold text-primary-blue dark:text-sky-400" : ""}`}>
                    {step}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
