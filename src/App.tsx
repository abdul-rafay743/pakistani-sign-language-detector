/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import DictionaryTab from "./components/DictionaryTab";
import DetectorTab from "./components/DetectorTab";
import PythonCodeTab from "./components/PythonCodeTab";
import YoloTab from "./components/YoloTab";
import { BookOpen, Camera, Terminal, ShieldCheck, HelpCircle, Cpu } from "lucide-react";

type TabID = "detector" | "dictionary" | "python" | "yolo";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabID>("dictionary");
  const [selectedWordForPractice, setSelectedWordForPractice] = useState<string | null>(null);

  // Link dictionary interactions to active target practice camera
  const handleSelectPracticeWord = (wordId: string) => {
    setSelectedWordForPractice(wordId);
    setActiveTab("detector");
  };

  const handleClearPracticeWord = () => {
    setSelectedWordForPractice(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-900" id="app-root">
      {/* Decorative Top Accent */}
      <div className="h-1 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 w-full" />

      {/* Main Header Container */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Logo & National Accents */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-950 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400 font-semibold relative shadow-md shadow-emerald-500/5">
              <span>🇵🇰</span>
            </div>
            <div>
              <h1 className="text-md sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                Pakistan Sign Language (PSL) Cognition Lab
              </h1>
              <p className="text-[11px] text-slate-400 font-mono">
                Multilingual AI Assistant & Python ML Training Studio
              </p>
            </div>
          </div>

          {/* Navigation Control Tabs */}
          <nav className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
            <button
              onClick={() => setActiveTab("dictionary")}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                activeTab === "dictionary"
                  ? "bg-slate-800 text-emerald-400 font-bold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              PSL Dictionary
            </button>
            <button
              onClick={() => setActiveTab("detector")}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                activeTab === "detector"
                  ? "bg-slate-800 text-emerald-400 font-bold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              Webcam Arena
            </button>
            <button
              onClick={() => setActiveTab("python")}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                activeTab === "python"
                  ? "bg-slate-800 text-emerald-400 font-bold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              Python ML Scripts
            </button>
            <button
              onClick={() => setActiveTab("yolo")}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                activeTab === "yolo"
                  ? "bg-slate-800 text-emerald-400 font-bold shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              YOLOv8 &amp; YOLO-NAS Studio
            </button>
          </nav>
        </div>
      </header>

      {/* Main Jumbotron Hero Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Welcome information bar */}
        <section className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full text-emerald-400 text-[10px] font-mono">
              <ShieldCheck className="w-3 h-3" />
              <span>Full-Stack Python & Node Integration Validated</span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 font-sans tracking-tight">
              Brings Pakistani Sign Language (PSL) to Life with Machine Learning
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              This intelligence workspace supports practicing and mastering Pakistani Sign Language gestures. Try signs right in your browser using the webcam, or export the robust, customized Python notebooks directly into your local machine to train classifiers on the Kaggle dynamic word-level dataset.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 w-full lg:w-auto shrink-0 font-mono text-center">
            <div className="bg-slate-900 border border-slate-800/80 p-3 rounded-xl min-w-[95px]">
              <span className="block text-lg font-bold text-emerald-400">16+</span>
              <span className="text-[9px] text-slate-500 uppercase tracking-wider">Signs</span>
            </div>
            <div className="bg-slate-900 border border-slate-800/80 p-3 rounded-xl min-w-[95px]">
              <span className="block text-lg font-bold text-indigo-400">Gemini</span>
              <span className="text-[9px] text-slate-500 uppercase tracking-wider">Classifier</span>
            </div>
            <div className="bg-slate-900 border border-slate-800/80 p-3 rounded-xl min-w-[95px]">
              <span className="block text-lg font-bold text-amber-400">Python</span>
              <span className="text-[9px] text-slate-500 uppercase tracking-wider">LSTM Code</span>
            </div>
          </div>
        </section>
        
        {/* Tab content area */}
        <section className="min-h-[450px]">
          {activeTab === "dictionary" && (
            <DictionaryTab onSelectPracticeWord={handleSelectPracticeWord} />
          )}

          {activeTab === "detector" && (
            <DetectorTab
              initialPracticeWordId={selectedWordForPractice}
              onClearInitialWord={handleClearPracticeWord}
            />
          )}

          {activeTab === "python" && (
            <PythonCodeTab />
          )}

          {activeTab === "yolo" && (
            <YoloTab />
          )}
        </section>
      </main>

      {/* Modern humble footer */}
      <footer className="border-t border-slate-900 mt-16 py-8 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs text-slate-500 font-sans">
          <p className="leading-slate">
            © 2026 Pakistani Sign Language Cognition Lab. Designed to support the academic research community in sign linguistics.
          </p>
          <div className="flex items-center gap-4">
            <span className="bg-emerald-505/10 border border-emerald-500/10 px-2.5 py-1 rounded text-emerald-400 font-mono text-[10px]">
              Powered by Gemini Intelligent Vision & OpenCV WebIngress
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
