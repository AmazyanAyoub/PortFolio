# Logic to Launch — Ayoub Amazyan

A static HTML, CSS, and JavaScript portfolio. No npm install, framework, or build process is required.

## Open and edit

The website lives in `dist/`. Serve that directory using any static web server, or open `dist/index.html` in a browser.

- `index.html`: page sections, navigation, biography, reviews, and contact links.
- `styles.css`: the forest green (#1f3d2b), sand beige (#e8dcc4), and coral (#ff6b5b) design, responsive layouts, and motion.
- `projects.js`: all nine project descriptions, tools, outcomes, original SVG illustrations, and Mermaid diagrams.
- `app.js`: project filtering, accessible native dialogs, diagram rendering, motion controls, and mobile navigation.
- `assets/`: the supplied portrait/CV and project screenshots, local fonts, favicon, and Mermaid 10.9.3.

To update a project, edit its entry in `projects.js`. Each card includes an illustrative workflow; actual product screenshots appear inside its case study. Nisba's planned AI/OCR features are explicitly identified as roadmap items. Results and testimonials are based on the supplied portfolio and project descriptions.

## Hosting

For GitHub Pages or another static host, publish the **contents** of `dist/`. Relative asset paths support both a repository subpath and a root custom domain. The `.openai/hosting.json` file outside `dist/` is only for this site's managed hosting.

The portfolio has working email, Calendly/Cal.com, LinkedIn, GitHub, CV, and Nisba links. There is no backend contact form and no live AI model call in the page. Custom-domain DNS is a separate setup step; no domain connection is claimed by this source package.

## Accessibility and motion

The layout adapts to phones, tablets, and desktops. Project dialogs have keyboard focus handling and Escape dismissal. Project filters expose their selected state and announce the result count. Motion respects the system's reduced-motion preference; the visitor can pause it. Off-screen illustrations stop animating. Fonts and the diagram renderer are hosted locally.

## Validation

JavaScript syntax checks, desktop and 390 px / 768 px layout review, all nine Mermaid diagrams, all project filters, mobile navigation, mobile dialog opening/closing, and pause/resume motion were checked during implementation. A 320 px layout is also reviewed before delivery.
