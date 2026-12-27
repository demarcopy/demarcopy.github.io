# Rodrigo Cyberpunk Portfolio

Personal portfolio for Rodrigo Demarco with a cyberpunk/neon aesthetic. It is a static HTML and CSS site, inspired by the simple organization of React/Gatsby portfolios, without copying text or assets from the reference repo.

## Structure

- `index.html`: Home page with intro, links, one-click copy email, hero visual and Tech Stack.
- `about.html`: professional profile.
- `projects.html`: curated project cards plus a live GitHub repositories feed (with static fallback).
- `404.html`: custom GitHub Pages not-found page.
- `styles.css`: global styles, responsive layout and neon theme (dark and light modes).
- `script.js`: dark/light mode switch, clipboard email copy and GitHub API repository sync with session caching.
- `assets/`: optimized site images (WebP + JPG fallback), SVG favicon and bilingual CV PDFs (`Rodrigo-Demarco-CV-EN.pdf`, `Rodrigo-Demarco-CV-ES.pdf`).

## Edit Personal Data

Social links in `index.html` point to GitHub (`demarcopy`), LinkedIn (`rodrigo-demarco`), and email (`demarcopy@gmail.com`).

Project links in `projects.html` currently use `#` until they are replaced with real repos or demos.

The main portrait is `assets/fotoCV.webp` with `assets/fotoCV.jpg` as fallback. To replace it, update those files or change the paths in `index.html`.

## Run Locally

There are no required dependencies. You can open `index.html` directly in the browser.

You can also start a simple local server from the repo root:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Install Dependencies

This project does not require installation because it does not use Node, Gatsby or bundlers.

## Build

There is no build step. The HTML, CSS, JS and assets are the final deployable files.

## Deploy To GitHub Pages

1. Push the repo to GitHub.
2. Go to `Settings > Pages`.
3. Under `Build and deployment`, choose `Deploy from a branch`.
4. Select the `main` branch and the `/root` folder.
5. Save the configuration.

GitHub Pages will publish the static files directly.

## Deploy To Vercel

1. Import the repo from Vercel.
2. Framework preset: `Other`.
3. Build command: leave empty.
4. Output directory: leave empty or use `.`.
5. Deploy.

## Technical Notes

- Semantic HTML with SEO, Open Graph and Twitter Card metadata.
- Custom SVG favicon (`assets/favicon.svg`) and `404.html` page for GitHub Pages.
- Responsive layout for desktop and mobile.
- Accessible contrast with `hover` and `focus-visible` states.
- Optimized visual assets (`assets/cyberpunk-data-grid.webp` / `.jpg` and `assets/fotoCV.webp` / `.jpg`).
- Dark mode by default and optional light mode with a cyberpunk transition and no flash on load.
- One-click email copy with screen-reader feedback and Tech Stack showcase on the home page.
- Live GitHub repositories sync on `projects.html` via the public GitHub API with session caching and static fallback.
