# Requirements Document

## Introduction

This document defines the requirements for improving and refining the PyDoc.ML static web application — a Python for Data Science & Machine Learning notes site comprising 12 chapters, a shared stylesheet, shared JavaScript, and a Bootstrap 5 + Prism.js setup. The improvements cover: removing PDF functionality, replacing the narrow sidebar with a full collapsible chapter list, adding responsive mobile navigation, fixing the light/dark mode toggle, fixing structural inconsistencies across chapters 10–12, expanding thin content in chapters 9–12, adding illustrative concept diagrams sourced from Wikimedia Commons CDN URLs, and refreshing the index homepage.

## Glossary

- **App**: The PyDoc.ML static HTML/CSS/JS website.
- **Chapter_Page**: Any of the 12 HTML files in the `chapters/` directory.
- **Sidebar**: The `<nav id="sidebar">` element present in Chapter_Pages.
- **Off-Canvas_Drawer**: A Bootstrap off-canvas panel used as the mobile sidebar.
- **Theme_Toggle**: The button (`#theme-toggle`) that switches between light and dark mode.
- **Doc_Box**: A styled `<div class="doc-box tip|warning">` content callout element.
- **Chapter_Assessment**: The accordion section at the end of each chapter containing quiz and interview questions.
- **Reading_Progress_Bar**: The `<div id="reading-progress">` element that fills horizontally as the user scrolls.
- **Breadcrumb**: The Bootstrap breadcrumb `<nav aria-label="breadcrumb">` element in chapter content.
- **Asset_Path**: The relative path to CSS/JS files, which must use `../assests/` (preserving the original folder name typo).
- **Index_Page**: The `index.html` file at the project root.
- **Navbar**: The `<nav class="navbar ...">` sticky top navigation bar.
- **PDF_Button**: The button with id `download-chapter-btn` and the html2pdf CDN script tag.
- **Full_Chapter_List**: A sidebar section listing all 12 chapters with collapsible section sub-links.
- **Concept_Diagram**: An `<img>` element embedding a Wikimedia Commons or equivalent open-licensed diagram via CDN URL, wrapped in a `.concept-diagram` container div with a caption.

---

## Requirements

### Requirement 1: Remove PDF Download Feature

**User Story:** As a site maintainer, I want all PDF download functionality removed, so that the site no longer depends on the html2pdf CDN library and presents no broken or misleading download buttons to readers.

#### Acceptance Criteria

1. THE App SHALL remove the `download-chapter-btn` button element from the Navbar of every Chapter_Page.
2. THE App SHALL remove the `<script>` tag loading the html2pdf.js CDN from every Chapter_Page.
3. THE App SHALL remove the `<script src="../assests/js/pdf.js">` tag from every Chapter_Page.
4. THE App SHALL remove the `pdf.js` file from the project's JS assets.
5. THE App SHALL remove the "Download Full Notes" anchor button from the Index_Page hero section.
6. WHEN the Index_Page hero section is rendered, THE App SHALL display only the "Read the Docs" primary call-to-action button in the hero area.

---

### Requirement 2: Full Chapter List Sidebar

**User Story:** As a reader, I want a sidebar that lists all 12 chapters at once with collapsible section links, so that I can navigate the entire course without the current behaviour of showing only 1–2 nearby chapters.

#### Acceptance Criteria

1. THE Sidebar SHALL contain a Full_Chapter_List with one entry for each of the 12 chapters.
2. WHEN a chapter entry in the Full_Chapter_List is clicked, THE Sidebar SHALL expand a nested list of that chapter's in-page section anchor links.
3. WHEN a reader is on a given Chapter_Page, THE Sidebar SHALL display that chapter's section list in the expanded (open) state by default.
4. WHEN a reader is on a given Chapter_Page, THE Sidebar SHALL highlight the current chapter's label in the brand colour (`#16A34A`) to indicate the active chapter.
5. THE Sidebar SHALL include a text search input at the top that filters the visible section anchor links across all chapters in real time as the reader types.
6. THE Sidebar SHALL display a header label "PyDoc.ML" or chapter group label above the chapter list to orient the reader.
7. WHEN a chapter entry is collapsed, THE Sidebar SHALL show only the chapter title button and hide its section sub-links.

---

### Requirement 3: Responsive Mobile Navigation

**User Story:** As a mobile reader, I want a hamburger button that opens a slide-in drawer containing the chapter list, so that the full sidebar is accessible on small screens without consuming layout space.

#### Acceptance Criteria

1. WHEN the viewport width is below 992 px, THE App SHALL hide the desktop Sidebar and display a hamburger toggle button in the Navbar.
2. WHEN the hamburger button is clicked on a small viewport, THE App SHALL open the Off-Canvas_Drawer containing the Full_Chapter_List.
3. WHEN the Off-Canvas_Drawer is open and the reader taps outside it or presses the close button, THE App SHALL close the Off-Canvas_Drawer.
4. WHEN the viewport width is 992 px or above, THE App SHALL hide the hamburger button and show the desktop Sidebar in the standard side-by-side layout.
5. THE Off-Canvas_Drawer SHALL use the same Full_Chapter_List markup and behaviour as the desktop Sidebar (collapsible sections, active chapter highlight, search input).
6. WHEN a chapter link inside the Off-Canvas_Drawer is clicked, THE App SHALL close the Off-Canvas_Drawer and navigate to the selected chapter.

---

### Requirement 4: Improved Light/Dark Mode Toggle

**User Story:** As a reader, I want the theme toggle button to show a sun icon in dark mode and a moon icon in light mode, and I want all Bootstrap components to be properly themed, so that the interface is visually consistent and the icon always reflects what will happen on click.

#### Acceptance Criteria

1. WHEN the active theme is `light`, THE Theme_Toggle SHALL display a moon icon (Bootstrap Icons `bi-moon-stars`).
2. WHEN the active theme is `dark`, THE Theme_Toggle SHALL display a sun icon (Bootstrap Icons `bi-sun`).
3. WHEN the theme is toggled, THE App SHALL update the icon to reflect the new theme immediately without page reload.
4. WHEN the theme is toggled, THE App SHALL apply a CSS transition of 0.3 s or less so that background colour and text colour changes are smooth.
5. WHEN the active theme is `dark`, THE App SHALL apply dark background styles to Bootstrap cards, tables (`table-dark` header adaptation), the Navbar, code blocks (Prism theme), and the Sidebar.
6. WHEN the active theme is `dark`, THE App SHALL apply the dark-mode variable overrides defined in the CSS `:root[data-theme="dark"]` block to all Doc_Box elements.
7. WHEN the page loads, THE App SHALL restore the previously saved theme from `localStorage` and apply the correct icon on the Theme_Toggle immediately.

---

### Requirement 5: Structural Consistency for Chapters 10–12

**User Story:** As a reader, I want chapters 10, 11, and 12 to have the same structure as chapters 1–8, so that navigation, progress tracking, and layout behave identically across all chapters.

#### Acceptance Criteria

1. EACH of chapters 10, 11, and 12 SHALL include the Reading_Progress_Bar element (`<div id="reading-progress">`).
2. EACH of chapters 10, 11, and 12 SHALL include the Navbar with the brand link pointing to `../index.html` and the Theme_Toggle button.
3. EACH of chapters 10, 11, and 12 SHALL include the Sidebar with the Full_Chapter_List (see Requirement 2).
4. EACH of chapters 10, 11, and 12 SHALL include the Breadcrumb navigation inside the content area.
5. EACH of chapters 10, 11, and 12 SHALL reference the correct Asset_Path `../assests/css/style.css` (preserving the folder-name typo).
6. EACH of chapters 10, 11, and 12 SHALL include the Bootstrap Icons CDN link in `<head>`.
7. EACH of chapters 10, 11, and 12 SHALL include the Prism.js core script, the Prism Python component script, and the `../assests/js/search.js` script at the end of `<body>`.
8. THE App SHALL fix the wrong path `../assets/css/style.css` to `../assests/css/style.css` in any Chapter_Page that currently references the wrong path (chapters 10, 11, 12).

---

### Requirement 6: Content Expansion for Chapters 9–12

**User Story:** As a learner, I want chapters 9 through 12 to be as comprehensive as chapters 1–4, so that every chapter provides equal educational value with structured learning objectives, multiple code examples, tips, and a self-assessment.

#### Acceptance Criteria

1. EACH of chapters 9, 10, 11, and 12 SHALL include a Learning Objectives Doc_Box (`doc-box tip`) at the top of the chapter content listing at least 3 objectives.
2. EACH of chapters 9, 10, 11, and 12 SHALL contain at least 4 distinct numbered sections (e.g., 9.1, 9.2, 9.3, 9.4) with explanatory prose.
3. EACH of chapters 9, 10, 11, and 12 SHALL include at least 3 code blocks with syntax-highlighted Python examples using Prism.js.
4. EACH of chapters 9, 10, 11, and 12 SHALL include at least 1 Doc_Box of type `tip` and at least 1 Doc_Box of type `warning` within the chapter body.
5. EACH of chapters 9, 10, 11, and 12 SHALL include at least 1 Doc_Box containing an "Interview Tip" section relevant to the chapter topic.
6. EACH of chapters 9, 10, 11, and 12 SHALL include a Chapter_Assessment accordion section at the end with at least one accordion item containing multiple choice or scenario-based questions.
7. WHEN a code block shows a Python expression that produces output, THE Chapter_Page SHALL include an adjacent expected-output block styled with `bg-dark text-success p-3 rounded font-monospace small`.
8. EACH of chapters 9, 10, 11, and 12 SHALL include at least one comparison table (`table table-bordered`) relevant to the chapter topic.

---

### Requirement 7: Index Homepage Improvement

**User Story:** As a first-time visitor, I want the homepage to accurately reflect the app's actual features, remove outdated PDF references, and provide a clear entry point to the chapter list, so that the landing page sets correct expectations.

#### Acceptance Criteria

1. THE Index_Page SHALL remove the "Download Full Notes" hero button (see Requirement 1, AC 5).
2. THE Index_Page SHALL replace the removed hero button with a "View All Chapters" button that links to `chapters/chapter-1.html`.
3. THE Index_Page hero SHALL display exactly two call-to-action buttons: "Read the Docs" and "View All Chapters".
4. THE Index_Page feature cards section SHALL replace the "Exportable / PDF generation" card with a card describing a real app feature (e.g., "Dark Mode", "Reading Progress", or "Copy Code").
5. THE Index_Page feature cards SHALL not contain any reference to PDF download, html2pdf, or offline PDF generation.
6. THE Index_Page SHALL reference the correct asset path `assests/css/style.css` (preserving the folder-name typo) instead of `assets/css/style.css`.
7. WHEN the Index_Page is loaded, THE App SHALL apply the saved theme from `localStorage` so the page theme is consistent with previously visited chapter pages.

---

### Requirement 8: Asset Path Consistency

**User Story:** As a developer, I want all HTML files to reference the correct `assests/` folder name consistently, so that stylesheets and scripts load correctly without 404 errors.

#### Acceptance Criteria

1. THE Index_Page SHALL reference `assests/css/style.css` and `assests/js/app.js` (not `assets/`).
2. EACH Chapter_Page SHALL reference `../assests/css/style.css`, `../assests/js/app.js`, and `../assests/js/search.js` (not `../assets/`).
3. IF a Chapter_Page currently contains a path referencing `../assets/` (wrong), THE App SHALL correct it to `../assests/` (correct).
4. THE App SHALL NOT rename the `assests/` folder itself; only the path references in HTML files shall be corrected.

---

### Requirement 9: Illustrative Concept Diagrams

**User Story:** As a learner, I want each chapter to include at least one relevant visual diagram, so that abstract concepts like memory models, loop control flow, and conditional branching are reinforced with imagery.

#### Acceptance Criteria

1. EACH of chapters 1–12 SHALL include at least one Concept_Diagram rendered as an `<img>` tag with a `src` pointing to a publicly accessible CDN URL (Wikimedia Commons `upload.wikimedia.org` or equivalent open-licensed source).
2. EACH Concept_Diagram SHALL include a descriptive `alt` attribute that accurately describes the diagram for screen readers.
3. EACH Concept_Diagram SHALL be wrapped in a `<div class="concept-diagram text-center my-4">` container with a `<p class="small text-muted mt-2">` caption crediting the source (e.g. "Source: Wikimedia Commons").
4. THE following chapters SHALL use the specified diagram URLs:
   - **Chapter 1** (Introduction): Python logo — `https://upload.wikimedia.org/wikipedia/commons/c/c3/Python-logo-notext.svg`
   - **Chapter 4** (Virtual Environments): venv isolation concept — use a Bootstrap card-based HTML diagram built inline (no external image needed)
   - **Chapter 6** (Data Types & Memory): Python memory model concept — use an inline HTML table/diagram illustrating id() differences (no external image needed)
   - **Chapter 9** (Conditionals): if-else flowchart — `https://upload.wikimedia.org/wikipedia/commons/c/c5/If_Else_Flowchart.png`
   - **Chapter 11** (While Loop): while-loop flowchart — `https://upload.wikimedia.org/wikipedia/commons/4/43/While-loop-diagram.svg`
   - **Chapter 12** (For Loop): for-loop flowchart — `https://upload.wikimedia.org/wikipedia/commons/0/06/For-loop-diagram.svg`
5. FOR chapters 2, 3, 5, 7, 8, 10, THE App SHALL include a relevant Bootstrap-based inline diagram (e.g. a styled card, a step diagram using Bootstrap grid, or a comparison visual built with HTML/CSS) in place of an external image, to avoid broken image links.
6. EACH Concept_Diagram image (`<img>`) SHALL include `class="img-fluid rounded shadow-sm"` and `style="max-height: 420px;"` to ensure it is responsive and fits the content column.
7. WHEN the active theme is `dark`, Concept_Diagram containers SHALL not apply any filter that distorts the diagram; the image displays as-is (the `img` element requires no dark-mode CSS override).

