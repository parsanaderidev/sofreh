# Sofreh — Design Issue Register & Polish Log

| ID | Page / Section | Problem | Impact | Fix | Priority | Status |
|---|---|---|---|---|---|---|
| A1 | AppShell / Mobile Bottom Nav | Grocery count badge (`۳۸`) overlaps the basket icon at `360px`–`390px` | Visual crowding on mobile nav | Offset badge (`-top-2 -end-3`), add `2px` `#FFFDF9` ring, round cleanly | High | Resolved |
| A2 | GroceryListView / Manual Form | 5 stacked full-width inputs push the grocery list below the fold on `360px` mobile | Poor mobile shopping UX | Compact `grid-cols-2` for qty+unit on mobile and tighter vertical rhythm | High | Resolved |
| A3 | BudgetSummaryBar | Cost figure & remaining badge wrap onto 2 lines at `360px` width | Weakened numeric hierarchy | Use `text-lg sm:text-[22px] whitespace-nowrap` on figure and badge | Medium | Resolved |
| A4 | WeeklyPlannerView / Daily Ledger | `برآورد روز` badge sits slightly close to top-end `CornerOrnament` on narrow mobile | Minor ornamental crowding | Add `px-1 pt-1` breathing room inside the manuscript header | Low | Resolved |
| A5 | RecipesView / Spotlight | Spotlight illustration & corner brackets need balanced vertical padding on mobile | Tighter mobile framing | Adjust padding & spacing on mobile spotlight layout | Low | Resolved |
