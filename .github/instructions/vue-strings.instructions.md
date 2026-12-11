---
applyTo: "src/**/*.vue"
---

# Vue component rules

- User-facing text must not be hardcoded in `.vue` components. Every user-facing string (labels, messages, placeholders) must be imported from `src/messages.js`.
- In code review, flag every hardcoded user-facing string added or changed in a `.vue` file and suggest moving it to `src/messages.js`.
