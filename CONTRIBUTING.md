# Contributing

Thanks for helping improve arabic-text-kit!

## Getting started

```bash
git clone https://github.com/6afe/arabic-text-kit.git
cd arabic-text-kit
npm test
```

There are no dependencies to install and no build step.

## Guidelines

- Keep the library dependency-free and browser-compatible.
- Add or update tests in `test/` for every behavior change.
- Update the README API table and `src/index.d.ts` when the API changes.
- Prefer small, focused pull requests with a clear description and an
  example of the Arabic text your change handles.

## Reporting bugs

Please include the exact input string (copy-paste, not a screenshot),
the output you got, and the output you expected. Arabic text bugs are
often invisible — diacritics and tatweel matter.
