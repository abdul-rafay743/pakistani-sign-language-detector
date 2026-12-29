import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  PageBreak
} from "docx";
import { PSL_DICTIONARY } from "../data/dictionary";

/**
 * Generates the fully-styled, academic-grade Word Document (.docx) buffer.
 */
export async function createDocumentationDoc(): Promise<Buffer> {
  const primaryThemeColor = "0f766e"; // Teal/Emerald highlight
  const darkTextColor = "1e293b"; // Slate 800
  const secondaryColor = "475569"; // Slate 600
  const lightBgColor = "f8fafc"; // Slate 50
  
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // ----------------------------------------------------
          // COVER PAGE
          // ----------------------------------------------------
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 1000, after: 300 },
            children: [
              new TextRun({
                text: "🇵🇰 UNIVERSITY LAB PROJECT REPORT",
                color: primaryThemeColor,
                bold: true,
                size: 28, // 14pt
                font: "Calibri",
              }),
            ],
          }),
          
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 200 },
            children: [
              new TextRun({
                text: "REAL-TIME PAKISTANI SIGN LANGUAGE\n(PSL) DETECTOR",
                color: "064e3b", // Deep Forest Green
                bold: true,
                size: 56, // 28pt
                font: "Segoe UI",
              }),
            ],
          }),
          
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 600 },
            children: [
              new TextRun({
                text: "An Interactive Edge-Cloud AI Recognition System, Interactive Educational Dictionary, and Local Python LSTM Training Hub",
                color: secondaryColor,
                italics: true,
                size: 24, // 12pt
                font: "Calibri",
              }),
            ],
          }),
          
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 800, after: 150 },
            children: [
              new TextRun({
                text: "PREPARED BY:",
                color: secondaryColor,
                bold: true,
                size: 20, // 10pt
                font: "Calibri",
              }),
            ],
          }),
          
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 50, after: 50 },
            children: [
              new TextRun({
                text: "Abdul Rafay Imran",
                color: darkTextColor,
                bold: true,
                size: 32, // 16pt
                font: "Segoe UI",
              }),
            ],
          }),
          
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 50, after: 800 },
            children: [
              new TextRun({
                text: "Roll Number: L1F23BSAI0034\nBachelor of Science in Artificial Intelligence (BS AI)",
                color: secondaryColor,
                size: 24, // 12pt
                font: "Calibri",
              }),
            ],
          }),
          
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 600, after: 100 },
            children: [
              new TextRun({
                text: "PROJECT REQUISITES & DEPLOYED ACCESS",
                color: primaryThemeColor,
                bold: true,
                size: 20, // 10pt
                font: "Calibri",
              }),
            ],
          }),
          
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 50, after: 100 },
            children: [
              new TextRun({
                text: "Live Interactive App: ",
                bold: true,
                color: darkTextColor,
                size: 20,
              }),
              new TextRun({
                text: "https://pakistani-sign-language-detector-687617224571.asia-southeast1.run.app",
                color: "2563eb",
                underline: {},
                size: 20,
              }),
            ],
          }),
          
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 50, after: 1800 },
            children: [
              new TextRun({
                text: "Primary Benchmark Dataset: ",
                bold: true,
                color: darkTextColor,
                size: 20,
              }),
              new TextRun({
                text: "Dynamic Word-level Pakistan Sign Language dataset (Kaggle)",
                color: "2563eb",
                underline: {},
                size: 20,
              }),
            ],
          }),
          
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100, after: 50 },
            children: [
              new TextRun({
                text: "© June 2026 | Faculty of Computing & Artificial Intelligence",
                color: "94a3b8",
                size: 18, // 9pt
                italics: true,
              }),
            ],
          }),
          
          new Paragraph({ children: [new PageBreak()] }),
          
          // ----------------------------------------------------
          // CHAPTER 1: EXECUTIVE ABSTRACT
          // ----------------------------------------------------
          new Paragraph({
            text: "1. Executive Abstract",
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 200 },
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "Communication is a fundamental human right. However, according to demographic reports, hundreds of thousands of individuals in Pakistan suffer from speech and hearing impediments and rely entirely on ",
                color: darkTextColor,
                font: "Calibri",
                size: 22, // 11pt
              }),
              new TextRun({
                text: "Pakistani Sign Language (PSL)",
                bold: true,
                color: "064e3b",
                font: "Calibri",
                size: 22,
              }),
              new TextRun({
                text: " to interact with society. Despite this, a massive communication barrier persists because the majority of the hearing population does not understand sign language gestures, leading to socio-economic exclusion for the deaf-mute community.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "This academic project introduces a comprehensive, cloud-native desktop and mobile-friendly application that translates PSL gestures in real-time. By utilizing a hybrid computational architecture, the app acquires webcam canvas streams, transfers compressed image packets to a secure Node.js proxy backend, and utilizes high-performance multi-modal Gemini models to analyze the spatial geometry of hands. To support off-grid learning, the system embeds a high-fidelity local heuristic matching sandbox and includes a specialized code-export studio containing complete MediaPipe, OpenCV, and LSTM-based Python training scripts customized for Mohib's benchmark Kaggle dataset.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({ children: [new PageBreak()] }),
          
          // ----------------------------------------------------
          // CHAPTER 2: CONTEXT & BENCHMARK DATASET
          // ----------------------------------------------------
          new Paragraph({
            text: "2. Domain Linguistics & Benchmark Dataset",
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 200 },
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "2.1 Pakistani Sign Language (PSL) Characteristics",
                bold: true,
                size: 24,
                color: primaryThemeColor,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "Unlike American Sign Language (ASL) or British Sign Language (BSL), PSL incorporates dense cultural nuances, specific physical icons (such as representing national crescent flags over the heart), localized culinary references (such as sipping hot 'Chayee' using specific double-handed cup and dip gestures), and standard Islamic greetings (Assalam-o-Alaikum). Developing visual tools that recognize PSL requires keeping these distinct physical gestures centered rather than substituting them with standard Western libraries.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "2.2 Kaggle Dataset Alignment",
                bold: true,
                size: 24,
                color: primaryThemeColor,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "The application uses as its academic foundation the landmark ",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
              new TextRun({
                text: "Dynamic Word-level Pakistan Sign Language Dataset",
                bold: true,
                color: "2563eb",
              }),
              new TextRun({
                text: " curated by Mohib, hosted on Kaggle. This dataset contains highly diverse, dynamic word-level video records performed by various subjects, capturing hand skeletal points and visual sequences. Our system bridges the gap between this raw video training dataset and end-user access in two unique ways:",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 50, after: 50 },
            bullet: { level: 0 },
            children: [
              new TextRun({
                text: "Educational Dictionary Mapping: ",
                bold: true,
                color: "064e3b",
              }),
              new TextRun({
                text: "Translates active word indexes in the dataset into a web-accessible layout, complete with multi-hand specifications, visual instructions, and practice triggers.",
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 50, after: 150 },
            bullet: { level: 0 },
            children: [
              new TextRun({
                text: "Python Model Companion: ",
                bold: true,
                color: "064e3b",
              }),
              new TextRun({
                text: "Provides clean exportable local scripts configured specifically to train deep learning models on this exact Kaggle dataset structure.",
              }),
            ],
          }),
          
          new Paragraph({ children: [new PageBreak()] }),
          
          // ----------------------------------------------------
          // CHAPTER 3: TECHNICAL SYSTEM ARCHITECTURE
          // ----------------------------------------------------
          new Paragraph({
            text: "3. Full-Stack Technical Architecture",
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 200 },
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "The web application implements a robust multi-layered computational model to allow rapid response times and safe environment management.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "3.1 Component Walkthrough & Data Pipelines",
                bold: true,
                size: 24,
                color: primaryThemeColor,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "1. Client Browser Capture Engine: ",
                bold: true,
                color: "064e3b",
              }),
              new TextRun({
                text: "Uses HTML5 MediaDevices APIs to launch a secure user-approved webcam stream. The viewport layout is automatically mirrored to align naturally with subjective user hands in real-world environments.",
                color: darkTextColor,
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "2. Canvas Frame Extraction & Serialization: ",
                bold: true,
                color: "064e3b",
              }),
              new TextRun({
                text: "Instead of streaming heavy stream channels directly, the app grabs individual canvas frame snapshots at scheduled intervals (configurable manual or continuous mode) and serializes the visual bytes into compressed base64 image strings.",
                color: darkTextColor,
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "3. Secure Node.js Server Proxy: ",
                bold: true,
                color: "064e3b",
              }),
              new TextRun({
                text: "To avoid exposing crucial API keys on Client Browsers, base64 payloads are sent via secure POST requests to Express routes on Node.js. The server validates incoming structures and manages secure Google Gen AI requests behind the scenes.",
                color: darkTextColor,
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "4. Multi-Modal Spatial Parsing with Gemini: ",
                bold: true,
                color: "064e3b",
              }),
              new TextRun({
                text: "The backend queries multi-modal Gemini models using an advanced spatial prompt engineered with structured JSON schema parameters. This ensures the output is returned in exact dictionary IDs, confidence rates, alternative recommendations, and literal descriptions.",
                color: darkTextColor,
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "3.2 Graceful Fallback (Sandbox Session Layer)",
                bold: true,
                size: 24,
                color: primaryThemeColor,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "A major highlight of this customized lab platform is the ",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
              new TextRun({
                text: "Intelligent Sandbox Fallback Mode",
                bold: true,
                color: "064e3b",
              }),
              new TextRun({
                text: ". In environments where internet connectivity is offline, or free-tier Gemini API developer keys hit hourly/daily quota constraints (Google 429 Quota Exhausted limits), the Express layer automatically detects this, bypasses crashes, and fires local heuristic simulations based on the active sign target. It will automatically and dynamically switch back to the high-intelligence live LLM verification once client resources or quotas are relaxed, assuring an uninterrupted educational app session.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({ children: [new PageBreak()] }),
          
          // ----------------------------------------------------
          // CHAPTER 4: DICTIONARY MAPPING TABLE
          // ----------------------------------------------------
          new Paragraph({
            text: "4. Supported PSL Dictionary Mapping",
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 200 },
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "Below is a structured record of active signs compiled directly from our core library, demonstrating mapped Urdu meanings, physical hand demands, complexity scores, and practice guidelines.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          // Create Table of PSL Dictionary
          new Table({
            width: {
              size: 100,
              type: WidthType.PERCENTAGE,
            },
            rows: [
              // Header Row
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: primaryThemeColor },
                    width: { size: 20, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: "Sign word", bold: true, color: "ffffff" })] })],
                  }),
                  new TableCell({
                    shading: { fill: primaryThemeColor },
                    width: { size: 15, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: "Urdu", bold: true, color: "ffffff" })] })],
                  }),
                  new TableCell({
                    shading: { fill: primaryThemeColor },
                    width: { size: 15, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: "Category", bold: true, color: "ffffff" })] })],
                  }),
                  new TableCell({
                    shading: { fill: primaryThemeColor },
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: "Physical hand instruction / Tips", bold: true, color: "ffffff" })] })],
                  }),
                ],
              }),
              // Data Rows
              ...PSL_DICTIONARY.map((item) => {
                return new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: item.word, bold: true, color: darkTextColor })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: item.urdu, color: "064e3b", font: "Jameel Noori Nastaleeq" })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: item.category, color: secondaryColor })] })],
                    }),
                    new TableCell({
                      children: [new Paragraph({ children: [new TextRun({ text: `${item.description} (Difficulty: ${item.difficulty})`, size: 18 })] })],
                    }),
                  ],
                });
              }),
            ],
          }),
          
          new Paragraph({ children: [new PageBreak()] }),
          
          // ----------------------------------------------------
          // CHAPTER 5: SOFTWARE VIEWS & FEATURES
          // ----------------------------------------------------
          new Paragraph({
            text: "5. Software Features & Interactive Dashboards",
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 200 },
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "The application user interface is organized into three professional, high-impact panels focused on accessibility and clear educational progression.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "5.1 PSL Interactive Dictionary Tab",
                bold: true,
                size: 24,
                color: primaryThemeColor,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "This serves as the starting dashboard where students can browse through different sign categories. It includes active filters mapping Greetings, Basics, Emotions, and Conversational signs. Each list card presents beautiful color tags, Urdu Nastaleeq translations, hand count targets, and precise tips. Users can click 'Practice with Webcam' to immediately populate their selected target sign onto the webcam verification controller.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "5.2 Real-time Webcam Arena Tab",
                bold: true,
                size: 24,
                color: primaryThemeColor,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "Contains the physical video terminal displaying the live input stream. Prominent modules integrate control overlays enabling users to toggle hand mirrors, snap manual high-resolution frames, or initiate continuous hands scanning. The scanning system uses automated tick routines that check gestures every 4 seconds, updating score states and live visual statistics in real-time.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "5.3 Python ML Scripts Code Generator Tab",
                bold: true,
                size: 24,
                color: primaryThemeColor,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "An advanced code-export panel loaded with full-scale, executable local Python programs. This provides direct offline alternatives for research purposes. Users can instantly copy and run scripts that extract hand posture coordinate joints via local MediaPipe, save sequential coordinates over time, and feed them into standard Keras LSTM neural networks matching the exact schema requirements of Mohib's Kaggle dataset.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({ children: [new PageBreak()] }),
          
          // ----------------------------------------------------
          // CHAPTER 6: LOCAL PYTHON MACHINE LEARNING PIPELINE
          // ----------------------------------------------------
          new Paragraph({
            text: "6. Mapped Local Python ML Training Pipeline",
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 200 },
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "To allow students to transfer their learnings offline, the app offers fully commented, production-ready Python codes to train local classifiers. The pipeline consists of two primary scripts:",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "6.1 Data Collection & Keypoint Extraction Script (OpenCV & MediaPipe)",
                bold: true,
                size: 24,
                color: primaryThemeColor,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "This script initializes standard local webcams or reads raw videos downloaded from Mohib's Kaggle dataset, processes each visual frame through MediaPipe Hands, and extracts 21 crucial spatial hand coordinate junctions (consisting of X, Y, and Z axes). It flattens this skeletal structure into a NumPy vector of 63 values per hand, saving 30 frames worth of sequential joint values to disk across structured dataset categories. This handles the transition from absolute optical visuals to structured skeletal dataset points.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "6.2 Sequential LSTM Classification Model (TensorFlow / Keras)",
                bold: true,
                size: 24,
                color: primaryThemeColor,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "Once keypoints are recorded into structured sub-directories, this deep learning script reads the coordinates, splits the keypoint sequences into training/validation sections, compiles an LSTM (Long Short-Term Memory) recurrent neural network architecture, and outputs trained models (.h5 or .keras format) capable of recognizing sequential temporal gestures in real-time.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: "Summary of LSTM Model Architecture Specified in Python Companion:",
                bold: true,
                italics: true,
                color: "064e3b",
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 50, after: 50 },
            bullet: { level: 0 },
            children: [
              new TextRun({ text: "Input Layer: ", bold: true }),
              new TextRun({ text: "Accepts historical sequences of dimensions (30, 1662) tracking multi-pose, hand and face vectors." }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 50, after: 50 },
            bullet: { level: 0 },
            children: [
              new TextRun({ text: "LSTM Layer 1: ", bold: true }),
              new TextRun({ text: "64 sequential Units, returning recursive sequences to preserve spatial vectors across time frames." }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 50, after: 50 },
            bullet: { level: 0 },
            children: [
              new TextRun({ text: "LSTM Layer 2: ", bold: true }),
              new TextRun({ text: "128 sequential Units, compressing raw spatial flows into high-level features." }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 50, after: 50 },
            bullet: { level: 0 },
            children: [
              new TextRun({ text: "LSTM Layer 3: ", bold: true }),
              new TextRun({ text: "64 Units with sequence matching turned off to transition back to feedforward layers." }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 50, after: 150 },
            bullet: { level: 0 },
            children: [
              new TextRun({ text: "Output Classification Layer: ", bold: true }),
              new TextRun({ text: "Dense layers with customized Softmax functions mapping scores across active PSL dictionary categories." }),
            ],
          }),
          
          new Paragraph({ children: [new PageBreak()] }),
          
          // ----------------------------------------------------
          // CHAPTER 7: CONCLUSION & FUTURE SCOPE
          // ----------------------------------------------------
          new Paragraph({
            text: "7. Project Conclusion & Future Scope",
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 200 },
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "The Pakistani Sign Language (PSL) Real-Time Gesture Detector stands out as a unique bridge combining modern web frameworks and advanced artificial intelligence to foster inclusion. By combining user academic metrics directly onto an active deployed sandbox, the platform offers immediate help for the deaf-mute community in Pakistan.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
          
          new Paragraph({
            spacing: { before: 100, after: 150 },
            children: [
              new TextRun({
                text: "Future research phases will utilize full-scale Android and iOS camera SDK deployments running native TensorFlow Lite models locally over mobile processors. This will ensure 100% offline, zero-latency inference capabilities independent of servers, allowing direct, immediate communication in active schools, public plazas, and health-service facilities across Pakistan.",
                color: darkTextColor,
                font: "Calibri",
                size: 22,
              }),
            ],
          }),
        ],
      },
    ],
  });
  
  return await Packer.toBuffer(doc);
}
