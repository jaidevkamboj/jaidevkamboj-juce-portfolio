# Jaidev Kamboj — Audio Software Engineer Portfolio

Personal portfolio website for **Jaidev Kamboj**, an Audio Software Engineer
specializing in C++, the JUCE Framework, MATLAB/Simulink and Digital Signal
Processing — and creator of the **C++ JUCE Audio Plugin Development Course**.

 Live Website:
https://jaidevkamboj.github.io/jaidevkamboj-juce-portfolio/

---

## ✨ Highlights

- **Zero front-end framework dependency** — hand-written semantic HTML5,
  modern CSS (custom properties, grid/flexbox), and vanilla JavaScript.
- **Signature visual**: a live, animated "signal-chain" panel in the hero
  section that mirrors a real audio-plugin signal path (Input → EQ →
  Compressor → Output) with animated VU-style meters — built from the
  subject matter rather than a generic template hero.
- **Full on-page & technical SEO**: optimized title/description, canonical
  URL, Open Graph + Twitter Card metadata, JSON-LD structured data
  (`Person`, `WebSite`, `WebPage`, `BreadcrumbList`, `Course`, `FAQPage`),
  `robots.txt`, `sitemap.xml`, and a clean single-page URL structure.
- **Accessibility (WCAG 2.2)**: skip-link, visible focus states, semantic
  landmarks, `aria-*` attributes throughout, accessible accordion (FAQ),
  reduced-motion support, sufficient color contrast on the dark theme.
- **Performance-minded**: deferred/async-loaded fonts and scripts, lazy
  IntersectionObserver-driven reveal animations, no layout-shifting
  webfont swaps (`font-display: swap`), compressed images.
- **Mobile-first responsive layout** from 360px phones to large desktops.

---

## 📁 Project structure

```
jaidev-juce-portfolio/
├── index.html                 # Single-page site — semantic HTML5 + JSON-LD
├── robots.txt                 # Crawler rules (Google, Bing, Yahoo, DuckDuckGo…)
├── sitemap.xml                # XML sitemap of in-page sections
├── site.webmanifest           # PWA / mobile "Add to Home Screen" manifest
├── LICENSE                    # MIT License
├── .gitignore
├── README.md                  # You are here
└── assets/
    ├── css/
    │   └── style.css          # Single, organized production stylesheet
    ├── js/
    │   └── script.js           # Vanilla JS — modular, documented, no deps
    ├── images/
    │   ├── favicon/            # favicon.ico + PNG sizes + apple-touch-icon
    │   ├── jaidev-kamboj-audio-engineer.jpg   # About photo (800×800)
    │   ├── jaidev-kamboj-photo-1200.jpg       # Schema.org Person image
    │   └── og-cover.jpg        # Open Graph / Twitter Card cover (1200×630)
    └── resume/
        └── jaidev-kamboj-resume.pdf   # (add your resume PDF here)
```

---

## 🧠 Design system

| Token role        | Value(s) |
|--------------------|----------|
| Background         | `#0a0b0e` graphite (studio/console aesthetic) |
| Primary accent     | `#ff8a3d` analog-meter amber |
| Secondary accent   | `#5eead4` cyan / "processing" state |
| Display typeface   | Space Grotesk |
| Body typeface      | Inter |
| Mono / data type   | JetBrains Mono (code blocks, labels, meters) |

All tokens are defined as CSS custom properties at the top of
`assets/css/style.css` (`:root { ... }`), so the entire palette, spacing
scale and radii can be retuned from one place.

---

## 🚀 Running locally

This is a static site — no build step required.

```bash
# Option 1: just open it
open index.html

# Option 2: serve it (recommended, avoids file:// CORS quirks)
npx serve .
# or
python3 -m http.server 8080
```

## 🌐 Deploying (GitHub Pages)

1. Push this repository to `jaidevkamboj.github.io` (or any repo, then enable
   Pages in **Settings → Pages**).
2. Replace placeholder URLs in `index.html`, `robots.txt` and `sitemap.xml`
   if you deploy under a different domain or sub-path.
3. Add your resume at `assets/resume/jaidev-kamboj-resume.pdf`.
4. Submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools.

---

## 🔧 Extending the site

The architecture is intentionally scalable:

- **New section** → add a `<section id="…">` in `index.html`, style it in a
  clearly delimited block in `style.css` (sections are numbered/commented),
  and add a nav link with `data-nav`.
- **New project card** → copy one `.project-card` block in the Projects
  section; no JS changes needed.
- **New FAQ item** → copy one `.faq-item` block; the accordion JS is
  fully generic and binds to any `.faq-question` / `.faq-answer` pair.
- **Contact form backend** → currently wired to Formspree
  (`https://formspree.io/f/mbladwoe`). Swap the `action` attribute and
  `fetch` logic in `script.js` if you move providers.

---

## 📄 License

MIT — see [LICENSE](./LICENSE).
