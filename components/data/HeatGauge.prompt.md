HeatGauge shows a region's Heat across the five Consensus Engine states — Dormant, Warm, Hot, Critical, Intervention — as a zoned bar with a current-value marker.

```jsx
<HeatGauge region="Kestrel Oasis" value={11} />   {/* lands in "Hot" */}
<HeatGauge value={3} />                            {/* "Dormant" */}
```

`value` clamps to 0–24 (20+ reads as Intervention). The active zone's color drives the state label.
