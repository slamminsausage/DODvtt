StatBlock is the character-sheet atom: a Characteristic abbreviation, its point value, and the derived dice pool (every 6 points = 1d6).

```jsx
<StatBlock abbr="STR" value={18} active />   {/* shows 3d6 */}
<StatBlock abbr="TEC" value={6} size="sm" />  {/* shows 1d6 */}
```

`value` drives the auto-computed `Nd6` readout. Use `active` to highlight the selected stat; `size` is `sm` / `md` / `lg`.
