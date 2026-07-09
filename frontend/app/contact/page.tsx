"use client";

import React, { useState } from "react";
import { Mail, GraduationCap, Info, Send, Github } from "lucide-react";
import Toast from "@/components/ui/Toast";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "warning" | "info" } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      setToast({ message: "Please fill in all form inputs.", type: "warning" });
      return;
    }

    setIsSubmitting(true);

    // Mock form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setToast({ message: "Thank you! Your message has been sent successfully.", type: "success" });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }, 1200);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header title */}
      <div className="mb-10 text-center space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white sm:text-4xl">
          Get in Touch
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-lg mx-auto">
          Contact our academic research team at IIT BHU with inquiries, suggestions, or model feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Info cards (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card 1: Affiliation */}
          <div className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center space-x-2">
              <GraduationCap className="w-5 h-5 text-primary-blue" />
              <span>Academic Affiliation</span>
            </h3>
            
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-2 font-medium">
              <p className="font-bold text-slate-700 dark:text-slate-300">Indian Institute of Technology (BHU)</p>
              <p>Varanasi, Uttar Pradesh, India - 221005</p>
              <p className="flex items-center space-x-1.5 pt-1">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="text-primary-blue">support@darttoxxai.ai</span>
              </p>
            </div>
          </div>

          {/* Card 2: GitHub Repository */}
          <div className="p-6 rounded-2xl border border-border-base bg-bg-surface/50 shadow-sm space-y-3">
            <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center space-x-2">
              <Github className="w-5 h-5 text-slate-700 dark:text-slate-300" />
              <span>Open Source Development</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
              Contribute to the modeling pipelines, report bugs, or request features in our GitHub repository issues.
            </p>
            <a
              href="https://github.com/Abhii-agrawal/DARTToxxAI"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-xs font-semibold text-primary-blue hover:underline"
            >
              <span>Access DARTToxxAI GitHub</span>
              <span className="ml-1">→</span>
            </a>
          </div>

          {/* Card 3: Research scope disclaimer */}
          <div className="p-5 border border-red-200/50 bg-red-50/50 dark:bg-red-950/20 dark:border-red-900/30 rounded-2xl space-y-2">
            <h3 className="text-xs font-bold text-red-800 dark:text-red-300 flex items-center space-x-1.5 uppercase tracking-wider">
              <Info className="w-4 h-4 text-danger-red flex-shrink-0" />
              <span>Research Scope Notice</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              This screening platform is hosted purely as a replication model. Our team cannot address clinical diagnostics, patient cases, or commercial chemical certification requests. Model prediction records should be verified in biological laboratory assays before publication.
            </p>
          </div>
        </div>

        {/* Right Column: Contact form (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl border border-border-base bg-bg-surface shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Send a Message</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase">Your Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  disabled={isSubmitting}
                  className="w-full p-3 rounded-xl border border-border-base bg-bg-base text-xs sm:text-sm outline-none focus:border-primary-blue/60 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  disabled={isSubmitting}
                  className="w-full p-3 rounded-xl border border-border-base bg-bg-base text-xs sm:text-sm outline-none focus:border-primary-blue/60 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Inquiry regarding Random Forest weights"
                disabled={isSubmitting}
                className="w-full p-3 rounded-xl border border-border-base bg-bg-base text-xs sm:text-sm outline-none focus:border-primary-blue/60 transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter details here..."
                disabled={isSubmitting}
                className="w-full h-32 p-3 rounded-xl border border-border-base bg-bg-base text-xs sm:text-sm outline-none focus:border-primary-blue/60 transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl font-medium text-white bg-gradient-to-r from-primary-blue to-secondary-purple shadow hover:shadow-md disabled:opacity-50 hover:scale-[1.002] active:scale-[0.998] transition-all flex items-center justify-center space-x-2 text-sm"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Sending Message...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
