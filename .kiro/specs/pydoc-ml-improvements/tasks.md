# Implementation Plan: PyDoc.ML Notes App Improvements

## Overview

Work is organised in three phases that must be completed in order:

- **Phase A (Tasks 1–5)**: Shared files and reusable snippets. Must complete before touching any chapter HTML.
- **Phase B (Tasks 6–13)**: Update chapters 1–8 (parallel-safe after Phase A).
- **Phase C (Tasks 14–17)**: Rebuild chapters 9–12 with full content (parallel-safe after Phase A).

All local asset paths use `../assests/` (note the extra `s`) for chapter pages and `assests/` for `index.html`. The `assests/` folder is never renamed.

---

## Task Dependency Graph

```
Task 1 (style.css)      ─────┐
Task 2 (app.js)         ─────┤
Task 3 (delete pdf.js)  ─────┼──► Tasks 6–13 (update ch1–8, parallel)
Task 4 (index.html)     ─────┤──► Tasks 14–17 (rebuild ch9–12, parallel)
Task 5 (sidebar snippet)─────┘
                                    │
                                    └──► Task 18 (final verification)
```

- Tasks 1–5 have no dependencies on each other and can run in parallel.
- Tasks 6–13 each require Tasks 1–5 complete.
- Tasks 14–17 each require Tasks 1–5 complete.
- Task 18 requires all of Tasks 1–17 complete.

```json
{
  "waves": [
    { "wave": 1, "tasks": ["1", "2", "3", "4", "5"] },
    { "wave": 2, "tasks": ["6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17"] },
    { "wave": 3, "tasks": ["18"] }
  ]
}
```

---

## Tasks

- [ ] 1. Update `assests/css/style.css`
  - Delete the entire `@media print { … }` block (removes print styles)
  - Add dark-mode overrides inside `[data-theme="dark"]` for: `.navbar`, `.card`, `.table`, `.accordion-item`, `.accordion-button`, `.nav-tabs .nav-link`, `.tab-content`, `.breadcrumb-item a`, `#sidebar a`, `.offcanvas`
  - Add `.sidebar-link` and `.sidebar-link:hover` rules
  - Add `@media (max-width: 991.98px) { #sidebar { display: none; } }` and `@media (min-width: 992px) { .hamburger-btn { display: none; } }` responsive rules
  - Add global transition: `*, *::before, *::after { transition: background-color 0.3s, color 0.3s, border-color 0.3s; }`
  - Add `.concept-diagram`, `.concept-diagram img`, `.concept-diagram .diagram-caption` rules from Component 7 in the design doc
  - _Requirements: 4.4, 4.5, 4.6, 3.1, 3.4, 9.6_

- [ ] 2. Rewrite `assests/js/app.js`
  - Replace the theme-toggle handler with one that calls `applyTheme(theme)` — a function that both sets `data-theme` on `<html>` and updates the toggle icon: `bi-sun` when dark, `bi-moon-stars` when light
  - Call `applyTheme(savedTheme)` on `DOMContentLoaded` so the correct icon is shown on every page load
  - Remove all references to `pdf.js` or the PDF download button
  - Keep reading-progress scroll listener and copy-code button attachment unchanged
  - _Requirements: 4.1, 4.2, 4.3, 4.7, 1.1_

- [ ] 3. Delete `assests/js/pdf.js`
  - Remove the file entirely from the project
  - _Requirements: 1.4_

- [ ] 4. Update `index.html`
  - Fix asset path: `assets/css/style.css` → `assests/css/style.css`; `assets/js/app.js` → `assests/js/app.js`
  - Remove the `<a>` hero button that reads "Download Full Notes"
  - Add a "View All Chapters" `<a class="btn btn-outline-light btn-lg px-5">` button that links to `chapters/chapter-1.html` so the hero has exactly two CTAs: "Read the Docs" and "View All Chapters"
  - Replace the third feature card (Printer icon / "Exportable") with a "Reading Progress" card (`bi-bar-chart-line-fill` icon, title "Reading Progress", description about the scroll progress bar feature)
  - Ensure the feature cards section contains no PDF/html2pdf references
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 8.1, 1.5, 1.6_

- [ ] 5. Build full chapter list sidebar HTML snippet (reference document)
  - Create the file `.kiro/specs/pydoc-ml-improvements/sidebar-snippet.html` containing:
    - The desktop `<nav id="sidebar" class="p-3">` block with all 12 chapter entries (chapter titles, collapse IDs `ch1-collapse` through `ch12-collapse`, and section anchor links as specified in the design)
    - The off-canvas drawer `<div class="offcanvas offcanvas-start" id="mobileNav">` with the same 12 chapters but collapse IDs suffixed `-m` (e.g. `ch1-collapse-m`) and search input `id="doc-search-mobile"`
    - The navbar hamburger button snippet
  - This file is a reference snippet only — it is not loaded by the browser
  - _Requirements: 2.1, 2.2, 2.6, 3.5_

- [ ] 6. Update `chapters/chapter-1.html`
  - Fix asset path: `../assets/` → `../assests/` (CSS and JS links)
  - Remove `download-chapter-btn` button from navbar
  - Remove html2pdf CDN script tag and `pdf.js` script tag
  - Replace the narrow sidebar with the full 12-chapter sidebar from the snippet (ch1 collapse starts open, ch1 button has `text-success`)
  - Add the off-canvas drawer and hamburger button
  - Add `<script src="../assests/js/search.js">` before closing `</body>` if missing
  - Add Concept_Diagram after section 1.1 — Python logo from `https://upload.wikimedia.org/wikipedia/commons/c/c3/Python-logo-notext.svg` inside `.concept-diagram` div with caption "Source: Wikimedia Commons"
  - _Requirements: 1.1, 1.2, 1.3, 2.1–2.7, 3.1–3.6, 8.2, 8.3, 9.1–9.3, 9.6_
  - Remove `download-chapter-btn` button from navbar
  - Remove `<script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js">` script tag
  - Remove `<script src="../assets/js/pdf.js">` (or `../assests/js/pdf.js`) script tag
  - Replace the narrow sidebar with the full 12-chapter sidebar from the snippet (ch1 collapse starts open, ch1 button has `text-success`)
  - Add the off-canvas drawer and hamburger button
  - Add `<script src="../assests/js/search.js">` before closing `</body>` if missing
  - _Requirements: 1.1, 1.2, 1.3, 2.1–2.7, 3.1–3.6, 8.2, 8.3_

- [ ] 7. Update `chapters/chapter-2.html`
  - Same changes as Task 6 (fix paths, remove PDF artefacts, replace sidebar, add off-canvas)
  - Ch2 collapse starts open; ch2 button has `text-success`
  - Add Concept_Diagram: Bootstrap inline step-cards showing 3-step Windows install flow (Download → Run Installer → Check "Add to PATH") inside `.concept-diagram` div
  - _Requirements: 1.1, 1.2, 1.3, 2.1–2.7, 3.1–3.6, 8.2, 8.3, 9.1, 9.5_

- [ ] 8. Update `chapters/chapter-3.html`
  - Same changes as Task 6
  - Ch3 collapse starts open; ch3 button has `text-success`
  - Add Concept_Diagram: Bootstrap dark terminal mockup card showing `python --version`, `pip --version`, `pip list` inside `.concept-diagram` div
  - _Requirements: 1.1, 1.2, 1.3, 2.1–2.7, 3.1–3.6, 8.2, 8.3, 9.1, 9.5_

- [ ] 9. Update `chapters/chapter-4.html`
  - Same changes as Task 6
  - Ch4 collapse starts open; ch4 button has `text-success`
  - Add Concept_Diagram: Bootstrap inline isolation diagram — "Global Python" card (border-danger) vs "venv/Project A" card (border-success) — inside `.concept-diagram` div
  - _Requirements: 1.1, 1.2, 1.3, 2.1–2.7, 3.1–3.6, 8.2, 8.3, 9.1, 9.5_

- [ ] 10. Update `chapters/chapter-5.html`
  - Same changes as Task 6
  - Ch5 collapse starts open; ch5 button has `text-success`
  - Add Concept_Diagram: Bootstrap inline I/O flow diagram (User Input → `input()` → Python Program → `print()` → Screen Output) inside `.concept-diagram` div
  - _Requirements: 1.1, 1.2, 1.3, 2.1–2.7, 3.1–3.6, 8.2, 8.3, 9.1, 9.5_

- [ ] 11. Update `chapters/chapter-6.html`
  - Same changes as Task 6
  - Ch6 collapse starts open; ch6 button has `text-success`
  - Add Concept_Diagram: Bootstrap two-column mutable vs immutable `id()` proof diagram inside `.concept-diagram` div
  - _Requirements: 1.1, 1.2, 1.3, 2.1–2.7, 3.1–3.6, 8.2, 8.3, 9.1, 9.5_

- [ ] 12. Update `chapters/chapter-7.html`
  - Same changes as Task 6
  - Ch7 collapse starts open; ch7 button has `text-success`
  - Add Concept_Diagram: Bootstrap card grid showing 5 operator categories (Arithmetic, Comparison, Logical, Identity, Membership) inside `.concept-diagram` div
  - _Requirements: 1.1, 1.2, 1.3, 2.1–2.7, 3.1–3.6, 8.2, 8.3, 9.1, 9.5_

- [ ] 13. Update `chapters/chapter-8.html`
  - Same changes as Task 6; also remove `<link rel="stylesheet" href="../assets/css/print.css" media="print">`
  - Ch8 collapse starts open; ch8 button has `text-success`
  - Add Concept_Diagram: Bootstrap two-column before/after walrus operator comparison (border-danger "Without :=" vs border-success "With :=") inside `.concept-diagram` div
  - _Requirements: 1.1, 1.2, 1.3, 2.1–2.7, 3.1–3.6, 8.2, 8.3, 9.1, 9.5_

- [ ] 14. Rebuild `chapters/chapter-9.html` — Conditional Statements
  - Use the canonical chapter template (reading-progress bar, navbar without PDF button, off-canvas drawer, full 12-chapter sidebar with ch9 open, breadcrumb, footer, correct asset paths, Prism.js scripts, search.js)
  - Add Learning Objectives doc-box listing ≥ 3 objectives
  - Section 9.1 `#if-logic` — `if / elif / else` syntax with nested conditionals example; expected-output block
  - Section 9.2 `#indentation` — indentation rules, `IndentationError` code example with expected-output block
  - Section 9.3 `#truthiness` — `table table-bordered` with falsy/truthy values for int, str, list, dict, None; Python code example
  - Section 9.4 `#ternary` — ternary expression syntax, one-liner examples; expected-output block
  - Add Concept_Diagram after section 9.1: `https://upload.wikimedia.org/wikipedia/commons/c/c5/If_Else_Flowchart.png` inside `.concept-diagram` div with caption "Source: Wikimedia Commons (CC BY-SA)"
  - 1× `doc-box tip`, 1× `doc-box warning`, 1× Interview Tip doc-box
  - Chapter 9 Assessment accordion with ≥ 1 accordion item
  - Prev (chapter-8) / Next (chapter-10) navigation buttons
  - _Requirements: 1.1–1.3, 2.1–2.7, 3.1–3.6, 4.1–4.7, 5.1–5.8, 6.1–6.8, 8.2, 8.3, 9.1–9.4, 9.6_

- [ ] 15. Rebuild `chapters/chapter-10.html` — Match-Case (Pattern Matching)
  - Use the canonical chapter template (reading-progress, navbar, off-canvas, full sidebar with ch10 open, breadcrumb, footer, correct paths, Prism.js, search.js)
  - Add Learning Objectives doc-box (≥ 3 objectives)
  - Section 10.1 `#syntax` — `match` statement syntax, `case _` wildcard, OR pattern; expected-output block
  - Section 10.2 `#guards` — guard expressions, code example; expected-output block
  - Section 10.3 `#structural` — structural pattern matching: dict, sequence, class pattern examples
  - Section 10.4 `#http-router` — real-world HTTP status router, `table table-bordered` comparing match-case vs if-elif chains
  - Add Concept_Diagram: Bootstrap two-column comparison card (match-case vs if-elif chain) inside `.concept-diagram` div
  - 1× `doc-box tip`, 1× `doc-box warning`, 1× Interview Tip doc-box
  - Chapter 10 Assessment accordion with ≥ 1 accordion item; Prev / Next buttons
  - _Requirements: 1.1–1.3, 2.1–2.7, 3.1–3.6, 4.1–4.7, 5.1–5.8, 6.1–6.8, 8.2, 8.3, 9.1, 9.5_

- [ ] 16. Rebuild `chapters/chapter-11.html` — While Loop
  - Use the canonical chapter template (same structural requirements as Task 14)
  - Add Learning Objectives doc-box (≥ 3 objectives)
  - Section 11.1 `#syntax` — `while` loop syntax, counter countdown example; expected-output block
  - Section 11.2 `#break-continue` — `break`, `continue`, `pass` with individual code examples and expected-output blocks
  - Section 11.3 `#infinite-loop` — infinite loop prevention; `table table-bordered` showing common mistakes vs fixes; `doc-box warning` about frozen kernel
  - Section 11.4 `#do-while` — do-while simulation with `while True: … break`; comparison table between Python and other languages
  - Add Concept_Diagram after section 11.1: `https://upload.wikimedia.org/wikipedia/commons/4/43/While-loop-diagram.svg` inside `.concept-diagram` div with caption "Source: Wikimedia Commons (CC BY-SA)"
  - 1× `doc-box tip`, 1× `doc-box warning`, 1× Interview Tip doc-box
  - Chapter 11 Assessment accordion with ≥ 1 accordion item; Prev (chapter-10) / Next (chapter-12) buttons
  - _Requirements: 1.1–1.3, 2.1–2.7, 3.1–3.6, 4.1–4.7, 5.1–5.8, 6.1–6.8, 8.2, 8.3, 9.1–9.4, 9.6_

- [ ] 17. Rebuild `chapters/chapter-12.html` — For Loop
  - Use the canonical chapter template (same structural requirements as Task 14)
  - Add Learning Objectives doc-box (≥ 3 objectives)
  - Section 12.1 `#range` — `range(start, stop, step)` variants with examples; expected-output block
  - Section 12.2 `#enumerate-zip` — `enumerate`, `zip`, combined usage; expected-output block; `table table-bordered` summarising each function
  - Section 12.3 `#comprehensions` — list comprehensions, conditional comprehensions, dict comprehensions; expected-output blocks
  - Section 12.4 `#nested-loops` — nested loop with matrix example; `doc-box warning` about O(n²) complexity
  - Add Concept_Diagram after section 12.1: `https://upload.wikimedia.org/wikipedia/commons/0/06/For-loop-diagram.svg` inside `.concept-diagram` div with caption "Source: Wikimedia Commons (CC BY-SA)"
  - 1× `doc-box tip`, 1× `doc-box warning`, 1× Interview Tip doc-box
  - Chapter 12 Assessment accordion with ≥ 1 accordion item
  - Prev (chapter-11) / Next button linking to `../index.html` with label "Course Complete!"
  - _Requirements: 1.1–1.3, 2.1–2.7, 3.1–3.6, 4.1–4.7, 5.1–5.8, 6.1–6.8, 8.2, 8.3, 9.1–9.4, 9.6_

- [ ] 18. Final checkpoint — verify all files
  - Open each of the 13 HTML files and `index.html` in a browser (or inspect source) and confirm:
    - No 404 errors in the Network tab for CSS or JS files
    - Theme toggle icon is correct on load and after click in both directions
    - Theme persists after page reload
    - Sidebar shows all 12 chapters; active chapter is green and open
    - Off-canvas opens on narrow viewport; hamburger invisible on wide viewport
    - No PDF button in any navbar
    - Reading progress bar fills on scroll
    - Each chapter has at least one `.concept-diagram` element
    - External Wikimedia images in chapters 1, 9, 11, 12 load correctly (check Network tab)
    - Copy buttons present on all code blocks
  - Ensure all tests pass; ask the user if questions arise.

---

## Notes

- Tasks 1–5 are independent of each other and can run in parallel.
- Tasks 6–13 (update chapters 1–8) are independent of each other and can run in parallel after Tasks 1–5 are complete.
- Tasks 14–17 (rebuild chapters 9–12) are independent of each other and can run in parallel after Tasks 1–5 are complete.
- The `sidebar-snippet.html` produced in Task 5 is the single source of truth for the sidebar markup — copy it into each chapter file rather than retyping.
- Never rename the `assests/` folder; only fix path strings in HTML files.
- The `no-print` CSS class can remain in HTML; it has no effect once the `@media print` block is removed.
- Wikimedia Commons images are used under their respective Creative Commons licenses; the `.diagram-caption` element must credit the source.
- For chapters without a suitable external image (2, 3, 4, 5, 6, 7, 8, 10), build the diagram inline using Bootstrap cards/grid so there are no broken image requests.
