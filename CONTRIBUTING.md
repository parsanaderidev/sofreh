# Contributing to Sofreh (سفره)

Thank you for your interest in contributing to **Sofreh**! We welcome contributions that keep the application simple, fast, Persian-first (RTL), and genuinely helpful for Iranian households.

## Development Setup

```bash
bun install
bun dev
```

Run tests and checks before submitting a pull request:

```bash
bun test
bun run lint
bun run build
```

## Guidelines

- **Keep it simple:** Avoid introducing unnecessary backend services, authentication, or heavy dependencies.
- **Persian UX first:** Ensure natural Persian copy (with proper نیم‌فاصله / ZWNJ), Persian numerals (`۰-۹`), and full RTL alignment.
- **Recipe & ingredient data:** Keep ingredient IDs and units consistent with `src/data/ingredients.ts`. Only use properly licensed food photography (no watermarked or unattributed images).
- **Code quality:** Keep business logic pure in `src/lib/` and UI components focused in `src/components/`.
