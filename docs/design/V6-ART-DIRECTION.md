# Sofreh (سفره) — Visual Identity Reset & Art Direction (V6)

## 1. Creative Direction
**Modern Iranian Design × Warm Minimalism × Refined Food Experience**

- **UX Benchmark:** NeatEat (low-friction, budget-first weekly planning, seamless plan-to-grocery sync, progressive onboarding, zero dashboard bloat).
- **Visual Language:** Contemporary Iranian editorial food journal — warm linen/ivory canvas (`#F9F6F0`), parchment/sand secondary surfaces (`#F2ECE1`), deep kitchen charcoal ink (`#1C201E`), **Persian Turquoise (`#146C70`)** as the unmistakable primary brand & action color, and **Persian Terracotta (`#B85A3A`)** + **Muted Herbal (`#4B6F52`)** as restrained culinary accents.
- **Typography:** `Peyda` exclusively across every heading, body, label, input, price, unit, and modal, with Persian numerals (`tabular-nums`) and full RTL logical layout.

## 2. Logo Exploration & Selection
1. **Concept A — «سفرهٔ گشوده» (Selected):** An unfolded geometric *sofreh* cloth silhouette — a square with chamfered corners framing a crisp inner diamond/gathering center. Minimal, recognizable at 16px, works in monochrome and Persian Turquoise (`#146C70`).
2. **Concept B — «دورهمی چهارگوشه»:** Four rounded-petal corners forming a woven square (previous iteration, felt generic inside a green rounded square).
3. **Concept C — «ترنج ساده»:** Octagonal table frame with center dot (slightly too ornamental at small sizes).

## 3. Structural Rules (Anti-Vibe-Code)
- **Zero-Box Editorial Rule:** Replace repetitive `rounded-xl border bg-white` card grids with warm surface contrast, generous whitespace, and crisp `1px` `#E5DDD0` hairline rules.
- **Floating 3D Food Assets:** Preserve `public/images/meals/*.webp` and `public/images/ingredients/*.png` untouched. Remove all inner gray/sand rectangular boxes behind illustrations so they float naturally on the warm canvas.
- **Coherent Iconography:** Unified `1.65px` stroke weight across Lucide and custom Sofreh icons (`SofrehIcons.tsx`).
- **Custom Controls:** Zero native `<select>` elements; custom RTL keyboard-navigable `<Select />`, refined radius scale (`6px` badges, `10px` inputs/buttons, `16px` sheets/modals).
