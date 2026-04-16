---
description: Reviews HTML files for accessibility issues including ARIA labels, alt text, color contrast, semantic structure, and keyboard navigation. Use when checking accessibility compliance or auditing pages.
---

Review the HTML file(s) for accessibility issues. Check for:

1. **ARIA labels**: Ensure interactive elements have descriptive `aria-label` or `aria-labelledby` attributes.
2. **Alt text**: All `<img>` tags must have meaningful `alt` attributes (empty `alt=""` only for decorative images).
3. **Semantic HTML**: Use appropriate elements (`<header>`, `<nav>`, `<main>`, `<footer>`, `<section>`, `<article>`).
4. **Heading hierarchy**: Headings (`h1`–`h6`) must follow a logical order without skipping levels.
5. **Keyboard navigation**: Links and buttons must be reachable and operable via keyboard.
6. **Focus indicators**: Interactive elements should have visible focus styles.
7. **Color contrast**: Text and background combinations should meet WCAG AA (4.5:1 for normal text, 3:1 for large text).
8. **Form labels**: Every `<input>` must have an associated `<label>` or `aria-label`.
9. **Link text**: Avoid generic link text like "click here" or "read more" — links should describe their destination.
10. **Language attribute**: The `<html>` tag should declare a `lang` attribute.

For each issue found, report:
- The element and line (if known)
- The specific WCAG criterion violated
- A concrete fix with corrected code

If $ARGUMENTS is provided, focus the review on: $ARGUMENTS
