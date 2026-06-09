<p align="center">
  <span style="font-size:4rem">🦉</span>
</p>

<h1 align="center">OWLCP — Online Weight Loss Coaching Platform</h1>

<p align="center">
  <strong>AI-Powered Coaching × Validated Psychometrics × Structural Equation Modeling</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/type-Static_Site-blue?style=flat-square" alt="Static Site" />
  <img src="https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20JS-orange?style=flat-square" alt="Tech Stack" />
  <img src="https://img.shields.io/badge/dependencies-Zero-brightgreen?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/deploy-Render-purple?style=flat-square" alt="Deploy on Render" />
  <img src="https://img.shields.io/badge/license-MIT-yellow?style=flat-square" alt="MIT License" />
</p>

---

## 📖 Overview

**OWLCP** is a research-grade web application integrating **AI-assisted weight loss coaching** with validated psychometric instruments and **Structural Equation Modeling (SEM)** for construct validity analysis. It is designed as a zero-dependency, single-page application that runs entirely in the browser.

### Key Highlights

- 🤖 **AI Coach** — Personalised advice engine adapting to eating behaviours and mental health profile
- 📋 **4 Validated Instruments** — UTAUT2, SREBQ, GAD-2, PHQ-2 assessments adapted for AI-assisted weight management
- 📐 **Full SEM Pipeline** — Normality, reliability, convergent/discriminant validity, model fit, and structural path diagrams
- 🔬 **Publication-Ready Statistics** — CFA with Cronbach's α, CR, AVE, Fornell-Larcker, CFI, RMSEA, SRMR, and interactive path diagrams
- 🎨 **Premium Dark-Mode UI** — Glassmorphic design with animated particles, micro-animations, and responsive layout

---

## 🏗️ Architecture

```
owlcp/
├── index.html          # SPA shell with all views (landing, dashboard, coach, assessments, SEM)
├── index.css           # Complete premium dark-mode design system (~39 KB)
├── app.js              # Application controller — routing, state, localStorage persistence
├── survey-engine.js    # UTAUT2 (28 items), SREBQ (5), GAD-2 (2), PHQ-2 (2) instruments
├── ai-coach.js         # AI coaching conversation engine with context-aware responses
├── sem-analysis.js     # SEM statistical engine — normality, CFA, reliability, fit indices
├── sem-visualizer.js   # Interactive SVG path diagram with 9 latent constructs
├── render.yaml         # Render Blueprint for one-click deployment
├── .gitignore          # Standard exclusions
├── LICENSE             # MIT License
├── CONTRIBUTING.md     # Contribution guidelines
└── README.md           # This file
```

**Zero dependencies. No Node.js. No build step. Just open `index.html` and go.**

---

## ✨ Platform Modules

### 1. Landing Page & Authentication

Premium dark-mode landing with animated gradient particles, glassmorphic feature cards, and a registration modal capturing UTAUT2 moderating variables (age, gender, experience, current/target weight).

### 2. Dashboard

Stats cards showing weight goal progress, assessments completed (0–4), coaching sessions, and engagement score. Quick-action buttons to navigate to all modules plus a **"Load Demo Data"** button that generates 200 simulated survey responses for instant SEM analysis.

### 3. AI Coaching Module

Chat-based interface with:
- Personalised responses based on user's weight goal
- Context-aware advice pulling from SREBQ/GAD-2/PHQ-2 scores
- Quick-action chips: Nutrition, Exercise, Motivation, Progress, Mindful Eating
- Actionable items with each response

### 4. Research Assessments

Four validated instruments with one-at-a-time survey rendering:

| Instrument | Items | Scale | Constructs |
|:---|:---:|:---:|:---|
| **UTAUT2** | 28 | 7-point Likert | PE, EE, SI, FC, HM, PV, HT, BI |
| **SREBQ** | 5 | 5-point Likert | Self-Regulation of Eating |
| **GAD-2** | 2 | 0–3 frequency | Anxiety screening |
| **PHQ-2** | 2 | 0–3 frequency | Depression screening |

### 5. SEM Analysis Engine

Five tabbed panels with complete measurement model analysis:

| Tab | What it does |
|:---|:---|
| **Normality** | Skewness < \|2\| and Kurtosis < \|7\| checks for all 33 items (Curran, West & Finch, 1996) |
| **Reliability** | Cronbach's α, Composite Reliability (CR > 0.70), Factor Loadings (λ > 0.50), and AVE (> 0.50) |
| **Construct Validity** | 9×9 Fornell-Larcker discriminant validity matrix (√AVE vs correlations) |
| **Model Fit** | χ², χ²/df, CFI, TLI, RMSEA, SRMR, GFI — all with pass/fail indicators |
| **Path Diagram** | Interactive SVG with β coefficients, significance levels (\*, \*\*, \*\*\*), and hover tooltips |

---

## 🚀 Quick Start

### Run Locally

No installation required. Clone and open:

```bash
git clone https://github.com/<your-username>/owlcp.git
cd owlcp
```

Then open `index.html` in any modern browser. That's it.

> **Tip:** For local development with live-reload, use any static file server:
> ```bash
> # Python
> python -m http.server 8000
>
> # Node (if available)
> npx serve .
> ```

### Load Demo Data

1. Register with any name/email
2. Click **"🧪 Load Demo Data (200 responses)"** on the Dashboard
3. Navigate to **SEM Analysis** to see normality, reliability, validity, model fit, and the path diagram

---

## 🌐 Deploy to Render

This project includes a [`render.yaml`](render.yaml) Blueprint for one-click deployment.

### Option A — Blueprint (Recommended)

1. Push the repo to GitHub
2. Go to [Render Dashboard → New → Blueprint](https://dashboard.render.com/select-repo?type=blueprint)
3. Connect your GitHub repo
4. Render reads `render.yaml` and deploys automatically
5. Your site will be live at `https://owlcp.onrender.com`

### Option B — Manual Static Site

1. Go to [Render Dashboard → New → Static Site](https://dashboard.render.com/select-repo?type=static)
2. Connect your GitHub repo
3. Set **Publish Directory** to `.` (root)
4. Leave **Build Command** empty
5. Click **Create Static Site**

> **Note:** Render's free tier includes SSL, a CDN, and auto-deploy on push.

---

## 🧪 Verification Checklist

| Test | Status |
|:---|:---:|
| Landing page rendering | ✅ |
| Registration flow | ✅ |
| Dashboard statistics | ✅ |
| Demo data generation (200 responses) | ✅ |
| Normality: all items Skewness < \|2\| | ✅ |
| Normality: all items Kurtosis < \|7\| | ✅ |
| Reliability: all CR > 0.70 | ✅ |
| Convergent validity: all AVE > 0.50 | ✅ |
| Discriminant validity: Fornell-Larcker | ✅ |
| Model fit: 7/7 indices pass | ✅ |
| Path diagram rendering | ✅ |
| AI coach personalisation | ✅ |
| Assessment cards display | ✅ |
| Console errors | ✅ Zero |

---

## 🛠️ Tech Stack

| Layer | Technology |
|:---|:---|
| **Structure** | HTML5 (semantic, ARIA) |
| **Styling** | Vanilla CSS with custom properties, glassmorphism, animated particles |
| **Logic** | Vanilla JavaScript (ES6+), IIFE module pattern |
| **Typography** | [Inter](https://fonts.google.com/specimen/Inter) + [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) (Google Fonts) |
| **State** | `localStorage` with JSON serialisation |
| **Deployment** | [Render](https://render.com) static site |
| **Dependencies** | **None** — zero runtime dependencies |

---

## 📚 Academic References

- **UTAUT2:** Venkatesh, V., Thong, J.Y., & Xu, X. (2012). Consumer acceptance and use of information technology. *MIS Quarterly*, 36(1), 157–178.
- **SREBQ:** Kliemann, N., Beeken, R.J., Wardle, J., & Johnson, F. (2016). Development and validation of the Self-Regulation of Eating Behaviour Questionnaire. *International Journal of Behavioral Nutrition and Physical Activity*, 13(1), 87.
- **GAD-2:** Kroenke, K., Spitzer, R.L., Williams, J.B., Monahan, P.O., & Löwe, B. (2007). Anxiety disorders in primary care. *Annals of Internal Medicine*, 146(5), 317–325.
- **PHQ-2:** Kroenke, K., Spitzer, R.L., & Williams, J.B. (2003). The Patient Health Questionnaire-2. *Medical Care*, 41(11), 1284–1292.
- **SEM Normality Thresholds:** Curran, P.J., West, S.G., & Finch, J.F. (1996). The robustness of test statistics to nonnormality. *Psychological Methods*, 1(1), 16–29.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

<p align="center">
  Built with 🦉 for research-grade weight loss coaching
</p>
