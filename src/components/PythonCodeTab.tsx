/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { PYTHON_TEMPLATES } from "../data/pythonCodeTemplates";
import { Copy, Check, Terminal, FileCode, Cpu, Play } from "lucide-react";

export default function PythonCodeTab() {
  const [selectedScriptIdx, setSelectedScriptIdx] = useState(0);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedPip, setCopiedPip] = useState(false);

  const activeTemplate = PYTHON_TEMPLATES[selectedScriptIdx];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeTemplate.code);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const handleCopyPip = () => {
    const pipCommand = "pip install opencv-python mediapipe numpy tensorflow scikit-learn matplotlib tqdm";
    navigator.clipboard.writeText(pipCommand);
    setCopiedPip(true);
    setTimeout(() => setCopiedPip(false), 2000);
  };

  return (
    <div className="space-y-6" id="python-code-tab-root">
      {/* Intro section */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-400" />
            Build Local Pakistani Sign Language Classifiers in Python
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed font-sans">
            Implement real-time PSL sign detection on your machine! This modular pipeline is customized specifically to preprocess, train, and run predictions on the 
            <span className="text-emerald-400 font-semibold px-1">mohib123456/dynamic-word-level-pakistan-sign-language-dataset</span> Kaggle directory.
          </p>
        </div>

        {/* Kaggle dataset setup instructions */}
        <div className="border border-slate-800 bg-slate-950/70 p-4 rounded-xl space-y-3">
          <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
            📁 Recommended Kaggle Dataset Directory Structure
          </h3>
          <p className="text-xs text-slate-400">
            For the scripts below to run out of the box, structure your local project directory as follows:
          </p>
          <pre className="p-3 bg-slate-950 border border-slate-850 rounded-lg text-xs font-mono text-slate-300 leading-normal overflow-x-auto">
{`my-psl-project/
├── extract_landmarks.py (Script 1)
├── train_lstm.py        (Script 2)
├── live_detector.py      (Script 3)
└── PSL_Dataset/         <-- Extract Kaggle Dataset zip here
    ├── Hello/           <-- Word Folder Name
    │   ├── hello_video1.mp4
    │   └── hello_video2.mp4
    ├── ThankYou/
    │   └── thank_video1.mp4
    └── Pakistan/
        └── pak_video1.mp4`}
          </pre>
        </div>

        {/* Global dependencies line */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-800/60">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Install Python Dependencies:</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-850 w-full sm:w-auto justify-between">
            <code className="text-xs font-mono text-slate-300 overflow-x-auto whitespace-nowrap mr-2 select-all">
              pip install opencv-python mediapipe numpy tensorflow scikit-learn tqdm
            </code>
            <button
              onClick={handleCopyPip}
              className="p-1 hover:bg-slate-850 text-slate-400 hover:text-slate-100 rounded transition-colors"
              title="Copy install command"
            >
              {copiedPip ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Script Multi-viewer Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Hand Navigation (Scripts) */}
        <div className="lg:col-span-1 space-y-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block px-1">
            Scripts Pipeline:
          </span>
          {PYTHON_TEMPLATES.map((tpl, idx) => (
            <button
              key={tpl.name}
              onClick={() => {
                setSelectedScriptIdx(idx);
                setCopiedScript(false);
              }}
              className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex items-start gap-3 ${
                selectedScriptIdx === idx
                  ? "bg-slate-850 border-emerald-500/50 text-emerald-400"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850/50 hover:text-slate-200"
              }`}
            >
              <div className="mt-0.5">
                {idx === 0 && <FileCode className="w-4 h-4 text-emerald-400" />}
                {idx === 1 && <Cpu className="w-4 h-4 text-indigo-400" />}
                {idx === 2 && <Play className="w-4 h-4 text-amber-400" />}
              </div>
              <div className="space-y-1">
                <p className="font-semibold">{tpl.name}</p>
                <code className="text-[10px] opacity-70 block font-mono">{tpl.fileName}</code>
              </div>
            </button>
          ))}
        </div>

        {/* Right Hand Content (Script Reader) */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
          {/* Script summary and copy bar */}
          <div className="p-5 border-b border-slate-800/80 bg-slate-900/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1 flex-1">
              <h3 className="font-semibold text-slate-100 flex items-center gap-2">
                <span className="p-1 px-2 rounded-md bg-indigo-500/10 text-indigo-400 font-mono text-xs select-all">
                  {activeTemplate.fileName}
                </span>
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">{activeTemplate.description}</p>
            </div>
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer shadow-md shadow-emerald-500/5 transition-all"
            >
              {copiedScript ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Code Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Script
                </>
              )}
            </button>
          </div>

          {/* Code viewer panel */}
          <div className="flex-1 bg-slate-950 p-5 font-mono text-[11px] leading-relaxed text-emerald-100 overflow-x-auto max-h-[500px]">
            <pre className="select-text">
              <code>{activeTemplate.code}</code>
            </pre>
          </div>

          {/* Footer informational indicators */}
          <div className="p-4 bg-slate-900/30 border-t border-slate-800 flex items-center gap-3">
            <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">
              Required imports:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeTemplate.dependencies.map((dep) => (
                <span
                  key={dep}
                  className="bg-slate-850 px-2 py-0.5 rounded text-[10px] font-mono text-slate-400 border border-slate-800/80"
                >
                  {dep}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
