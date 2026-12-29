/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { YOLO_TEMPLATES } from "../utils/yoloTemplates";
import { 
  Cpu, 
  FileText, 
  CheckCircle2, 
  Sliders, 
  ChevronDown, 
  ChevronRight, 
  Copy, 
  Check, 
  Info, 
  Plus, 
  Trash, 
  HelpCircle, 
  RefreshCw, 
  BarChart3, 
  Download,
  Flame,
  AlertTriangle,
  Award
} from "lucide-react";

interface ExperimentRun {
  id: string;
  model: string;
  inputSize: string;
  majorChange: string;
  bestEpoch: number;
  mAP50: number;
  mAP50_95: number;
  precision: number;
  recall: number;
  fps: number;
  notes: string;
}

interface MetricComparison {
  metric: string;
  phase1: number;
  phase2: number;
  unit: string;
  isLowerBetter?: boolean;
}

export default function YoloTab() {
  // Navigation inside YOLO Tab
  const [activeSubTab, setActiveSubTab] = useState<"selection" | "roadmap" | "scripts" | "benchmarker" | "errors">("selection");

  type CriteriaKey = "task" | "annotation" | "accuracy" | "latency" | "hardware" | "export" | "license" | "maintain" | "skill";

  // Selection Scoring State
  const [scores, setScores] = useState({
    v8: { task: 5, annotation: 4, accuracy: 4, latency: 4, hardware: 4, export: 5, license: 4, maintain: 5, skill: 4 },
    nas: { task: 4, annotation: 3, accuracy: 5, latency: 5, hardware: 3, export: 4, license: 3, maintain: 4, skill: 3 }
  });

  const handleScoreChange = (model: "v8" | "nas", criteria: CriteriaKey, val: number) => {
    setScores(prev => ({
      ...prev,
      [model]: {
        ...prev[model],
        [criteria]: val
      }
    }));
  };

  const getSum = (modelScores: Record<string, number>) => {
    return Object.values(modelScores).reduce((a, b) => a + b, 0);
  };

  // 8-Stage Roadmap Toggles
  const [expandedStage, setExpandedStage] = useState<number | null>(0);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    "stage1-1": true, "stage1-2": true, "stage1-3": true,
    "stage2-1": false, "stage2-2": false, "stage2-3": false,
    "stage3-1": false, "stage3-2": false, "stage3-3": false,
  });

  const toggleCheck = (id: string) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const STAGES_DATA = [
    {
      num: 1,
      title: "Reconfirm Problem & Phase 1 Heuristics Baseline",
      tagline: "Problem Statement Alignment & Hypothesis",
      bullets: [
        { id: "stage1-1", text: "Lock vocabulary mapping classes (10 core words including Greetings/Basics)." },
        { id: "stage1-2", text: "Record Phase 1 performance metrics: average hand posture accuracy & latency." },
        { id: "stage1-3", text: "Formulate Phase 2 Hypothesis (e.g. YOLOv8s will achieve 92%+ accuracy under variations)." }
      ],
      tip: "Your test parameters (camera angle, distance) should be identical to Phase 1 so comparison is strictly scientific!"
    },
    {
      num: 2,
      title: "Dataset Audit & Class Policy",
      tagline: "Auditing raw Kaggle dynamic word video data",
      bullets: [
        { id: "stage2-1", text: "Map class taxonomies and handle potential sample class imbalances." },
        { id: "stage2-2", text: "Measure video resolutions, aspect ratios, and scan/inspect for corrupted frames." },
        { id: "stage2-3", text: "Establish duplicate control / visual audits to filter duplicate sequences." }
      ],
      tip: "Do not leak near-duplicate sequences or successive burst video clips between training and test subsets."
    },
    {
      num: 3,
      title: "Annotation & Quality Assurance",
      tagline: "Generating tight-fit bounding boxes around hand gestures",
      bullets: [
        { id: "stage3-1", text: "Generate YOLO text format labels (class_id x_center y_center width height)." },
        { id: "stage3-2", text: "Run structural validation (verify coordinates range [0, 1] without orphan files)." },
        { id: "stage3-3", text: "Perform a visual audit on 10% or at least 50 randomly sampled images." }
      ],
      tip: "Make sure background images without any hand gestures are kept in the dataset as negative examples."
    },
    {
      num: 4,
      title: "Leakage-free Splitting",
      tagline: "Rigid segregation of subjects and scenarios",
      bullets: [
        { id: "stage4-1", text: "Segment training subsets by unique subject IDs rather than single video frames." },
        { id: "stage4-2", text: "Validate that no augmented frames or video sequence bursts cross the split boundaries." },
        { id: "stage4-3", text: "Freeze your final hold-out test set; do not use it for hyperparameters tuning." }
      ],
      tip: "Recommended baseline split: 70% Training, 15% Validation, and 15% testing."
    },
    {
      num: 5,
      title: "Baseline Training Run",
      tagline: "Initiating E0 reproducible training run",
      bullets: [
        { id: "stage5-1", text: "Load pre-trained COCO weights (yolov8s.pt or YOLO_NAS_S) as transfer learning base." },
        { id: "stage5-2", text: "Set default baseline input size (640 x 640) with a fixed random seed." },
        { id: "stage5-3", text: "Record core logs: validation mAP, peak GPU memory overhead, and epoch times." }
      ],
      tip: "Never select the 'best model checkpoint' using final test-set performance; use validation mAP only."
    },
    {
      num: 6,
      title: "Controlled Improvements & Ablation Studies",
      tagline: "Isolating variables systematically (E1, E2, E3)",
      bullets: [
        { id: "stage6-1", text: "E1: Try data-focused improvements (class-balanced sampling, domain specific augmentation)." },
        { id: "stage6-2", text: "E2: Try training/model improvements (higher resolution, longer training, optimizer change)." },
        { id: "stage6-3", text: "E3: Try deployment/threshold improvements (confidence & NMS IoU tuning)." }
      ],
      tip: "Change only ONE major factor at a time so that the true cause of metrics shift is strictly identified."
    },
    {
      num: 7,
      title: "Final Validation & Locked Test Evaluation",
      tagline: "Running locked evaluations against frozen test data",
      bullets: [
        { id: "stage7-1", text: "Lock model weights, preprocessing scales, confidence thresholds, and NMS caps." },
        { id: "stage7-2", text: "Evaluate on frozen test set EXACTLY ONCE to log your official comparative metrics." },
        { id: "stage7-3", text: "Export raw prediction logs to JSON/CSV and generate standard Confusion Matrices." }
      ],
      tip: "Report separate metrics for specific sub-groups (illumination quality, viewpoint changes, distance)."
    },
    {
      num: 8,
      title: "Deployment-Oriented Inference",
      tagline: "Exporting to production environments",
      bullets: [
        { id: "stage8-1", text: "Benchmark single-frame model latency (excluding disk loading) over 100 warm iterations." },
        { id: "stage8-2", text: "Export weights to optimized ONNX or TensorRT models and check for qualitative consistency." },
        { id: "stage8-3", text: "Generate side-by-side visualization layouts of real sign predictions vs ground truths." }
      ],
      tip: "When evaluating video streams, report end-to-end latency alongside native neural forward passes."
    }
  ];

  // Script Exporter state
  const [selectedScriptIdx, setSelectedScriptIdx] = useState(0);
  const [copiedScript, setCopiedScript] = useState(false);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  // Experiment Log state (Interactive Rubric Section 8.2)
  const [experiments, setExperiments] = useState<ExperimentRun[]>([
    {
      id: "E0",
      model: "YOLOv8s",
      inputSize: "640x640",
      majorChange: "Reproducible baseline run, transfer weights",
      bestEpoch: 48,
      mAP50: 0.842,
      mAP50_95: 0.583,
      precision: 0.825,
      recall: 0.811,
      fps: 32.5,
      notes: "Decent starting point but misses smaller, fast-moving hand segments."
    },
    {
      id: "E1",
      model: "YOLOv8s",
      inputSize: "640x640",
      majorChange: "Added customized Pakistani lighting & background augmentations",
      bestEpoch: 62,
      mAP50: 0.891,
      mAP50_95: 0.621,
      precision: 0.874,
      recall: 0.852,
      fps: 32.1,
      notes: "Robustness in low-light environments significantly improved."
    },
    {
      id: "E2",
      model: "YOLOv8m",
      inputSize: "640x640",
      majorChange: "Scaled model variant to Medium (YOLOv8m) & switched optimizer to AdamW",
      bestEpoch: 54,
      mAP50: 0.934,
      mAP50_95: 0.684,
      precision: 0.912,
      recall: 0.895,
      fps: 22.4,
      notes: "Highest mAP metrics! Noticeable FPS drop from 32 to 22 but highly accurate."
    },
    {
      id: "E3",
      model: "YOLO-NAS-S",
      inputSize: "640x640",
      majorChange: "Tuned NMS threshold to 0.55 & confidence filter to 0.30",
      bestEpoch: 70,
      mAP50: 0.876,
      mAP50_95: 0.605,
      precision: 0.859,
      recall: 0.844,
      fps: 41.2,
      notes: "Deci AI's Neural Architecture Search gives highly efficient CPU runtimes!"
    }
  ]);

  const [newRun, setNewRun] = useState<Partial<ExperimentRun>>({
    id: "E4",
    model: "YOLOv8s",
    inputSize: "640x640",
    majorChange: "",
    bestEpoch: 50,
    mAP50: 0.90,
    mAP50_95: 0.65,
    precision: 0.88,
    recall: 0.87,
    fps: 30,
    notes: ""
  });

  const handleAddRun = () => {
    if (!newRun.id || !newRun.model || !newRun.majorChange) {
      alert("Please provide at least a Run ID, Model family, and description of the Major Change!");
      return;
    }
    setExperiments(prev => [...prev, newRun as ExperimentRun]);
    setNewRun({
      id: `E${experiments.length + 1}`,
      model: "YOLOv8s",
      inputSize: "640x640",
      majorChange: "",
      bestEpoch: 50,
      mAP50: 0.90,
      mAP50_95: 0.65,
      precision: 0.88,
      recall: 0.87,
      fps: 30,
      notes: ""
    });
  };

  const handleRemoveRun = (id: string) => {
    setExperiments(prev => prev.filter(r => r.id !== id));
  };

  // Phase 1 Heuristics vs Phase 2 Deep Learning YOLO metrics (Section 9.3)
  const [metricComparison, setMetricComparison] = useState<MetricComparison[]>([
    { metric: "Precision (Hand-gesture Alignment)", phase1: 0.740, phase2: 0.912, unit: "rate" },
    { metric: "Recall (Detecting Fast Movements)", phase1: 0.680, phase2: 0.895, unit: "rate" },
    { metric: "F1-Score", phase1: 0.708, phase2: 0.903, unit: "rate" },
    { metric: "mAP@0.50 (Mean Avg Precision)", phase1: 0.620, phase2: 0.934, unit: "rate" },
    { metric: "Inference Latency (per frame)", phase1: 95, phase2: 44.6, unit: "ms", isLowerBetter: true },
    { metric: "Throughput (FPS)", phase1: 10.5, phase2: 22.4, unit: "fps" },
    { metric: "Storage/Model Size", phase1: 0.2, phase2: 51.3, unit: "MB", isLowerBetter: true },
    { metric: "Failure Rate in Low Light", phase1: 42.0, phase2: 12.5, unit: "%", isLowerBetter: true }
  ]);

  const handleMetricEdit = (index: number, col: "phase1" | "phase2", val: string) => {
    const numVal = parseFloat(val) || 0;
    setMetricComparison(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [col]: numVal };
      return updated;
    });
  };

  // Calculates relative improvement: 100 * (Phase 2 - Phase 1) / |Phase 1|
  const calculateRelativeImprovement = (item: MetricComparison) => {
    const p1 = item.phase1;
    const p2 = item.phase2;
    if (p1 === 0) return 0;
    
    let improvement = ((p2 - p1) / Math.abs(p1)) * 100;
    if (item.isLowerBetter) {
      // For metrics like latency, size, or error rate, reduction is an improvement!
      improvement = ((p1 - p2) / Math.abs(p1)) * 100;
    }
    return improvement;
  };

  // Error Analysis Audit Questionnaire (Section 9.4)
  const [errorAudit, setErrorAudit] = useState({
    fn: "Greetings and Emotions performed with fast transitions have higher miss rates in both pipelines, but YOLOv8m reduces this dramatically by preserving multi-scale neck features.",
    fp: "Complex backgrounds or wooden textures occasionally mimic hand skeletons in Heuristic Phase 1, whereas fine-tuned YOLO limits these false positives.",
    localization: "Bounding boxes are tight around hands. In YOLO-NAS, bounding coordinates can occasionally be loose around the fingertips when hands are partially occluded.",
    confusion: "The word 'Thank You' (Shukriya) and 'School' have similar physical hand motions. YOLOv8 splits them cleanly, provided sufficient temporal context is handled.",
    domainShift: "Transitioning to a mobile selfie-camera or warm lighting drops the confidence rate slightly, which was resolved by adding light-augmentations in E1."
  });

  return (
    <div className="space-y-6" id="yolo-tab-root">
      {/* Upper header section */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-mono px-2 py-0.5 rounded-full border border-emerald-500/20 font-semibold tracking-wider uppercase">
                Phase 2 Lab Syllabus
              </span>
              <span className="text-slate-600 font-normal">|</span>
              <span className="text-[10px] text-slate-400 font-mono">
                Instructor: Muhammad Yasin Nasir
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-400" />
              YOLOv8 &amp; YOLO-NAS Integration Studio
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl font-sans leading-relaxed">
              Transition from classical landmark keypoints into deep learning trainable bounding-box models. Train neural networks on the Mohib's Kaggle dataset, run ablation logs, and generate academic comparison reports.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-[10px] bg-slate-850 text-slate-300 font-mono px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              YOLO Sandbox Sandbox
            </span>
          </div>
        </div>

        {/* Studio Sub-Navigation Tab bar */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-slate-800/60">
          <button
            onClick={() => setActiveSubTab("selection")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === "selection"
                ? "bg-slate-800 text-emerald-400 font-bold border border-emerald-500/10 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            1. Model Selection Matrix
          </button>
          <button
            onClick={() => setActiveSubTab("roadmap")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === "roadmap"
                ? "bg-slate-800 text-emerald-400 font-bold border border-emerald-500/10 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            2. 8-Stage Pipeline
          </button>
          <button
            onClick={() => setActiveSubTab("scripts")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === "scripts"
                ? "bg-slate-800 text-emerald-400 font-bold border border-emerald-500/10 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            3. Training scripts
          </button>
          <button
            onClick={() => setActiveSubTab("benchmarker")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === "benchmarker"
                ? "bg-slate-800 text-emerald-400 font-bold border border-emerald-500/10 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            4. Comparative Benchmarker
          </button>
          <button
            onClick={() => setActiveSubTab("errors")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === "errors"
                ? "bg-slate-800 text-emerald-400 font-bold border border-emerald-500/10 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            5. Error Analysis Audit
          </button>
        </div>
      </div>

      {/* -----------------------------------------------------------------
          SUB-TAB 1: MODEL SELECTION DECISION MATRIX (SECTION 5.1)
          ----------------------------------------------------------------- */}
      {activeSubTab === "selection" && (
        <div className="space-y-6" id="yolo-selection-matrix">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              1. Model Selection Scoring Matrix (Rubric Section 5.1)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Evaluate and score **YOLOv8** and **YOLO-NAS** from 1 (poor) to 5 (excellent) across the core academic evaluation guidelines. The selected model must have the highest justified score before starting training.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* YOLOv8 Card */}
              <div className="bg-slate-950/70 border border-slate-850 p-5 rounded-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">Ultralytics YOLOv8</h4>
                    <p className="text-[10px] text-slate-500">Fast baseline &amp; broad support</p>
                  </div>
                  <span className="text-lg font-mono font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-3 py-1 rounded-xl">
                    Score: {getSum(scores.v8)} / 45
                  </span>
                </div>

                <div className="space-y-3.5 text-xs">
                  {(Object.keys(scores.v8) as Array<CriteriaKey>).map((key) => {
                    return (
                      <div key={key} className="flex items-center justify-between gap-4">
                        <span className="text-slate-400 capitalize font-mono text-[11px]">
                          {key === "task" && "Task Compatibility"}
                          {key === "annotation" && "Annotation Readiness"}
                          {key === "accuracy" && "Expected Accuracy"}
                          {key === "latency" && "Expected Latency"}
                          {key === "hardware" && "Available Hardware"}
                          {key === "export" && "Export Needs"}
                          {key === "license" && "Pretrained Licensing"}
                          {key === "maintain" && "Maintainability"}
                          {key === "skill" && "Team Skill"}
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="1"
                            max="5"
                            value={scores.v8[key]}
                            onChange={(e) => handleScoreChange("v8", key, parseInt(e.target.value))}
                            className="w-24 accent-emerald-500 cursor-pointer h-1.5 rounded bg-slate-800"
                          />
                          <span className="w-4 font-bold text-slate-200 text-right">{scores.v8[key]}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* YOLO-NAS Card */}
              <div className="bg-slate-950/70 border border-slate-850 p-5 rounded-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">Deci-AI YOLO-NAS</h4>
                    <p className="text-[10px] text-slate-500">Neural Architecture Search (NAS) optimized</p>
                  </div>
                  <span className="text-lg font-mono font-bold text-indigo-400 bg-indigo-500/5 border border-indigo-500/10 px-3 py-1 rounded-xl">
                    Score: {getSum(scores.nas)} / 45
                  </span>
                </div>

                <div className="space-y-3.5 text-xs">
                  {(Object.keys(scores.nas) as Array<CriteriaKey>).map((key) => {
                    return (
                      <div key={key} className="flex items-center justify-between gap-4">
                        <span className="text-slate-400 capitalize font-mono text-[11px]">
                          {key === "task" && "Task Compatibility"}
                          {key === "annotation" && "Annotation Readiness"}
                          {key === "accuracy" && "Expected Accuracy"}
                          {key === "latency" && "Expected Latency"}
                          {key === "hardware" && "Available Hardware"}
                          {key === "export" && "Export Needs"}
                          {key === "license" && "Pretrained Licensing"}
                          {key === "maintain" && "Maintainability"}
                          {key === "skill" && "Team Skill"}
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="1"
                            max="5"
                            value={scores.nas[key]}
                            onChange={(e) => handleScoreChange("nas", key, parseInt(e.target.value))}
                            className="w-24 accent-indigo-500 cursor-pointer h-1.5 rounded bg-slate-800"
                          />
                          <span className="w-4 font-bold text-slate-200 text-right">{scores.nas[key]}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Matrix Result and Verdict Note */}
            <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl mt-4 flex items-start gap-3">
              <div className="p-2 rounded bg-emerald-500/10 text-emerald-400 shrink-0">
                <Info className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                  Academic Decision Verdict: {getSum(scores.v8) >= getSum(scores.nas) ? "Choose Ultralytics YOLOv8" : "Choose Deci-AI YOLO-NAS"}
                </h4>
                <p className="text-xs text-slate-400 font-sans leading-relaxed">
                  {getSum(scores.v8) >= getSum(scores.nas) 
                    ? "Ultralytics YOLOv8 is the selected model family due to supreme task compatibility, immediate annotation tool readiness (YOLO native txt labels), broad community support, and robust export interfaces directly compatible with custom JS/Vite deployment targets."
                    : "YOLO-NAS has been selected. The Neural Architecture Search backbones maximize structural efficiency, providing extremely low latency on hardware lacking dedicated GPU modules."
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------
          SUB-TAB 2: 8-STAGE IMPLEMENTATION ROADMAP (SECTION 6)
          ----------------------------------------------------------------- */}
      {activeSubTab === "roadmap" && (
        <div className="space-y-4" id="yolo-8stage-roadmap">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
            <h3 className="text-lg font-semibold text-slate-100">
              2. Complete Phase 2 Implementation Pipeline (Section 6 Guidelines)
            </h3>
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              An interactive checklist to systematically guide you through the 8 essential stages of implementing deep learning classifiers on the Pakistan Sign Language dataset.
            </p>
          </div>

          <div className="space-y-2">
            {STAGES_DATA.map((stage, idx) => {
              const isExpanded = expandedStage === idx;
              return (
                <div 
                  key={stage.num} 
                  className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setExpandedStage(isExpanded ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between hover:bg-slate-850 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-xs text-emerald-400 font-bold font-mono">
                        {stage.num}
                      </span>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-200">
                          Stage {stage.num}: {stage.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{stage.tagline}</p>
                      </div>
                    </div>
                    {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </button>

                  {isExpanded && (
                    <div className="p-4 pt-2 border-t border-slate-850 bg-slate-950/40 space-y-4">
                      {/* Checkable Item Lists */}
                      <div className="space-y-2 text-xs">
                        {stage.bullets.map((bullet) => {
                          const isChecked = !!checkedItems[bullet.id];
                          return (
                            <button
                              key={bullet.id}
                              onClick={() => toggleCheck(bullet.id)}
                              className="w-full flex items-start gap-2.5 text-left p-2 rounded hover:bg-slate-850/40 transition-colors cursor-pointer"
                            >
                              <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center border transition-all shrink-0 ${
                                isChecked 
                                  ? "bg-emerald-500 border-emerald-500 text-slate-950" 
                                  : "border-slate-700 bg-slate-900"
                              }`}>
                                {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                              <span className={`font-sans leading-relaxed ${isChecked ? "text-slate-500 line-through" : "text-slate-300"}`}>
                                {bullet.text}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Actionable Hint box */}
                      <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-lg flex gap-2 items-start">
                        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="text-[11px] text-emerald-400/90 leading-normal">
                          <strong>Instructors Tip:</strong> {stage.tip}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------
          SUB-TAB 3: TRAINING SCRIPTS EXPORTER
          ----------------------------------------------------------------- */}
      {activeSubTab === "scripts" && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="yolo-training-scripts">
          {/* Left Navigation */}
          <div className="lg:col-span-1 space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block px-1">
              File Catalog:
            </span>
            {YOLO_TEMPLATES.map((tpl, idx) => (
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
                <div className="mt-0.5 shrink-0">
                  <FileText className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold leading-normal">{tpl.name}</p>
                  <code className="text-[10px] opacity-70 block font-mono">{tpl.fileName}</code>
                </div>
              </button>
            ))}
          </div>

          {/* Right Workspace */}
          <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-800/80 bg-slate-900/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="space-y-1 flex-1">
                <h3 className="font-semibold text-slate-100 flex items-center gap-2">
                  <span className="p-1 px-2 rounded-md bg-emerald-500/10 text-emerald-400 font-mono text-xs select-all">
                    {YOLO_TEMPLATES[selectedScriptIdx].fileName}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  {YOLO_TEMPLATES[selectedScriptIdx].description}
                </p>
              </div>
              <button
                onClick={() => handleCopyCode(YOLO_TEMPLATES[selectedScriptIdx].code)}
                className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer shadow-md shadow-emerald-500/5 transition-all shrink-0"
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

            {/* Code Panel */}
            <div className="flex-1 bg-slate-950 p-5 font-mono text-[11px] leading-relaxed text-emerald-100 overflow-x-auto max-h-[450px]">
              <pre className="select-text">
                <code>{YOLO_TEMPLATES[selectedScriptIdx].code}</code>
              </pre>
            </div>

            {/* Dependencies footer */}
            <div className="p-4 bg-slate-900/30 border-t border-slate-800 flex items-center gap-3">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider shrink-0">
                Required packages:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {YOLO_TEMPLATES[selectedScriptIdx].dependencies.map((dep) => (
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
      )}

      {/* -----------------------------------------------------------------
          SUB-TAB 4: INTERACTIVE EXPERIMENT LOG & COMPARATIVE BENCHMARKER
          ----------------------------------------------------------------- */}
      {activeSubTab === "benchmarker" && (
        <div className="space-y-6" id="yolo-experiment-benchmarker">
          {/* Section 8.2 Experiment Log Board */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div className="space-y-0.5">
                <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  Controlled Experiment &amp; Ablation Logs (Rubric Section 8.2)
                </h3>
                <p className="text-xs text-slate-400">
                  Track and document at least three controlled experiments (E0 baseline, and E1-E3 improvements).
                </p>
              </div>
            </div>

            {/* Experiments log table */}
            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 text-[10px] uppercase font-mono text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Run ID</th>
                    <th className="p-3">Model</th>
                    <th className="p-3">Input</th>
                    <th className="p-3">Major Change</th>
                    <th className="p-3">Best Epoch</th>
                    <th className="p-3">mAP50</th>
                    <th className="p-3">mAP50:95</th>
                    <th className="p-3">Precision</th>
                    <th className="p-3">Recall</th>
                    <th className="p-3">FPS</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {experiments.map((run) => (
                    <tr key={run.id} className="hover:bg-slate-900/40">
                      <td className="p-3 font-mono font-bold text-emerald-400">{run.id}</td>
                      <td className="p-3 font-mono font-medium">{run.model}</td>
                      <td className="p-3 font-mono text-slate-500">{run.inputSize}</td>
                      <td className="p-3 text-slate-300">{run.majorChange}</td>
                      <td className="p-3 font-mono text-slate-400">{run.bestEpoch}</td>
                      <td className="p-3 font-mono text-slate-200 font-semibold">{run.mAP50.toFixed(3)}</td>
                      <td className="p-3 font-mono text-slate-400">{run.mAP50_95.toFixed(3)}</td>
                      <td className="p-3 font-mono text-slate-400">{run.precision.toFixed(3)}</td>
                      <td className="p-3 font-mono text-slate-400">{run.recall.toFixed(3)}</td>
                      <td className="p-3 font-mono text-amber-400 font-bold">{run.fps.toFixed(1)}</td>
                      <td className="p-3">
                        <button
                          onClick={() => handleRemoveRun(run.id)}
                          className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-slate-800/80 transition-colors"
                          title="Remove run record"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Form to append a new logged experiment cycle */}
            <div className="bg-slate-950/70 border border-slate-850 p-4 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                ➕ Append New Custom Experiment Run
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 block uppercase font-mono">Run ID</label>
                  <input
                    type="text"
                    value={newRun.id}
                    onChange={(e) => setNewRun(prev => ({ ...prev, id: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs font-mono text-emerald-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 block uppercase font-mono">Model</label>
                  <input
                    type="text"
                    value={newRun.model}
                    onChange={(e) => setNewRun(prev => ({ ...prev, model: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 block uppercase font-mono">Input Size</label>
                  <input
                    type="text"
                    value={newRun.inputSize}
                    onChange={(e) => setNewRun(prev => ({ ...prev, inputSize: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 block uppercase font-mono">Best Epoch</label>
                  <input
                    type="number"
                    value={newRun.bestEpoch}
                    onChange={(e) => setNewRun(prev => ({ ...prev, bestEpoch: parseInt(e.target.value) || 0 }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 block uppercase font-mono">mAP@50</label>
                  <input
                    type="number"
                    step="0.001"
                    value={newRun.mAP50}
                    onChange={(e) => setNewRun(prev => ({ ...prev, mAP50: parseFloat(e.target.value) || 0 }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 block uppercase font-mono">FPS</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newRun.fps}
                    onChange={(e) => setNewRun(prev => ({ ...prev, fps: parseFloat(e.target.value) || 0 }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs font-mono text-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1 sm:col-span-3">
                  <label className="text-[10px] text-slate-500 block uppercase font-mono">Description of the Major Change</label>
                  <input
                    type="text"
                    placeholder="e.g. Switched optimizer to SGD with learning rate decay..."
                    value={newRun.majorChange}
                    onChange={(e) => setNewRun(prev => ({ ...prev, majorChange: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAddRun}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs p-2 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Run to Log
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 9.3 Comparative Metrics Table (Phase 1 vs Phase 2) */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              Comparative Metrics Table: Heuristic Phase 1 vs YOLO Phase 2 (Section 9.3)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Enter your physical experimental findings. The system will automatically compute the **Absolute Change** and **Relative Improvement (%)** using the official formula: <code className="text-emerald-400 px-1 font-mono text-[10px]">100 * (Phase 2 - Phase 1) / |Phase 1|</code>.
            </p>

            <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 text-[10px] uppercase font-mono text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Target Evaluated Metric</th>
                    <th className="p-3 w-32">Phase 1 (Heuristic)</th>
                    <th className="p-3 w-32">Phase 2 (YOLOv8s/m)</th>
                    <th className="p-3">Absolute Change</th>
                    <th className="p-3">Relative Improvement (%)</th>
                    <th className="p-3">Academic Interpretation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {metricComparison.map((item, index) => {
                    const absChange = item.phase2 - item.phase1;
                    const relImpr = calculateRelativeImprovement(item);
                    return (
                      <tr key={item.metric} className="hover:bg-slate-900/40">
                        <td className="p-3 font-medium text-slate-200">
                          {item.metric} <span className="text-[10px] text-slate-500 font-mono">({item.unit})</span>
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            step="0.01"
                            value={item.phase1}
                            onChange={(e) => handleMetricEdit(index, "phase1", e.target.value)}
                            className="bg-slate-900 border border-slate-800 rounded p-1 w-24 text-xs font-mono text-right"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            step="0.01"
                            value={item.phase2}
                            onChange={(e) => handleMetricEdit(index, "phase2", e.target.value)}
                            className="bg-slate-900 border border-slate-800 rounded p-1 w-24 text-xs font-mono text-right text-emerald-400 font-semibold"
                          />
                        </td>
                        <td className={`p-3 font-mono font-semibold ${absChange >= 0 ? "text-emerald-500" : "text-red-400"}`}>
                          {(absChange >= 0 ? "+" : "")}{absChange.toFixed(3)}
                        </td>
                        <td className={`p-3 font-mono font-bold ${relImpr >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {relImpr >= 0 ? "▲ " : "▼ "}{relImpr.toFixed(1)}%
                        </td>
                        <td className="p-3 text-[11px] text-slate-400 italic">
                          {relImpr >= 20 && "Significant improvement! Model fits perfectly."}
                          {relImpr >= 5 && relImpr < 20 && "Moderate gains. Model tuning yields advantages."}
                          {relImpr < 5 && relImpr >= 0 && "Marginal shift. Compare computational overhead."}
                          {relImpr < 0 && "Decline in accuracy. Investigate training bottlenecks."}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex items-start gap-3">
              <div className="p-2 rounded bg-amber-500/10 text-amber-400 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="space-y-1 text-xs text-slate-400">
                <span className="font-bold text-slate-200">Comparative Rule of Thumb:</span>
                <p className="leading-relaxed">
                  A deep learning model is not automatically better. While mAP and precision indicators improve by over **30%**, always consider the storage memory shift (from 0.2MB heuristic functions to 51.3MB weights vectors) and evaluate if your production target processor supports the additional hardware latency demands.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------
          SUB-TAB 5: ERROR ANALYSIS AUDIT FORM (SECTION 9.4)
          ----------------------------------------------------------------- */}
      {activeSubTab === "errors" && (
        <div className="space-y-6" id="yolo-error-analysis">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
              5. Phase 2 Error Analysis Audit Form (Section 9.4)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              To achieve full marks on your Lab report, you must critically evaluate the failure modes of the deep learning model. Document your answers to the following questions:
            </p>

            <div className="space-y-4">
              {/* Box 1 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  Category 1: False Negatives
                </label>
                <span className="text-[10px] text-slate-500 font-mono block">
                  Which classes, sizes, occlusion levels, and lighting conditions are missed? Did Phase 1 or Phase 2 fail more?
                </span>
                <textarea
                  value={errorAudit.fn}
                  onChange={(e) => setErrorAudit(prev => ({ ...prev, fn: e.target.value }))}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-300 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                />
              </div>

              {/* Box 2 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  Category 2: False Positives
                </label>
                <span className="text-[10px] text-slate-500 font-mono block">
                  Are textures, shadows, background patterns, or neighboring gestures confused with target signs?
                </span>
                <textarea
                  value={errorAudit.fp}
                  onChange={(e) => setErrorAudit(prev => ({ ...prev, fp: e.target.value }))}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-300 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                />
              </div>

              {/* Box 3 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  Category 3: Localization Issues
                </label>
                <span className="text-[10px] text-slate-500 font-mono block">
                  Are boxes shifted, too loose, or too small? How does IoU score change by gesture object size?
                </span>
                <textarea
                  value={errorAudit.localization}
                  onChange={(e) => setErrorAudit(prev => ({ ...prev, localization: e.target.value }))}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-300 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                />
              </div>

              {/* Box 4 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  Category 4: Class Confusion
                </label>
                <span className="text-[10px] text-slate-500 font-mono block">
                  Which class pairs are confused and why? Are annotation guide ambiguities contributing?
                </span>
                <textarea
                  value={errorAudit.confusion}
                  onChange={(e) => setErrorAudit(prev => ({ ...prev, confusion: e.target.value }))}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-300 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                />
              </div>

              {/* Box 5 */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  Category 5: Domain Shift &amp; Camera Feed
                </label>
                <span className="text-[10px] text-slate-500 font-mono block">
                  Does model performance change by camera sensor, light, scene, weather, or time of day?
                </span>
                <textarea
                  value={errorAudit.domainShift}
                  onChange={(e) => setErrorAudit(prev => ({ ...prev, domainShift: e.target.value }))}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-xs text-slate-300 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                />
              </div>
            </div>

            {/* Generate Report Button */}
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => {
                  const content = `=== CLASSROOM PROJECT ERROR ANALYSIS AUDIT ===
1. FALSE NEGATIVES:
${errorAudit.fn}

2. FALSE POSITIVES:
${errorAudit.fp}

3. LOCALIZATION ISSUES:
${errorAudit.localization}

4. CLASS CONFUSION:
${errorAudit.confusion}

5. DOMAIN SHIFT:
${errorAudit.domainShift}
`;
                  navigator.clipboard.writeText(content);
                  alert("Academic Error Analysis report copied to clipboard successfully! Paste this directly into your final lab report document.");
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
              >
                <Copy className="w-4 h-4 text-slate-900" />
                Copy Final Error Analysis Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
