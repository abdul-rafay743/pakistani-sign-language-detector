# Pakistani Sign Language (PSL) Detector

**Course:** Computer Vision — University of Central Punjab (BS AI, 6th Semester)

## Overview

An interactive full-stack studio for Pakistani Sign Language (PSL) word detection, dictionary learning, and Python/YOLO codebase export tailored to the Kaggle PSL dataset. Built with React, TypeScript, Vite, Express, and the Google Gemini API (`@google/genai`).

## Features

- **Live Sign Detector Tab:** Camera-based PSL word detection interface (`DetectorTab.tsx`).
- **PSL Dictionary Tab:** Interactive vocabulary and reference browser (`DictionaryTab.tsx`).
- **YOLO Training & Export Tab:** Generates ready-to-use YOLO training templates and configurations (`YoloTab.tsx`, `yoloTemplates.ts`).
- **Python Code Exporter:** Produces runnable Python scripts and `.docx` documentation directly from the browser (`PythonCodeTab.tsx`, `generateDoc.ts`).
- **Express + Gemini Backend:** `server.ts` serves the app and handles server-side Gemini API calls using `GEMINI_API_KEY`.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide Icons, Motion
- **Backend:** Node.js, Express 4, `tsx`, `@google/genai`, `docx`, `dotenv`

## Project Structure

```text
pakistani-sign-language-detector/
├── index.html
├── package.json
├── server.ts                         # Express backend & Gemini API integration
├── vite.config.ts
├── tsconfig.json
├── metadata.json
├── .env.example                      # Required environment variable placeholders
└── src/
    ├── App.tsx                       # Main tab navigation shell
    ├── types.ts                      # Shared TypeScript definitions
    ├── components/
    │   ├── DetectorTab.tsx           # Camera PSL detection studio
    │   ├── DictionaryTab.tsx         # Sign vocabulary dictionary
    │   ├── PythonCodeTab.tsx         # Python template exporter
    │   └── YoloTab.tsx               # YOLO workflow & config generator
    ├── data/
    │   ├── dictionary.ts             # PSL dictionary entries
    │   └── pythonCodeTemplates.ts    # Exportable Python code templates
    └── utils/
        ├── generateDoc.ts            # Word (.docx) documentation generator
        └── yoloTemplates.ts          # YOLO config/script templates
```

## Setup & How to Run

**Prerequisites:** Node.js 18+ and a Gemini API key.

```bash
npm install
```

Copy `.env.example` to `.env` (or `.env.local`) and set your key:

```env
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```

Start the development server:

```bash
npm run dev
```

For a production build:

```bash
npm run build
npm start
```

## Dataset / Model Weights Notes

- No large datasets or trained weight files are committed to this repository.
- Use the Kaggle Pakistani Sign Language (PSL) dataset with the exported Python/YOLO templates in the app to train custom local weights.

## Demo Video

Demo Video: coming soon.

## Author

**Abdul Rafay Imran** — BS Artificial Intelligence Student, University of Central Punjab
