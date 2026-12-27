# Product

## Platform

web

## Users

Job seekers who need a clean, professional resume without design skills. They work in a browser, often in one sitting, and want a finished PDF they can send with an application. A secondary audience is people helping friends or clients rewrite a resume. (Inferred from the repository: no user interviews or analytics are recorded in this project.)

## Product Purpose

ResuMate helps a person write a resume, style it with a template and accent color, import an old resume, check its strength, and download it as PDF, Word or plain text. Success means the user gets a print-ready resume in minutes, with content saved in the browser so they can come back and edit it later. (Inferred from the existing feature set and copy.)

## Positioning

A calm, private resume builder. It works without an account or a server: resumes live in browser storage, and writing help is optional and runs only with the user's own Google Gemini API key. (Inferred from the code.)

## Operating Context

- The user writes and edits sections in a two-pane editor with a live A4 preview.
- Resumes are saved automatically in browser local storage (`cv-builder-cvs`, `cv-builder-current-cv-id`).
- Output formats: multi-page A4 PDF (html2canvas + jsPDF), Word (`.doc`), plain text (`.txt`), and copy/share as text.
- Accounts are local only (browser storage); a demo account exists for trying the app.

## Capabilities and Constraints

- Sections: contact, summary, experience, education, skills, projects, certifications, languages, hobbies. Sections can be reordered, renamed, hidden or deleted.
- Four templates: Minimal, Modern, Creative, Executive. Accent color, font size and spacing are adjustable.
- Resume strength score: 0–100 with a checklist of missing items and tips.
- Optional Writing Assistant: concise resume advice, polish text, cover letters, interview prep, career advice. Uses `gemini-3.5-flash-lite` and the user's own API key (stored in browser storage or `VITE_GEMINI_API_KEY`).
- No backend, no analytics. Data leaves the browser only when the user calls the Gemini API.

## Evidence on Hand

- `src/data/sampleCv.ts` holds a realistic sample resume used for previews and the "sample content" option.
- No testimonials, customer logos, press or usage metrics exist. Do not invent them.

## Product Principles

- The resume is the main object. The interface stays quiet and lets the document lead.
- The tool works fully without the assistant. AI is a helper the user opts into.
- Show real state: real previews, real page size, real export files.
- Keep data local unless the user asks to send it elsewhere.
- Use plain, direct language on controls and errors.

## Accessibility & Inclusion

- Text must meet WCAG AA contrast (4.5:1 for body text, 3:1 for large text) on all light surfaces.
- Interactive controls need visible focus styles and labels (`aria-label` on icon-only buttons).
- Layout must work on mobile and desktop; the editor stacks on small screens.
