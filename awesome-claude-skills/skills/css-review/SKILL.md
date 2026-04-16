---
description: Reviews CSS stylesheets for quality issues including specificity conflicts, unused rules, responsive design gaps, browser compatibility, and performance. Use when auditing or improving CSS code.
---

Review the CSS file(s) for quality and maintainability issues. Check for:

1. **Specificity conflicts**: Overly specific selectors that are hard to override or cause unintended cascading.
2. **Duplicate rules**: Identical properties declared multiple times for the same selector.
3. **Unused selectors**: CSS rules that don't match any element in the current HTML.
4. **Responsive design**: Ensure `@media` queries cover common breakpoints and that layouts don't break on mobile, tablet, and desktop.
5. **Box model issues**: Inconsistent use of `box-sizing`; recommend `box-sizing: border-box` globally.
6. **Magic numbers**: Hard-coded pixel values that should use CSS variables or relative units (`rem`, `em`, `%`, `vw`/`vh`).
7. **Color consistency**: Colors defined inline instead of using CSS custom properties (variables).
8. **Browser compatibility**: Flag properties that require vendor prefixes or lack broad support.
9. **Performance**: Avoid expensive selectors (e.g., universal `*` selector with deep nesting, `[attr]` selectors in hot paths).
10. **Accessibility**: Ensure `outline: none` is not used without a replacement focus style.

For each issue found, provide:
- The selector and property involved
- Why it is a problem
- A recommended fix or refactor

If $ARGUMENTS is provided, focus the review on: $ARGUMENTS
