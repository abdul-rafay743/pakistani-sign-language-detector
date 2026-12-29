/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SignLanguageWord {
  id: string;
  word: string;
  urdu: string;
  category: "Greetings" | "Basics" | "Conversational" | "Emotions" | "Places & Pride";
  description: string;
  handPosition: "One Hand" | "Two Hands";
  difficulty: "Easy" | "Medium" | "Hard";
  tips: string;
}

export interface DetectionResult {
  detectedWord: string;
  confidence: number;
  urduEquivalent: string;
  description: string;
  alternatives: string[];
  isSimulated?: boolean;
  quotaExhausted?: boolean;
  keyMissing?: boolean;
}

export interface PracticeEvaluation {
  score: number;
  isCorrect: boolean;
  accuratePoints: string[];
  mistakes: string[];
  tips: string;
  isSimulated?: boolean;
  quotaExhausted?: boolean;
  keyMissing?: boolean;
}

export interface PythonScriptTemplate {
  name: string;
  description: string;
  fileName: string;
  dependencies: string[];
  code: string;
}
