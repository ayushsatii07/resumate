# ResuMate — AI Resume Builder

A clean, modern resume builder built with React, TypeScript, and Tailwind CSS. Create a resume from scratch, import your old one, switch layouts and accent colors live, check its strength score, and export a sharp, ATS-readable PDF, Word file, or plain text.

## Features

- **4 templates** — Minimal, Modern, Creative, and Executive. Switch templates, accent color, font size, and spacing at any time without losing content.
- **Import old resume** — Upload a PDF, image, `.txt`, or Markdown file (or paste your text) to convert it straight into any ResuMate template. Uses your Gemini API key for PDF/image parsing, with an offline text fallback.
- **Full section editor** — Contact, Summary, Experience, Education, Skills, Projects, Certifications, Languages, and Hobbies. Drag to reorder sections and skills, rename, hide, or delete sections.
- **Live A4 preview** — Real 210 × 297 mm page preview as you type, with zoom controls.
- **Resume strength score** — Score out of 100 with a checklist of passed and missing items plus actionable tips.
- **Writing assistant (optional, Google Gemini)** — Short, focused help to polish your summary or bullets, write cover letters, and prepare for interviews using `gemini-3.5-flash-lite`. Add your own key in the app; it is stored only in your browser.
- **Exports** — Vector A4 PDF (selectable, ATS-readable via print-to-PDF), direct HD PNG-based PDF download, editable Word (`.doc`), plain text (`.txt`), and share/copy as text.
- **Auto-save** — Resumes are saved in browser storage and restored after a reload.
- **Sample content & demo account** — Try every feature immediately without signing up.

## Tech stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Framer Motion
- dnd-kit (drag-and-drop section & skill reordering)
- jsPDF + html2canvas (direct HD PDF export)
- Google Gemini API (optional writing help & PDF/image import)
- Browser `localStorage` for accounts and resumes (no backend)

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL in your browser.

To enable the optional writing assistant and AI PDF/image import, click **Set API Key** on the Assistant page and paste a free key from [Google AI Studio](https://aistudio.google.com/app/apikey).

You can also configure it via a gitignored `.env.local` file in the project root (restart `npm run dev` afterward):

```env
VITE_GEMINI_API_KEY=your_key_here
```

## Build

```bash
npm run build
```

## License

MIT
