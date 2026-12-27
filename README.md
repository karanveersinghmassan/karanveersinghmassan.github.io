# Karanveer Singh — Personal Portfolio & Shayari Website

Modern, zero-config, high-performance personal portfolio for **Karanveer Singh** (`karanveersinghmassan`), ready for free deployment on **GitHub Pages** at:

> **https://karanveersinghmassan.github.io/**

Built with **semantic HTML5 + modern CSS3 + zero-dependency ES Modules** for instant load speed, maximum Google SEO crawlability, zero build-step failures, and effortless editing via `data/content.json`.

---

## ✨ Features

- **Dark / Light Theme Toggle** — Warm obsidian-and-gold default dark mode + archival ivory light mode, persisted in `localStorage` with zero theme flash.
- **Live GitHub REST API Sync** — Automatically fetches public repositories, stars, forks, followers, and language breakdown for `karanveersinghmassan` (cached 15 min in `sessionStorage` with instant offline snapshot fallback).
- **Standout Shayari & Poetry Gallery** — Supports **Hinglish, English, Hindi (Devanagari), Punjabi (Gurmukhi), and Urdu (Nastaliq RTL)** with mood & script filters, **Copy Verse**, **WhatsApp Share**, and a built-in **1080×1080 PNG Instagram Card Generator** right in the browser!
- **Centralized Editing (`data/content.json`)** — Update your bio, experience, skills, featured project descriptions, shayaris, Instagram preview captions, and contact form endpoint without touching UI code.
- **Serverless Contact Form** — Ready for **Formspree** (free tier) with validation, anti-spam honeypot, and instant pre-filled `mailto:` fallback.
- **Technical SEO Pack** — Full meta tags, Open Graph & Twitter Card with custom `1200×630` preview image (`assets/og-image.png`), JSON-LD `Person` + `WebSite` structured data (`sameAs` links to GitHub, LinkedIn & Instagram), `sitemap.xml`, `robots.txt`, and semantic HTML5 landmarks.
- **Automated GitHub Pages CI/CD** — `.github/workflows/deploy.yml` publishes automatically on every push to `main`.

---

## 📁 Folder Structure

```text
karanveersinghmassan.github.io/
├── .github/workflows/deploy.yml   # Automated GitHub Pages deployment
├── assets/
│   ├── avatar-fallback.svg        # Lightweight fallback portrait
│   ├── favicon.svg                # KS monogram favicon
│   └── og-image.png               # 1200×630 social sharing preview card
├── css/styles.css                 # Design system, themes, responsive grid
├── data/content.json              # Edit your bio, skills, projects & shayaris here
├── js/app.js                      # GitHub API sync, filters, Canvas card generator
├── index.html                     # Semantic HTML5 + SEO + JSON-LD schema
├── robots.txt                     # Search crawler directives
├── sitemap.xml                    # XML sitemap for Google Search Console
└── .nojekyll                      # Serves static files directly on GitHub Pages
```

---

## 🛠️ Easy Customization

### 1. Add Your Real Shayaris & Bio
Open `data/content.json` and edit:
- `profile` — role, tagline, social handles, email
- `about` — story paragraphs, experience/education highlights, skills
- `shayaris` — replace the starter sample shayaris with your own! Supported `"script"` values:
  - `"latin"` (English / Hinglish)
  - `"devanagari"` (Hindi)
  - `"gurmukhi"` (Punjabi)
  - `"urdu"` (Urdu — renders right-to-left automatically)

### 2. Activate Direct Contact Form (Free with Formspree)
1. Go to https://formspree.io and sign up with Google/email (free plan gives 50 submissions/month).
2. Click **+ New Form** and copy your endpoint URL (looks like `https://formspree.io/f/xyzabcde`).
3. Paste it into `data/content.json`:
   ```json
   "contact": {
     "formspreeEndpoint": "https://formspree.io/f/xyzabcde"
   }
   ```
4. Commit & push — the form now sends messages directly to your inbox!

*(Alternative: EmailJS works the same way if you prefer custom email templates.)*

---

## 🚀 Deploy to GitHub Pages (Free)

### Option A: Using GitHub CLI / Git Terminal
1. Create a **new public repository** on GitHub named **exactly**:
   `karanveersinghmassan.github.io`
2. Run inside this folder:
   ```bash
   git init -b main
   git add .
   git commit -m "Launch Karanveer Singh portfolio website"
   git remote add origin https://github.com/karanveersinghmassan/karanveersinghmassan.github.io.git
   git push -u origin main
   ```
3. On GitHub, go to **Repository Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Wait ~60 seconds. Your site will be live at **https://karanveersinghmassan.github.io/**!

### Option B: Without Installing Git (GitHub Desktop or Web Upload)
Since you already have GitHub Desktop or can use the browser:
1. Create a new public repo named `karanveersinghmassan.github.io`.
2. Click **uploading an existing file** on GitHub (or add this folder in **GitHub Desktop** and publish to `main`).
3. Go to **Settings → Pages → Source → GitHub Actions**.

---

## 🔍 Submit to Google Search Console (Rank #1 for "Karanveer Singh")

1. Open https://search.google.com/search-console/ and sign in with your Google account.
2. Add a property using **URL prefix**: `https://karanveersinghmassan.github.io/`
3. Verify ownership using the **HTML tag** option (paste the `<meta name="google-site-verification" ...>` tag into `<head>` of `index.html`, push to GitHub, wait 1 min, click **Verify**).
4. In the left sidebar, click **Sitemaps** and submit: `sitemap.xml`
5. Use **URL Inspection** at the top, paste `https://karanveersinghmassan.github.io/`, and click **Request Indexing**.
6. Link `https://karanveersinghmassan.github.io/` in your **GitHub bio/README**, **LinkedIn featured/contact section**, and **Instagram bio** — those matching `sameAs` links help Google connect your Knowledge Graph and rank your portfolio first for your name!
