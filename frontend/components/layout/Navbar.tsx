"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Sun, Moon, Menu, X, Share2, Dna } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Predict", href: "/predict" },
    { name: "Dashboard", href: "/dashboard" },
    { name: "Model", href: "/model" },
    { name: "Performance", href: "/performance" },
    { name: "Dataset", href: "/dataset" },
    { name: "Docs", href: "/docs" },
    { name: "About", href: "/about" }
  ];

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "glass shadow-md py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-primary-blue to-secondary-purple flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
              <Dna className="w-5 h-5 animate-pulse-slow" />
            </div>
            <span className="font-bold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-primary-blue to-secondary-purple bg-clip-text text-transparent">
              DARTToxxAI
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? "text-primary-blue dark:text-sky-400 font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:text-primary-blue dark:hover:text-white"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-primary-blue to-secondary-purple rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action buttons */}
          <div className="hidden sm:flex items-center space-x-3">
            <Link
              href="/api-docs"
              className="text-xs px-3 py-1.5 rounded-full border border-border-base text-slate-500 hover:text-primary-blue dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              API Docs
            </Link>

            {/* Dark Mode Toggle */}
            {mounted && (
              <button
                onClick={handleToggleTheme}
                aria-label="Toggle Theme"
                className="p-2 rounded-lg border border-border-base bg-bg-surface text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="w-4.5 h-4.5 text-amber-500 animate-spin-slow" />
                ) : (
                  <Moon className="w-4.5 h-4.5 text-indigo-600" />
                )}
              </button>
            )}

            <a
              href="https://github.com/Abhii-agrawal/DARTToxxAI"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-primary-blue to-secondary-purple hover:opacity-95 transition-opacity shadow-md"
            >
              <Share2 className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          </div>

          {/* Mobile menu controls */}
          <div className="flex items-center space-x-2 lg:hidden">
            {mounted && (
              <button
                onClick={handleToggleTheme}
                className="p-2 rounded-lg border border-border-base bg-bg-surface text-slate-600 dark:text-slate-300"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="w-4.5 h-4.5 text-amber-500" />
                ) : (
                  <Moon className="w-4.5 h-4.5 text-indigo-600" />
                )}
              </button>
            )}
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className="p-2 rounded-lg border border-border-base bg-bg-surface text-slate-600 dark:text-slate-300"
            >
              {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 glass shadow-xl border-t border-border-base animate-slide-up">
          <div className="px-2 pt-2 pb-4 space-y-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={`block px-4 py-2.5 rounded-lg text-base font-medium ${
                    isActive
                      ? "bg-slate-100 dark:bg-slate-800 text-primary-blue dark:text-sky-400 font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            <div className="pt-4 pb-2 border-t border-border-base px-4 flex flex-col space-y-2">
              <Link
                href="/api-docs"
                onClick={() => setIsMobileOpen(false)}
                className="text-center py-2 rounded-lg border border-border-base text-slate-600 dark:text-slate-300"
              >
                API Reference (Swagger)
              </Link>
              <a
                href="https://github.com/Abhii-agrawal/DARTToxxAI"
                target="_blank"
                rel="noopener noreferrer"
                className="text-center py-2.5 rounded-lg text-white bg-gradient-to-r from-primary-blue to-secondary-purple shadow-md font-medium"
              >
                GitHub Repository
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
