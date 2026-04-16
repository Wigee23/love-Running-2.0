---
description: Validates HTML structure and syntax for common errors including unclosed tags, invalid nesting, deprecated elements, missing required attributes, and duplicate IDs. Use when checking HTML correctness.
---

Validate the HTML in the specified file(s) for structural and syntax issues. Check for:

1. **Unclosed tags**: Every opening tag must have a matching closing tag (except void elements like `<br>`, `<img>`, `<input>`).
2. **Invalid nesting**: Elements must be properly nested (e.g., block elements must not appear inside inline elements).
3. **Duplicate IDs**: Each `id` attribute value must be unique within the document.
4. **Missing required attributes**: Check for required attributes such as `alt` on `<img>`, `href` on `<a>`, `src` on `<script>`.
5. **Deprecated elements/attributes**: Flag use of deprecated HTML4 elements (e.g., `<center>`, `<font>`, `<b>` for styling) and attributes (e.g., `align`, `bgcolor`).
6. **DOCTYPE declaration**: The file should start with `<!DOCTYPE html>`.
7. **Character encoding**: A `<meta charset="UTF-8">` should be present in `<head>`.
8. **Viewport meta tag**: Responsive pages should include `<meta name="viewport" ...>`.
9. **Script placement**: `<script>` tags should generally be placed before `</body>` or use `defer`/`async`.
10. **Empty elements**: Flag meaningless empty elements that add no content or structure.

For each issue found, provide:
- The element or attribute causing the issue
- Why it is invalid or problematic
- The corrected HTML

If $ARGUMENTS is provided, limit validation to: $ARGUMENTS
