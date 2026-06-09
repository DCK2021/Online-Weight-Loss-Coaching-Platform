# Contributing to OWLCP

Thank you for your interest in contributing! This document provides guidelines for contributing to the Online Weight Loss Coaching Platform.

## Getting Started

1. **Fork** the repository on GitHub
2. **Clone** your fork locally:
   ```bash
   git clone https://github.com/<your-username>/owlcp.git
   cd owlcp
   ```
3. Open `index.html` in a browser — no build step required

## Development

This is a **zero-dependency static site** (HTML + CSS + vanilla JavaScript). There is no build step, bundler, or framework to configure.

### File Structure

| File | Responsibility |
|---|---|
| `index.html` | SPA shell with all views |
| `index.css` | Complete design system |
| `app.js` | Application controller, routing, state |
| `survey-engine.js` | UTAUT2, SREBQ, GAD-2, PHQ-2 instruments |
| `ai-coach.js` | AI coaching conversation engine |
| `sem-analysis.js` | SEM statistical engine |
| `sem-visualizer.js` | Interactive SVG path diagram |

### Code Style

- Use vanilla JavaScript (ES6+) with IIFE module pattern
- CSS custom properties for theming
- Semantic HTML with ARIA attributes where applicable
- No external runtime dependencies

## Submitting Changes

1. Create a **feature branch**: `git checkout -b feature/my-change`
2. Make your changes and test locally
3. **Commit** with a descriptive message
4. **Push** to your fork and open a **Pull Request**

## Reporting Issues

Open an issue on GitHub with:
- A clear, descriptive title
- Steps to reproduce the problem
- Expected vs actual behaviour
- Browser and OS information

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
