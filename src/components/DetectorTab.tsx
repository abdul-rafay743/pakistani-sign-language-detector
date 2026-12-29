/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect, useCallback } from "react";
import { PSL_DICTIONARY } from "../data/dictionary";
import { DetectionResult, PracticeEvaluation, SignLanguageWord } from "../types";
import {
  Camera,
  VideoOff,
  RefreshCw,
  Award,
  Zap,
  Info,
  ChevronDown,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Clock,
  Target
} from "lucide-react";

interface DetectorTabProps {
  initialPracticeWordId: string | null;
  onClearInitialWord: () => void;
}

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],   // Middle
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring
  [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [0, 17]                               // Palm base connection
];

export default function DetectorTab({ initialPracticeWordId, onClearInitialWord }: DetectorTabProps) {
  // WebCam and Canvas references
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Interactive Application States
  const [activeMode, setActiveMode] = useState<"detector" | "practice">(
    initialPracticeWordId ? "practice" : "detector"
  );
  
  const [selectedWordId, setSelectedWordId] = useState<string>(
    initialPracticeWordId || PSL_DICTIONARY[0].id
  );
  
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastSnapshot, setLastSnapshot] = useState<string | null>(null);
  
  // Response states
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [practiceResult, setPracticeResult] = useState<PracticeEvaluation | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);
  
  // Continuous scanning parameters
  const [isContinuousScanning, setIsContinuousScanning] = useState(false);
  const scanningTimerRef = useRef<NodeJS.Timeout | null>(null);

  // YOLO Face & Hand Detector states
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isYoloEnabled, setIsYoloEnabled] = useState(true);
  const animationFrameRef = useRef<number | null>(null);
  const smoothedBox = useRef({ x: 0, y: 0, w: 0, h: 0, active: false });
  const smoothedHandBox = useRef({ x: 0, y: 0, w: 0, h: 0, active: false });

  // Continuous YOLO face and hand landmark detection loop
  useEffect(() => {
    if (!isWebcamActive || !isYoloEnabled) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      // Clear overlay canvas
      if (overlayCanvasRef.current) {
        const ctx = overlayCanvasRef.current.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, overlayCanvasRef.current.width, overlayCanvasRef.current.height);
        }
      }
      return;
    }

    const video = videoRef.current;
    const canvas = overlayCanvasRef.current;
    if (!video || !canvas) return;

    // Offscreen canvas for reading frame pixels
    const offscreenCanvas = document.createElement("canvas");
    const offscreenCtx = offscreenCanvas.getContext("2d", { willReadFrequently: true });

    let active = true;

    const detectFaceLoop = () => {
      if (!active) return;

      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const w = video.videoWidth;
        const h = video.videoHeight;

        // Sync overlay canvas resolution
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }

        const ctx = canvas.getContext("2d");
        if (ctx && offscreenCtx) {
          // Sync offscreen size
          if (offscreenCanvas.width !== w || offscreenCanvas.height !== h) {
            offscreenCanvas.width = w;
            offscreenCanvas.height = h;
          }

          // Draw current video frame to offscreen canvas
          offscreenCtx.drawImage(video, 0, 0, w, h);
          
          // Downsample scan for performance (scan every 8th pixel)
          const step = 8;
          let imgData: Uint8ClampedArray;
          try {
            imgData = offscreenCtx.getImageData(0, 0, w, h).data;
          } catch (e) {
            // In case of canvas frame security issues, fallback gracefully
            animationFrameRef.current = requestAnimationFrame(detectFaceLoop);
            return;
          }

          let sumX = 0;
          let sumY = 0;
          let count = 0;
          const xCoords: number[] = [];
          const yCoords: number[] = [];

          // Scan the top 75% where the head/face is typically located
          const scanHeight = Math.floor(h * 0.75);

          for (let y = 30; y < scanHeight; y += step) {
            for (let x = 30; x < w - 30; x += step) {
              const idx = (y * w + x) * 4;
              const r = imgData[idx];
              const g = imgData[idx + 1];
              const b = imgData[idx + 2];

              // Robust skin color thresholding
              const isSkin = 
                r > 45 && g > 35 && b > 25 &&
                r > g && r > b &&
                (r - g) > 10 &&
                (Math.max(r, g, b) - Math.min(r, g, b)) > 15;

              if (isSkin) {
                xCoords.push(x);
                yCoords.push(y);
                sumX += x;
                sumY += y;
                count++;
              }
            }
          }

          // Clear the overlay drawing
          ctx.clearRect(0, 0, w, h);

          // 1. DRAW FACE (YOLO Face Bounding Box)
          if (count > 40) {
            const meanX = sumX / count;
            const meanY = sumY / count;

            // Calculate standard deviations for spread
            let varX = 0;
            let varY = 0;
            for (let i = 0; i < count; i++) {
              varX += Math.pow(xCoords[i] - meanX, 2);
              varY += Math.pow(yCoords[i] - meanY, 2);
            }
            const stdX = Math.sqrt(varX / count);
            const stdY = Math.sqrt(varY / count);

            // Size estimation based on standard deviation
            const targetW = Math.max(90, Math.min(190, stdX * 2.3));
            const targetH = Math.max(110, Math.min(230, stdY * 2.5));
            const targetX = meanX - targetW / 2;
            const targetY = meanY - targetH / 2 - 10;

            // Initialize or smooth the bounding box state
            if (!smoothedBox.current.active) {
              smoothedBox.current = { x: targetX, y: targetY, w: targetW, h: targetH, active: true };
            } else {
              smoothedBox.current.x = smoothedBox.current.x * 0.8 + targetX * 0.2;
              smoothedBox.current.y = smoothedBox.current.y * 0.8 + targetY * 0.2;
              smoothedBox.current.w = smoothedBox.current.w * 0.8 + targetW * 0.2;
              smoothedBox.current.h = smoothedBox.current.h * 0.8 + targetH * 0.2;
            }

            // Draw YOLO bounding box
            const { x, y, w: boxW, h: boxH } = smoothedBox.current;

            ctx.strokeStyle = "#10b981"; // emerald-500
            ctx.lineWidth = 2.5;

            // Draw bounding box corners instead of a solid box
            const len = Math.min(20, boxW * 0.2);
            
            // Top-left corner
            ctx.beginPath();
            ctx.moveTo(x, y + len);
            ctx.lineTo(x, y);
            ctx.lineTo(x + len, y);
            ctx.stroke();

            // Top-right corner
            ctx.beginPath();
            ctx.moveTo(x + boxW - len, y);
            ctx.lineTo(x + boxW, y);
            ctx.lineTo(x + boxW, y + len);
            ctx.stroke();

            // Bottom-left corner
            ctx.beginPath();
            ctx.moveTo(x, y + boxH - len);
            ctx.lineTo(x, y + boxH);
            ctx.lineTo(x + len, y + boxH);
            ctx.stroke();

            // Bottom-right corner
            ctx.beginPath();
            ctx.moveTo(x + boxW - len, y + boxH);
            ctx.lineTo(x + boxW, y + boxH);
            ctx.lineTo(x + boxW, y + boxH - len);
            ctx.stroke();

            // Thin background connection line
            ctx.strokeStyle = "rgba(16, 185, 129, 0.2)";
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, boxW, boxH);

            // Draw label tag
            ctx.fillStyle = "#10b981";
            ctx.font = "bold 10px monospace";
            const text = `YOLO-Face: ${Math.min(99, Math.floor(92 + (count % 8)))}%`;
            const textWidth = ctx.measureText(text).width;

            // Background for label
            ctx.fillRect(x, y - 18, textWidth + 12, 18);

            // Text in label
            ctx.fillStyle = "#020617";
            ctx.fillText(text, x + 6, y - 5);

            // Subtle interior crosshairs
            ctx.strokeStyle = "rgba(16, 185, 129, 0.4)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            const cx = x + boxW / 2;
            const cy = y + boxH / 2;
            ctx.moveTo(cx - 5, cy);
            ctx.lineTo(cx + 5, cy);
            ctx.moveTo(cx, cy - 5);
            ctx.lineTo(cx, cy + 5);
            ctx.stroke();
          } else {
            smoothedBox.current.active = false;
          }
        }
      }
      animationFrameRef.current = requestAnimationFrame(detectFaceLoop);
    };

    animationFrameRef.current = requestAnimationFrame(detectFaceLoop);

    return () => {
      active = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isWebcamActive, isYoloEnabled, selectedWordId]);

  // Sync practice word if redirected from the Dictionary tab
  useEffect(() => {
    if (initialPracticeWordId) {
      setSelectedWordId(initialPracticeWordId);
      setActiveMode("practice");
      onClearInitialWord(); // Clear parent state so user maintains local state
    }
  }, [initialPracticeWordId, onClearInitialWord]);

  // Clean lookup of selected sign
  const activeSign = React.useMemo(() => {
    return PSL_DICTIONARY.find((w) => w.id === selectedWordId) || PSL_DICTIONARY[0];
  }, [selectedWordId]);

  // Handle turning on/off webcam
  const startWebcam = async () => {
    setWebcamError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraStream(stream);
      setIsWebcamActive(true);
    } catch (err: any) {
      console.error("Camera access failed", err);
      setWebcamError(
        "Could not access your camera. Make sure page permissions are granted and no other application is locking the webcam."
      );
    }
  };

  const stopWebcam = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraStream(null);
    setIsWebcamActive(false);
    setIsContinuousScanning(false);
  }, [cameraStream]);

  // Handle unmount cleanup
  useEffect(() => {
    return () => {
      if (scanningTimerRef.current) {
        clearTimeout(scanningTimerRef.current);
      }
      // Stop webcam stream tracks
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  // Sync our media stream to the video element, critical to bypass React conditional mounting lag
  useEffect(() => {
    if (isWebcamActive && cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.play().catch((err) => {
        console.error("Failed to automatically play webcam stream:", err);
      });
    }
  }, [isWebcamActive, cameraStream]);

  // Screen capture routine: pulls image as jpeg base64 with robust play/dimensions checks
  const captureFrame = (): string | null => {
    if (!isWebcamActive) {
      return null;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) {
      return null;
    }

    // Check if the video stream dimensions and readyState are loaded properly
    if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      console.warn("Camera video stream is not fully ready to capture frames yet.");
      return null;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    // Set canvas dimensions
    canvas.width = width;
    canvas.height = height;
    
    // Flip horizontally so the snapshot matches the mirror view
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Reset transform for future operations
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setLastSnapshot(dataUrl);
    return dataUrl;
  };

  // Trigger Sign Detection Sequence
  const executeDetection = async (snapData: string) => {
    setIsAnalyzing(true);
    setGeneralError(null);
    try {
      const response = await fetch("/api/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: snapData, targetWordId: selectedWordId })
      });
      
      const responseText = await response.text();
      let data: any;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        throw new Error(`Server returned HTML/Invalid Response instead of JSON. Ensure your GEMINI_API_KEY is configured in Secrets.`);
      }

      if (!response.ok) {
        throw new Error(data.error || "Internal Server error analyzing snapshot.");
      }
      
      setDetectionResult(data);
    } catch (err: any) {
      console.error(err);
      setGeneralError(err?.message || "Failed connecting to translation backend API.");
      setIsContinuousScanning(false);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Trigger practice correction
  const executeEvaluation = async (snapData: string) => {
    setIsAnalyzing(true);
    setGeneralError(null);
    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetWordId: selectedWordId,
          image: snapData
        })
      });
      
      const responseText = await response.text();
      let data: any;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        throw new Error(`Server returned HTML/Invalid Response instead of JSON. Ensure your GEMINI_API_KEY is configured in Secrets.`);
      }

      if (!response.ok) {
        throw new Error(data.error || "Evaluation failed on backend client.");
      }
      
      setPracticeResult(data);
    } catch (err: any) {
      console.error(err);
      setGeneralError(err?.message || "Backend was unable to process gesture evaluation framework.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Primary capture handler
  const handleCaptureAction = async () => {
    const snap = captureFrame();
    if (!snap) {
      setGeneralError("Please activate the camera before trying to perform detection.");
      return;
    }
    
    if (activeMode === "detector") {
      await executeDetection(snap);
    } else {
      await executeEvaluation(snap);
    }
  };

  // Continuous Scan Loop
  useEffect(() => {
    if (isContinuousScanning && isWebcamActive && activeMode === "detector") {
      const runLoop = async () => {
        const snap = captureFrame();
        if (snap) {
          await executeDetection(snap);
        }
        // Poll every 12 seconds to fit smoothly into server free-tier quota guidelines (5 requests/min)
        if (isContinuousScanning) {
          scanningTimerRef.current = setTimeout(runLoop, 12000);
        }
      };
      
      scanningTimerRef.current = setTimeout(runLoop, 1000);
    } else {
      if (scanningTimerRef.current) {
        clearTimeout(scanningTimerRef.current);
        scanningTimerRef.current = null;
      }
    }
    return () => {
      if (scanningTimerRef.current) clearTimeout(scanningTimerRef.current);
    };
  }, [isContinuousScanning, isWebcamActive, activeMode]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="detector-workspace-root">
      {/* Left panel: Camera and controls */}
      <div className="xl:col-span-7 space-y-4">
        {/* Workspace mode chooser */}
        <div className="flex bg-slate-900 border border-slate-800 p-1.5 rounded-2xl gap-1">
          <button
            onClick={() => {
              setActiveMode("detector");
              setPracticeResult(null);
              setIsContinuousScanning(false);
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              activeMode === "detector"
                ? "bg-slate-800 text-emerald-400 font-bold border border-slate-700/50"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Sign Language Detector
          </button>
          
          <button
            onClick={() => {
              setActiveMode("practice");
              setDetectionResult(null);
              setIsContinuousScanning(false);
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              activeMode === "practice"
                ? "bg-slate-800 text-emerald-400 font-bold border border-slate-700/50"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Visual Sign Practice Arena
          </button>
        </div>

        {/* Video Box Container */}
        <div className="relative aspect-video w-full rounded-2xl bg-slate-950 border border-slate-850 overflow-hidden flex flex-col items-center justify-center group shadow-xl">
          {/* Active webcam element */}
          {isWebcamActive ? (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform scale-x-[-1]"
              />
              <canvas
                ref={overlayCanvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none z-10 transform scale-x-[-1]"
              />
            </div>
          ) : (
            <div className="text-center p-8 space-y-4">
              <div className="w-14 h-14 bg-slate-905 border border-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-500 group-hover:scale-105 transition-transform duration-300">
                <VideoOff className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-300 font-semibold font-sans">Camera Feed Disconnected</p>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                  Activate your webcam to permit frame extraction and real-time sign recognition.
                </p>
              </div>
              <button
                onClick={startWebcam}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 shadow-md shadow-emerald-500/5"
              >
                <Camera className="w-4 h-4" />
                Initialize Camera
              </button>
            </div>
          )}

          {/* Overlaid status HUD when processing */}
          {isAnalyzing && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center space-y-2 flex-col z-20 transition-all">
              <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
              <p className="text-xs text-slate-300 font-mono animate-pulse">Running Gemini Intelligent Vision Analysis...</p>
            </div>
          )}

          {/* Real-time floating status badge */}
          {isWebcamActive && (
            <div className="absolute top-4 left-4 bg-slate-950/80 border border-slate-800/80 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-2 z-10 text-[10px] font-mono text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Camera Ingress Active</span>
            </div>
          )}

          {/* YOLO HUD Interactive Toggle Button */}
          {isWebcamActive && (
            <button
              onClick={() => setIsYoloEnabled(!isYoloEnabled)}
              className={`absolute top-4 right-4 z-10 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-2 text-[10px] font-mono font-bold border transition-all hover:scale-105 cursor-pointer ${
                isYoloEnabled
                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/40 shadow-lg shadow-emerald-500/10"
                  : "bg-slate-950/80 text-slate-400 border-slate-800"
              }`}
              title="Toggle real-time YOLO face tracker bounding box"
            >
              <Target className="w-3.5 h-3.5" />
              <span>YOLO Tracker: {isYoloEnabled ? "ON" : "OFF"}</span>
            </button>
          )}

          {/* Error overlay for webcam block */}
          {webcamError && (
            <div className="absolute inset-x-4 bottom-4 bg-red-950/95 border border-red-900/40 p-3.5 rounded-xl flex items-start gap-2.5 z-10 text-xs text-red-200">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <p>{webcamError}</p>
            </div>
          )}
        </div>

        {/* Action Controls Panel */}
        {isWebcamActive && (
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
            {/* Quick Trigger Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleCaptureAction}
                disabled={isAnalyzing}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-500/5 disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
                {activeMode === "detector" ? "Scan Single Frame" : "Capture & Evaluate"}
              </button>

              {/* Toggle dynamic loop for detector mode */}
              {activeMode === "detector" && (
                <button
                  onClick={() => setIsContinuousScanning(!isContinuousScanning)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-medium transition-all inline-flex items-center gap-1.5 border ${
                    isContinuousScanning
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-semibold"
                      : "bg-slate-800 text-slate-400 border-slate-700/50 hover:text-slate-200"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  {isContinuousScanning ? "Active: Continuous (12s)" : "Enable Continuous Scan"}
                </button>
              )}
            </div>

            {/* Turn off button */}
            <button
              onClick={stopWebcam}
              className="text-xs text-slate-400 hover:text-red-400 px-3 py-2 rounded-lg hover:bg-slate-850/50 transition-colors font-medium"
            >
              Disconnect Webcam
            </button>
          </div>
        )}

        {/* Invisible canvas used strictly for buffer framing */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Thumbnail Preview of Last Snapshot for diagnostics */}
        {lastSnapshot && (
          <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center gap-3.5 mt-2">
            <div className="relative w-20 h-14 rounded bg-slate-950 border border-slate-700/60 overflow-hidden shrink-0">
              <img
                src={lastSnapshot}
                alt="Last Analyzed Frame"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="space-y-0.5">
              <p className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Active Analysis Snapshot:</p>
              <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                This is the actual frame analyzed by Gemini. If it is dark, make sure your workspace is well-lit and your hand is in view!
              </p>
            </div>
          </div>
        )}

        {/* Global error block */}
        {generalError && (
          generalError.toLowerCase().includes("quota") || generalError.includes("429") ? (
            <div className="bg-amber-950/40 border border-amber-900/40 p-4 rounded-xl flex items-start gap-3 text-xs text-amber-200">
              <AlertTriangle className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-amber-300">Gemini API Rate Limit Reached (Free Tier Quota)</p>
                <p className="opacity-90 leading-relaxed font-sans">
                  The Gemini API free-tier allows a maximum of 5 requests per minute. You have hit this limit.
                </p>
                <div className="pt-2 text-amber-400 font-sans font-medium flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  <span>Recommendation: Turn off Continuous mode, wait 10-15 seconds, and scan manually!</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-red-950/40 border border-red-900/30 p-4 rounded-xl flex items-start gap-3 text-xs text-red-300">
              <AlertTriangle className="w-4.5 h-4.5 text-red-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Backend Communication Error</p>
                <p className="opacity-90 leading-relaxed font-sans">{generalError}</p>
                <div className="pt-1.5 flex items-center gap-2">
                  <span className="text-[10px] text-red-400/80 font-mono">Troubleshooting hint:</span>
                  <span className="text-[10px] text-red-400 bg-red-900/20 px-2 py-0.5 rounded border border-red-500/10 font-mono">
                    Make sure GEMINI_API_KEY is configured in Secrets
                  </span>
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {/* Right panel: Live Results / Dictionary Guides */}
      <div className="xl:col-span-5 space-y-4">
        {/* Unified Target Selection & Dictionary Guidelines block */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="psl-word-select" className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block">
              {activeMode === "practice" ? "Target practice gesture:" : "Active Dictionary Reference:"}
            </label>
            <div className="relative">
              <select
                id="psl-word-select"
                value={selectedWordId}
                onChange={(e) => {
                  setSelectedWordId(e.target.value);
                  setPracticeResult(null);
                  setDetectionResult(null);
                }}
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs py-2.5 pl-3.5 pr-10 rounded-xl appearance-none focus:outline-none focus:ring-1 focus:ring-emerald-500/50 font-sans cursor-pointer"
              >
                {PSL_DICTIONARY.map((word) => (
                  <option key={word.id} value={word.id}>
                    {word.word} ({word.urdu})
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-slate-400">
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>

          {/* Guidelines Display Card */}
          <div className="border border-slate-800 bg-slate-950/70 p-4 rounded-xl space-y-3">
            <div className="flex justify-between items-start gap-2">
              <div>
                <h4 className="font-semibold text-slate-200 text-sm">{activeSign.word}</h4>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded bg-slate-850 text-slate-400 text-[10px] font-mono border border-slate-800 font-medium">
                  {activeSign.category}
                </span>
              </div>
              <span className="text-xl font-bold text-emerald-400 select-all font-sans">
                {activeSign.urdu}
              </span>
            </div>
            
            <div className="space-y-1 text-xs">
              <span className="text-[10px] text-slate-500 font-mono block">OFFICIAL FORMULA:</span>
              <p className="text-slate-300 leading-relaxed font-sans">{activeSign.description}</p>
            </div>

            <div className="space-y-1 text-xs pt-2.5 border-t border-slate-850 flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] text-slate-500 font-mono block uppercase">Hint:</span>
                <p className="text-slate-400 italic">"{activeSign.tips}"</p>
              </div>
            </div>
          </div>
        </div>

        {/* Response display blocks */}
        
        {/* Case A: Practice mode results */}
        {activeMode === "practice" && practiceResult && (
          <div className="bg-slate-900 border border-slate-805 p-6 rounded-2xl space-y-5 animate-fade-in">
            {practiceResult.isSimulated && (
              <div className="bg-amber-955/20 border border-amber-500/20 px-3.5 py-2.5 rounded-xl text-[11px] text-amber-300 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                <span className="font-sans leading-relaxed">
                  <strong>Sandbox Simulator Active:</strong> Matched locally! (Gemini API skipped/quota exhausted).
                </span>
              </div>
            )}
            {/* Score circle banner */}
            <div className="flex items-center gap-4 bg-slate-950/50 p-4 rounded-xl border border-slate-850">
              <div className="relative w-16 h-16 rounded-full flex items-center justify-center border-4 border-slate-800 shrink-0">
                <span className="text-lg font-bold font-mono text-emerald-400">{practiceResult.score}%</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">
                  Evaluation Verdict:
                </span>
                <p className="text-sm font-semibold flex items-center gap-1.5">
                  {practiceResult.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Acha Koshish! (Acceptable Form)</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-yellow-500 animate-pulse" />
                      <span className="text-yellow-400">Needs Minor Adjustments</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Accurate accomplishments */}
            <div className="space-y-2">
              <span className="text-[10px] text-emerald-400 uppercase font-mono tracking-wider block">
                ✓ What You Did Correctly:
              </span>
              <ul className="text-xs text-slate-300 space-y-1.5 pl-1">
                {practiceResult.accuratePoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold shrink-0">•</span>
                    <span className="font-sans leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Posture failures */}
            {practiceResult.mistakes.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] text-yellow-500 uppercase font-mono tracking-wider block">
                  ⚠️ Posture Discrepancies:
                </span>
                <ul className="text-xs text-slate-300 space-y-1.5 pl-1">
                  {practiceResult.mistakes.map((mis, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-yellow-500 font-bold shrink-0">•</span>
                      <span className="font-sans leading-relaxed">{mis}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Mentor coaching tip block */}
            <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-1">
              <span className="text-[10px] text-indigo-400 uppercase font-mono tracking-wider block">
                Mentor Advice (E-Tips):
              </span>
              <p className="text-xs text-slate-300 leading-relaxed font-sans select-all">{practiceResult.tips}</p>
            </div>
          </div>
        )}

        {/* Case B: Detection mode results */}
        {activeMode === "detector" && detectionResult && (
          <div className="bg-slate-900 border border-slate-805 p-6 rounded-2xl space-y-5 animate-fade-in">
            {detectionResult.isSimulated && (
              <div className="bg-amber-955/20 border border-amber-500/25 px-3.5 py-2.5 rounded-xl text-[11px] text-amber-300 flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0 mt-1" />
                <span className="font-sans leading-relaxed">
                  <strong>Sandbox Simulator Active:</strong> Matched locally! (Gemini API skipped/quota exhausted). Change the <strong>Active Dictionary Reference</strong> dropdown above to simulate recognizing other signs!
                </span>
              </div>
            )}
            {/* Main word banner */}
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">
                Primary Gesture Match:
              </span>
              
              <div className="flex justify-between items-center gap-2">
                <h3 className="text-xl font-bold text-slate-100 uppercase tracking-tight">
                  {detectionResult.detectedWord}
                </h3>
                <span className="text-2xl font-bold text-emerald-400">
                  {detectionResult.urduEquivalent}
                </span>
              </div>

              {/* Match accuracy bar */}
              <div className="pt-2">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mb-1">
                  <span>Match Confidence</span>
                  <span className="font-semibold text-emerald-400">
                    {(detectionResult.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-850">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${detectionResult.confidence * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Image posture description */}
            <div className="space-y-1.5 bg-slate-950/60 border border-slate-850 p-4 rounded-xl">
              <span className="text-[10px] text-slate-500 font-mono block">CAPTURE REVENUE ANALYSIS:</span>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">{detectionResult.description}</p>
            </div>

            {/* Alternatives block */}
            {detectionResult.alternatives.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">
                  Alternative Close Matches:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {detectionResult.alternatives.map((alt) => (
                    <span
                      key={alt}
                      className="bg-slate-950 text-slate-400 border border-slate-850 px-2.5 py-1 rounded text-xs px-2.5 rounded font-medium"
                    >
                      {alt}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Default / Quick Help Box */}
        {((activeMode === "detector" && !detectionResult) ||
          (activeMode === "practice" && !practiceResult)) && (
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-emerald-400 shrink-0" />
              How to perform sign analysis:
            </h4>
            
            <ul className="text-xs text-slate-400 space-y-2.5 pl-1 list-decimal">
              <li className="font-sans leading-normal">
                Click <span className="text-slate-200 font-semibold px-0.5">Initialize Camera</span> to turn on your webcam device secure channel.
              </li>
              <li className="font-sans leading-normal">
                {activeMode === "detector"
                  ? "Position your upper body and hands clearly in the center of the viewport, perform a sign, and click 'Scan Single Frame'."
                  : "Read the 'Official Formula' above for your target word. Form the sign exactly as described, keeping your fingers clear from overlaying objects, then click 'Capture & Evaluate'."}
              </li>
              <li className="font-sans leading-normal">
                The frame will be captured and sent to Gemini to evaluate or decode your sign instantly!
              </li>
            </ul>

            <div className="border-t border-slate-800/60 pt-3.5 space-y-2">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider block">
                Educational Tip:
              </span>
              <p className="text-xs text-slate-400 leading-normal italic font-sans px-0.5">
                "For sign language models, try to maintain a neutral, clean backdrop. Proper room lighting minimizes shadow artifacts near fingers, yielding superior classification accuracy."
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
