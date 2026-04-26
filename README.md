# ResumeForge — ATS-Friendly Resume Builder

A fully client-side resume builder that runs in your browser.
No server, no account, no internet required after opening.

---

## Features

- **12 Section Types**: Contact Info, Summary, Experience, Education, Skills, Projects, Certifications, Awards, Languages, Volunteer, Publications, Custom
- **Drag-style reordering** with up/down controls
- **Live preview** as you type
- **Style settings**: Choose accent color and font family
- **Export formats**:
  - **PDF** — print-ready, best for emailing to recruiters
  - **DOCX** — Microsoft Word format
  - **TXT** — plain text, maximally ATS-compatible
  - **JSON** — save your progress, restore later
- **ATS-optimized layout**: clean single-column, no tables, no graphics
- **Mobile responsive** with preview toggle

---

## How to Run

### Option 1 — Open directly in browser (recommended for quick use)

> Works in Chrome, Firefox, Edge, Safari.

1. Unzip the file (if downloaded as zip)
2. Double-click `index.html` to open it in your browser
3. Start filling in your details!

> ⚠️ **Note**: The DOCX download uses a CDN library. If you're offline, DOCX won't work. PDF, TXT, and JSON work fully offline.

---

### Option 2 — Run via local server (recommended for full offline use)

If you have **Python** installed:

```bash
# Navigate to the project folder
cd resume-generator

# Python 3
python -m http.server 8080

# Python 2
python -m SimpleHTTPServer 8080
```

Then open: http://localhost:8080

---

If you have **Node.js** installed:

```bash
# Install a simple server (one-time)
npm install -g serve

# Run it
cd resume-generator
serve .
```

Then open: http://localhost:3000

---

### Option 3 — VS Code Live Server

1. Install the **Live Server** extension in VS Code
2. Open the `resume-generator` folder in VS Code
3. Right-click `index.html` → **"Open with Live Server"**

---

## File Structure

```
resume-generator/
├── index.html    — Main app shell
├── style.css     — All styling
├── app.js        — Application logic & export functions
└── README.md     — This file
```

## ATS Tips Built Into the App

- Use the **TXT export** when applying through online portals that parse resumes
- Use **PDF** when sending directly to a recruiter or hiring manager
- Use **DOCX** when a job posting specifically requests a Word document
- Keep your **Summary** packed with keywords from the job description
- Use the **Skills** section with exact tool/technology names
- Start bullet points with **action verbs** (Led, Built, Reduced, Managed...)
- Include **quantifiable results** wherever possible (e.g., "reduced load time by 40%")

---

## Browser Support

| Browser | PDF | DOCX | TXT | JSON |
|---------|-----|------|-----|------|
| Chrome 90+ | ✓ | ✓ | ✓ | ✓ |
| Firefox 88+ | ✓ | ✓ | ✓ | ✓ |
| Edge 90+ | ✓ | ✓ | ✓ | ✓ |
| Safari 14+ | ✓ | ✓ | ✓ | ✓ |

---

Made with ❤️ by ResumeForge
