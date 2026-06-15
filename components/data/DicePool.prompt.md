DicePool renders the game's six-sided dice with built-in success scoring: a 4 or 5 glows rust (1 success), a 6 glows amber (2 successes), 1–3 stay dim.

```jsx
<DicePool label="Firearms + AGI" values={[6, 4, 2, 5]} />
<DicePool count={3} size={28} />   {/* un-rolled pool */}
```

Pass `values` (array of 1–6) for a rolled pool with a net-success total, or `count` for an un-rolled placeholder pool. `size` controls the die edge length.
