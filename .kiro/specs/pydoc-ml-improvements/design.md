# Design Document: PyDoc.ML Notes App Improvements

## Overview

PyDoc.ML is a static 12-chapter Python learning site using Bootstrap 5, Prism.js, and Bootstrap Icons with no build tools. This improvement pass covers six concerns: (1) removing PDF functionality and its dead scripts, (2) replacing per-chapter narrow sidebars with a single full-chapter-list sidebar pattern, (3) adding a Bootstrap off-canvas drawer for mobile navigation, (4) fixing the dark-mode toggle icon logic and Bootstrap component theming, (5) bringing chapters 10–12 up to structural parity with chapters 1–8, and (6) expanding thin content in chapters 9–12 to match the depth of earlier chapters.

All file paths that reference stylesheets and scripts must use the intentionally misspelled folder name `assests/` that already exists on disk; no folder rename will be performed.

---

## Architecture

The site has no build step and no framework. Every page is a self-contained HTML file that loads shared CSS and JS from `assests/`. Changes therefore touch individual files directly rather than templates or components. The shared files (`style.css`, `app.js`, `search.js`) are changed once and the effect propagates to all pages that load them.

```mermaid
graph TD
    A[index.html] --> S[assests/css/style.css]
    A --> J[assests/js/app.js]

    B[chapters/chapter-N.html] --> S
    B --> J
    B --> SR[assests/js/search.js]

    S --> CSS_VARS[CSS custom properties: light & dark theme]
    J --> THEME[Theme toggle + icon swap]
    J --> PROG[Reading progress bar]
    J --> COPY[Copy-code buttons]
    SR --> FILTER[Sidebar section link filter]
```

---

## Components and Interfaces

### Component 1: Shared Stylesheet (`assests/css/style.css`)

**Purpose**: Provide all CSS custom properties, layout rules, and component overrides for both light and dark themes.

**Key rules to add or fix**:

```css
/* Dark-mode overrides — added to [data-theme="dark"] block */
[data-theme="dark"] .navbar           { background-color: #111111 !important; }
[data-theme="dark"] .card             { background-color: var(--bg-card); border-color: var(--border-color); }
[data-theme="dark"] .table           { color: var(--text-main); border-color: var(--border-color); }
[data-theme="dark"] .accordion-item  { background-color: var(--bg-card); border-color: var(--border-color); }
[data-theme="dark"] .accordion-button{ background-color: var(--bg-card); color: var(--text-main); }
[data-theme="dark"] .nav-tabs .nav-link      { color: var(--text-muted); border-color: var(--border-color); }
[data-theme="dark"] .tab-content      { background-color: var(--bg-card); border-color: var(--border-color); }
[data-theme="dark"] .breadcrumb-item a      { color: var(--primary-color); }
[data-theme="dark"] #sidebar a        { color: var(--text-main); }

/* Off-canvas dark support */
[data-theme="dark"] .offcanvas        { background-color: var(--bg-sidebar); color: var(--text-main); }

/* Sidebar responsive hide/show */
@media (max-width: 991.98px) {
    #sidebar { display: none; }
}
@media (min-width: 992px) {
    .navbar .hamburger-btn { display: none; }
}

/* Smooth transitions */
*, *::before, *::after { transition: background-color 0.3s, color 0.3s, border-color 0.3s; }
```

**Rules removed**:
- The entire `@media print { … }` block is deleted.

**Responsibilities**:
- Define `:root` light-theme variables and `[data-theme="dark"]` overrides.
- Provide `.wrapper`, `#sidebar`, `#content` layout.
- Provide `.doc-box`, `#reading-progress`, copy-code button styles.
- Provide responsive sidebar hide/show at 992 px breakpoint.

---

### Component 2: `assests/js/app.js`

**Purpose**: Drive the theme toggle with correct icon logic, initialize the reading progress bar, and attach copy-code buttons to all `<pre>` blocks.

**Updated logic**:

```javascript
document.addEventListener('DOMContentLoaded', () => {

    // ── Theme ──────────────────────────────────────────────────────────────
    const html        = document.documentElement;
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme  = localStorage.getItem('theme') || 'light';

    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        // Sun shown in dark mode (clicking will switch to light)
        // Moon shown in light mode (clicking will switch to dark)
        const icon = themeToggle.querySelector('i');
        if (icon) {
            icon.className = theme === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
        }
    }

    applyTheme(savedTheme);   // restore on load

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = html.getAttribute('data-theme');
            const next    = current === 'dark' ? 'light' : 'dark';
            localStorage.setItem('theme', next);
            applyTheme(next);
        });
    }

    // ── Reading Progress ───────────────────────────────────────────────────
    const bar = document.getElementById('reading-progress');
    if (bar) {
        window.addEventListener('scroll', () => {
            const scrolled = document.documentElement.scrollTop;
            const height   = document.documentElement.scrollHeight
                           - document.documentElement.clientHeight;
            bar.style.width = (scrolled / height * 100) + '%';
        });
    }

    // ── Copy Code ──────────────────────────────────────────────────────────
    document.querySelectorAll('pre').forEach(block => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-sm btn-outline-success copy-btn position-absolute top-0 end-0 m-2';
        btn.innerHTML = '<i class="bi bi-clipboard"></i> Copy';
        block.style.position = 'relative';
        block.appendChild(btn);
        btn.addEventListener('click', () => {
            const code = block.querySelector('code')?.innerText ?? '';
            navigator.clipboard.writeText(code).then(() => {
                btn.innerHTML = '<i class="bi bi-check2"></i> Copied!';
                setTimeout(() => { btn.innerHTML = '<i class="bi bi-clipboard"></i> Copy'; }, 2000);
            });
        });
    });
});
```

**No pdf.js references remain in this file.**

**Responsibilities**:
- Persist and restore theme from `localStorage`.
- Swap toggle icon on every load and every click.
- Drive the `#reading-progress` bar on scroll.
- Attach copy buttons to code blocks.

---

### Component 3: `assests/js/search.js`

No structural changes required. The existing logic filters `.search-items li a` elements and collapses their parent if no match. The full-chapter-list sidebar uses `class="search-items"` on every chapter's `<ul>`, so search will work automatically.

The keyboard shortcut `Ctrl+K` / `Cmd+K` is preserved.

---

### Component 4: Full Chapter List Sidebar Snippet

This snippet is used verbatim (or near-verbatim) inside `<nav id="sidebar">` on every Chapter_Page, and duplicated inside the Off-Canvas Drawer. The only variation per page is which chapter's `<div class="collapse show">` starts open and which chapter button receives `text-success`.

```html
<!-- Sidebar header -->
<p class="text-uppercase fw-bold small text-muted px-1 mb-2">PyDoc.ML</p>

<!-- Search input -->
<div class="mb-3">
    <input type="text" class="form-control form-control-sm bg-dark text-light border-secondary"
           placeholder="Search sections…" id="doc-search">
</div>

<!-- Chapter list -->
<ul class="list-unstyled ps-0" id="sidebar-nav">

    <li class="mb-1">
        <button class="btn btn-toggle w-100 text-start rounded collapsed fw-bold text-muted"
                data-bs-toggle="collapse" data-bs-target="#ch1-collapse">
            Chapter 1: Introduction
        </button>
        <div class="collapse" id="ch1-collapse">
            <ul class="list-unstyled fw-normal small ms-3 search-items">
                <li><a href="chapter-1.html#history"   class="sidebar-link">History</a></li>
                <li><a href="chapter-1.html#features"  class="sidebar-link">Features</a></li>
                <li><a href="chapter-1.html#ai-ml"     class="sidebar-link">Python in AI/ML</a></li>
            </ul>
        </div>
    </li>

    <!-- …chapters 2–11 follow the same pattern… -->

    <li class="mb-1">
        <button class="btn btn-toggle w-100 text-start rounded collapsed fw-bold text-muted"
                data-bs-toggle="collapse" data-bs-target="#ch12-collapse">
            Chapter 12: For Loop
        </button>
        <div class="collapse" id="ch12-collapse">
            <ul class="list-unstyled fw-normal small ms-3 search-items">
                <li><a href="chapter-12.html#range"          class="sidebar-link">range()</a></li>
                <li><a href="chapter-12.html#enumerate-zip"  class="sidebar-link">enumerate &amp; zip</a></li>
                <li><a href="chapter-12.html#comprehensions" class="sidebar-link">List Comprehensions</a></li>
                <li><a href="chapter-12.html#nested-loops"   class="sidebar-link">Nested Loops</a></li>
            </ul>
        </div>
    </li>

</ul>
```

**Active-chapter rule**: On chapter N's page, the chapter-N button gets `text-success` instead of `text-muted`, and its collapse div has `show` instead of collapsed.

**CSS for sidebar links**:
```css
.sidebar-link {
    display: block;
    padding: 0.2rem 0.4rem;
    color: var(--text-main);
    text-decoration: none;
    border-radius: 4px;
}
.sidebar-link:hover { background: var(--primary-color); color: #fff; }
```

---

### Component 5: Off-Canvas Drawer (mobile nav)

Added once per Chapter_Page, before `<div class="wrapper">`. The hamburger button lives in the Navbar.

```html
<!-- Navbar hamburger (visible only on < 992 px via Bootstrap d-lg-none) -->
<button class="btn btn-sm btn-outline-light d-lg-none"
        type="button"
        data-bs-toggle="offcanvas"
        data-bs-target="#mobileNav"
        aria-controls="mobileNav">
    <i class="bi bi-list"></i>
</button>

<!-- Off-Canvas Drawer -->
<div class="offcanvas offcanvas-start" tabindex="-1"
     id="mobileNav" aria-labelledby="mobileNavLabel">
    <div class="offcanvas-header">
        <h5 class="offcanvas-title" id="mobileNavLabel">PyDoc.ML</h5>
        <button type="button" class="btn-close btn-close-white"
                data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body p-3">
        <!-- Identical full chapter list goes here -->
        <!-- Use a unique id suffix, e.g. id="doc-search-mobile" -->
        <!-- and id="ch1-collapse-m" etc. to avoid duplicate IDs -->
    </div>
</div>
```

IDs in the off-canvas must be suffixed with `-m` (e.g. `ch1-collapse-m`) to avoid duplicate-ID conflicts with the desktop sidebar on the same page.

---

### Component 6: Chapter Page Template

The canonical structure every Chapter_Page must match:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chapter N: Topic | PyDoc.ML</title>
    <!-- Bootstrap CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css">
    <!-- Prism theme -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css" rel="stylesheet">
    <!-- Site CSS — note: assests (intentional typo) -->
    <link rel="stylesheet" href="../assests/css/style.css">
</head>
<body>

    <div id="reading-progress"></div>

    <nav class="navbar navbar-dark bg-dark sticky-top">
        <div class="container-fluid px-4">
            <a class="navbar-brand text-success fw-bold" href="../index.html">PyDoc.ML</a>
            <div class="d-flex align-items-center gap-2">
                <!-- Hamburger: visible only on mobile -->
                <button class="btn btn-sm btn-outline-light d-lg-none"
                        data-bs-toggle="offcanvas" data-bs-target="#mobileNav">
                    <i class="bi bi-list"></i>
                </button>
                <!-- Theme toggle -->
                <button class="btn btn-sm btn-link text-light" id="theme-toggle">
                    <i class="bi bi-moon-stars"></i>
                </button>
            </div>
        </div>
    </nav>

    <!-- Off-Canvas Drawer (mobile) -->
    <div class="offcanvas offcanvas-start" tabindex="-1" id="mobileNav" …>
        …full chapter list…
    </div>

    <div class="wrapper">

        <!-- Desktop Sidebar -->
        <nav id="sidebar" class="p-3">
            …full chapter list…
        </nav>

        <!-- Main Content -->
        <main id="content">
            <div class="container-fluid" style="max-width:900px;" id="chapter-content">

                <!-- Breadcrumb -->
                <nav aria-label="breadcrumb" class="mt-3">…</nav>

                <!-- Title -->
                <h1 class="display-4 fw-bold mt-4 mb-3">N. Chapter Title</h1>
                <p class="lead text-muted">Subtitle.</p>
                <hr>

                <!-- Learning Objectives -->
                <div class="doc-box tip mb-5">
                    <h5><i class="bi bi-target"></i> Learning Objectives</h5>
                    <ul>…</ul>
                </div>

                <!-- Sections (h2 + prose + code + output blocks) -->

                <!-- Interview Tip doc-box -->

                <!-- Chapter Assessment accordion -->
                <hr class="my-5">
                <h3>Chapter N Assessment</h3>
                <div class="accordion mt-4" id="quizAccordion">…</div>

                <!-- Prev / Next -->
                <div class="d-flex justify-content-between mt-5 pt-3 border-top">…</div>

                <!-- Footer -->
                <footer class="text-center text-muted mt-5 mb-3 small">
                    Generated by PyDoc.ML • Documenting the AI Future
                </footer>

            </div>
        </main>
    </div>

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-python.min.js"></script>
    <script src="../assests/js/app.js"></script>
    <script src="../assests/js/search.js"></script>
</body>
</html>
```

**No** `html2pdf.bundle.min.js` script tag, **no** `../assests/js/pdf.js` script tag, **no** PDF button in the Navbar.

---

## Data Models

### Chapter Metadata (used to build the full sidebar list)

Each chapter has a canonical set of section anchors used in the sidebar. This is static — maintained as literal HTML. The full list:

| Chapter | Title | Section Anchors |
|---------|-------|-----------------|
| 1 | Introduction | `#history`, `#features`, `#ai-ml` |
| 2 | Installation | `#windows`, `#mac-linux`, `#ide`, `#verify` |
| 3 | Python Interpreter | (existing anchors from ch3) |
| 4 | Data Types | (existing anchors from ch4) |
| 5 | Strings | (existing anchors from ch5) |
| 6 | Numbers | (existing anchors from ch6) |
| 7 | Operators | (existing anchors from ch7) |
| 8 | Walrus Operator | `#what-is-it`, `#examples`, `#while-loops` |
| 9 | Conditionals | `#if-logic`, `#indentation`, `#truthiness`, `#ternary` |
| 10 | Match-Case | `#syntax`, `#guards`, `#structural`, `#http-router` |
| 11 | While Loop | `#syntax`, `#break-continue`, `#infinite-loop`, `#do-while` |
| 12 | For Loop | `#range`, `#enumerate-zip`, `#comprehensions`, `#nested-loops` |

---

## Chapter Content Specifications (9–12)

### Chapter 9 — Conditional Statements

| Section | ID | Content |
|---------|----|---------|
| 9.1 | `#if-logic` | `if / elif / else` syntax, nested conditionals example |
| 9.2 | `#indentation` | Indentation rules, `IndentationError` example |
| 9.3 | `#truthiness` | Falsy/truthy table (int, str, list, dict, None) |
| 9.4 | `#ternary` | Ternary expression `x if condition else y`, one-liners |

Required additions: Learning Objectives doc-box, 1× `tip` doc-box, 1× `warning` doc-box, 1× Interview Tip doc-box, Chapter Assessment accordion, breadcrumb, prev/next buttons, footer, `#reading-progress`, off-canvas drawer, full sidebar.

### Chapter 10 — Match-Case (Pattern Matching)

| Section | ID | Content |
|---------|----|---------|
| 10.1 | `#syntax` | Basic `match` syntax, `case _` wildcard |
| 10.2 | `#guards` | Guard expressions (`case x if condition`) |
| 10.3 | `#structural` | Structural pattern matching (dict, sequence, class patterns) |
| 10.4 | `#http-router` | Real-world HTTP status router using match-case |

Required additions: same checklist as Ch 9 above.

### Chapter 11 — While Loop

| Section | ID | Content |
|---------|----|---------|
| 11.1 | `#syntax` | `while` syntax, counter example |
| 11.2 | `#break-continue` | `break`, `continue`, `pass` with examples |
| 11.3 | `#infinite-loop` | Infinite loop prevention, common mistakes |
| 11.4 | `#do-while` | Do-while simulation using `while True: … break` |

Required additions: same checklist as Ch 9 above.

### Chapter 12 — For Loop

| Section | ID | Content |
|---------|----|---------|
| 12.1 | `#range` | `range(start, stop, step)` variants |
| 12.2 | `#enumerate-zip` | `enumerate`, `zip`, combined usage |
| 12.3 | `#comprehensions` | List comprehensions, conditional comprehensions |
| 12.4 | `#nested-loops` | Nested loops, performance note, matrix example |

Required additions: same checklist as Ch 9 above.

---

## Error Handling

### Path Typo (`assets/` vs `assests/`)

Several existing chapter files (chapters 2, 8, 9, and several others) reference `../assets/css/style.css` and `../assets/js/app.js` — the correctly-spelled path that does not exist. The fix is a find-and-replace in each affected file: `../assets/` → `../assests/`. The folder itself is **not** renamed.

Same applies to `index.html` which references `assets/css/style.css` (one wrong, must be `assests/css/style.css`).

### Duplicate IDs (off-canvas vs sidebar)

Bootstrap collapse requires unique IDs. Since the off-canvas and sidebar appear on the same page, all off-canvas collapse targets are suffixed with `-m` (e.g. `ch1-collapse` in sidebar, `ch1-collapse-m` in off-canvas). Search input in the off-canvas uses `id="doc-search-mobile"` to avoid conflicting with `id="doc-search"` in the sidebar.

---

## Testing Strategy

### Unit Testing Approach

Because this is a static HTML/CSS/JS project with no automated test runner, "testing" means manual browser verification and visual inspection. Automated testing is out of scope.

Verification checklist per Chapter_Page after edits:
1. Page loads without 404s in browser DevTools Network tab (check CSS, JS).
2. Theme toggle switches classes and icon correctly in both directions.
3. Theme survives page reload (localStorage persistence).
4. Reading progress bar fills as page is scrolled.
5. All sidebar collapse buttons expand/collapse correctly.
6. Active chapter is highlighted green.
7. Search input filters visible section links.
8. Off-canvas opens on mobile breakpoint; closes on backdrop tap.
9. No PDF button visible in navbar.
10. Copy buttons appear on all code blocks and copy text to clipboard.

### Property-Based Testing Approach

Not applicable — no pure functional code units suitable for property-based testing exist in this project. The logic is DOM manipulation and local storage reads/writes, best verified with visual regression or end-to-end tests.

---

## Dependencies

| Dependency | Version | CDN URL | Purpose |
|------------|---------|---------|---------|
| Bootstrap CSS | 5.3.0 | `cdn.jsdelivr.net/npm/bootstrap@5.3.0/...` | Layout, components, off-canvas |
| Bootstrap JS Bundle | 5.3.0 | same CDN | Collapse, off-canvas JS |
| Bootstrap Icons | 1.11.1 | `cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/...` | Icon font |
| Prism.js (base) | 1.29.0 | `cdnjs.cloudflare.com/...` | Syntax highlight engine |
| Prism Python component | 1.29.0 | same CDN | Python token grammar |
| `assests/css/style.css` | local | `../assests/css/style.css` | Site-wide styles |
| `assests/js/app.js` | local | `../assests/js/app.js` | Theme toggle, progress, copy |
| `assests/js/search.js` | local | `../assests/js/search.js` | Sidebar search filter |

**Removed dependencies** (must be absent from every HTML file after the work):
- `html2pdf.bundle.min.js` (html2pdf CDN)
- `../assests/js/pdf.js` (local pdf helper script)
- `../assests/css/print.css` (print stylesheet)

---

## Component 7: Concept Diagrams

**Purpose**: Add one illustrative visual per chapter to reinforce abstract concepts with imagery. Images are embedded via direct CDN URLs (no download required). Chapters where no suitable external image exists use a Bootstrap-built inline HTML diagram.

### CSS to add to `style.css`

```css
/* Concept Diagrams */
.concept-diagram {
    margin: 2rem 0;
    text-align: center;
}
.concept-diagram img {
    max-height: 420px;
    width: auto;
    border-radius: 0.5rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}
.concept-diagram .diagram-caption {
    font-size: 0.8rem;
    color: var(--text-muted);
    margin-top: 0.5rem;
}
```

### HTML pattern

```html
<div class="concept-diagram">
    <img src="https://upload.wikimedia.org/wikipedia/commons/..." 
         alt="Descriptive alt text for the diagram"
         class="img-fluid rounded shadow-sm"
         style="max-height: 420px;">
    <p class="diagram-caption">Source: Wikimedia Commons (CC BY-SA)</p>
</div>
```

### Diagram assignment per chapter

| Chapter | Topic | Image Source | Type |
|---------|-------|-------------|------|
| 1 | Introduction | `https://upload.wikimedia.org/wikipedia/commons/c/c3/Python-logo-notext.svg` | External (Wikimedia) |
| 2 | Installation | Bootstrap step cards (inline HTML) | Inline HTML diagram |
| 3 | Checking Install | Bootstrap terminal mockup (inline HTML) | Inline HTML diagram |
| 4 | Virtual Environments | Bootstrap isolation diagram (inline HTML, side-by-side cards) | Inline HTML diagram |
| 5 | Input & Output | Bootstrap I/O flow diagram (inline HTML) | Inline HTML diagram |
| 6 | Data Types & Memory | Bootstrap side-by-side `id()` proof diagram (inline HTML) | Inline HTML diagram |
| 7 | Operators | Bootstrap operator categories card grid | Inline HTML diagram |
| 8 | Walrus Operator | Bootstrap before/after comparison card | Inline HTML diagram |
| 9 | Conditionals | `https://upload.wikimedia.org/wikipedia/commons/c/c5/If_Else_Flowchart.png` | External (Wikimedia) |
| 10 | Match-Case | Bootstrap match-case vs if-elif comparison card | Inline HTML diagram |
| 11 | While Loop | `https://upload.wikimedia.org/wikipedia/commons/4/43/While-loop-diagram.svg` | External (Wikimedia) |
| 12 | For Loop | `https://upload.wikimedia.org/wikipedia/commons/0/06/For-loop-diagram.svg` | External (Wikimedia) |

### Inline HTML diagram pattern (for chapters without external images)

```html
<!-- Example: Virtual Environment Isolation Diagram (Chapter 4) -->
<div class="concept-diagram">
    <div class="row g-3 justify-content-center">
        <div class="col-auto">
            <div class="card border-danger text-center p-3" style="min-width:140px;">
                <i class="bi bi-globe text-danger display-6 mb-2"></i>
                <strong class="small">Global Python</strong>
                <p class="small text-muted mb-0">numpy==1.21<br>pandas==1.3</p>
            </div>
        </div>
        <div class="col-auto d-flex align-items-center">
            <i class="bi bi-arrow-left-right display-5 text-muted"></i>
        </div>
        <div class="col-auto">
            <div class="card border-success text-center p-3" style="min-width:140px;">
                <i class="bi bi-box-seam text-success display-6 mb-2"></i>
                <strong class="small">venv (Project A)</strong>
                <p class="small text-muted mb-0">numpy==1.26<br>torch==2.0</p>
            </div>
        </div>
    </div>
    <p class="diagram-caption mt-3">Virtual environments isolate project dependencies from the global Python install.</p>
</div>
```

---

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do.*

### Property 1: Theme toggle icon consistency

For any page load or theme toggle event, if the active theme is `dark` the toggle icon has class `bi-sun`, and if the active theme is `light` the toggle icon has class `bi-moon-stars`. The icon class and the `data-theme` attribute on `<html>` are always in agreement.

**Validates: Requirements 4.1, 4.2, 4.3, 4.7**

### Property 2: Asset path correctness

For every HTML file in the project, every `<link>` and `<script>` tag that references a local stylesheet or script uses the path `assests/` (index.html) or `../assests/` (chapter pages). No file references `assets/` (without the extra `s`).

**Validates: Requirements 8.1, 8.2, 8.3**

### Property 3: PDF artefact removal

For every HTML file in the project, no element with `id="download-chapter-btn"` exists, no `<script>` tag loads `html2pdf.bundle.min.js`, and no `<script>` tag loads `pdf.js`.

**Validates: Requirements 1.1, 1.2, 1.3**

### Property 4: Full chapter list completeness

For every Chapter_Page's `#sidebar` element, there exist exactly 12 chapter toggle buttons (one per chapter), and each button has an associated `<div class="collapse">` containing at least one section anchor link.

**Validates: Requirements 2.1, 2.2**

### Property 5: Active chapter state

For Chapter_Page N, the sidebar button for chapter N has class `text-success` and its collapse div contains the `show` class. All other chapter collapse divs do not have `show`.

**Validates: Requirements 2.3, 2.4**

### Property 6: Chapters 10–12 structural parity

For each of chapters 10, 11, and 12: the page contains `<div id="reading-progress">`, a `<nav class="navbar">` with `#theme-toggle`, `<nav id="sidebar">` with the full chapter list, a breadcrumb `<nav aria-label="breadcrumb">`, the Bootstrap Icons CDN link, the Prism.js CDN scripts, and references `../assests/css/style.css`.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7**

### Property 7: Chapters 9–12 content completeness

For each of chapters 9, 10, 11, and 12: the page contains a `.doc-box.tip` Learning Objectives element, at least 4 `<h2>` section headings, at least 3 `<pre><code class="language-python">` blocks, at least 1 `.doc-box.tip`, at least 1 `.doc-box.warning`, at least 1 Interview Tip doc-box, a Chapter Assessment accordion, and at least 1 `<table class="table table-bordered">`.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.8**

### Property 8: Concept diagram presence

For every Chapter_Page (chapters 1–12), the page contains at least one element that is either: (a) a `.concept-diagram` div containing an `<img>` with a non-empty `src` and `alt` attribute, or (b) a `.concept-diagram` div containing a Bootstrap-built inline HTML diagram. No diagram element has an empty `alt` attribute.

**Validates: Requirements 9.1, 9.2, 9.3, 9.6**
