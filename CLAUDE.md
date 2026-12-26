# Project rules

These rules apply to all code under this directory.

## Language

- Write everything at code level in English: variables, functions, methods, types, classes,
  constants, object fields, database tables and fields, translation keys, CSS classes, file
  and folder names, comments, and developer-facing error messages.
- The text of UI labels and messages is exempt: it is written in each supported language.

## UI text

- Every piece of text the user sees or hears must come from the language files in
  `Sudata.Movil/src/languages/`. This includes labels, buttons, titles, placeholders,
  `aria-label`, `alt`, dialogs, validation and error messages, and empty states.
- Never write UI text directly in components or logic. Add the key to every language JSON
  and read it with the `t()` function.
- Only exception: static files that cannot run `t()` (`index.html` and the PWA manifest in
  `vite.config.ts`).

## Tests

- Do not run the automated tests after every change. Run them only when the user asks for it
  or when preparing a commit.

## Mobile design (`Sudata.Movil`)

- Every screen and component in `Sudata.Movil` must be designed for phones first and be
  responsive, without exception.
- Write the base styles for a phone in portrait, from 320px wide, and adapt to larger
  screens with `min-width` media queries.
- No horizontal page scrolling: use fluid widths (`%`, `fr`, `min()`, `max-width`) instead of
  fixed ones.
- Touch targets are at least 44x44px, and nothing may depend on hover.
- Form fields use a font size of at least 16px, so iOS does not zoom in on focus.
- Respect the safe areas (`env(safe-area-inset-*)`) and use `dvh` instead of `vh`.
- Check every UI change at phone size, in portrait and landscape, before calling it done.
